// Domain Entity: Product Ranking item

export type RankingMetric = 'gmv' | 'revenue';

export class ProductRankingItem {
  constructor(
    public readonly rank: number,
    public readonly productId: string,
    public readonly categoryName: string,
    public readonly gmv: number,
    public readonly revenue: number,
    public readonly orders: number,
    public readonly items: number
  ) {}
}

export class ProductRanking {
  constructor(
    public readonly metric: RankingMetric,
    public readonly items: ProductRankingItem[]
  ) {}
}
