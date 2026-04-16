'use client';

import { DashboardFilters, TrendGrain } from '@/lib/types/api';

interface FiltersBarProps {
  filters: DashboardFilters;
  grain: TrendGrain;
  onFiltersChange: (f: Partial<DashboardFilters>) => void;
  onGrainChange: (g: TrendGrain) => void;
}

const ORDER_STATUSES = [
  { value: '', label: 'All Statuses' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'canceled', label: 'Canceled' },
  { value: 'processing', label: 'Processing' },
  { value: 'invoiced', label: 'Invoiced' },
  { value: 'unavailable', label: 'Unavailable' },
];

const CUSTOMER_STATES = [
  { value: '', label: 'All States' },
  { value: 'SP', label: 'São Paulo' },
  { value: 'RJ', label: 'Rio de Janeiro' },
  { value: 'MG', label: 'Minas Gerais' },
  { value: 'RS', label: 'Rio Grande do Sul' },
  { value: 'PR', label: 'Paraná' },
  { value: 'SC', label: 'Santa Catarina' },
  { value: 'BA', label: 'Bahia' },
  { value: 'GO', label: 'Goiás' },
  { value: 'DF', label: 'Distrito Federal' },
  { value: 'ES', label: 'Espírito Santo' },
];

export function FiltersBar({ filters, grain, onFiltersChange, onGrainChange }: FiltersBarProps) {
  return (
    <div className="card mb-6">
      <div className="flex flex-col gap-3">
        {/* Row 1: Date range */}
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

          {/* Quick ranges */}
          <div className="flex gap-1">
            {[
              { label: '7D', days: 7 },
              { label: '30D', days: 30 },
              { label: '90D', days: 90 },
              { label: '1Y', days: 365 },
            ].map(({ label, days }) => (
              <button
                key={label}
                onClick={() => {
                  const to = new Date();
                  const from = new Date();
                  from.setDate(from.getDate() - days);
                  onFiltersChange({
                    from: from.toISOString().split('T')[0],
                    to: to.toISOString().split('T')[0],
                  });
                }}
                className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-white hover:bg-surface-hover border border-surface-border transition-all"
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Row 2: Dimension filters */}
        <div className="flex gap-3 flex-wrap items-center">
          <select
            value={filters.orderStatus ?? ''}
            onChange={(e) => onFiltersChange({ orderStatus: e.target.value || undefined })}
            className="select text-sm min-w-[160px]"
          >
            {ORDER_STATUSES.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>

          <select
            value={filters.customerState ?? ''}
            onChange={(e) => onFiltersChange({ customerState: e.target.value || undefined })}
            className="select text-sm min-w-[160px]"
          >
            {CUSTOMER_STATES.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>

          {/* Grain toggle (for trend chart) */}
          <div className="ml-auto flex items-center gap-1 p-1 bg-surface rounded-xl border border-surface-border">
            {(['day', 'week'] as TrendGrain[]).map((g) => (
              <button
                key={g}
                onClick={() => onGrainChange(g)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  grain === g
                    ? 'bg-brand-500 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {g.charAt(0).toUpperCase() + g.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
