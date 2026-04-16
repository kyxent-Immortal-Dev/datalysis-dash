// Infrastructure: Revenue Trend Repository (Prisma)
// Drives from gold.fact_sales, groups by day or week

import { IRevenueTrendRepository } from '../../domain/ports/repositories';
import { RevenueTrend, RevenueTrendPoint, TrendGrain } from '../../domain/entities/RevenueTrend';
import { DateRangeFilter } from '../../domain/value-objects/DateRangeFilter';
import { PrismaClient } from '@prisma/client';

export class PrismaRevenueTrendRepository implements IRevenueTrendRepository {
  constructor(private readonly db: PrismaClient) {}

  async getRevenueTrend(filter: DateRangeFilter, grain: TrendGrain): Promise<RevenueTrend> {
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

    const dateTrunc = grain === 'week' ? 'week' : 'day';

    const sql = `
      SELECT
        DATE_TRUNC('${dateTrunc}', dd.date_key)::date::text AS period,
        COALESCE(SUM(fs.item_price), 0)                      AS gmv,
        COALESCE(SUM(fs.payment_value_allocated), 0)         AS revenue,
        COUNT(DISTINCT fs.order_id)                          AS orders
      FROM gold.fact_sales fs
      INNER JOIN gold.dim_date       dd   ON fs.date_key     = dd.id
      INNER JOIN gold.dim_customer   dc   ON fs.customer_key = dc.id
      INNER JOIN gold.dim_product    dp   ON fs.product_key  = dp.id
      INNER JOIN gold.dim_order      dord ON fs.order_key    = dord.id
      WHERE ${whereClause}
      GROUP BY DATE_TRUNC('${dateTrunc}', dd.date_key)
      ORDER BY period ASC
    `;

    const rows = await this.db.$queryRawUnsafe<
      { period: string; gmv: string; revenue: string; orders: string }[]
    >(sql, ...params);

    const points = rows.map(
      (r) =>
        new RevenueTrendPoint(
          r.period,
          parseFloat(r.revenue),
          parseInt(r.orders),
          parseFloat(r.gmv)
        )
    );

    return new RevenueTrend(grain, points);
  }
}
