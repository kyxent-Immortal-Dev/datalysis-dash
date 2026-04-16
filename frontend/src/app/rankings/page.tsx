'use client';

import { useState } from 'react';
import { FiltersBar } from '@/components/filters/FiltersBar';
import { ProductRankingList } from '@/components/cards/ProductRankingList';
import { ErrorCard } from '@/components/ui/states';
import { useTopProducts } from '@/lib/hooks/useDashboard';
import { getDefaultDateRange } from '@/lib/utils/format';
import { DashboardFilters, RankingMetric, TrendGrain } from '@/lib/types/api';

const defaults = getDefaultDateRange();

export default function RankingsPage() {
  const [filters, setFilters] = useState<DashboardFilters>({
    from: defaults.from,
    to: defaults.to,
  });
  const [grain, setGrain] = useState<TrendGrain>('day');
  const [metric, setMetric] = useState<RankingMetric>('revenue');
  const [limit, setLimit] = useState(10);

  const rankingState = useTopProducts(filters, metric, limit);

  const handleFiltersChange = (partial: Partial<DashboardFilters>) => {
    setFilters((prev) => ({ ...prev, ...partial }));
  };

  const items = rankingState.status === 'success' ? rankingState.data.items : undefined;
  const loading = rankingState.status === 'loading' || rankingState.status === 'idle';

  return (
    <div className="space-y-6 max-w-[1200px] mx-auto">
      {/* Page header */}
      <div className="animate-slide-up">
        <h2 className="text-xl font-bold text-white">
          Product <span className="text-gradient">Rankings</span>
        </h2>
        <p className="text-sm text-slate-500 mt-0.5">
          Top performing products by GMV or Revenue
        </p>
      </div>

      {/* Filters */}
      <div className="animate-slide-up" style={{ animationDelay: '50ms' }}>
        <FiltersBar
          filters={filters}
          grain={grain}
          onFiltersChange={handleFiltersChange}
          onGrainChange={setGrain}
        />
      </div>

      {/* Controls */}
      <div
        className="card flex flex-wrap items-center gap-4 animate-slide-up"
        style={{ animationDelay: '80ms' }}
      >
        {/* Metric toggle */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500 font-medium">Sort by:</span>
          <div className="flex gap-1 p-1 bg-surface rounded-xl border border-surface-border">
            {(['revenue', 'gmv'] as RankingMetric[]).map((m) => (
              <button
                key={m}
                onClick={() => setMetric(m)}
                className={`px-4 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wide transition-all ${
                  metric === m
                    ? 'bg-brand-500 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        {/* Limit selector */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500 font-medium">Show:</span>
          <div className="flex gap-1">
            {[5, 10, 20, 50].map((n) => (
              <button
                key={n}
                onClick={() => setLimit(n)}
                className={`w-9 h-8 rounded-lg text-xs font-semibold transition-all ${
                  limit === n
                    ? 'bg-surface-hover text-white border border-brand-500/40'
                    : 'text-slate-500 hover:text-slate-300 hover:bg-surface-hover'
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>

        {/* Result count badge */}
        {items && (
          <div className="ml-auto">
            <span className="badge bg-brand-500/10 text-brand-400 border border-brand-500/20">
              {items.length} products
            </span>
          </div>
        )}
      </div>

      {/* Error */}
      {rankingState.status === 'error' && (
        <ErrorCard message={rankingState.error} />
      )}

      {/* Ranking list */}
      <div className="animate-slide-up" style={{ animationDelay: '120ms' }}>
        <ProductRankingList items={items} metric={metric} loading={loading} />
      </div>
    </div>
  );
}
