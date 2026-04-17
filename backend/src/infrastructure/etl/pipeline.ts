/**
 * ETL Pipeline: raw → clean → gold
 *
 * Steps:
 *  1. Load CSVs into raw.* via COPY
 *  2. Transform raw → clean (types, nulls, dedup)
 *  3. Build gold dimensions
 *  4. Build gold.fact_sales (grain: 1 row per order_item)
 *     - payment_value_allocated: prorated per item proportional to item_price
 */

import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';

const db = new PrismaClient();

const DATA_DIR = process.env.DATA_DIR ?? path.join(__dirname, '../../../data');

async function resetLayers(): Promise<void> {
  console.log('\n[ETL] Reset: truncating raw, clean and gold layers...');

  await db.$executeRawUnsafe(`
    TRUNCATE TABLE
      gold.fact_sales,
      gold.dim_date,
      gold.dim_customer,
      gold.dim_product,
      gold.dim_order
    RESTART IDENTITY CASCADE
  `);

  await db.$executeRawUnsafe(`
    TRUNCATE TABLE
      clean.order_items,
      clean.order_payments,
      clean.orders,
      clean.products,
      clean.customers
  `);

  await db.$executeRawUnsafe(`
    TRUNCATE TABLE
      raw.orders,
      raw.order_items,
      raw.order_payments,
      raw.products,
      raw.customers,
      raw.product_category_name_translation
  `);

  console.log('[ETL] Reset complete.');
}

async function step1_loadRaw(): Promise<void> {
  console.log('\n[ETL] Step 1: Loading CSVs into raw layer...');

  const files: Array<{ table: string; file: string }> = [
    { table: 'raw.orders',                              file: 'olist_orders_dataset.csv' },
    { table: 'raw.order_items',                         file: 'olist_order_items_dataset.csv' },
    { table: 'raw.order_payments',                      file: 'olist_order_payments_dataset.csv' },
    { table: 'raw.products',                            file: 'olist_products_dataset.csv' },
    { table: 'raw.customers',                           file: 'olist_customers_dataset.csv' },
    { table: 'raw.product_category_name_translation',   file: 'product_category_name_translation.csv' },
  ];

  for (const { table, file } of files) {
    const filePath = path.join(DATA_DIR, file);
    if (!fs.existsSync(filePath)) {
      // In Docker, COPY is executed by PostgreSQL and files may only be mounted in the DB container.
      console.warn(`  Local file not visible in backend container, continuing for DB COPY: ${filePath}`);
    }
    console.log(`  Loading ${file} → ${table}`);
    await db.$executeRawUnsafe(`
      COPY ${table}
      FROM '${filePath}'
      DELIMITER ','
      CSV HEADER
      ENCODING 'UTF8'
    `);
  }
  console.log('[ETL] Step 1 complete.');
}

