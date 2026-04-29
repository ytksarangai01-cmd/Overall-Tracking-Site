'use client';
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, Legend } from 'recharts';
import { getCheckerWorkload } from '@/utils/formulas';
import { LanguageGroup } from '@/data/sampleData';

const COLORS = ['#3B82F6', '#60A5FA', '#93C5FD', '#BFDBFE', '#1D4ED8', '#2563EB'];

interface CheckerWorkloadChartProps {
  groups: LanguageGroup[];
}

export default function CheckerWorkloadChart({ groups }: CheckerWorkloadChartProps) {
  const data = getCheckerWorkload(groups);

  if (data.length === 0) {
    return <div className="flex items-center justify-center h-32 text-gray-400 text-sm">No checker data available</div>;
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
        />
        <YAxis tick={{ fontSize: 10, fill: '#6b7280' }} />
        <Tooltip
          contentStyle={{ fontSize: 11, borderRadius: 8, border: '1px solid #e5e7eb' }}
          formatter={(value: number, name: string) => [value, name === 'pages' ? 'Pages Checked' : name === 'completed' ? 'Completed Books' : name]}
        />
        <Legend wrapperStyle={{ fontSize: 10, paddingTop: 8 }} />
        <Bar dataKey="pages" name="Pages Checked" radius={[4, 4, 0, 0]}>
          {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
        </Bar>
        <Bar dataKey="completed" name="Completed Books" fill="#10B981" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
