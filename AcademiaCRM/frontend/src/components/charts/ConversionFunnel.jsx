import React from 'react';
import { FunnelChart, Funnel, Cell, Tooltip, LabelList, ResponsiveContainer } from 'recharts';

const FUNNEL_COLORS = ['#3B82F6','#6366F1','#8B5CF6','#A78BFA','#10B981','#F59E0B'];

const CustomTooltip = ({ active, payload }) => {
  if (active && payload?.length) {
    const d = payload[0].payload;
    return (
      <div className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs shadow-xl">
        <div className="font-semibold text-slate-200">{d.name}</div>
        <div className="text-slate-400 mt-0.5">Count: <span className="text-white font-bold">{d.value}</span></div>
        {d.pct !== undefined && (
          <div className="text-slate-500 mt-0.5">Conversion: <span className="text-emerald-400 font-bold">{d.pct}%</span></div>
        )}
      </div>
    );
  }
  return null;
};

export default function ConversionFunnel({ leads }) {
  const stages = ['New Lead','Contacted','Meeting Scheduled','Proposal Sent','Negotiation','Closed Won'];
  const data = stages.map((stage, i) => ({
    name: stage,
    value: leads.filter((l) => l.leadStatus === stage).length,
    pct: i === 0 ? 100 : null,
  }));

  // Fill in conversion percentages
  const base = data[0]?.value || 1;
  data.forEach((d) => {
    if (d.pct === null) d.pct = Math.round((d.value / base) * 100);
  });

  return (
    <ResponsiveContainer width="100%" height={260}>
      <FunnelChart>
        <Tooltip content={<CustomTooltip />} />
        <Funnel dataKey="value" data={data} isAnimationActive>
          {data.map((entry, index) => (
            <Cell key={index} fill={FUNNEL_COLORS[index]} opacity={0.85} />
          ))}
          <LabelList
            position="right"
            fill="#94a3b8"
            stroke="none"
            dataKey="name"
            style={{ fontSize: 10 }}
          />
        </Funnel>
      </FunnelChart>
    </ResponsiveContainer>
  );
}
