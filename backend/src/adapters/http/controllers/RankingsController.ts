// Adapter: Product Rankings Controller

import { Request, Response } from 'express';
import { GetTopProductsUseCase } from '../../../application/use-cases/GetTopProducts';
import { DateRangeFilter } from '../../../domain/value-objects/DateRangeFilter';
import { RankingQuerySchema, RankingResponseDto } from '../dtos/schemas';

export class RankingsController {
  constructor(private readonly getTopProductsUseCase: GetTopProductsUseCase) {}

  async getTopProducts(req: Request, res: Response): Promise<void> {
    const parsed = RankingQuerySchema.parse(req.query);

    const filter = new DateRangeFilter({
      from: parsed.from,
      to: parsed.to,
      orderStatus: parsed.order_status,
      customerState: parsed.customer_state,
      categoryName: parsed.category_name,
    });

    const ranking = await this.getTopProductsUseCase.execute({
      filter,
      metric: parsed.metric,
      limit: parsed.limit,
    });

    const response: RankingResponseDto = {
      metric: ranking.metric,
      items: ranking.items.map((item) => ({
        rank: item.rank,
        productId: item.productId,
        categoryName: item.categoryName,
        gmv: item.gmv,
        revenue: item.revenue,
        orders: item.orders,
        items: item.items,
      })),
    };

    res.json(response);
  }
}