async function step2_cleanData(): Promise<void> {
  console.log('\n[ETL] Step 2: Transforming raw → clean...');

  // -- clean.customers (deduplicate by customer_id)
  await db.$executeRaw`
    INSERT INTO clean.customers
      (customer_id, customer_unique_id, zip_code_prefix, city, state)
    SELECT DISTINCT ON (customer_id)
      customer_id,
      customer_unique_id,
      customer_zip_code_prefix,
      customer_city,
      customer_state
    FROM raw.customers
    WHERE customer_id IS NOT NULL
    ON CONFLICT (customer_id) DO NOTHING
  `;

  // -- clean.products (join translations)
  await db.$executeRaw`
    INSERT INTO clean.products
      (product_id, product_category_name, product_category_name_english, weight_g, length_cm, height_cm, width_cm)
    SELECT DISTINCT ON (p.product_id)
      p.product_id,
      p.product_category_name,
      t.product_category_name_english,
      NULLIF(p.product_weight_g, '')::NUMERIC,
      NULLIF(p.product_length_cm, '')::NUMERIC,
      NULLIF(p.product_height_cm, '')::NUMERIC,
      NULLIF(p.product_width_cm, '')::NUMERIC
    FROM raw.products p
    LEFT JOIN raw.product_category_name_translation t
           ON p.product_category_name = t.product_category_name
    WHERE p.product_id IS NOT NULL
    ON CONFLICT (product_id) DO NOTHING
  `;

  // -- clean.orders (parse timestamps)
  await db.$executeRaw`
    INSERT INTO clean.orders
      (order_id, customer_id, order_status,
       order_purchase_timestamp, order_approved_at,
       order_delivered_carrier_date, order_delivered_customer_date,
       order_estimated_delivery_date)
    SELECT DISTINCT ON (order_id)
      order_id,
      customer_id,
      order_status,
      NULLIF(order_purchase_timestamp, '')::TIMESTAMP,
      NULLIF(order_approved_at, '')::TIMESTAMP,
      NULLIF(order_delivered_carrier_date, '')::TIMESTAMP,
      NULLIF(order_delivered_customer_date, '')::TIMESTAMP,
      NULLIF(order_estimated_delivery_date, '')::TIMESTAMP
    FROM raw.orders
    WHERE order_id IS NOT NULL
      AND order_purchase_timestamp IS NOT NULL
    ON CONFLICT (order_id) DO NOTHING
  `;

  // -- clean.order_items
  await db.$executeRaw`
    INSERT INTO clean.order_items
      (order_id, order_item_id, product_id, seller_id, price, freight_value)
    SELECT
      order_id,
      order_item_id::INTEGER,
      product_id,
      seller_id,
      COALESCE(NULLIF(price, '')::NUMERIC, 0),
      COALESCE(NULLIF(freight_value, '')::NUMERIC, 0)
    FROM raw.order_items
    WHERE order_id IS NOT NULL AND order_item_id IS NOT NULL
    ON CONFLICT (order_id, order_item_id) DO NOTHING
  `;

  // -- clean.order_payments (aggregate per order)
  await db.$executeRaw`
    INSERT INTO clean.order_payments
      (order_id, payment_sequential, payment_type, payment_installments, payment_value)
    SELECT
      order_id,
      payment_sequential::INTEGER,
      payment_type,
      COALESCE(NULLIF(payment_installments, '')::INTEGER, 1),
      COALESCE(NULLIF(payment_value, '')::NUMERIC, 0)
    FROM raw.order_payments
    WHERE order_id IS NOT NULL
    ON CONFLICT (order_id, payment_sequential) DO NOTHING
  `;

  console.log('[ETL] Step 2 complete.');
}

async function step3_buildDimensions(): Promise<void> {
  console.log('\n[ETL] Step 3: Building gold dimensions...');

  // dim_date: generate date calendar from order purchase range
  await db.$executeRaw`
    INSERT INTO gold.dim_date
      (date_key, year, quarter, month, month_name, week, day_of_week, day_name, is_weekend)
    SELECT
      d::DATE,
      EXTRACT(YEAR  FROM d)::SMALLINT,
      EXTRACT(QUARTER FROM d)::SMALLINT,
      EXTRACT(MONTH FROM d)::SMALLINT,
      TO_CHAR(d, 'Month'),
      EXTRACT(WEEK  FROM d)::SMALLINT,
      EXTRACT(DOW   FROM d)::SMALLINT,
      TO_CHAR(d, 'Day'),
      EXTRACT(DOW FROM d) IN (0, 6)
    FROM (
      SELECT generate_series(
        (SELECT MIN(order_purchase_timestamp::DATE) FROM clean.orders),
        (SELECT MAX(order_purchase_timestamp::DATE) FROM clean.orders),
        '1 day'::INTERVAL
      ) AS d
    ) dates
    ON CONFLICT (date_key) DO NOTHING
  `;

  // dim_customer
  await db.$executeRaw`
    INSERT INTO gold.dim_customer
      (customer_key, customer_id, customer_unique_id, city, state, zip_code_prefix)
    SELECT
      customer_id,
      customer_id,
      customer_unique_id,
      city,
      state,
      zip_code_prefix
    FROM clean.customers
    ON CONFLICT (customer_key) DO NOTHING
  `;

  // dim_product
  await db.$executeRaw`
    INSERT INTO gold.dim_product
      (product_key, product_id, category_name, category_name_english, weight_g, length_cm, height_cm, width_cm)
    SELECT
      product_id,
      product_id,
      product_category_name,
      product_category_name_english,
      weight_g,
      length_cm,
      height_cm,
      width_cm
    FROM clean.products
    ON CONFLICT (product_key) DO NOTHING
  `;

  // dim_order
  await db.$executeRaw`
    INSERT INTO gold.dim_order
      (order_key, order_id, status, purchase_timestamp, approved_at,
       delivered_carrier_date, delivered_customer_date, estimated_delivery_date)
    SELECT
      order_id,
      order_id,
      order_status,
      order_purchase_timestamp,
      order_approved_at,
      order_delivered_carrier_date,
      order_delivered_customer_date,
      order_estimated_delivery_date
    FROM clean.orders
    ON CONFLICT (order_key) DO NOTHING
  `;

  console.log('[ETL] Step 3 complete.');
}

