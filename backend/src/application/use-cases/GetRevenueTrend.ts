// Use Case: GetRevenueTrend
// Returns time-series data for revenue and orders

import { IRevenueTrendRepository } from '../../domain/ports/repositories';
import { DateRangeFilter } from '../../domain/value-objects/DateRangeFilter';
import { RevenueTrend, TrendGrain } from '../../domain/entities/RevenueTrend';

export class GetRevenueTrendUseCase {
  constructor(private readonly trendRepository: IRevenueTrendRepository) {}

  async execute(filter: DateRangeFilter, grain: TrendGrain): Promise<RevenueTrend> {
    return this.trendRepository.getRevenueTrend(filter, grain);
  }
}
