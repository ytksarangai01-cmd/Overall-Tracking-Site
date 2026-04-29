'use client';
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Toaster, toast } from 'sonner';
import { Plus, Globe, ChevronDown, X } from 'lucide-react';
import TopHeader from './TopHeader';
import DashboardPanel from './DashboardPanel';
import LanguageGroupSection from './LanguageGroupSection';
import SearchFilterBar from './SearchFilterBar';
import { INITIAL_DATA, INITIAL_COLUMN_HEADERS, LanguageGroup, BookRow, CustomColumn, LANGUAGE_COLORS } from '@/data/sampleData';
import { exportToExcel } from '@/utils/exportExcel';

const STORAGE_KEY = 'translation-seva-data-v3';
const HEADER_STORAGE_KEY = 'translation-seva-headers-v2';
const COLUMN_ORDER_STORAGE_KEY = 'translation-seva-column-order-v1';
const DEFAULT_FIXED_COLUMN_ORDER = [
  'bookName',
  'totalPages',
  'translationDone',
  'translator',
  'translationStatus',
  'checkingPhase',
  'checker',
  'checkingStatus',
  'proofReader',
  'proofReadingStatus',
  'proofReadingDate',
  'notesAfterChecking',
  'indesignPh1',
  'ph1Percent',
  'designer',
  'indesignPh2',
  'indesignPh2Status',
  'designerAfterPh2Percent',
  'finalProofreading',
  'finalIndesignUpdate',
  'finalIndesignStatus',
  'finalPercent',
  'designerAfterFinalPercent',
];

function generateId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
}

function normalizeHeader(value: unknown): string {
  return String(value ?? '')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ');
}

