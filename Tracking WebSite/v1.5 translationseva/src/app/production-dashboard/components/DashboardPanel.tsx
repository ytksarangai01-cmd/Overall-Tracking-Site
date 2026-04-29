'use client';
import React from 'react';
import { LanguageGroup } from '@/data/sampleData';
import { calcGlobalStats } from '@/utils/formulas';
import SummaryCards from './SummaryCards';
import GraphSection from './GraphSection';

interface DashboardPanelProps {
  groups: LanguageGroup[];
}

export default function DashboardPanel({ groups }: DashboardPanelProps) {
  const stats = calcGlobalStats(groups);

  return (
    <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
      {/* Panel Header */}
      <div className="px-5 py-3.5 border-b border-gray-100 bg-gradient-to-r from-blue-50 to-white flex items-center justify-between">
        <div>
          <h2 className="font-700 text-base text-gray-900">Production Dashboard</h2>
          <p className="text-xs text-gray-500 mt-0.5">Live metrics from current table data</p>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span className="text-xs text-gray-500 font-500">Live</span>
        </div>
      </div>

      <div className="p-5 flex flex-col gap-6">
        <SummaryCards stats={stats} />
        <GraphSection groups={groups} />
      </div>
    </div>
  );
}