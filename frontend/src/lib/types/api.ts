// API response types (mirrors backend DTOs)

export interface KpiData {
  gmv: number;
  revenue: number;
  totalOrders: number;
  aov: number;
  itemsPerOrder: number;
  cancellationRate: number;
  onTimeDeliveryRate: number;
}

export interface TrendPoint {
  period: string;
  revenue: number;
  orders: number;
  gmv: number;
}

export interface TrendData {
  grain: 'day' | 'week';
  points: TrendPoint[];
}

export interface ProductRankingItem {
  rank: number;
  productId: string;
  categoryName: string;
  gmv: number;
  revenue: number;
  orders: number;
  items: number;
}

export interface RankingData {
  metric: 'gmv' | 'revenue';
  items: ProductRankingItem[];
}

export interface DashboardFilters {
  from: string;
  to: string;
  orderStatus?: string;
  customerState?: string;
  categoryName?: string;
}

export type TrendGrain = 'day' | 'week';
export type RankingMetric = 'gmv' | 'revenue';