function toSafeSheetName(name: string): string {
  const cleaned = name
    .replace(/[\\/?*\[\]:]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return (cleaned || 'Sheet').slice(0, 31);
}

function getSheetSuffixBase(sheetName: string): string {
  return sheetName.replace(/\s\(\d+\)\s*$/, '');
}

function isMetadataSheet(sheetName: string): boolean {
  const normalized = normalizeHeader(sheetName);
  return normalized === 'summary' || normalized === 'summary dashboard' || normalized === 'column schema';
}

function makeLanguageGroupId(name: string): string {
  const slug = name
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '') || 'lang';
  return `lang-${slug}-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
}

function makeEmptyRow(prefix: string): BookRow {
  return {
    id: generateId(prefix),
    bookName: 'New Book',
    totalPages: 0,
    translationDone: 0,
    translator: '',
    translationStatus: 'Pending',
    checkingPhase: 0,
    checker: '',
    checkingStatus: 'Pending',
    proofReader: '',
    proofReadingStatus: 'Pending',
    proofReadingDate: '',
    notesAfterChecking: '',
    indesignPh1: 0,
    designer: '',
    indesignPh2: 0,
    indesignPh2Status: 'Pending',
    finalProofreading: 0,
    finalIndesignUpdate: 0,
    finalIndesignStatus: 'Pending',
    sortOrder: 0,
  };
}

function ensureInDesignStatusFields(inputGroups: LanguageGroup[]): LanguageGroup[] {
  return inputGroups.map(group => ({
    ...group,
    rows: (group.rows || []).map(row => ({
      ...row,
      indesignPh2Status: row.indesignPh2Status || 'Pending',
      finalIndesignStatus: row.finalIndesignStatus || 'Pending',
    })),
  }));
}

// Language Manager Dropdown Component
function LanguageManagerDropdown({
  groups,
  onAddLanguage,
  onDeleteLanguage,
}: {
  groups: LanguageGroup[];
  onAddLanguage: (name: string) => void;
  onDeleteLanguage: (groupId: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [newLangName, setNewLangName] = useState('');
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleAdd = () => {
    const trimmed = newLangName.trim();
    if (!trimmed) return;
    const exists = groups.some(g => g.language.toLowerCase() === trimmed.toLowerCase());
    if (exists) {
      toast.error(`Language "${trimmed}" already exists`);
      return;
    }
    onAddLanguage(trimmed);
    setNewLangName('');
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(p => !p)}
        className="btn-soft-accent text-sm rounded-xl"
        aria-label="Manage languages"
      >
        <Globe size={15} />
        <span>Languages</span>
        <ChevronDown size={14} className={`transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute right-0 top-11 z-50 bg-white border border-gray-200 rounded-2xl shadow-xl w-64 overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100">
            <p className="text-xs font-700 text-gray-700 uppercase tracking-wide">Manage Languages</p>
          </div>
          <div className="max-h-52 overflow-y-auto py-1 scrollbar-thin scroll-smooth">
            {groups.map(g => (
              <div key={g.id} className="flex items-center justify-between px-4 py-2 hover:bg-gray-50 group/lang">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: g.color }} />
                  <span className="text-sm text-gray-700">{g.language}</span>
                </div>
                <button
                  onClick={() => { onDeleteLanguage(g.id); if (groups.length <= 1) setOpen(false); }}
                  className="icon-btn-danger opacity-0 group-hover/lang:opacity-100"
                  title={`Delete ${g.language}`}
                  aria-label={`Delete ${g.language}`}
                >
                  <X size={13} />
                </button>
              </div>
            ))}
            {groups.length === 0 && (
              <p className="text-xs text-gray-400 text-center py-4">No languages yet</p>
            )}
          </div>
          <div className="px-4 py-3 border-t border-gray-100 bg-gray-50">
            <p className="text-xs font-600 text-gray-600 mb-2">Add New Language</p>
            <div className="flex gap-1.5">
              <input
                type="text"
                placeholder="e.g. Tamil, Gujarati…"
                value={newLangName}
                onChange={e => setNewLangName(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleAdd()}
                className="flex-1 text-xs border border-gray-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-400 bg-white"
              />
              <button
                onClick={handleAdd}
                disabled={!newLangName.trim()}
                className="btn-soft-accent disabled:opacity-40 disabled:cursor-not-allowed"
                aria-label="Add language"
              >
                <Plus size={13} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ProductionDashboardClient() {
  const [groups, setGroups] = useState<LanguageGroup[]>(INITIAL_DATA);
  const [columnHeaders, setColumnHeaders] = useState<Record<string, string>>(INITIAL_COLUMN_HEADERS);
  const [columnOrder, setColumnOrder] = useState<string[]>(DEFAULT_FIXED_COLUMN_ORDER);
  const [dashboardOpen, setDashboardOpen] = useState(false);
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [filterTranslator, setFilterTranslator] = useState('');
  const [filterDesigner, setFilterDesigner] = useState('');
  const [hydrated, setHydrated] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const individualTrackRecordRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const savedHeaders = localStorage.getItem(HEADER_STORAGE_KEY);
      const savedColumnOrder = localStorage.getItem(COLUMN_ORDER_STORAGE_KEY);
      if (saved) setGroups(ensureInDesignStatusFields(JSON.parse(saved)));
      if (savedHeaders) setColumnHeaders({ ...INITIAL_COLUMN_HEADERS, ...JSON.parse(savedHeaders) });
      if (savedColumnOrder) {
        const parsed = JSON.parse(savedColumnOrder);
        if (Array.isArray(parsed)) {
          const validKeys = DEFAULT_FIXED_COLUMN_ORDER.filter(key => parsed.includes(key));
          const missingKeys = DEFAULT_FIXED_COLUMN_ORDER.filter(key => !parsed.includes(key));
          setColumnOrder([...validKeys, ...missingKeys]);
        }
      }
    } catch {
      // ignore parse errors
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(groups)); } catch { /* ignore */ }
  }, [groups, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try { localStorage.setItem(HEADER_STORAGE_KEY, JSON.stringify(columnHeaders)); } catch { /* ignore */ }
  }, [columnHeaders, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try { localStorage.setItem(COLUMN_ORDER_STORAGE_KEY, JSON.stringify(columnOrder)); } catch { /* ignore */ }
  }, [columnOrder, hydrated]);

  const handleUpdateRow = useCallback((groupId: string, rowId: string, field: keyof BookRow, value: string | number) => {
    setGroups(prev => prev.map(g =>
      g.id !== groupId ? g : {
        ...g,
        rows: g.rows.map(r =>
          r.id !== rowId ? r : { ...r, [field]: typeof r[field] === 'number' ? (Number(value) || 0) : value }
        )
      }
    ));
  }, []);

  const handleAddRow = useCallback((groupId: string) => {
    const prefix = groupId.replace('lang-', '').slice(0, 2);
    setGroups(prev => prev.map(g => {
      if (g.id !== groupId) return g;
      const newRow = makeEmptyRow(prefix);
      newRow.sortOrder = g.rows.length;
      return { ...g, rows: [...g.rows, newRow] };
    }));
    toast.success('Row added');
  }, []);

  const handleDeleteRow = useCallback((groupId: string, rowId: string) => {
    setGroups(prev => prev.map(g =>
      g.id !== groupId ? g : { ...g, rows: g.rows.filter(r => r.id !== rowId) }
    ));
    toast.success('Row deleted');
  }, []);

  const handleDuplicateRow = useCallback((groupId: string, rowId: string) => {
    setGroups(prev => prev.map(g => {
      if (g.id !== groupId) return g;
      const idx = g.rows.findIndex(r => r.id === rowId);
      if (idx === -1) return g;
      const original = g.rows[idx];
      const prefix = groupId.replace('lang-', '').slice(0, 2);
      const duplicate: BookRow = { ...original, id: generateId(prefix), bookName: original.bookName + ' (Copy)', sortOrder: idx + 1 };
      const newRows = [...g.rows];
      newRows.splice(idx + 1, 0, duplicate);
      return { ...g, rows: newRows };
    }));
    toast.success('Row duplicated');
  }, []);

  const handleReorderRows = useCallback((groupId: string, newRows: BookRow[]) => {
    setGroups(prev => prev.map(g =>
      g.id !== groupId ? g : { ...g, rows: newRows }
    ));
  }, []);

  const handleToggleCollapse = useCallback((groupId: string) => {
    setCollapsedGroups(prev => ({ ...prev, [groupId]: !prev[groupId] }));
  }, []);

  const handleHeaderChange = useCallback((key: string, value: string) => {
    if (key.startsWith('custom_')) {
      const colId = key.replace('custom_', '');
      setGroups(prev => prev.map(g => ({
        ...g,
        customColumns: (g.customColumns || []).map(c =>
          c.id === colId ? { ...c, label: value } : c
        ),
      })));
    } else {
      setColumnHeaders(prev => ({ ...prev, [key]: value }));
    }
  }, []);

  const handleAddLanguage = useCallback((name: string) => {
    const colorIndex = groups.length % LANGUAGE_COLORS.length;
    const color = LANGUAGE_COLORS[colorIndex];
    const slug = name.toLowerCase().replace(/\s+/g, '-');
    const newGroupId = `lang-${slug}-${Date.now()}`;
    const prefix = slug.slice(0, 2);
    const globalCustomColumns = groups[0]?.customColumns || [];
    const firstRow = makeEmptyRow(prefix);
    globalCustomColumns.forEach(col => {
      (firstRow as Record<string, unknown>)[col.id] = col.type === 'number' || col.type === 'percentage' ? 0 : '';
    });
    const newGroup: LanguageGroup = {
      id: newGroupId,
      language: name,
      color,
      customColumns: [...globalCustomColumns],
      rows: [firstRow],
    };
    setGroups(prev => [...prev, newGroup]);
    toast.success(`"${name}" language added`);
  }, [groups]);

  const handleDeleteLanguage = useCallback((groupId: string) => {
    setGroups(prev => {
      const group = prev.find(g => g.id === groupId);
      const updated = prev.filter(g => g.id !== groupId);
      if (group) toast.success(`"${group.language}" removed`);
      return updated;
    });
  }, []);

  const handleAddColumn = useCallback((groupId: string, col: CustomColumn) => {
    void groupId;
    setGroups(prev => prev.map(g => {
      const hasColumn = (g.customColumns || []).some(c => c.id === col.id);
      if (hasColumn) return g;
      return {
        ...g,
        customColumns: [...(g.customColumns || []), col],
        rows: g.rows.map(r => ({ ...r, [col.id]: col.type === 'number' || col.type === 'percentage' ? 0 : '' })),
      };
    }));
    toast.success(`Column "${col.label}" added`);
  }, []);

  const handleDeleteColumn = useCallback((groupId: string, colId: string) => {
    void groupId;
    const colLabel = groups.find(g => (g.customColumns || []).some(c => c.id === colId))
      ?.customColumns
      ?.find(c => c.id === colId)
      ?.label;
    setGroups(prev => prev.map(g => {
      const updatedRows = g.rows.map(r => {
        const newRow = { ...r };
        delete newRow[colId];
        return newRow;
      });
      return {
        ...g,
        customColumns: (g.customColumns || []).filter(c => c.id !== colId),
        rows: updatedRows,
      };
    }));
    if (colLabel) toast.success(`Column "${colLabel}" deleted`);
  }, [groups]);

  const handleExport = async () => {
    try {
      await exportToExcel(groups, columnHeaders);
      toast.success('Translation_Seva_Report.xlsx downloaded');
    } catch {
      toast.error('Export failed. Please try again.');
    }
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const XLSX = await import('xlsx');
      const arrayBuffer = await file.arrayBuffer();
      const wb = XLSX.read(arrayBuffer, { type: 'array' });

      const getTargetGroupForSheet = (sheetName: string, availableGroups: LanguageGroup[]): LanguageGroup | undefined => {
        const normalizedSheet = normalizeHeader(sheetName);
        const normalizedBase = normalizeHeader(getSheetSuffixBase(sheetName));
        return availableGroups.find(g => {
          const languageAlias = normalizeHeader(g.language);
          const safeAlias = normalizeHeader(toSafeSheetName(g.language));
          return (
            normalizedSheet === languageAlias ||
            normalizedSheet === safeAlias ||
            normalizedBase === languageAlias ||
            normalizedBase === safeAlias
          );
        });
      };

      const updatedGroups = groups.map(g => ({
        ...g,
        rows: [...g.rows],
        customColumns: [...(g.customColumns || [])],
      }));
      let importedRows = 0;
      let skippedRows = 0;
      let usedSingleSheetFallback = false;
      let validDataSheetCount = 0;

      const fieldMap: Record<string, keyof BookRow> = {
        'sr no': 'sortOrder',
        'sr. no': 'sortOrder',
        'serial no': 'sortOrder',
        'serial number': 'sortOrder',
        '#': 'sortOrder',
        'book name': 'bookName',
        'volume name': 'bookName',
        'title': 'bookName',
        'total pages': 'totalPages',
        'pages': 'totalPages',
        'translation done': 'translationDone',
        'translated pages': 'translationDone',
        'translator': 'translator',
        'assigned to': 'translator',
        'translation status': 'translationStatus',
        'checking phase': 'checkingPhase',
        'checked pages': 'checkingPhase',
        'checker': 'checker',
        'checking status': 'checkingStatus',
        'check status': 'checkingStatus',
        'proof reader': 'proofReader',
        proofreader: 'proofReader',
        'proof reading status': 'proofReadingStatus',
        'proofreading status': 'proofReadingStatus',
        'proof reading date': 'proofReadingDate',
        'proofreading date': 'proofReadingDate',
        'notes after checking': 'notesAfterChecking',
        notes: 'notesAfterChecking',
        'checking notes': 'notesAfterChecking',
        'indesign ph.1': 'indesignPh1',
        'indesign ph1': 'indesignPh1',
        'indesign phase 1': 'indesignPh1',
        designer: 'designer',
        'indesign ph.2': 'indesignPh2',
        'indesign ph2': 'indesignPh2',
        'indesign phase 2': 'indesignPh2',
        'indesign ph.2 status': 'indesignPh2Status',
        'indesign ph2 status': 'indesignPh2Status',
        'indesign phase 2 status': 'indesignPh2Status',
        'final proofread': 'finalProofreading',
        'final proofreading': 'finalProofreading',
        'final indesign update': 'finalIndesignUpdate',
        'indesign final phase pages': 'finalIndesignUpdate',
        'final update': 'finalIndesignUpdate',
        'indesign final phase': 'finalIndesignUpdate',
        'indesign final': 'finalIndesignUpdate',
        'final indesign': 'finalIndesignUpdate',
        'indesign final pages': 'finalIndesignUpdate',
        'final indesign status': 'finalIndesignStatus',
        'final indesign update status': 'finalIndesignStatus',
        };

      const mapHeader = (label: string | undefined, field: keyof BookRow) => {
        const norm = normalizeHeader(label);
        if (norm) fieldMap[norm] = field;
      };

      mapHeader(columnHeaders.bookName, 'bookName');
      mapHeader(columnHeaders.totalPages, 'totalPages');
      mapHeader(columnHeaders.translationDone, 'translationDone');
      mapHeader(columnHeaders.translator, 'translator');
      mapHeader(columnHeaders.translationStatus, 'translationStatus');
      mapHeader(columnHeaders.checkingPhase, 'checkingPhase');
      mapHeader(columnHeaders.checker, 'checker');
      mapHeader(columnHeaders.checkingStatus, 'checkingStatus');
      mapHeader(columnHeaders.proofReader, 'proofReader');
      mapHeader(columnHeaders.proofReadingStatus, 'proofReadingStatus');
      mapHeader(columnHeaders.proofReadingDate, 'proofReadingDate');
      mapHeader(columnHeaders.notesAfterChecking, 'notesAfterChecking');
      mapHeader(columnHeaders.indesignPh1, 'indesignPh1');
      mapHeader(columnHeaders.designer, 'designer');
      mapHeader(columnHeaders.designerAfterPh2Percent, 'designer');
      mapHeader(columnHeaders.indesignPh2, 'indesignPh2');
      mapHeader(columnHeaders.indesignPh2Status, 'indesignPh2Status');
      mapHeader(columnHeaders.finalProofreading, 'finalProofreading');
      mapHeader(columnHeaders.finalIndesignUpdate, 'finalIndesignUpdate');
      mapHeader(columnHeaders.finalIndesignStatus, 'finalIndesignStatus');
      mapHeader(columnHeaders.designerAfterFinalPercent, 'designer');

      const ignoredImportHeaders = new Set([
        normalizeHeader(columnHeaders.ph1Percent || 'Ph.1 %'),
        normalizeHeader(columnHeaders.finalPercent || 'Final %'),
        normalizeHeader('Ph.1 %'),
        normalizeHeader('Final %'),
        normalizeHeader('Pending Work'),
      ]);

      const numericFields = new Set(['totalPages', 'translationDone', 'checkingPhase', 'indesignPh1', 'indesignPh2', 'finalProofreading', 'finalIndesignUpdate', 'sortOrder']);

      wb.SheetNames.forEach(sheetName => {
        if (isMetadataSheet(sheetName)) return;

        const ws = wb.Sheets[sheetName];
        const data = XLSX.utils.sheet_to_json<Record<string, unknown>>(ws, { defval: '' });
        if (data.length === 0) return;

        const headers = Object.keys(data[0] || {}).map(h => normalizeHeader(h));
        const hasBookName = headers.some(h => fieldMap[h] === 'bookName');
        if (!hasBookName) {
          toast.warning(`Sheet "${sheetName}": Could not find Book Name column. Skipping.`);
          return;
        }

        validDataSheetCount++;

        const aliasGroup = getTargetGroupForSheet(sheetName, updatedGroups);
        const fallbackGroup = wb.SheetNames.length === 1 && updatedGroups.length === 1 ? updatedGroups[0] : undefined;
        let targetGroup = aliasGroup
          ? updatedGroups.find(g => g.id === aliasGroup.id)
          : fallbackGroup;

        if (!targetGroup && !isMetadataSheet(sheetName)) {
          const baseLanguageName = getSheetSuffixBase(sheetName).trim() || sheetName.trim() || 'Language';
          const existingByBase = getTargetGroupForSheet(baseLanguageName, updatedGroups);
          targetGroup = existingByBase
            ? updatedGroups.find(g => g.id === existingByBase.id)
            : undefined;

          if (!targetGroup) {
            targetGroup = {
              id: makeLanguageGroupId(baseLanguageName),
              language: baseLanguageName,
              color: LANGUAGE_COLORS[updatedGroups.length % LANGUAGE_COLORS.length],
              customColumns: [],
              rows: [],
            };
            updatedGroups.push(targetGroup);
          }
        }

        if (!targetGroup) return;
        if (!aliasGroup && fallbackGroup) usedSingleSheetFallback = true;

        const prefix = targetGroup.id.replace('lang-', '').slice(0, 2);
        const existingCustomCols = targetGroup.customColumns || [];
        const customColumnIdByHeader: Record<string, string> = {};

        const inferCustomColumnType = (sampleValues: unknown[]): CustomColumn['type'] => {
          const meaningful = sampleValues
            .map(v => String(v ?? '').trim())
            .filter(Boolean)
            .slice(0, 15);
          if (meaningful.length === 0) return 'text';
          const numericLikeCount = meaningful.filter(v => !Number.isNaN(Number(v.replace(/[^0-9.-]/g, '')))).length;
          if (numericLikeCount === meaningful.length) return 'number';
          if (meaningful.every(v => /^\d{4}-\d{2}-\d{2}$/.test(v))) return 'date';
          return 'text';
        };

        headers.forEach(header => {
          if (!header || ignoredImportHeaders.has(header) || fieldMap[header]) return;
          const originalHeader = Object.keys(data[0] || {}).find(key => normalizeHeader(key) === header) || header;
          const existing = existingCustomCols.find(col => normalizeHeader(col.label) === header);
          if (existing) {
            customColumnIdByHeader[header] = existing.id;
            return;
          }

          const sampleValues = data.map(row => row[originalHeader]);
          const newCol: CustomColumn = {
            id: generateId('col'),
            label: String(originalHeader).trim() || 'Manual Column',
            type: inferCustomColumnType(sampleValues),
          };
          updatedGroups.forEach(group => {
            const alreadyExists = (group.customColumns || []).some(c => c.id === newCol.id || normalizeHeader(c.label) === normalizeHeader(newCol.label));
            if (alreadyExists) return;
            group.customColumns = [...(group.customColumns || []), newCol];
            group.rows = group.rows.map(row => ({
              ...row,
              [newCol.id]: newCol.type === 'number' || newCol.type === 'percentage' ? 0 : '',
            }));
          });
          customColumnIdByHeader[header] = newCol.id;
        });

        const existingRowsByName = new Map<string, BookRow[]>();
        targetGroup.rows.forEach(r => {
          const key = r.bookName.toLowerCase().trim();
          const bucket = existingRowsByName.get(key) || [];
          bucket.push(r);
          existingRowsByName.set(key, bucket);
        });

        const newRows: BookRow[] = [];
        data.forEach((row, i) => {
          const rawBookName = String(Object.entries(row).find(([k]) => fieldMap[normalizeHeader(k)] === 'bookName')?.[1] || '').trim();
          if (!rawBookName || rawBookName.toUpperCase().startsWith('TOTAL')) {
            skippedRows++;
            return;
          }

          const normalizedBookName = rawBookName.toLowerCase();

          const mapped: Partial<BookRow> = { id: generateId(`${prefix}-${i}`) };
          Object.entries(row).forEach(([key, val]) => {
            const normalizedKey = normalizeHeader(key);
            if (!normalizedKey || ignoredImportHeaders.has(normalizedKey)) return;
            const fieldKey = fieldMap[normalizedKey];
            if (fieldKey) {
              if (numericFields.has(fieldKey as string)) {
                (mapped as Record<string, unknown>)[fieldKey] = Number(String(val).replace(/[^0-9.-]/g, '')) || 0;
              } else {
                (mapped as Record<string, unknown>)[fieldKey] = String(val ?? '');
              }
              return;
            }

            const customColId = customColumnIdByHeader[normalizedKey];
            if (customColId) {
              const targetCol = (targetGroup.customColumns || []).find(col => col.id === customColId);
              if (targetCol?.type === 'number' || targetCol?.type === 'percentage') {
                (mapped as Record<string, unknown>)[customColId] = Number(String(val).replace(/[^0-9.-]/g, '')) || 0;
              } else {
                (mapped as Record<string, unknown>)[customColId] = String(val ?? '');
              }
            }
          });

          const existingBucket = existingRowsByName.get(normalizedBookName) || [];
          const existingRow = existingBucket.shift();
          if (existingBucket.length > 0) {
            existingRowsByName.set(normalizedBookName, existingBucket);
          } else {
            existingRowsByName.delete(normalizedBookName);
          }
          const newRow: BookRow = existingRow
            ? {
              ...existingRow,
              bookName: mapped.bookName || existingRow.bookName,
              totalPages: mapped.totalPages ?? existingRow.totalPages,
              translationDone: mapped.translationDone ?? existingRow.translationDone,
              translator: mapped.translator ?? existingRow.translator,
              translationStatus: mapped.translationStatus ?? existingRow.translationStatus,
              checkingPhase: mapped.checkingPhase ?? existingRow.checkingPhase,
              checker: mapped.checker ?? existingRow.checker,
              checkingStatus: mapped.checkingStatus ?? existingRow.checkingStatus,
              proofReader: mapped.proofReader ?? existingRow.proofReader,
              proofReadingStatus: mapped.proofReadingStatus ?? existingRow.proofReadingStatus,
              proofReadingDate: mapped.proofReadingDate ?? existingRow.proofReadingDate,
              notesAfterChecking: mapped.notesAfterChecking ?? existingRow.notesAfterChecking,
              indesignPh1: mapped.indesignPh1 ?? existingRow.indesignPh1,
              designer: mapped.designer ?? existingRow.designer,
              indesignPh2: mapped.indesignPh2 ?? existingRow.indesignPh2,
              indesignPh2Status: mapped.indesignPh2Status ?? existingRow.indesignPh2Status ?? 'Pending',
              finalProofreading: mapped.finalProofreading ?? existingRow.finalProofreading,
              finalIndesignUpdate: mapped.finalIndesignUpdate ?? existingRow.finalIndesignUpdate,
              finalIndesignStatus: mapped.finalIndesignStatus ?? existingRow.finalIndesignStatus ?? 'Pending',
            }
            : {
              id: mapped.id || generateId(`row-${i}`),
              bookName: mapped.bookName || 'Untitled Book',
              totalPages: mapped.totalPages || 0,
              translationDone: mapped.translationDone || 0,
              translator: mapped.translator || '',
              translationStatus: mapped.translationStatus || 'Pending',
              checkingPhase: mapped.checkingPhase || 0,
              checker: mapped.checker || '',
              checkingStatus: mapped.checkingStatus || 'Pending',
              proofReader: mapped.proofReader || '',
              proofReadingStatus: mapped.proofReadingStatus || 'Pending',
              proofReadingDate: mapped.proofReadingDate || '',
              notesAfterChecking: mapped.notesAfterChecking || '',
              indesignPh1: mapped.indesignPh1 || 0,
              designer: mapped.designer || '',
              indesignPh2: mapped.indesignPh2 || 0,
              indesignPh2Status: mapped.indesignPh2Status || 'Pending',
              finalProofreading: mapped.finalProofreading || 0,
              finalIndesignUpdate: mapped.finalIndesignUpdate || 0,
              finalIndesignStatus: mapped.finalIndesignStatus || 'Pending',
              sortOrder: targetGroup.rows.length + newRows.length,
            };

          (targetGroup.customColumns || []).forEach(col => {
            const value = mapped[col.id];
            if (value !== undefined) {
              (newRow as Record<string, unknown>)[col.id] = value;
            } else if ((newRow as Record<string, unknown>)[col.id] === undefined) {
              (newRow as Record<string, unknown>)[col.id] = col.type === 'number' || col.type === 'percentage' ? 0 : '';
            }
          });

          if (existingRow) {
            const rowIndex = targetGroup.rows.findIndex(r => r.id === existingRow.id);
            if (rowIndex !== -1) targetGroup.rows[rowIndex] = newRow;
          } else {
            newRows.push(newRow);
          }
          importedRows++;
        });

        targetGroup.rows = [...targetGroup.rows, ...newRows];
      });

      if (validDataSheetCount === 0) {
        toast.error('No valid language sheets found. Include at least one sheet with a Book Name column.');
        if (fileInputRef.current) fileInputRef.current.value = '';
        return;
      }

      setGroups(updatedGroups);

      if (usedSingleSheetFallback) {
        toast.info('Imported using single-sheet fallback (one app language + one sheet).');
      }

      if (importedRows > 0) {
        toast.success(`Import complete: ${importedRows} rows imported${skippedRows > 0 ? `, ${skippedRows} skipped (duplicates/invalid)` : ''}`);
      } else {
        toast.warning(`Import finished: No new rows added. ${skippedRows} rows were duplicates or invalid.`);
      }
    } catch (err) {
      console.error('Import error:', err);
      toast.error('Import failed. Check your file format and try again.');
    }

    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const allTranslators = Array.from(new Set(groups.flatMap(g => g.rows.map(r => r.translator)).filter(Boolean)));
  const allDesigners = Array.from(new Set(groups.flatMap(g => g.rows.map(r => r.designer)).filter(Boolean)));
  const handleIndividualTrackRecordClick = useCallback(() => {
    individualTrackRecordRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const filteredGroups = groups.map(g => ({
    ...g,
    rows: g.rows.filter(r => {
      const matchesSearch = !searchQuery || r.bookName.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesTranslator = !filterTranslator || r.translator === filterTranslator;
      const matchesDesigner = !filterDesigner || r.designer === filterDesigner;
      return matchesSearch && matchesTranslator && matchesDesigner;
    }),
  }));

  return (
    <div className="min-h-screen bg-gray-50 font-[DM_Sans]">
      <Toaster position="bottom-right" richColors closeButton />

      <input
        ref={fileInputRef}
        type="file"
        accept=".xlsx,.csv"
        className="hidden"
        onChange={handleFileImport}
        aria-label="Import file"
      />

      <TopHeader
        onImport={handleImportClick}
        onExport={handleExport}
        onDashboardClick={() => setDashboardOpen(p => !p)}
        onIndividualTrackRecordClick={handleIndividualTrackRecordClick}
        dashboardActive={dashboardOpen}
      />

      <main className="max-w-screen-2xl mx-auto px-4 lg:px-6 xl:px-8 2xl:px-10 pt-4 pb-12">
        {dashboardOpen && (
          <div className="animate-slide-down mb-6">
            <DashboardPanel groups={filteredGroups} />
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3 mt-2 mb-1">
          <div className="flex-1 min-w-0">
            <SearchFilterBar
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              filterTranslator={filterTranslator}
              onTranslatorChange={setFilterTranslator}
              filterDesigner={filterDesigner}
              onDesignerChange={setFilterDesigner}
              translators={allTranslators}
              designers={allDesigners}
            />
          </div>
          <LanguageManagerDropdown
            groups={groups}
            onAddLanguage={handleAddLanguage}
            onDeleteLanguage={handleDeleteLanguage}
          />
        </div>

        <div ref={individualTrackRecordRef} className="flex flex-col gap-5 mt-4">
          {filteredGroups.length === 0 && (
            <div className="card px-8 py-12 text-center text-gray-400">
              <Globe size={32} className="mx-auto mb-3 opacity-30" />
              <p className="text-sm font-500">No language groups yet.</p>
              <p className="text-xs mt-1">Use the <strong>Languages</strong> dropdown above to add one.</p>
            </div>
          )}
          {filteredGroups.map(group => (
            <LanguageGroupSection
              key={group.id}
              group={group}
              collapsed={!!collapsedGroups[group.id]}
              onToggleCollapse={() => handleToggleCollapse(group.id)}
              columnHeaders={columnHeaders}
              onHeaderChange={handleHeaderChange}
              onUpdateRow={(rowId, field, value) => handleUpdateRow(group.id, rowId, field, value)}
              onAddRow={() => handleAddRow(group.id)}
              onDeleteRow={(rowId) => handleDeleteRow(group.id, rowId)}
              onDuplicateRow={(rowId) => handleDuplicateRow(group.id, rowId)}
              onDeleteLanguage={handleDeleteLanguage}
              onAddColumn={handleAddColumn}
              onDeleteColumn={handleDeleteColumn}
              onReorderRows={handleReorderRows}
              columnOrder={columnOrder}
            />
          ))}
        </div>
      </main>
    </div>
  );
}


