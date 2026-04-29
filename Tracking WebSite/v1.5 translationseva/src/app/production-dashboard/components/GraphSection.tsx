'use client';
import React, { useMemo, useState } from 'react';
import { LanguageGroup } from '@/data/sampleData';
import CompletionPieChart from './charts/CompletionPieChart';
import TranslatorWorkloadChart from './charts/TranslatorWorkloadChart';
import DesignerProductivityChart from './charts/DesignerProductivityChart';
import PendingComparisonChart from './charts/PendingComparisonChart';
import BookProgressChart from './charts/BookProgressChart';
import CheckerWorkloadChart from './charts/CheckerWorkloadChart';
import ProofReaderChart from './charts/ProofReaderChart';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { getStageProgressByLanguage, StageField } from '@/utils/formulas';

interface GraphSectionProps {
  groups: LanguageGroup[];
}

type TabId = 'translation' | 'checking' | 'indesignPh1' | 'indesignPh2' | 'finalProofreading' | 'finalIndesign';

const TABS: { id: TabId; label: string; color: string }[] = [
  { id: 'translation', label: 'Translation', color: 'text-violet-700 border-violet-300 bg-violet-50' },
  { id: 'checking', label: 'Checking', color: 'text-blue-700 border-blue-300 bg-blue-50' },
  { id: 'indesignPh1', label: 'InDesign Phase 1', color: 'text-cyan-700 border-cyan-300 bg-cyan-50' },
  { id: 'indesignPh2', label: 'InDesign Phase 2', color: 'text-indigo-700 border-indigo-300 bg-indigo-50' },
  { id: 'finalProofreading', label: 'Final Proof Reading', color: 'text-pink-700 border-pink-300 bg-pink-50' },
  { id: 'finalIndesign', label: 'Final InDesign', color: 'text-emerald-700 border-emerald-300 bg-emerald-50' },
];

const STAGE_FIELD_MAP: Record<TabId, StageField> = {
  translation: 'translationDone',
  checking: 'checkingPhase',
  indesignPh1: 'indesignPh1',
  indesignPh2: 'indesignPh2',
  finalProofreading: 'finalProofreading',
  finalIndesign: 'finalIndesignUpdate',
};

function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl p-4 shadow-sm border border-sky-100 bg-gradient-to-b from-white to-sky-50/40">
      <h3 className="text-sm font-600 text-slate-700 mb-3">{title}</h3>
      {children}
    </div>
  );
}

function StageProgressChart({ groups, field }: { groups: LanguageGroup[]; field: StageField }) {
  const data = getStageProgressByLanguage(groups, field);

  if (data.length === 0) {
    return <div className="flex items-center justify-center h-36 text-gray-400 text-sm">No data available</div>;
  }

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis dataKey="language" tick={{ fontSize: 11, fill: '#6b7280' }} />
        <YAxis tick={{ fontSize: 10, fill: '#6b7280' }} />
        <Tooltip
          content={({ active, payload, label }) => {
            if (!active || !payload?.length) return null;
            const item = payload[0]?.payload as { totalPages?: number; completedPages?: number; pendingPages?: number; percent?: number };
            return (
              <div className="bg-white border border-gray-200 rounded-lg shadow-lg px-3 py-2 text-xs">
                <p className="font-600 text-gray-800 mb-1">{label}</p>
                <p className="text-gray-600">Total Pages: <span className="font-700">{Number(item?.totalPages || 0).toLocaleString()}</span></p>
                <p className="text-emerald-700">Completed Pages: <span className="font-700">{Number(item?.completedPages || 0).toLocaleString()}</span></p>
                <p className="text-rose-600">Pending Pages: <span className="font-700">{Number(item?.pendingPages || 0).toLocaleString()}</span></p>
                <p className="text-gray-600">Completion: <span className="font-700 text-indigo-600">{item?.percent || 0}%</span></p>
              </div>
            );
          }}
        />
        <Legend iconSize={8} wrapperStyle={{ fontSize: '10px' }} />
        <Bar dataKey="completedPages" stackId="stage" fill="#10B981" radius={[4, 4, 0, 0]} maxBarSize={56} name="Completed Pages" />
        <Bar dataKey="pendingPages" stackId="stage" fill="#F87171" radius={[4, 4, 0, 0]} maxBarSize={56} name="Pending Pages" />
      </BarChart>
    </ResponsiveContainer>
  );
}

export default function GraphSection({ groups }: GraphSectionProps) {
  const [activeTab, setActiveTab] = useState<TabId>('translation');
  const [selectedLanguage, setSelectedLanguage] = useState<string>('all');

  const languages = useMemo(
    () => Array.from(new Set(groups.map(g => g.language))).sort((a, b) => a.localeCompare(b)),
    [groups]
  );

  const visibleGroups = useMemo(
    () => (selectedLanguage === 'all' ? groups : groups.filter(g => g.language === selectedLanguage)),
    [groups, selectedLanguage]
  );

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex gap-1 overflow-x-auto">
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 text-xs font-600 whitespace-nowrap transition-colors border rounded-lg ${
                activeTab === tab.id ? `${tab.color}` : 'text-slate-500 border-slate-200 bg-white hover:text-cyan-700 hover:border-cyan-200 hover:bg-cyan-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <select
            value={activeTab}
            onChange={e => setActiveTab(e.target.value as TabId)}
            className="select-soft"
            aria-label="Select stage"
          >
            {TABS.map(tab => (
              <option key={`tab-opt-${tab.id}`} value={tab.id}>{tab.label}</option>
            ))}
          </select>
          <select
            value={selectedLanguage}
            onChange={e => setSelectedLanguage(e.target.value)}
            className="select-soft"
            aria-label="Select language for graph"
          >
            <option value="all">All Languages</option>
            {languages.map(language => (
              <option key={`lang-opt-${language}`} value={language}>{language}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ChartCard title={`${TABS.find(tab => tab.id === activeTab)?.label || 'Stage'} Completed vs Pending By Language`}>
          <StageProgressChart groups={visibleGroups} field={STAGE_FIELD_MAP[activeTab]} />
        </ChartCard>

        {activeTab === 'translation' && (
          <ChartCard title="Translator Workload">
            <TranslatorWorkloadChart groups={visibleGroups} />
          </ChartCard>
        )}

        {activeTab === 'checking' && (
          <ChartCard title="Checker Workload">
            <CheckerWorkloadChart groups={visibleGroups} />
          </ChartCard>
        )}

        {(activeTab === 'indesignPh1' || activeTab === 'indesignPh2') && (
          <ChartCard title="Designer Productivity">
            <DesignerProductivityChart groups={visibleGroups} />
          </ChartCard>
        )}

        {activeTab === 'finalProofreading' && (
          <ChartCard title="Proof Reader Workload">
            <ProofReaderChart groups={visibleGroups} />
          </ChartCard>
        )}

        {activeTab === 'finalIndesign' && (
          <ChartCard title="Final Completion Overview">
            <CompletionPieChart groups={visibleGroups} />
          </ChartCard>
        )}

        <ChartCard title="Pending vs Completed">
          <PendingComparisonChart groups={visibleGroups} />
        </ChartCard>

        <ChartCard title="Book Progress (Final %)">
          <BookProgressChart groups={visibleGroups} />
        </ChartCard>

      </div>
    </div>
  );
}
