// Domain Ports - Repository interfaces (Hexagonal Architecture)
// The domain defines what it needs; infrastructure implements it

import { KpiSummary } from '../entities/KpiSummary';
import { RevenueTrend, TrendGrain } from '../entities/RevenueTrend';
import { ProductRanking, RankingMetric } from '../entities/ProductRanking';
import { DateRangeFilter } from '../value-objects/DateRangeFilter';

export interface IKpiRepository {
  getKpiSummary(filter: DateRangeFilter): Promise<KpiSummary>;
}

export interface IRevenueTrendRepository {
  getRevenueTrend(filter: DateRangeFilter, grain: TrendGrain): Promise<RevenueTrend>;
}

export interface IProductRankingRepository {
  getTopProducts(
    filter: DateRangeFilter,
    metric: RankingMetric,
    limit: number
  ): Promise<ProductRanking>;
}

export interface IHealthRepository {
  ping(): Promise<boolean>;
}
