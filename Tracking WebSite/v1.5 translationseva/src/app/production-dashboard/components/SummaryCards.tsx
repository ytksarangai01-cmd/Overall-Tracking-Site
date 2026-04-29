'use client';
import React from 'react';
import { BookOpen, FileText, CheckCircle2, Clock, TrendingUp, Users, Palette, Star, Languages, Eye, AlertTriangle, CalendarCheck, ShieldCheck } from 'lucide-react';
import type { GlobalStats } from '@/utils/formulas';
import Icon from '@/components/ui/AppIcon';


interface SummaryCardsProps {
  stats: GlobalStats;
}

interface CardDef {
  id: string;
  label: string;
  value: string | number;
  sub: string;
  icon: React.ElementType;
  color: string;
  bg: string;
  border: string;
}

function MetricCard({ card }: { card: CardDef }) {
  const Icon = card.icon;
  return (
    <div className={`bg-gradient-to-b from-white to-sky-50/35 rounded-xl border ${card.border} p-4 hover:shadow-md transition-all duration-200 flex flex-col gap-2`}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <p className="text-xs font-500 text-gray-500 uppercase tracking-wide leading-tight truncate">{card.label}</p>
          <p className={`text-2xl font-700 tabular-nums mt-1 ${card.color}`}>{card.value}</p>
        </div>
        <div className={`flex-shrink-0 p-2 rounded-lg ${card.bg}`}>
          <Icon size={18} className={card.color} />
        </div>
      </div>
      <p className="text-xs text-gray-400 leading-tight">{card.sub}</p>
    </div>
  );
}

function SectionLabel({ label, color }: { label: string; color: string }) {
  return (
    <div className={`col-span-full flex items-center gap-2 mt-1`}>
      <div className={`h-0.5 w-3 rounded-full ${color}`} />
      <span className={`text-xs font-700 uppercase tracking-widest ${color.replace('bg-', 'text-')}`}>{label}</span>
      <div className={`flex-1 h-px ${color} opacity-30`} />
    </div>
  );
}

