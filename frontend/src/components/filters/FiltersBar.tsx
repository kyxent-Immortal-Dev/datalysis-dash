'use client';

import { DashboardFilters, TrendGrain } from '@/lib/types/api';
import { useMetaOptions } from '@/lib/hooks/useMetaOptions';

interface FiltersBarProps {
  filters: DashboardFilters;
  grain: TrendGrain;
  onFiltersChange: (f: Partial<DashboardFilters>) => void;
  onGrainChange: (g: TrendGrain) => void;
}

export function FiltersBar({ filters, grain, onFiltersChange, onGrainChange }: FiltersBarProps) {
  const meta = useMetaOptions();

  const setQuickRange = (days: number) => {
    const to = new Date();
    const from = new Date();
    from.setDate(from.getDate() - days);
    onFiltersChange({
      from: from.toISOString().split('T')[0],
      to: to.toISOString().split('T')[0],
    });
  };

  return (
    <div className="card mb-6">
      <div className="flex flex-col gap-3">
        {/* Row 1: Date range + quick buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-2 p-1 bg-surface rounded-xl border border-surface-border">
            <svg className="w-4 h-4 text-slate-500 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 9v7.5" />
            </svg>
            <input
              type="date"
              value={filters.from}
              onChange={(e) => onFiltersChange({ from: e.target.value })}
              className="bg-transparent text-sm text-slate-200 focus:outline-none px-2 py-1.5"
            />
            <span className="text-slate-600 text-xs">→</span>
            <input
              type="date"
              value={filters.to}
              onChange={(e) => onFiltersChange({ to: e.target.value })}
              className="bg-transparent text-sm text-slate-200 focus:outline-none px-2 py-1.5 mr-1"
            />
          </div>
          <div className="flex gap-1 flex-wrap">
            {[{ label: '7D', days: 7 }, { label: '30D', days: 30 }, { label: '90D', days: 90 }, { label: '1Y', days: 365 }].map(({ label, days }) => (
              <button
                key={label}
                onClick={() => setQuickRange(days)}
                className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-white hover:bg-surface-hover border border-surface-border transition-all"
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Row 2: Dimension filters */}
        <div className="flex gap-3 flex-wrap items-center">
          {/* Order status */}
          <select
            value={filters.orderStatus ?? ''}
            onChange={(e) => onFiltersChange({ orderStatus: e.target.value || undefined })}
            className="select text-sm min-w-[150px]"
            disabled={meta.loading}
          >
            <option value="">All Statuses</option>
            {meta.statuses.map((s) => (
              <option key={s} value={s}>
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </option>
            ))}
          </select>

          {/* Customer state */}
          <select
            value={filters.customerState ?? ''}
            onChange={(e) => onFiltersChange({ customerState: e.target.value || undefined })}
            className="select text-sm min-w-[150px]"
            disabled={meta.loading}
          >
            <option value="">All States</option>
            {meta.states.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>

          {/* Category — dynamic from API */}
          <select
            value={filters.categoryName ?? ''}
            onChange={(e) => onFiltersChange({ categoryName: e.target.value || undefined })}
            className="select text-sm min-w-[180px]"
            disabled={meta.loading}
          >
            <option value="">All Categories</option>
            {meta.categories.map((c) => (
              <option key={c} value={c}>
                {c.replace(/_/g, ' ')}
              </option>
            ))}
          </select>

          {/* Clear filters */}
          {(filters.orderStatus || filters.customerState || filters.categoryName) && (
            <button
              onClick={() => onFiltersChange({ orderStatus: undefined, customerState: undefined, categoryName: undefined })}
              className="text-xs text-accent-red hover:text-red-400 transition-colors underline"
            >
              Clear filters
            </button>
          )}

          {/* Grain toggle */}
          <div className="ml-auto flex items-center gap-1 p-1 bg-surface rounded-xl border border-surface-border">
            {(['day', 'week'] as TrendGrain[]).map((g) => (
              <button
                key={g}
                onClick={() => onGrainChange(g)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  grain === g ? 'bg-brand-500 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                {g.charAt(0).toUpperCase() + g.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Active filters badge row */}
        {(filters.orderStatus || filters.customerState || filters.categoryName) && (
          <div className="flex gap-2 flex-wrap pt-1">
            {filters.orderStatus && (
              <span className="badge bg-brand-500/10 text-brand-400 border border-brand-500/20">
                Status: {filters.orderStatus}
                <button onClick={() => onFiltersChange({ orderStatus: undefined })} className="ml-1 hover:text-white">×</button>
              </span>
            )}
            {filters.customerState && (
              <span className="badge bg-accent-purple/10 text-accent-purple border border-accent-purple/20">
                State: {filters.customerState}
                <button onClick={() => onFiltersChange({ customerState: undefined })} className="ml-1 hover:text-white">×</button>
              </span>
            )}
            {filters.categoryName && (
              <span className="badge bg-accent-yellow/10 text-accent-yellow border border-accent-yellow/20">
                Category: {filters.categoryName.replace(/_/g, ' ')}
                <button onClick={() => onFiltersChange({ categoryName: undefined })} className="ml-1 hover:text-white">×</button>
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
