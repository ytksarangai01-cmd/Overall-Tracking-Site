'use client';
import React from 'react';
import { ChevronDown, ChevronRight, Plus, Trash2 } from 'lucide-react';
import { LanguageGroup, BookRow, CustomColumn } from '@/data/sampleData';
import { calcGroupStats } from '@/utils/formulas';
import EditableTable from './EditableTable';
import GroupFooter from './GroupFooter';

interface LanguageGroupSectionProps {
  group: LanguageGroup;
  collapsed: boolean;
  onToggleCollapse: () => void;
  columnHeaders: Record<string, string>;
  onHeaderChange: (key: string, value: string) => void;
  onUpdateRow: (rowId: string, field: keyof BookRow, value: string | number) => void;
  onAddRow: () => void;
  onDeleteRow: (rowId: string) => void;
  onDuplicateRow: (rowId: string) => void;
  onDeleteLanguage: (groupId: string) => void;
  onAddColumn: (groupId: string, col: CustomColumn) => void;
  onDeleteColumn: (groupId: string, colId: string) => void;
  onReorderRows: (groupId: string, newRows: BookRow[]) => void;
  columnOrder: string[];
}

export default function LanguageGroupSection({
  group, collapsed, onToggleCollapse,
  columnHeaders, onHeaderChange,
  onUpdateRow, onAddRow, onDeleteRow, onDuplicateRow,
  onDeleteLanguage, onAddColumn, onDeleteColumn, onReorderRows, columnOrder,
}: LanguageGroupSectionProps) {
  const stats = calcGroupStats(group.rows);

  return (
    <div className="card overflow-hidden">
      {/* Section Header */}
      <div
        className="section-header rounded-none border-0 border-b border-gray-100"
        onClick={onToggleCollapse}
        role="button"
        tabIndex={0}
        onKeyDown={e => e.key === 'Enter' && onToggleCollapse()}
        aria-expanded={!collapsed}
      >
        <div className="flex items-center gap-3">
          <div
            className="w-3 h-3 rounded-full flex-shrink-0"
            style={{ backgroundColor: group.color }}
          />
          <span className="font-700 text-base text-gray-900">{group.language}</span>
          <span className="text-xs text-gray-400 font-500">
            {group.rows.length} book{group.rows.length !== 1 ? 's' : ''}
          </span>
          {stats.avgCompletion >= 90 && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-xs font-500">
              Near Complete
            </span>
          )}
          {stats.pendingPages > 1000 && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 text-xs font-500">
              High Pending
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-4 text-xs text-gray-500">
            <span>{stats.totalPages.toLocaleString()} pages</span>
            <div className="flex items-center gap-1.5">
              <div className="w-24 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${stats.avgCompletion}%`, backgroundColor: group.color }}
                />
              </div>
              <span className="font-600 tabular-nums" style={{ color: group.color }}>{stats.avgCompletion}%</span>
            </div>
          </div>
          {/* Delete language button */}
          <button
            onClick={e => { e.stopPropagation(); onDeleteLanguage(group.id); }}
            className="icon-btn-danger"
            title={`Delete ${group.language} language group`}
            aria-label={`Delete ${group.language}`}
          >
            <Trash2 size={15} />
          </button>
          <div className="text-gray-400">
            {collapsed ? <ChevronRight size={18} /> : <ChevronDown size={18} />}
          </div>
        </div>
      </div>

      {/* Table Body */}
      {!collapsed && (
        <div className="animate-slide-down">
          <EditableTable
            group={group}
            columnHeaders={columnHeaders}
            onHeaderChange={onHeaderChange}
            onUpdateRow={onUpdateRow}
            onDeleteRow={onDeleteRow}
            onDuplicateRow={onDuplicateRow}
            onAddColumn={onAddColumn}
            onDeleteColumn={onDeleteColumn}
            onReorderRows={onReorderRows}
            columnOrder={columnOrder}
          />

          {/* Add Row Button */}
          <div className="px-4 py-2.5 border-t border-gray-100 bg-gray-50">
            <button
              onClick={e => { e.stopPropagation(); onAddRow(); }}
              className="btn-soft-accent"
            >
              <Plus size={13} />
              Add Row
            </button>
          </div>

          {/* Footer Stats */}
          <GroupFooter stats={stats} color={group.color} />
        </div>
      )}
    </div>
  );
}
