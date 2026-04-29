'use client';
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { LanguageGroup } from '@/data/sampleData';
import { getDesignerProductivity } from '@/utils/formulas';

interface Props { groups: LanguageGroup[]; }

export default function DesignerProductivityChart({ groups }: Props) {
  const data = getDesignerProductivity(groups).slice(0, 7);

  return (
    <ResponsiveContainer width="100%" height={180}>
      <BarChart data={data} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis
          dataKey="name"
          tick={{ fontSize: 10, fill: '#6b7280' }}
          tickFormatter={(v: string) => v.split(' ')[0]}
        />
        <YAxis tick={{ fontSize: 11, fill: '#6b7280' }} />
        <Tooltip
          content={({ active, payload, label }) => {
            if (!active || !payload?.length) return null;
            return (
              <div className="bg-white border border-gray-200 rounded-lg shadow-lg px-3 py-2 text-xs">
                <p className="font-600 text-gray-800 mb-1">{label}</p>
                {payload.map(p => (
                  <p key={`dp-tt-${p.dataKey}`} style={{ color: p.color }} className="font-500">
                    {p.dataKey === 'ph1' ? 'Ph.1' : 'Ph.2'}: {p.value?.toLocaleString()} pages
                  </p>
                ))}
              </div>
            );
          }}
        />
        <Legend iconSize={8} wrapperStyle={{ fontSize: '10px' }} formatter={(v) => v === 'ph1' ? 'Phase 1' : 'Phase 2'} />
        <Bar dataKey="ph1" fill="#3B82F6" radius={[4, 4, 0, 0]} maxBarSize={24} />
        <Bar dataKey="ph2" fill="#93C5FD" radius={[4, 4, 0, 0]} maxBarSize={24} />
      </BarChart>
    </ResponsiveContainer>
  );
}