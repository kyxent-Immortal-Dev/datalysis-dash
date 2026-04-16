-- =============================================================
-- Datalysis - PostgreSQL Schema Initialization
-- Layers: raw → clean → gold (star schema)
-- =============================================================

-- Create schemas
CREATE SCHEMA IF NOT EXISTS raw;
CREATE SCHEMA IF NOT EXISTS clean;
CREATE SCHEMA IF NOT EXISTS gold;

-- =============================================================
-- RAW LAYER - mirrors CSV files as-is
-- =============================================================

CREATE TABLE IF NOT EXISTS raw.orders (
    order_id                        TEXT,
    customer_id                     TEXT,
    order_status                    TEXT,
    order_purchase_timestamp        TEXT,
    order_approved_at               TEXT,
    order_delivered_carrier_date    TEXT,
    order_delivered_customer_date   TEXT,
    order_estimated_delivery_date   TEXT
);

CREATE TABLE IF NOT EXISTS raw.order_items (
    order_id            TEXT,
    order_item_id       TEXT,
    product_id          TEXT,
    seller_id           TEXT,
    shipping_limit_date TEXT,
    price               TEXT,
    freight_value       TEXT
);

CREATE TABLE IF NOT EXISTS raw.order_payments (
    order_id             TEXT,
    payment_sequential   TEXT,
    payment_type         TEXT,
    payment_installments TEXT,
    payment_value        TEXT
);

CREATE TABLE IF NOT EXISTS raw.products (
    product_id                  TEXT,
    product_category_name       TEXT,
    product_name_lenght         TEXT,
    product_description_lenght  TEXT,
    product_photos_qty          TEXT,
    product_weight_g            TEXT,
    product_length_cm           TEXT,
    product_height_cm           TEXT,
    product_width_cm            TEXT
);

CREATE TABLE IF NOT EXISTS raw.customers (
    customer_id               TEXT,
    customer_unique_id        TEXT,
    customer_zip_code_prefix  TEXT,
    customer_city             TEXT,
    customer_state            TEXT
);

CREATE TABLE IF NOT EXISTS raw.product_category_name_translation (
    product_category_name         TEXT,
    product_category_name_english TEXT
);

-- =============================================================
-- CLEAN LAYER - typed, normalized data
-- =============================================================

CREATE TABLE IF NOT EXISTS clean.orders (
    order_id                        TEXT PRIMARY KEY,
    customer_id                     TEXT NOT NULL,
    order_status                    TEXT NOT NULL,
    order_purchase_timestamp        TIMESTAMP,
    order_approved_at               TIMESTAMP,
    order_delivered_carrier_date    TIMESTAMP,
    order_delivered_customer_date   TIMESTAMP,
    order_estimated_delivery_date   TIMESTAMP
);

CREATE TABLE IF NOT EXISTS clean.order_items (
    order_id        TEXT NOT NULL,
    order_item_id   INTEGER NOT NULL,
    product_id      TEXT NOT NULL,
    seller_id       TEXT,
    price           NUMERIC(12,2) NOT NULL DEFAULT 0,
    freight_value   NUMERIC(12,2) NOT NULL DEFAULT 0,
    PRIMARY KEY (order_id, order_item_id)
);

CREATE TABLE IF NOT EXISTS clean.order_payments (
    order_id              TEXT NOT NULL,
    payment_sequential    INTEGER NOT NULL,
    payment_type          TEXT,
    payment_installments  INTEGER DEFAULT 1,
    payment_value         NUMERIC(12,2) NOT NULL DEFAULT 0,
    PRIMARY KEY (order_id, payment_sequential)
);

CREATE TABLE IF NOT EXISTS clean.products (
    product_id                    TEXT PRIMARY KEY,
    product_category_name         TEXT,
    product_category_name_english TEXT,
    weight_g                      NUMERIC(10,2),
    length_cm                     NUMERIC(8,2),
    height_cm                     NUMERIC(8,2),
    width_cm                      NUMERIC(8,2)
);

CREATE TABLE IF NOT EXISTS clean.customers (
    customer_id               TEXT PRIMARY KEY,
    customer_unique_id        TEXT NOT NULL,
    zip_code_prefix           TEXT,
    city                      TEXT,
    state                     CHAR(2)
);

