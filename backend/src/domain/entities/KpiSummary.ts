// Domain Entity: KPI Summary
// Represents the aggregated commercial metrics for a given period

export class KpiSummary {
  constructor(
    public readonly gmv: number,
    public readonly revenue: number,
    public readonly totalOrders: number,
    public readonly aov: number,
    public readonly itemsPerOrder: number,
    public readonly cancellationRate: number,
    public readonly onTimeDeliveryRate: number
  ) {}

  static create(params: {
    gmv: number;
    revenue: number;
    totalOrders: number;
    canceledOrders: number;
    totalItems: number;
    deliveredOnTime: number;
    totalDelivered: number;
  }): KpiSummary {
    const aov = params.totalOrders > 0 ? params.revenue / params.totalOrders : 0;
    const ipo = params.totalOrders > 0 ? params.totalItems / params.totalOrders : 0;
    const cancelRate =
      params.totalOrders > 0 ? params.canceledOrders / params.totalOrders : 0;
    const onTimeRate =
      params.totalDelivered > 0 ? params.deliveredOnTime / params.totalDelivered : 0;

    return new KpiSummary(
      params.gmv,
      params.revenue,
      params.totalOrders,
      aov,
      ipo,
      cancelRate,
      onTimeRate
    );
  }
}
