'use client';

import { useState } from 'react';
import { FiltersBar } from '@/components/filters/FiltersBar';
import { KpiCard } from '@/components/cards/KpiCard';
import { RevenueTrendChart } from '@/components/charts/RevenueTrendChart';
import { OrdersChart } from '@/components/charts/OrdersChart';
import { ErrorCard } from '@/components/ui/states';
import { useKpis, useRevenueTrend } from '@/lib/hooks/useDashboard';
import { formatCurrency, formatNumber, formatPercent, getDefaultDateRange } from '@/lib/utils/format';
import { DashboardFilters, TrendGrain } from '@/lib/types/api';

const defaults = getDefaultDateRange();

export default function OverviewPage() {
  const [filters, setFilters] = useState<DashboardFilters>({ from: defaults.from, to: defaults.to });
  const [grain, setGrain] = useState<TrendGrain>('day');

  const kpisState  = useKpis(filters);
  const trendState = useRevenueTrend(filters, grain);

  const handleFiltersChange = (partial: Partial<DashboardFilters>) =>
    setFilters((prev) => ({ ...prev, ...partial }));

  const kpis        = kpisState.status  === 'success' ? kpisState.data  : null;
  const trend       = trendState.status === 'success' ? trendState.data  : undefined;
  const kpiLoading  = kpisState.status  === 'loading' || kpisState.status  === 'idle';
  const trendLoading = trendState.status === 'loading' || trendState.status === 'idle';

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto">
      {/* Header */}
      <div className="animate-slide-up">
        <h2 className="text-xl font-bold text-white">
          Sales <span className="text-gradient">Overview</span>
        </h2>
        <p className="text-sm text-slate-500 mt-0.5">
          Brazilian e-commerce · Olist dataset · ≈100K orders
        </p>
      </div>

      {/* Filters */}
      <div className="animate-slide-up" style={{ animationDelay: '50ms' }}>
        <FiltersBar filters={filters} grain={grain} onFiltersChange={handleFiltersChange} onGrainChange={setGrain} />
      </div>

      {/* Errors */}
      {kpisState.status === 'error' && <ErrorCard message={kpisState.error} />}

      {/* KPI Cards grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 animate-slide-up" style={{ animationDelay: '100ms' }}>
        <KpiCard
          title="GMV"
          value={kpis ? formatCurrency(kpis.gmv, true) : '—'}
          subtitle="Gross Merchandise Value · Σ item_price"
          accent="purple"
          loading={kpiLoading}
          icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2.25 18.75a60.07 60.07 0 0115.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 013 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 00-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 01-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 003 15h-.75M15 10.5a3 3 0 11-6 0 3 3 0 016 0zm3 0h.008v.008H18V10.5zm-12 0h.008v.008H6V10.5z" /></svg>}
        />
        <KpiCard
          title="Revenue (Paid)"
          value={kpis ? formatCurrency(kpis.revenue, true) : '—'}
          subtitle="Σ payment_value_allocated"
          accent="blue"
          loading={kpiLoading}
          icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33" /></svg>}
        />
        <KpiCard
          title="Total Orders"
          value={kpis ? formatNumber(kpis.totalOrders) : '—'}
          subtitle="COUNT(DISTINCT order_id)"
          accent="green"
          loading={kpiLoading}
          icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007zM8.625 10.5a.375.375 0 11-.75 0 .375.375 0 01.75 0zm7.5 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" /></svg>}
        />
        <KpiCard
          title="AOV"
          value={kpis ? formatCurrency(kpis.aov, true) : '—'}
          subtitle="Revenue ÷ Orders"
          accent="yellow"
          loading={kpiLoading}
          icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7.5 14.25v2.25m3-4.5v4.5m3-6.75v6.75m3-9v9M6 20.25h12A2.25 2.25 0 0020.25 18V6A2.25 2.25 0 0018 3.75H6A2.25 2.25 0 003.75 6v12A2.25 2.25 0 006 20.25z" /></svg>}
        />
        <KpiCard
          title="Items per Order"
          value={kpis ? kpis.itemsPerOrder.toFixed(2) : '—'}
          subtitle="COUNT(items) ÷ Orders"
          accent="blue"
          loading={kpiLoading}
          icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3.75 12h16.5m-16.5 3.75h16.5M3.75 19.5h16.5M5.625 4.5h12.75a1.875 1.875 0 010 3.75H5.625a1.875 1.875 0 010-3.75z" /></svg>}
        />
        <KpiCard
          title="Cancellation Rate"
          value={kpis ? formatPercent(kpis.cancellationRate) : '—'}
          subtitle="Canceled ÷ Total orders"
          accent={kpis && kpis.cancellationRate > 0.05 ? 'red' : 'green'}
          loading={kpiLoading}
          icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.75 9.75l4.5 4.5m0-4.5l-4.5 4.5M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
        />
        <KpiCard
          title="On-Time Delivery"
          value={kpis ? formatPercent(kpis.onTimeDeliveryRate) : '—'}
          subtitle="Delivered ≤ estimated date"
          accent={kpis && kpis.onTimeDeliveryRate >= 0.9 ? 'green' : 'yellow'}
          loading={kpiLoading}
          icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 00-10.026 0 1.106 1.106 0 00-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12" /></svg>}
        />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 animate-slide-up" style={{ animationDelay: '150ms' }}>
        {/* Revenue Trend — takes 2/3 */}
        <div className="card xl:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-base font-semibold text-white">Revenue Trend</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Revenue vs GMV · {grain === 'day' ? 'Daily' : 'Weekly'}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-brand-400" /><span className="text-xs text-slate-500">Revenue</span></div>
              <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-accent-purple" /><span className="text-xs text-slate-500">GMV</span></div>
            </div>
          </div>
          <RevenueTrendChart data={trend} loading={trendLoading} />
        </div>

        {/* Orders bar chart — takes 1/3 */}
        <div className="card">
          <div className="mb-6">
            <h3 className="text-base font-semibold text-white">Orders Volume</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Orders per {grain === 'day' ? 'day' : 'week'}
            </p>
          </div>
          <OrdersChart data={trend} loading={trendLoading} />

          {/* Summary stats below chart */}
          {kpis && !kpiLoading && (
            <div className="mt-4 pt-4 border-t border-surface-border grid grid-cols-2 gap-3">
              <div>
                <p className="text-xs text-slate-500">Total Orders</p>
                <p className="text-lg font-bold text-white">{formatNumber(kpis.totalOrders)}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Avg/day</p>
                <p className="text-lg font-bold text-white">
                  {trend && trend.points.length > 0
                    ? formatNumber(Math.round(kpis.totalOrders / trend.points.length))
                    : '—'}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