export default function SummaryCards({ stats }: SummaryCardsProps) {
  const wf = stats.workflow;

  const overviewCards: CardDef[] = [
    {
      id: 'card-total-projects',
      label: 'Total Projects',
      value: stats.totalBooks,
      sub: 'Across all languages',
      icon: BookOpen,
      color: 'text-blue-600',
      bg: 'bg-blue-50',
      border: 'border-blue-100',
    },
    {
      id: 'card-total-pages',
      label: 'Total Pages',
      value: stats.totalPages.toLocaleString(),
      sub: 'Total production volume',
      icon: FileText,
      color: 'text-indigo-600',
      bg: 'bg-indigo-50',
      border: 'border-indigo-100',
    },
    {
      id: 'card-overall',
      label: 'Overall Progress',
      value: `${stats.overallPercent}%`,
      sub: 'Final InDesign vs Total Pages',
      icon: TrendingUp,
      color: stats.overallPercent >= 70 ? 'text-emerald-600' : stats.overallPercent >= 40 ? 'text-amber-600' : 'text-red-600',
      bg: stats.overallPercent >= 70 ? 'bg-emerald-50' : stats.overallPercent >= 40 ? 'bg-amber-50' : 'bg-red-50',
      border: stats.overallPercent >= 70 ? 'border-emerald-100' : stats.overallPercent >= 40 ? 'border-amber-100' : 'border-red-100',
    },
    {
      id: 'card-delayed',
      label: 'Delayed Tasks',
      value: wf.delayedTasks,
      sub: 'Awaiting next stage',
      icon: AlertTriangle,
      color: wf.delayedTasks > 0 ? 'text-red-600' : 'text-emerald-600',
      bg: wf.delayedTasks > 0 ? 'bg-red-50' : 'bg-emerald-50',
      border: wf.delayedTasks > 0 ? 'border-red-100' : 'border-emerald-100',
    },
    {
      id: 'card-today',
      label: "Today's Completed",
      value: wf.todayCompleted,
      sub: 'Proof reading done today',
      icon: CalendarCheck,
      color: 'text-teal-600',
      bg: 'bg-teal-50',
      border: 'border-teal-100',
    },
    {
      id: 'card-ready',
      label: 'Final Ready Books',
      value: stats.finalReadyBooks,
      sub: '100% Final InDesign complete',
      icon: Star,
      color: 'text-yellow-600',
      bg: 'bg-yellow-50',
      border: 'border-yellow-100',
    },
  ];

  const translationCards: CardDef[] = [
    {
      id: 'card-trans-pending',
      label: 'Pending Translation',
      value: wf.pendingTranslation,
      sub: 'Not yet completed',
      icon: Clock,
      color: 'text-amber-600',
      bg: 'bg-amber-50',
      border: 'border-amber-100',
    },
    {
      id: 'card-trans-completed',
      label: 'Completed Translation',
      value: wf.completedTranslation,
      sub: `${wf.totalProjects > 0 ? Math.round((wf.completedTranslation / wf.totalProjects) * 100) : 0}% of projects`,
      icon: CheckCircle2,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50',
      border: 'border-emerald-100',
    },
  ];

  const checkingCards: CardDef[] = [
    {
      id: 'card-check-pending',
      label: 'Pending Checking',
      value: wf.pendingChecking,
      sub: 'Awaiting checker review',
      icon: Clock,
      color: 'text-orange-600',
      bg: 'bg-orange-50',
      border: 'border-orange-100',
    },
    {
      id: 'card-check-completed',
      label: 'Completed Checking',
      value: wf.completedChecking,
      sub: `${wf.totalProjects > 0 ? Math.round((wf.completedChecking / wf.totalProjects) * 100) : 0}% of projects`,
      icon: ShieldCheck,
      color: 'text-blue-600',
      bg: 'bg-blue-50',
      border: 'border-blue-100',
    },
  ];

  const proofReadingCards: CardDef[] = [
    {
      id: 'card-proof-pending',
      label: 'Pending Proof Reading',
      value: wf.pendingProofReading,
      sub: 'Awaiting proofreader',
      icon: Clock,
      color: 'text-violet-600',
      bg: 'bg-violet-50',
      border: 'border-violet-100',
    },
    {
      id: 'card-proof-completed',
      label: 'Completed Proof Reading',
      value: wf.completedProofReading,
      sub: `${wf.totalProjects > 0 ? Math.round((wf.completedProofReading / wf.totalProjects) * 100) : 0}% of projects`,
      icon: Eye,
      color: 'text-pink-600',
      bg: 'bg-pink-50',
      border: 'border-pink-100',
    },
  ];

  const teamCards: CardDef[] = [
    {
      id: 'card-translators',
      label: 'Active Translators',
      value: stats.activeTranslators,
      sub: 'Unique translators assigned',
      icon: Languages,
      color: 'text-violet-600',
      bg: 'bg-violet-50',
      border: 'border-violet-100',
    },
    {
      id: 'card-checkers',
      label: 'Active Checkers',
      value: stats.activeCheckers,
      sub: 'Unique checkers assigned',
      icon: Users,
      color: 'text-blue-600',
      bg: 'bg-blue-50',
      border: 'border-blue-100',
    },
    {
      id: 'card-proofreaders',
      label: 'Active Proof Readers',
      value: stats.activeProofReaders,
      sub: 'Unique proof readers assigned',
      icon: Eye,
      color: 'text-teal-600',
      bg: 'bg-teal-50',
      border: 'border-teal-100',
    },
    {
      id: 'card-designers',
      label: 'Active Designers',
      value: stats.activeDesigners,
      sub: 'Unique designers assigned',
      icon: Palette,
      color: 'text-pink-600',
      bg: 'bg-pink-50',
      border: 'border-pink-100',
    },
  ];

  // Progress bar for overall
  const pct = stats.overallPercent;
  const barColor = pct >= 70 ? 'bg-emerald-500' : pct >= 40 ? 'bg-amber-500' : 'bg-red-500';

  return (
    <div className="flex flex-col gap-4">
      {/* Overall Progress Bar */}
      <div className="bg-gradient-to-r from-cyan-50 to-emerald-50 border border-cyan-100 rounded-xl p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-600 text-gray-700">Overall Production Progress</span>
          <span className="text-lg font-700 text-cyan-700 tabular-nums">{pct}%</span>
        </div>
        <div className="w-full h-3 bg-white rounded-full overflow-hidden border border-cyan-100">
          <div
            className={`h-full rounded-full transition-all duration-700 ${barColor}`}
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="flex justify-between mt-1.5 text-xs text-gray-500">
          <span>{stats.completedPages.toLocaleString()} pages done</span>
          <span>{stats.pendingPages.toLocaleString()} pages remaining</span>
        </div>
      </div>

      {/* Overview KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
        {overviewCards.map(card => <MetricCard key={card.id} card={card} />)}
      </div>

      {/* Workflow Stages */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Translation */}
        <div className="bg-amber-50/60 border border-amber-100 rounded-xl p-3">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-2 h-2 rounded-full bg-amber-500" />
            <span className="text-xs font-700 text-amber-700 uppercase tracking-wide">Translation</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {translationCards.map(card => <MetricCard key={card.id} card={card} />)}
          </div>
        </div>

        {/* Checking */}
        <div className="bg-blue-50/60 border border-blue-100 rounded-xl p-3">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-2 h-2 rounded-full bg-blue-500" />
            <span className="text-xs font-700 text-blue-700 uppercase tracking-wide">Checking</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {checkingCards.map(card => <MetricCard key={card.id} card={card} />)}
          </div>
        </div>

        {/* Proof Reading */}
        <div className="bg-violet-50/60 border border-violet-100 rounded-xl p-3">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-2 h-2 rounded-full bg-violet-500" />
            <span className="text-xs font-700 text-violet-700 uppercase tracking-wide">Proof Reading</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {proofReadingCards.map(card => <MetricCard key={card.id} card={card} />)}
          </div>
        </div>
      </div>

      {/* Team Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {teamCards.map(card => <MetricCard key={card.id} card={card} />)}
      </div>
    </div>
  );
}
