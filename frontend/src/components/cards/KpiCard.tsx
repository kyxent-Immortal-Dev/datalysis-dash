'use client';

import { ReactNode } from 'react';

interface KpiCardProps {
  title: string;
  value: string;
  subtitle?: string;
  icon: ReactNode;
  trend?: {
    value: string;
    positive: boolean;
    label?: string;
  };
  accent?: 'blue' | 'green' | 'red' | 'yellow' | 'purple';
  loading?: boolean;
}

const accentMap = {
  blue: {
    icon: 'bg-brand-500/10 text-brand-400',
    glow: 'hover:border-brand-500/30',
    dot: 'bg-brand-400',
  },
  green: {
    icon: 'bg-accent-green/10 text-accent-green',
    glow: 'hover:border-accent-green/30',
    dot: 'bg-accent-green',
  },
  red: {
    icon: 'bg-accent-red/10 text-accent-red',
    glow: 'hover:border-accent-red/30',
    dot: 'bg-accent-red',
  },
  yellow: {
    icon: 'bg-accent-yellow/10 text-accent-yellow',
    glow: 'hover:border-accent-yellow/30',
    dot: 'bg-accent-yellow',
  },
  purple: {
    icon: 'bg-accent-purple/10 text-accent-purple',
    glow: 'hover:border-accent-purple/30',
    dot: 'bg-accent-purple',
  },
};

export function KpiCard({
  title,
  value,
  subtitle,
  icon,
  trend,
  accent = 'blue',
  loading = false,
}: KpiCardProps) {
  const colors = accentMap[accent];

  return (
    <div
      className={`card group transition-all duration-300 ${colors.glow} hover:bg-surface-hover cursor-default`}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${colors.icon}`}>
          {icon}
        </div>
        {trend && !loading && (
          <span
            className={`badge text-xs ${
              trend.positive
                ? 'bg-accent-green/10 text-accent-green'
                : 'bg-accent-red/10 text-accent-red'
            }`}
          >
            {trend.positive ? '↑' : '↓'} {trend.value}
          </span>
        )}
      </div>

      {/* Value */}
      {loading ? (
        <div className="space-y-2">
          <div className="h-8 w-3/4 bg-surface-hover rounded-lg animate-pulse" />
          <div className="h-4 w-1/2 bg-surface-hover rounded animate-pulse" />
        </div>
      ) : (
        <>
          <p className="text-2xl font-bold text-white tracking-tight">{value}</p>
          <p className="text-xs text-slate-500 mt-1 font-medium uppercase tracking-wide">
            {title}
          </p>
          {subtitle && (
            <p className="text-xs text-slate-600 mt-0.5">{subtitle}</p>
          )}
          {trend?.label && (
            <p className="text-xs text-slate-600 mt-1">{trend.label}</p>
          )}
        </>
      )}

      {/* Bottom accent bar */}
      <div className={`mt-4 h-0.5 w-8 rounded-full ${colors.dot} opacity-40 group-hover:opacity-70 group-hover:w-full transition-all duration-500`} />
    </div>
  );
}
