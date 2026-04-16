'use client';

// Custom hooks - data fetching with loading/error states

import { useState, useEffect, useCallback, useRef } from 'react';
import { api } from '../api/client';
import { KpiData, TrendData, RankingData, DashboardFilters, TrendGrain, RankingMetric } from '../types/api';

type FetchState<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; error: string };

function useFetch<T>(fetcher: () => Promise<T>, deps: unknown[]): FetchState<T> {
  const [state, setState] = useState<FetchState<T>>({ status: 'idle' });
  const isMounted = useRef(true);

  const execute = useCallback(async () => {
    setState({ status: 'loading' });
    try {
      const data = await fetcher();
      if (isMounted.current) setState({ status: 'success', data });
    } catch (err) {
      if (isMounted.current) {
        setState({
          status: 'error',
          error: err instanceof Error ? err.message : 'Unknown error',
        });
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    isMounted.current = true;
    execute();
    return () => { isMounted.current = false; };
  }, [execute]);

  return state;
}

export function useKpis(filters: DashboardFilters) {
  return useFetch<KpiData>(() => api.getKpis(filters), [
    filters.from, filters.to, filters.orderStatus, filters.customerState, filters.categoryName,
  ]);
}

export function useRevenueTrend(filters: DashboardFilters, grain: TrendGrain) {
  return useFetch<TrendData>(() => api.getRevenueTrend(filters, grain), [
    filters.from, filters.to, filters.orderStatus, filters.customerState, filters.categoryName, grain,
  ]);
}

export function useTopProducts(filters: DashboardFilters, metric: RankingMetric, limit: number) {
  return useFetch<RankingData>(() => api.getTopProducts(filters, metric, limit), [
    filters.from, filters.to, filters.orderStatus, filters.customerState, filters.categoryName, metric, limit,
  ]);
}
