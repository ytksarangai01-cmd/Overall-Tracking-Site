'use client';
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { LanguageGroup } from '@/data/sampleData';
import { getPendingComparison } from '@/utils/formulas';

interface Props { groups: LanguageGroup[]; }

export default function PendingComparisonChart({ groups }: Props) {
  const data = getPendingComparison(groups);

  return (
    <ResponsiveContainer width="100%" height={180}>
      <BarChart data={data} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis dataKey="language" tick={{ fontSize: 12, fill: '#6b7280' }} />
        <YAxis tick={{ fontSize: 11, fill: '#6b7280' }} />
        <Tooltip
          content={({ active, payload, label }) => {
            if (!active || !payload?.length) return null;
            return (
              <div className="bg-white border border-gray-200 rounded-lg shadow-lg px-3 py-2 text-xs">
                <p className="font-600 text-gray-800 mb-1">{label}</p>
                {payload.map(p => (
                  <p key={`pc-tt-${p.dataKey}`} style={{ color: p.color }} className="font-500">
                    {p.dataKey === 'completed' ? 'Completed' : 'Pending'}: {p.value?.toLocaleString()} pages
                  </p>
                ))}
              </div>
            );
          }}
        />
        <Legend iconSize={8} wrapperStyle={{ fontSize: '10px' }} />
        <Bar dataKey="completed" fill="#10B981" radius={[4, 4, 0, 0]} maxBarSize={50} name="Completed" />
        <Bar dataKey="pending" fill="#F87171" radius={[4, 4, 0, 0]} maxBarSize={50} name="Pending" />
      </BarChart>
    </ResponsiveContainer>
  );
}