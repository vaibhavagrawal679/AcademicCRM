import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts';

const months = ['Oct','Nov','Dec','Jan','Feb','Mar'];
const data = [
  { month: 'Oct', leads: 6  },
  { month: 'Nov', leads: 9  },
  { month: 'Dec', leads: 7  },
  { month: 'Jan', leads: 14 },
  { month: 'Feb', leads: 11 },
  { month: 'Mar', leads: 16 },
];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs shadow-xl">
        <div className="font-semibold text-slate-200">{label}</div>
        <div className="text-slate-400 mt-0.5">Leads: <span className="text-brand-300 font-bold">{payload[0].value}</span></div>
      </div>
    );
  }
  return null;
};

export default function MonthlyGrowthBar() {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} barSize={28} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
        <XAxis dataKey="month" tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(37,99,235,0.05)' }} />
        <Bar dataKey="leads" radius={[6, 6, 0, 0]}>
          {data.map((entry, index) => (
            <Cell
              key={index}
              fill={index === data.length - 1 ? '#2563EB' : '#1E40AF'}
              opacity={index === data.length - 1 ? 1 : 0.6}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
