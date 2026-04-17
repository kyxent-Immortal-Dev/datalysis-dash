'use client';

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { TrendData } from '@/lib/types/api';
import { formatCompact } from '@/lib/utils/format';
import { ChartSkeleton, EmptyState } from '@/components/ui/states';

interface OrdersChartProps {
  data?: TrendData;
  loading?: boolean;
}

interface TooltipProps {
  active?: boolean;
  payload?: Array<{ value: number }>;
  label?: string;
}

function CustomTooltip({ active, payload, label }: TooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-surface-card border border-surface-border rounded-xl p-3 shadow-2xl">
      <p className="text-xs text-slate-400 mb-1">{label}</p>
      <p className="text-sm font-bold text-white">{formatCompact(payload[0].value)} orders</p>
    </div>
  );
}

export function OrdersChart({ data, loading }: OrdersChartProps) {
  if (loading) return <ChartSkeleton height={200} />;
  if (!data || data.points.length === 0) return <EmptyState />;

  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={data.points} margin={{ top: 5, right: 5, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#252d3d" vertical={false} />
        <XAxis
          dataKey="period"
          tick={{ fill: '#64748b', fontSize: 10 }}
          axisLine={false}
          tickLine={false}
          tickFormatter={(v: string) => v.slice(5)}
        />
        <YAxis
          tick={{ fill: '#64748b', fontSize: 10 }}
          axisLine={false}
          tickLine={false}
          tickFormatter={formatCompact}
          width={40}
        />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
        <Bar dataKey="orders" fill="#10b981" radius={[3, 3, 0, 0]} maxBarSize={20} />
      </BarChart>
    </ResponsiveContainer>
  );
}
