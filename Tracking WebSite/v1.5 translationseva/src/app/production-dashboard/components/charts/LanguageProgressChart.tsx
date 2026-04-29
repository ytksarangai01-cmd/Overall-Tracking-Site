'use client';
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { LanguageGroup } from '@/data/sampleData';
import { getLanguageProgress } from '@/utils/formulas';

const COLORS = ['#F97316', '#8B5CF6', '#10B981'];

interface Props { groups: LanguageGroup[]; }

export default function LanguageProgressChart({ groups }: Props) {
  const data = getLanguageProgress(groups);

  return (
    <ResponsiveContainer width="100%" height={180}>
      <BarChart data={data} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis dataKey="language" tick={{ fontSize: 12, fill: '#6b7280' }} />
        <YAxis tick={{ fontSize: 11, fill: '#6b7280' }} domain={[0, 100]} unit="%" />
        <Tooltip
          content={({ active, payload, label }) => {
            if (!active || !payload?.length) return null;
            return (
              <div className="bg-white border border-gray-200 rounded-lg shadow-lg px-3 py-2 text-xs">
                <p className="font-600 text-gray-800 mb-1">{label}</p>
                <p className="text-gray-600">Completion: <span className="font-700 text-blue-600">{payload[0]?.value}%</span></p>
              </div>
            );
          }}
        />
        <Bar dataKey="percent" radius={[4, 4, 0, 0]} maxBarSize={60}>
          {data.map((entry, index) => (
            <Cell key={`lang-bar-${entry.language}`} fill={COLORS[index % COLORS.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}