// Adapter: Meta & Debug Controller
// /meta/categories  → distinct product categories from gold
// /debug/query-plan → EXPLAIN ANALYZE for a sample KPI query

import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

export class MetaController {
  constructor(private readonly db: PrismaClient) {}

  /** GET /meta/categories — distinct English category names from gold.dim_product */
  async getCategories(_req: Request, res: Response): Promise<void> {
    const rows = await this.db.$queryRaw<{ category: string }[]>`
      SELECT DISTINCT COALESCE(category_name_english, category_name, 'Unknown') AS category
      FROM gold.dim_product
      WHERE category_name_english IS NOT NULL
         OR category_name IS NOT NULL
      ORDER BY category ASC
    `;
    res.json({ categories: rows.map((r) => r.category) });
  }

  /** GET /meta/order-statuses — distinct statuses */
  async getOrderStatuses(_req: Request, res: Response): Promise<void> {
    const rows = await this.db.$queryRaw<{ status: string }[]>`
      SELECT DISTINCT status FROM gold.dim_order ORDER BY status ASC
    `;
    res.json({ statuses: rows.map((r) => r.status) });
  }

  /** GET /meta/customer-states — distinct Brazilian states */
  async getCustomerStates(_req: Request, res: Response): Promise<void> {
    const rows = await this.db.$queryRaw<{ state: string }[]>`
      SELECT DISTINCT state FROM gold.dim_customer
      WHERE state IS NOT NULL
      ORDER BY state ASC
    `;
    res.json({ states: rows.map((r) => r.state) });
  }

  /** GET /debug/query-plan?from=&to= — EXPLAIN ANALYZE on the KPI query */
  async getQueryPlan(req: Request, res: Response): Promise<void> {
    const from = (req.query.from as string) ?? '2017-01-01';
    const to = (req.query.to as string) ?? '2018-12-31';

    const plan = await this.db.$queryRawUnsafe<{ 'QUERY PLAN': string }[]>(`
      EXPLAIN (ANALYZE, BUFFERS, FORMAT TEXT)
      SELECT
        COALESCE(SUM(fs.item_price), 0)            AS gmv,
        COALESCE(SUM(fs.payment_value_allocated),0) AS revenue,
        COUNT(DISTINCT fs.order_id)                 AS total_orders,
        COUNT(fs.id)                                AS total_items
      FROM gold.fact_sales fs
      INNER JOIN gold.dim_date dd ON fs.date_key = dd.id
      WHERE dd.date_key >= '${from}'::date
        AND dd.date_key <= '${to}'::date
    `);

    res.json({
      query: 'KPI summary over fact_sales',
      range: { from, to },
      plan: plan.map((r) => r['QUERY PLAN']).join('\n'),
    });
  }
}
