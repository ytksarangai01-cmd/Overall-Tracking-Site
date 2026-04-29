'use client';
import React from 'react';
import { Search, X } from 'lucide-react';

interface SearchFilterBarProps {
  searchQuery: string;
  onSearchChange: (v: string) => void;
  filterTranslator: string;
  onTranslatorChange: (v: string) => void;
  filterDesigner: string;
  onDesignerChange: (v: string) => void;
  translators: string[];
  designers: string[];
}

export default function SearchFilterBar({
  searchQuery, onSearchChange,
  filterTranslator, onTranslatorChange,
  filterDesigner, onDesignerChange,
  translators, designers,
}: SearchFilterBarProps) {
  const hasFilters = searchQuery || filterTranslator || filterDesigner;

  return (
    <div className="flex flex-wrap items-center gap-2 mt-4">
      {/* Search */}
      <div className="relative flex-1 min-w-[180px] max-w-xs">
        <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
        <input
          type="text"
          placeholder="Search books…"
          value={searchQuery}
          onChange={e => onSearchChange(e.target.value)}
          className="w-full pl-8 pr-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-blue-400 bg-white transition-colors"
          aria-label="Search books"
        />
      </div>

      {/* Translator Filter */}
      <select
        value={filterTranslator}
        onChange={e => onTranslatorChange(e.target.value)}
        className="px-2.5 py-1.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300 bg-white text-gray-700 cursor-pointer"
        aria-label="Filter by translator"
      >
        <option value="">All Translators</option>
        {translators.map(t => (
          <option key={`tr-${t}`} value={t}>{t}</option>
        ))}
      </select>

      {/* Designer Filter */}
      <select
        value={filterDesigner}
        onChange={e => onDesignerChange(e.target.value)}
        className="px-2.5 py-1.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300 bg-white text-gray-700 cursor-pointer"
        aria-label="Filter by designer"
      >
        <option value="">All Designers</option>
        {designers.map(d => (
          <option key={`ds-${d}`} value={d}>{d}</option>
        ))}
      </select>

      {/* Clear filters */}
      {hasFilters && (
        <button
          onClick={() => { onSearchChange(''); onTranslatorChange(''); onDesignerChange(''); }}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs text-gray-500 hover:text-red-500 border border-gray-200 rounded-lg hover:border-red-200 transition-colors"
        >
          <X size={12} />
          Clear
        </button>
      )}
    </div>
  );
}