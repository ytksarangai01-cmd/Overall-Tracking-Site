'use client';
import React from 'react';
import { Upload, FileSpreadsheet, LayoutDashboard, ListChecks } from 'lucide-react';
import AppLogo from '@/components/ui/AppLogo';

interface TopHeaderProps {
  onImport?: () => void;
  onExport?: () => void;
  onDashboardClick: () => void;
  onIndividualTrackRecordClick?: () => void;
  dashboardActive: boolean;
  showDataActions?: boolean;
}

export default function TopHeader({
  onImport,
  onExport,
  onDashboardClick,
  onIndividualTrackRecordClick,
  dashboardActive,
  showDataActions = true,
}: TopHeaderProps) {
  return (
    <header className="sticky top-0 z-40 bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-screen-2xl mx-auto px-4 lg:px-6 xl:px-8 2xl:px-10 h-14 flex items-center justify-between">
        {/* Left: Logo + Title */}
        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-2">
            <AppLogo size={32} />
            <div className="flex items-center gap-1.5">
              <span className="font-700 text-lg text-gray-900 tracking-tight">Translation Seva</span>
              <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 text-xs font-500 border border-blue-100">
                Production
              </span>
            </div>
          </div>
        </div>

        {/* Right: Action Buttons */}
        <div className="flex items-center gap-2">
          {showDataActions && onImport && onExport && (
            <>
              <button
                onClick={onImport}
                className="btn-outline text-xs sm:text-sm"
                title="Import Excel or CSV"
              >
                <Upload size={15} />
                <span className="hidden sm:inline">Import</span>
              </button>

              <button
                onClick={onExport}
                className="btn-green text-xs sm:text-sm"
                title="Export to Excel"
              >
                <FileSpreadsheet size={15} />
                <span className="hidden sm:inline">Export Excel</span>
              </button>
            </>
          )}

          <button
            onClick={onDashboardClick}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-500 rounded-lg transition-all duration-150 active:scale-95 shadow-sm ${
              dashboardActive
                ? 'bg-blue-700 text-white' : 'bg-blue-600 hover:bg-blue-700 text-white'
            }`}
            title="Dashboard"
          >
            <LayoutDashboard size={15} />
            <span className="hidden sm:inline">Dashboard</span>
          </button>

          <button
            onClick={onIndividualTrackRecordClick}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-500 rounded-lg border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 transition-all duration-150 active:scale-95 shadow-sm"
            title="Individual Track Record"
          >
            <ListChecks size={15} />
            <span className="hidden sm:inline">Individual Track Record</span>
          </button>
        </div>
      </div>
    </header>
  );
}