-- =============================================================
-- GOLD LAYER - Star Schema (DWH)
-- =============================================================

CREATE TABLE IF NOT EXISTS gold.dim_date (
    id          SERIAL PRIMARY KEY,
    date_key    DATE UNIQUE NOT NULL,
    year        SMALLINT NOT NULL,
    quarter     SMALLINT NOT NULL,
    month       SMALLINT NOT NULL,
    month_name  TEXT NOT NULL,
    week        SMALLINT NOT NULL,
    day_of_week SMALLINT NOT NULL,
    day_name    TEXT NOT NULL,
    is_weekend  BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS gold.dim_customer (
    id                  SERIAL PRIMARY KEY,
    customer_key        TEXT UNIQUE NOT NULL,
    customer_id         TEXT NOT NULL,
    customer_unique_id  TEXT NOT NULL,
    city                TEXT,
    state               CHAR(2),
    zip_code_prefix     TEXT
);

CREATE TABLE IF NOT EXISTS gold.dim_product (
    id                    SERIAL PRIMARY KEY,
    product_key           TEXT UNIQUE NOT NULL,
    product_id            TEXT NOT NULL,
    category_name         TEXT,
    category_name_english TEXT,
    weight_g              NUMERIC(10,2),
    length_cm             NUMERIC(8,2),
    height_cm             NUMERIC(8,2),
    width_cm              NUMERIC(8,2)
);

CREATE TABLE IF NOT EXISTS gold.dim_order (
    id                          SERIAL PRIMARY KEY,
    order_key                   TEXT UNIQUE NOT NULL,
    order_id                    TEXT NOT NULL,
    status                      TEXT NOT NULL,
    purchase_timestamp          TIMESTAMP NOT NULL,
    approved_at                 TIMESTAMP,
    delivered_carrier_date      TIMESTAMP,
    delivered_customer_date     TIMESTAMP,
    estimated_delivery_date     TIMESTAMP
);

-- FACT TABLE: grain = 1 row per order_item
CREATE TABLE IF NOT EXISTS gold.fact_sales (
    id                      SERIAL PRIMARY KEY,
    order_id                TEXT NOT NULL,
    order_item_id           INTEGER NOT NULL,
    -- FK surrogate keys
    date_key                INTEGER NOT NULL REFERENCES gold.dim_date(id),
    customer_key            INTEGER NOT NULL REFERENCES gold.dim_customer(id),
    product_key             INTEGER NOT NULL REFERENCES gold.dim_product(id),
    order_key               INTEGER NOT NULL REFERENCES gold.dim_order(id),
    -- Measures
    item_price              NUMERIC(12,2) NOT NULL DEFAULT 0,
    freight_value           NUMERIC(12,2) NOT NULL DEFAULT 0,
    payment_value_allocated NUMERIC(12,2) NOT NULL DEFAULT 0,
    -- Flags
    is_delivered            BOOLEAN NOT NULL DEFAULT FALSE,
    is_canceled             BOOLEAN NOT NULL DEFAULT FALSE,
    is_on_time              BOOLEAN,
    UNIQUE (order_id, order_item_id)
);

-- Indexes for frequent query patterns
CREATE INDEX IF NOT EXISTS idx_fact_date_key     ON gold.fact_sales(date_key);
CREATE INDEX IF NOT EXISTS idx_fact_customer_key ON gold.fact_sales(customer_key);
CREATE INDEX IF NOT EXISTS idx_fact_product_key  ON gold.fact_sales(product_key);
CREATE INDEX IF NOT EXISTS idx_fact_order_key    ON gold.fact_sales(order_key);
CREATE INDEX IF NOT EXISTS idx_dim_date_key      ON gold.dim_date(date_key);
CREATE INDEX IF NOT EXISTS idx_dim_order_status  ON gold.dim_order(status);
CREATE INDEX IF NOT EXISTS idx_dim_cust_state    ON gold.dim_customer(state);
CREATE INDEX IF NOT EXISTS idx_dim_prod_cat      ON gold.dim_product(category_name_english);
