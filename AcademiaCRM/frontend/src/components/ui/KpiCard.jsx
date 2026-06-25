import React from 'react';
import clsx from 'clsx';
import { TrendingUp, TrendingDown } from 'lucide-react';

/**
 * KPI summary card for the dashboard.
 * @param {string} title
 * @param {string|number} value
 * @param {React.ReactNode} icon
 * @param {string} color - Tailwind color name (brand, emerald, violet, amber, rose)
 * @param {string} trend - e.g. "+12% this month"
 * @param {boolean} trendUp - if true shows green up arrow, else red down
 * @param {string} subtitle
 */
export default function KpiCard({ title, value, icon, color = 'brand', trend, trendUp, subtitle }) {
  const colors = {
    brand:   { ring: 'ring-brand-500/20',   bg: 'bg-brand-500/10',   text: 'text-brand-400',   glow: 'shadow-brand-500/10' },
    emerald: { ring: 'ring-emerald-500/20', bg: 'bg-emerald-500/10', text: 'text-emerald-400', glow: 'shadow-emerald-500/10' },
    violet:  { ring: 'ring-violet-500/20',  bg: 'bg-violet-500/10',  text: 'text-violet-400',  glow: 'shadow-violet-500/10' },
    amber:   { ring: 'ring-amber-500/20',   bg: 'bg-amber-500/10',   text: 'text-amber-400',   glow: 'shadow-amber-500/10' },
    rose:    { ring: 'ring-rose-500/20',    bg: 'bg-rose-500/10',    text: 'text-rose-400',    glow: 'shadow-rose-500/10' },
    cyan:    { ring: 'ring-cyan-500/20',    bg: 'bg-cyan-500/10',    text: 'text-cyan-400',    glow: 'shadow-cyan-500/10' },
  };
  const c = colors[color] || colors.brand;

  return (
    <div className={clsx('kpi-card ring-1', c.ring, 'shadow-lg', c.glow)}>
      {/* Header row */}
      <div className="flex items-start justify-between">
        <div className={clsx('p-2.5 rounded-xl', c.bg)}>
          <div className={clsx('w-5 h-5', c.text)}>{icon}</div>
        </div>
        {trend && (
          <div className={clsx(
            'flex items-center gap-1 text-[11px] font-semibold px-2 py-1 rounded-full',
            trendUp ? 'text-emerald-400 bg-emerald-500/10' : 'text-rose-400 bg-rose-500/10'
          )}>
            {trendUp ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            {trend}
          </div>
        )}
      </div>

      {/* Value */}
      <div>
        <div className="text-2xl font-bold text-slate-100 tracking-tight">{value}</div>
        <div className="text-xs font-medium text-slate-400 mt-0.5">{title}</div>
        {subtitle && <div className="text-[11px] text-slate-500 mt-1">{subtitle}</div>}
      </div>
    </div>
  );
}
