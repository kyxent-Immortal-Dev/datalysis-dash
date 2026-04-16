// API Client - centralized fetch wrapper

import {
  KpiData,
  TrendData,
  RankingData,
  DashboardFilters,
  TrendGrain,
  RankingMetric,
} from '../types/api';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api';

class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function fetcher<T>(path: string, params: Record<string, string>): Promise<T> {
  const url = new URL(`${BASE_URL}${path}`);
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== '') url.searchParams.set(k, v);
  });

  const res = await fetch(url.toString(), {
    headers: { 'Content-Type': 'application/json' },
    next: { revalidate: 0 }, // Always fresh (SSR)
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new ApiError(res.status, body?.error ?? `HTTP ${res.status}`);
  }

  return res.json() as Promise<T>;
}

function filtersToParams(filters: DashboardFilters): Record<string, string> {
  const p: Record<string, string> = {
    from: filters.from,
    to: filters.to,
  };
  if (filters.orderStatus) p['order_status'] = filters.orderStatus;
  if (filters.customerState) p['customer_state'] = filters.customerState;
  if (filters.categoryName) p['category_name'] = filters.categoryName;
  return p;
}

export const api = {
  getKpis(filters: DashboardFilters): Promise<KpiData> {
    return fetcher<KpiData>('/kpis', filtersToParams(filters));
  },

  getRevenueTrend(filters: DashboardFilters, grain: TrendGrain = 'day'): Promise<TrendData> {
    return fetcher<TrendData>('/trend/revenue', { ...filtersToParams(filters), grain });
  },

  getTopProducts(
    filters: DashboardFilters,
    metric: RankingMetric = 'revenue',
    limit = 10
  ): Promise<RankingData> {
    return fetcher<RankingData>('/rankings/products', {
      ...filtersToParams(filters),
      metric,
      limit: String(limit),
    });
  },

  healthCheck(): Promise<{ status: string; db: string }> {
    return fetcher('/health', {});
  },
};
