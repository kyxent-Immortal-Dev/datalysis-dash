'use client';

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { TrendData } from '@/lib/types/api';
import { formatCurrency, formatCompact } from '@/lib/utils/format';
import { ChartSkeleton, EmptyState } from '@/components/ui/states';

interface RevenueTrendChartProps {
  data?: TrendData;
  loading?: boolean;
}

interface TooltipProps {
  active?: boolean;
  payload?: Array<{ name: string; value: number; color: string }>;
  label?: string;
}

function CustomTooltip({ active, payload, label }: TooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-surface-card border border-surface-border rounded-xl p-3 shadow-2xl">
      <p className="text-xs text-slate-400 mb-2">{label}</p>
      {payload.map((entry) => (
        <div key={entry.name} className="flex items-center gap-2 text-sm">
          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
          <span className="text-slate-400 capitalize">{entry.name}:</span>
          <span className="font-semibold text-white">
            {entry.name === 'orders'
              ? formatCompact(entry.value)
              : formatCurrency(entry.value, true)}
          </span>
        </div>
      ))}
    </div>
  );
}

export function RevenueTrendChart({ data, loading }: RevenueTrendChartProps) {
  if (loading) return <ChartSkeleton height={320} />;
  if (!data || data.points.length === 0) return <EmptyState />;

  return (
    <ResponsiveContainer width="100%" height={320}>
      <AreaChart data={data.points} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="gradRevenue" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="gradGmv" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#a78bfa" stopOpacity={0.2} />
            <stop offset="95%" stopColor="#a78bfa" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#252d3d" vertical={false} />
        <XAxis
          dataKey="period"
          tick={{ fill: '#64748b', fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          tickFormatter={(v: string) => v.slice(5)} // MM-DD
        />
        <YAxis
          yAxisId="revenue"
          tick={{ fill: '#64748b', fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          tickFormatter={(v: number) => formatCurrency(v, true)}
          width={60}
        />
        <YAxis
          yAxisId="orders"
          orientation="right"
          tick={{ fill: '#64748b', fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          tickFormatter={formatCompact}
          width={50}
        />
        <Tooltip content={<CustomTooltip />} />
        <Legend
          wrapperStyle={{ fontSize: '12px', paddingTop: '16px' }}
          formatter={(value: string) => (
            <span style={{ color: '#94a3b8', textTransform: 'capitalize' }}>{value}</span>
          )}
        />
        <Area
          yAxisId="revenue"
          type="monotone"
          dataKey="revenue"
          stroke="#0ea5e9"
          strokeWidth={2}
          fill="url(#gradRevenue)"
          dot={false}
          activeDot={{ r: 4, fill: '#0ea5e9', strokeWidth: 0 }}
        />
        <Area
          yAxisId="revenue"
          type="monotone"
          dataKey="gmv"
          stroke="#a78bfa"
          strokeWidth={2}
          fill="url(#gradGmv)"
          dot={false}
          activeDot={{ r: 4, fill: '#a78bfa', strokeWidth: 0 }}
          strokeDasharray="4 4"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
