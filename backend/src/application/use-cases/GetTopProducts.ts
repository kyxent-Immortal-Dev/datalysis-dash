// Use Case: GetTopProducts
// Returns top N products ranked by GMV or Revenue

import { IProductRankingRepository } from '../../domain/ports/repositories';
import { DateRangeFilter } from '../../domain/value-objects/DateRangeFilter';
import { ProductRanking, RankingMetric } from '../../domain/entities/ProductRanking';

export interface GetTopProductsInput {
  filter: DateRangeFilter;
  metric: RankingMetric;
  limit: number;
}

export class GetTopProductsUseCase {
  constructor(private readonly rankingRepository: IProductRankingRepository) {}

  async execute({ filter, metric, limit }: GetTopProductsInput): Promise<ProductRanking> {
    const safeLimit = Math.min(Math.max(limit, 1), 50);
    return this.rankingRepository.getTopProducts(filter, metric, safeLimit);
  }
}
