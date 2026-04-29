'use client';
import React from 'react';
import type { GroupStats } from '@/utils/formulas';

interface GroupFooterProps {
  stats: GroupStats;
  color: string;
}

const STAGE_STYLES: Record<string, { border: string; title: string; completed: string; pending: string; progress: string }> = {
  translationDone: {
    border: 'border-violet-200',
    title: 'text-violet-700',
    completed: 'text-emerald-700',
    pending: 'text-rose-600',
    progress: 'bg-violet-500',
  },
  checkingPhase: {
    border: 'border-blue-200',
    title: 'text-blue-700',
    completed: 'text-emerald-700',
    pending: 'text-rose-600',
    progress: 'bg-blue-500',
  },
  indesignPh1: {
    border: 'border-cyan-200',
    title: 'text-cyan-700',
    completed: 'text-emerald-700',
    pending: 'text-rose-600',
    progress: 'bg-cyan-500',
  },
  indesignPh2: {
    border: 'border-indigo-200',
    title: 'text-indigo-700',
    completed: 'text-emerald-700',
    pending: 'text-rose-600',
    progress: 'bg-indigo-500',
  },
  finalProofreading: {
    border: 'border-pink-200',
    title: 'text-pink-700',
    completed: 'text-emerald-700',
    pending: 'text-rose-600',
    progress: 'bg-pink-500',
  },
  finalIndesignUpdate: {
    border: 'border-emerald-200',
    title: 'text-emerald-700',
    completed: 'text-emerald-700',
    pending: 'text-rose-600',
    progress: 'bg-emerald-500',
  },
};

export default function GroupFooter({ stats, color }: GroupFooterProps) {
  return (
    <div className="px-4 py-3 border-t border-slate-200 bg-gradient-to-r from-slate-50 via-white to-blue-50">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
        <div className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full bg-white border border-slate-200 shadow-sm">
          <span className="text-slate-500">Books:</span>
          <span className="font-700 text-slate-800 tabular-nums">{stats.totalBooks}</span>
        </div>
        <div className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full bg-white border border-slate-200 shadow-sm">
          <span className="text-slate-500">Total Pages:</span>
          <span className="font-700 text-slate-800 tabular-nums">{stats.totalPages.toLocaleString()}</span>
        </div>
        <div className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full bg-emerald-50 border border-emerald-200 shadow-sm">
          <span className="text-emerald-700">Completed:</span>
          <span className="font-700 text-emerald-600 tabular-nums">{stats.completedPages.toLocaleString()}</span>
        </div>
        <div className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full bg-amber-50 border border-amber-200 shadow-sm">
          <span className="text-amber-700">Pending:</span>
          <span className="font-700 text-amber-600 tabular-nums">{stats.pendingPages.toLocaleString()}</span>
        </div>
        <div className="inline-flex items-center gap-2 px-2 py-1 rounded-full bg-white border border-slate-200 shadow-sm">
          <span className="text-slate-500">Avg Completion:</span>
          <div className="flex items-center gap-1.5">
            <div className="w-20 h-1.5 bg-gray-200 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{ width: `${stats.avgCompletion}%`, backgroundColor: color }}
              />
            </div>
            <span className="font-700 tabular-nums" style={{ color }}>{stats.avgCompletion}%</span>
          </div>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2">
        {stats.stageBreakdown.map(stage => {
          const style = STAGE_STYLES[stage.id] || {
            border: 'border-slate-200',
            title: 'text-slate-700',
            completed: 'text-emerald-700',
            pending: 'text-rose-600',
            progress: 'bg-slate-500',
          };

          return (
            <div key={stage.id} className={`rounded-lg border bg-white/90 px-3 py-2 shadow-sm ${style.border}`}>
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className={`font-700 ${style.title}`}>{stage.label}</span>
                <span className="text-slate-500 tabular-nums">Total: {stage.totalPages.toLocaleString()}</span>
              </div>
              <div className="mt-1.5 flex items-center justify-between gap-3 text-[11px] tabular-nums">
                <span className={style.completed}>Completed: {stage.completedPages.toLocaleString()}</span>
                <span className={style.pending}>Pending: {stage.pendingPages.toLocaleString()}</span>
              </div>
              <div className="mt-1.5 flex items-center gap-2">
                <div className="h-1.5 flex-1 rounded-full bg-slate-200 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${style.progress}`}
                    style={{ width: `${stage.percent}%` }}
                  />
                </div>
                <span className="text-[11px] font-700 text-slate-600 tabular-nums">{stage.percent}%</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
