// Infrastructure: Product Ranking Repository (Prisma)
// Drives from gold.fact_sales

import { IProductRankingRepository } from '../../domain/ports/repositories';
import { ProductRanking, ProductRankingItem, RankingMetric } from '../../domain/entities/ProductRanking';
import { DateRangeFilter } from '../../domain/value-objects/DateRangeFilter';
import { PrismaClient } from '@prisma/client';

export class PrismaProductRankingRepository implements IProductRankingRepository {
  constructor(private readonly db: PrismaClient) {}

  async getTopProducts(
    filter: DateRangeFilter,
    metric: RankingMetric,
    limit: number
  ): Promise<ProductRanking> {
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
    const orderByCol = metric === 'gmv' ? 'gmv' : 'revenue';

    params.push(limit);
    const limitIdx = params.length;

    const sql = `
      SELECT
        dp.product_id,
        COALESCE(dp.category_name_english, dp.category_name, 'Unknown') AS category_name,
        COALESCE(SUM(fs.item_price), 0)                                  AS gmv,
        COALESCE(SUM(fs.payment_value_allocated), 0)                     AS revenue,
        COUNT(DISTINCT fs.order_id)                                      AS orders,
        COUNT(fs.id)                                                     AS items
      FROM gold.fact_sales fs
      INNER JOIN gold.dim_date       dd   ON fs.date_key     = dd.id
      INNER JOIN gold.dim_customer   dc   ON fs.customer_key = dc.id
      INNER JOIN gold.dim_product    dp   ON fs.product_key  = dp.id
      INNER JOIN gold.dim_order      dord ON fs.order_key    = dord.id
      WHERE ${whereClause}
      GROUP BY dp.product_id, dp.category_name_english, dp.category_name
      ORDER BY ${orderByCol} DESC
      LIMIT $${limitIdx}
    `;

    const rows = await this.db.$queryRawUnsafe<
      {
        product_id: string;
        category_name: string;
        gmv: string;
        revenue: string;
        orders: string;
        items: string;
      }[]
    >(sql, ...params);

    const items = rows.map(
      (r, i) =>
        new ProductRankingItem(
          i + 1,
          r.product_id,
          r.category_name,
          parseFloat(r.gmv),
          parseFloat(r.revenue),
          parseInt(r.orders),
          parseInt(r.items)
        )
    );

    return new ProductRanking(metric, items);
  }
}
