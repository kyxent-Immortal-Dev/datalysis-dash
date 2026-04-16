// Unit Tests: KpiSummary domain entity

import { KpiSummary } from '../../src/domain/entities/KpiSummary';

describe('KpiSummary', () => {
  it('calculates AOV correctly', () => {
    const kpi = KpiSummary.create({
      gmv: 10000,
      revenue: 9800,
      totalOrders: 100,
      totalItems: 200,
      canceledOrders: 5,
      deliveredOnTime: 80,
      totalDelivered: 90,
    });

    expect(kpi.aov).toBeCloseTo(98); // 9800 / 100
  });

  it('returns 0 for AOV when totalOrders is 0', () => {
    const kpi = KpiSummary.create({
      gmv: 0,
      revenue: 0,
      totalOrders: 0,
      totalItems: 0,
      canceledOrders: 0,
      deliveredOnTime: 0,
      totalDelivered: 0,
    });

    expect(kpi.aov).toBe(0);
    expect(kpi.itemsPerOrder).toBe(0);
    expect(kpi.cancellationRate).toBe(0);
  });

  it('calculates cancellationRate correctly', () => {
    const kpi = KpiSummary.create({
      gmv: 5000,
      revenue: 4800,
      totalOrders: 50,
      totalItems: 75,
      canceledOrders: 5,
      deliveredOnTime: 40,
      totalDelivered: 45,
    });

    expect(kpi.cancellationRate).toBeCloseTo(0.1); // 5/50
  });

  it('calculates onTimeDeliveryRate correctly', () => {
    const kpi = KpiSummary.create({
      gmv: 5000,
      revenue: 4800,
      totalOrders: 50,
      totalItems: 75,
      canceledOrders: 5,
      deliveredOnTime: 36,
      totalDelivered: 45,
    });

    expect(kpi.onTimeDeliveryRate).toBeCloseTo(0.8); // 36/45
  });

  it('calculates itemsPerOrder correctly', () => {
    const kpi = KpiSummary.create({
      gmv: 5000,
      revenue: 4800,
      totalOrders: 50,
      totalItems: 125,
      canceledOrders: 2,
      deliveredOnTime: 40,
      totalDelivered: 45,
    });

    expect(kpi.itemsPerOrder).toBeCloseTo(2.5); // 125/50
  });
});
