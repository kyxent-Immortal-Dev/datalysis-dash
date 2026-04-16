// Domain Entity: Revenue Trend data point

export type TrendGrain = 'day' | 'week';

export class RevenueTrendPoint {
  constructor(
    public readonly period: string,
    public readonly revenue: number,
    public readonly orders: number,
    public readonly gmv: number
  ) {}
}

export class RevenueTrend {
  constructor(
    public readonly grain: TrendGrain,
    public readonly points: RevenueTrendPoint[]
  ) {}
}
