'use client';

import { ProductRankingItem, RankingMetric } from '@/lib/types/api';
import { formatCurrency, formatNumber } from '@/lib/utils/format';
import { ChartSkeleton, EmptyState } from '@/components/ui/states';

interface ProductRankingListProps {
  items?: ProductRankingItem[];
  metric: RankingMetric;
  loading?: boolean;
}

const MEDAL_COLORS = ['text-accent-yellow', 'text-slate-400', 'text-amber-600'];
const MEDALS = ['🥇', '🥈', '🥉'];

export function ProductRankingList({ items, metric, loading }: ProductRankingListProps) {
  if (loading) return <ChartSkeleton height={400} />;
  if (!items || items.length === 0) return <EmptyState />;

  const maxValue = Math.max(...items.map((p) => (metric === 'gmv' ? p.gmv : p.revenue)));

  return (
    <div className="space-y-2">
      {items.map((product, idx) => {
        const value = metric === 'gmv' ? product.gmv : product.revenue;
        const barWidth = maxValue > 0 ? (value / maxValue) * 100 : 0;

        return (
          <div
            key={product.productId}
            className="group relative bg-surface rounded-xl border border-surface-border hover:border-brand-500/30 hover:bg-surface-hover transition-all duration-200 p-4"
          >
            {/* Progress bar background */}
            <div
              className="absolute inset-0 rounded-xl bg-brand-500/5 transition-all duration-500"
              style={{ width: `${barWidth}%` }}
            />

            <div className="relative flex items-center gap-3">
              {/* Rank */}
              <div className="w-8 flex-shrink-0 text-center">
                {idx < 3 ? (
                  <span className="text-lg leading-none">{MEDALS[idx]}</span>
                ) : (
                  <span className={`text-sm font-bold ${MEDAL_COLORS[2] ?? 'text-slate-500'}`}>
                    #{product.rank}
                  </span>
                )}
              </div>

              {/* Category icon */}
              <div className="w-9 h-9 rounded-lg bg-brand-500/10 border border-brand-500/20 flex items-center justify-center flex-shrink-0">
                <svg className="w-4 h-4 text-brand-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z" />
                </svg>
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-200 truncate capitalize">
                  {product.categoryName.replace(/_/g, ' ')}
                </p>
                <p className="text-[10px] text-slate-600 font-mono truncate">
                  {product.productId.slice(0, 16)}…
                </p>
              </div>

              {/* Stats - responsive: hide some on small screens */}
              <div className="hidden sm:flex items-center gap-4 text-right">
                <div className="min-w-[60px]">
                  <p className="text-xs text-slate-500">Orders</p>
                  <p className="text-sm font-semibold text-slate-200">{formatNumber(product.orders)}</p>
                </div>
                <div className="hidden md:block min-w-[60px]">
                  <p className="text-xs text-slate-500">Items</p>
                  <p className="text-sm font-semibold text-slate-200">{formatNumber(product.items)}</p>
                </div>
              </div>

              {/* Primary metric */}
              <div className="min-w-[90px] text-right flex-shrink-0">
                <p className="text-xs text-slate-500 uppercase tracking-wide">{metric}</p>
                <p className="text-sm font-bold text-white">{formatCurrency(value, true)}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
