'use client';
import React from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { LanguageGroup } from '@/data/sampleData';
import { calcGroupStats } from '@/utils/formulas';

const COLORS = ['#F97316', '#8B5CF6', '#10B981'];

interface Props { groups: LanguageGroup[]; }

export default function CompletionPieChart({ groups }: Props) {
  const data = groups.map(g => {
    const stats = calcGroupStats(g.rows);
    return { name: g.language, value: stats.completedPages };
  });

  return (
    <ResponsiveContainer width="100%" height={180}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={45}
          outerRadius={72}
          paddingAngle={3}
          dataKey="value"
        >
          {data.map((entry, index) => (
            <Cell key={`pie-cell-${entry.name}`} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip
          content={({ active, payload }) => {
            if (!active || !payload?.length) return null;
            return (
              <div className="bg-white border border-gray-200 rounded-lg shadow-lg px-3 py-2 text-xs">
                <p className="font-600 text-gray-800">{payload[0]?.name}</p>
                <p className="text-gray-600">Completed: <span className="font-700">{payload[0]?.value?.toLocaleString()} pages</span></p>
              </div>
            );
          }}
        />
        <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '11px' }} />
      </PieChart>
    </ResponsiveContainer>
  );
}