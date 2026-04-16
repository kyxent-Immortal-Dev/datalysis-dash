// Adapter: KPI Controller
// Thin layer: parse → validate → call use case → respond

import { Request, Response } from 'express';
import { GetKpisUseCase } from '../../../application/use-cases/GetKpis';
import { DateRangeFilter } from '../../../domain/value-objects/DateRangeFilter';
import { KpisQuerySchema, KpiResponseDto } from '../dtos/schemas';

export class KpiController {
  constructor(private readonly getKpisUseCase: GetKpisUseCase) {}

  async getKpis(req: Request, res: Response): Promise<void> {
    const parsed = KpisQuerySchema.parse(req.query);

    const filter = new DateRangeFilter({
      from: parsed.from,
      to: parsed.to,
      orderStatus: parsed.order_status,
      customerState: parsed.customer_state,
      categoryName: parsed.category_name,
    });

    const kpis = await this.getKpisUseCase.execute(filter);

    const response: KpiResponseDto = {
      gmv: kpis.gmv,
      revenue: kpis.revenue,
      totalOrders: kpis.totalOrders,
      aov: kpis.aov,
      itemsPerOrder: kpis.itemsPerOrder,
      cancellationRate: kpis.cancellationRate,
      onTimeDeliveryRate: kpis.onTimeDeliveryRate,
    };

    res.json(response);
  }
}
