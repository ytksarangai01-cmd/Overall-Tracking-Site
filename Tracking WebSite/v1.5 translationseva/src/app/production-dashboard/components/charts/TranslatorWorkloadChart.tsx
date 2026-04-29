'use client';
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, Cell } from 'recharts';
import { LanguageGroup } from '@/data/sampleData';
import { getTranslatorWorkload } from '@/utils/formulas';

const COLORS = ['#8B5CF6', '#A78BFA', '#C4B5FD', '#7C3AED', '#6D28D9', '#5B21B6', '#4C1D95', '#DDD6FE'];

interface Props { groups: LanguageGroup[]; }

export default function TranslatorWorkloadChart({ groups }: Props) {
  const data = getTranslatorWorkload(groups).slice(0, 8);

  if (data.length === 0) {
    return <div className="flex items-center justify-center h-32 text-gray-400 text-sm">No translator data available</div>;
  }

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 40 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis
          dataKey="name"
          tick={{ fontSize: 10, fill: '#6b7280' }}
          angle={-35}
          textAnchor="end"
          interval={0}
          tickFormatter={(v: string) => v.split(' ')[0]}
        />
        <YAxis tick={{ fontSize: 10, fill: '#6b7280' }} />
        <Tooltip
          contentStyle={{ fontSize: 11, borderRadius: 8, border: '1px solid #e5e7eb' }}
          content={({ active, payload, label }) => {
            if (!active || !payload?.length) return null;
            const d = payload[0]?.payload as { books?: number; completed?: number };
            return (
              <div className="bg-white border border-gray-200 rounded-lg shadow-lg px-3 py-2 text-xs">
                <p className="font-600 text-gray-800 mb-1">{label}</p>
                <p className="text-gray-600">Pages Translated: <span className="font-700 text-violet-600">{payload[0]?.value?.toLocaleString()}</span></p>
                <p className="text-gray-600">Total Books: <span className="font-700">{d?.books}</span></p>
                <p className="text-gray-600">Completed: <span className="font-700 text-emerald-600">{d?.completed}</span></p>
              </div>
            );
          }}
        />
        <Legend wrapperStyle={{ fontSize: 10, paddingTop: 8 }} />
        <Bar dataKey="pages" name="Pages Translated" radius={[4, 4, 0, 0]}>
          {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
        </Bar>
        <Bar dataKey="completed" name="Completed Books" fill="#10B981" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}