async function step4_buildFact(): Promise<void> {
  console.log('\n[ETL] Step 4: Building gold.fact_sales...');

  /**
   * payment_value_allocated:
   *   Opción A (prorated) = (item_price / order_total_price) * order_total_payment
   *   If order_total_price = 0, allocate 0.
   */
  await db.$executeRaw`
    INSERT INTO gold.fact_sales (
      order_id, order_item_id,
      date_key, customer_key, product_key, order_key,
      item_price, freight_value, payment_value_allocated,
      is_delivered, is_canceled, is_on_time
    )
    SELECT
      oi.order_id,
      oi.order_item_id,
      -- FK lookups
      dd.id                   AS date_key,
      dc.id                   AS customer_key,
      dp.id                   AS product_key,
      dord.id                 AS order_key,
      -- Measures
      oi.price                AS item_price,
      oi.freight_value,
      -- Payment prorated: (price / sum_price_in_order) * total_payment
      CASE
        WHEN order_prices.total_price > 0
          THEN ROUND(
            (oi.price / order_prices.total_price) * COALESCE(order_payments.total_payment, 0),
            2
          )
        ELSE 0
      END                     AS payment_value_allocated,
      -- Flags
      (o.order_delivered_customer_date IS NOT NULL) AS is_delivered,
      (o.order_status = 'canceled')                 AS is_canceled,
      CASE
        WHEN o.order_delivered_customer_date IS NOT NULL
             AND o.order_estimated_delivery_date IS NOT NULL
          THEN (o.order_delivered_customer_date <= o.order_estimated_delivery_date)
        ELSE NULL
      END                     AS is_on_time

    FROM clean.order_items oi

    -- Join to order
    INNER JOIN clean.orders o ON oi.order_id = o.order_id

    -- Join to dimensions
    INNER JOIN gold.dim_date     dd   ON dd.date_key = o.order_purchase_timestamp::DATE
    INNER JOIN gold.dim_customer dc   ON dc.customer_key = o.customer_id
    INNER JOIN gold.dim_product  dp   ON dp.product_key = oi.product_id
    INNER JOIN gold.dim_order    dord ON dord.order_key = oi.order_id

    -- Per-order totals for proration
    INNER JOIN (
      SELECT order_id, SUM(price) AS total_price
      FROM clean.order_items
      GROUP BY order_id
    ) order_prices ON order_prices.order_id = oi.order_id

    LEFT JOIN (
      SELECT order_id, SUM(payment_value) AS total_payment
      FROM clean.order_payments
      GROUP BY order_id
    ) order_payments ON order_payments.order_id = oi.order_id

    ON CONFLICT (order_id, order_item_id) DO NOTHING
  `;

  console.log('[ETL] Step 4 complete.');
}

async function main(): Promise<void> {
  console.log('🚀 Datalysis ETL Pipeline starting...');
  console.log(`   Data directory: ${DATA_DIR}`);

  try {
    await resetLayers();
    await step1_loadRaw();
    await step2_cleanData();
    await step3_buildDimensions();
    await step4_buildFact();

    const [factCount] = await db.$queryRaw<[{ count: bigint }]>`
      SELECT COUNT(*) FROM gold.fact_sales
    `;
    console.log(`\n✅ ETL complete! gold.fact_sales rows: ${factCount.count}`);
  } catch (err) {
    console.error('\n❌ ETL failed:', err);
    process.exit(1);
  } finally {
    await db.$disconnect();
  }
}

main();
