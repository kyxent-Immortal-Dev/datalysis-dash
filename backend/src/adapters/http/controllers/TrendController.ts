// Adapter: Revenue Trend Controller

import { Request, Response } from 'express';
import { GetRevenueTrendUseCase } from '../../../application/use-cases/GetRevenueTrend';
import { DateRangeFilter } from '../../../domain/value-objects/DateRangeFilter';
import { TrendQuerySchema, TrendResponseDto } from '../dtos/schemas';

export class TrendController {
  constructor(private readonly getTrendUseCase: GetRevenueTrendUseCase) {}

  async getRevenueTrend(req: Request, res: Response): Promise<void> {
    const parsed = TrendQuerySchema.parse(req.query);

    const filter = new DateRangeFilter({
      from: parsed.from,
      to: parsed.to,
      orderStatus: parsed.order_status,
      customerState: parsed.customer_state,
      categoryName: parsed.category_name,
    });

    const trend = await this.getTrendUseCase.execute(filter, parsed.grain);

    const response: TrendResponseDto = {
      grain: trend.grain,
      points: trend.points.map((p) => ({
        period: p.period,
        revenue: p.revenue,
        orders: p.orders,
        gmv: p.gmv,
      })),
    };

    res.json(response);
  }
}
