// Infrastructure: KPI Repository (Prisma)
// ALL queries drive from gold.fact_sales

import { IKpiRepository } from '../../domain/ports/repositories';
import { KpiSummary } from '../../domain/entities/KpiSummary';
import { DateRangeFilter } from '../../domain/value-objects/DateRangeFilter';
import { PrismaClient } from '@prisma/client';

export class PrismaKpiRepository implements IKpiRepository {
  constructor(private readonly db: PrismaClient) {}

  async getKpiSummary(filter: DateRangeFilter): Promise<KpiSummary> {
    // Build dynamic WHERE clause for raw SQL
    const conditions: string[] = [
      `dd.date_key >= $1::date`,
      `dd.date_key <= $2::date`,
    ];
    const params: unknown[] = [filter.from, filter.to];
    let idx = 3;

    if (filter.orderStatus) {
      conditions.push(`dord.status = $${idx++}`);
      params.push(filter.orderStatus);
    }
    if (filter.customerState) {
      conditions.push(`dc.state = $${idx++}`);
      params.push(filter.customerState);
    }
    if (filter.categoryName) {
      conditions.push(`dp.category_name_english = $${idx++}`);
      params.push(filter.categoryName);
    }

    const whereClause = conditions.join(' AND ');

    const sql = `
      SELECT
        -- GMV: sum of item prices
        COALESCE(SUM(fs.item_price), 0)                                                AS gmv,
        -- Revenue: sum of allocated payment values
        COALESCE(SUM(fs.payment_value_allocated), 0)                                   AS revenue,
        -- Total distinct orders
        COUNT(DISTINCT fs.order_id)                                                    AS total_orders,
        -- Total items (for IPO)
        COUNT(fs.id)                                                                   AS total_items,
        -- Canceled orders
        COUNT(DISTINCT CASE WHEN dord.status = 'canceled' THEN fs.order_id END)       AS canceled_orders,
        -- Delivered orders (for on-time calc)
        COUNT(DISTINCT CASE WHEN fs.is_delivered THEN fs.order_id END)                AS delivered_orders,
        -- On-time deliveries
        COUNT(DISTINCT CASE WHEN fs.is_on_time THEN fs.order_id END)                  AS on_time_orders
      FROM gold.fact_sales fs
      INNER JOIN gold.dim_date       dd   ON fs.date_key     = dd.id
      INNER JOIN gold.dim_customer   dc   ON fs.customer_key = dc.id
      INNER JOIN gold.dim_product    dp   ON fs.product_key  = dp.id
      INNER JOIN gold.dim_order      dord ON fs.order_key    = dord.id
      WHERE ${whereClause}
    `;

    const rows = await this.db.$queryRawUnsafe<
      {
        gmv: string;
        revenue: string;
        total_orders: string;
        total_items: string;
        canceled_orders: string;
        delivered_orders: string;
        on_time_orders: string;
      }[]
    >(sql, ...params);

    const row = rows[0];

    return KpiSummary.create({
      gmv: parseFloat(row.gmv),
      revenue: parseFloat(row.revenue),
      totalOrders: parseInt(row.total_orders),
      totalItems: parseInt(row.total_items),
      canceledOrders: parseInt(row.canceled_orders),
      deliveredOnTime: parseInt(row.on_time_orders),
      totalDelivered: parseInt(row.delivered_orders),
    });
  }
}
