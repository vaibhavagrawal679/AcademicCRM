import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';

const data = [
  { name: 'Rahul',   leads: 4, closed: 2, revenue: 760000 },
  { name: 'Priya',   leads: 3, closed: 1, revenue: 480000 },
  { name: 'Arjun',   leads: 3, closed: 0, revenue: 0 },
  { name: 'Meera',   leads: 2, closed: 0, revenue: 0 },
  { name: 'Karthik', leads: 2, closed: 0, revenue: 0 },
];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs shadow-xl">
        <div className="font-semibold text-slate-200 mb-1">{label}</div>
        {payload.map((p, i) => (
          <div key={i} className="text-slate-400">
            {p.name}: <span className="font-bold" style={{ color: p.fill }}>{p.value}</span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export default function SalesPerformanceBar() {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} barSize={16} barGap={4} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
        <XAxis dataKey="name" tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(37,99,235,0.05)' }} />
        <Legend
          iconType="circle"
          iconSize={8}
          formatter={(v) => <span style={{ color: '#94a3b8', fontSize: 11 }}>{v}</span>}
        />
        <Bar dataKey="leads"  name="Total Leads"   fill="#2563EB" radius={[4,4,0,0]} opacity={0.9} />
        <Bar dataKey="closed" name="Closed Deals"  fill="#10B981" radius={[4,4,0,0]} opacity={0.9} />
      </BarChart>
    </ResponsiveContainer>
  );
}
