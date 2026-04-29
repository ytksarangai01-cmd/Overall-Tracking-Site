'use client';
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { LanguageGroup } from '@/data/sampleData';
import { getBookProgressData } from '@/utils/formulas';

interface Props { groups: LanguageGroup[]; }

const LANG_COLORS: Record<string, string> = {
  Hindi: '#F97316',
  Marathi: '#8B5CF6',
  Bengali: '#10B981',
};

export default function BookProgressChart({ groups }: Props) {
  const data = getBookProgressData(groups);

  return (
    <ResponsiveContainer width="100%" height={180}>
      <BarChart data={data} margin={{ top: 4, right: 8, left: -20, bottom: 20 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis
          dataKey="name"
          tick={{ fontSize: 9, fill: '#6b7280' }}
          angle={-35}
          textAnchor="end"
          interval={0}
          height={50}
        />
        <YAxis tick={{ fontSize: 11, fill: '#6b7280' }} domain={[0, 100]} unit="%" />
        <Tooltip
          content={({ active, payload, label }) => {
            if (!active || !payload?.length) return null;
            const item = payload[0]?.payload as { language?: string };
            return (
              <div className="bg-white border border-gray-200 rounded-lg shadow-lg px-3 py-2 text-xs max-w-[160px]">
                <p className="font-600 text-gray-800 mb-1 break-words">{label}</p>
                <p className="text-gray-500">{item?.language}</p>
                <p className="text-gray-600">Final %: <span className="font-700">{payload[0]?.value}%</span></p>
              </div>
            );
          }}
        />
        <Bar dataKey="final" radius={[3, 3, 0, 0]} maxBarSize={18}>
          {data.map((entry) => (
            <Cell key={`book-bar-${entry.name}`} fill={LANG_COLORS[entry.language] || '#3B82F6'} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}