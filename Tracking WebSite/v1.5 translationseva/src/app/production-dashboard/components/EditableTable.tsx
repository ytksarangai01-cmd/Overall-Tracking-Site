'use client';
import React, { useState, useRef, useEffect } from 'react';
import { Trash2, Copy, GripVertical, Plus, X, ChevronDown } from 'lucide-react';
import { LanguageGroup, BookRow, CustomColumn, STATUS_OPTIONS } from '@/data/sampleData';
import { calcPh1Percent, calcFinalPercent } from '@/utils/formulas';

interface EditableTableProps {
  group: LanguageGroup;
  columnHeaders: Record<string, string>;
  onHeaderChange: (key: string, value: string) => void;
  onUpdateRow: (rowId: string, field: keyof BookRow, value: string | number) => void;
  onDeleteRow: (rowId: string) => void;
  onDuplicateRow: (rowId: string) => void;
  onAddColumn: (groupId: string, col: CustomColumn) => void;
  onDeleteColumn: (groupId: string, colId: string) => void;
  onReorderRows: (groupId: string, newRows: BookRow[]) => void;
  columnOrder: string[];
}

type NumericField = 'totalPages' | 'translationDone' | 'checkingPhase' | 'indesignPh1' | 'indesignPh2' | 'finalProofreading' | 'finalIndesignUpdate';
const NUMERIC_FIELDS: NumericField[] = ['totalPages', 'translationDone', 'checkingPhase', 'indesignPh1', 'indesignPh2', 'finalProofreading', 'finalIndesignUpdate'];

function PercentCell({ value, color }: { value: number; color: string }) {
  const bg = value >= 90 ? 'bg-emerald-100 text-emerald-700' : value >= 60 ? 'bg-blue-100 text-blue-700' : value >= 30 ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-600';
  return (
    <div className="flex flex-col items-center gap-0.5">
      <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-600 tabular-nums ${bg}`}>{value}%</span>
      <div className="w-full h-1 bg-gray-200 rounded-full overflow-hidden">
        <div className="h-full rounded-full transition-all duration-300" style={{ width: `${value}%`, backgroundColor: color }} />
      </div>
    </div>
  );
}

function StatusBadge({ value, options, onChange }: { value: string; options: string[]; onChange: (v: string) => void }) {
  const colorMap: Record<string, string> = {
    'Completed': 'bg-emerald-100 text-emerald-700 border-emerald-200',
    'In Progress': 'bg-blue-100 text-blue-700 border-blue-200',
    'Pending': 'bg-amber-100 text-amber-700 border-amber-200',
    'On Hold': 'bg-gray-100 text-gray-600 border-gray-200',
    'Needs Revision': 'bg-red-100 text-red-700 border-red-200',
    'Approved': 'bg-teal-100 text-teal-700 border-teal-200',
  };
  const cls = colorMap[value] || 'bg-gray-100 text-gray-600 border-gray-200';
  return (
    <div className="relative group/status">
      <select
        value={value || ''}
        onChange={e => onChange(e.target.value)}
        className={`text-xs font-500 px-2 py-1 rounded-full border cursor-pointer appearance-none pr-5 ${cls} focus:outline-none focus:ring-1 focus:ring-blue-400 w-full`}
        aria-label="Status"
      >
        <option value="">— Select —</option>
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
      <ChevronDown size={10} className="absolute right-1.5 top-1/2 -translate-y-1/2 pointer-events-none text-current opacity-60" />
    </div>
  );
}

const COLUMN_TYPES = [
  { value: 'text', label: 'Text' },
  { value: 'number', label: 'Number' },
  { value: 'percentage', label: 'Percentage' },
  { value: 'date', label: 'Date' },
  { value: 'dropdown', label: 'Dropdown' },
  { value: 'status', label: 'Status' },
] as const;

function AddColumnPopover({ onAdd }: { onAdd: (col: Omit<CustomColumn, 'id'>) => void }) {
  const [open, setOpen] = useState(false);
  const [label, setLabel] = useState('');
  const [type, setType] = useState<CustomColumn['type']>('text');
  const [optionsText, setOptionsText] = useState('');
  const ref = useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleAdd = () => {
    if (!label.trim()) return;
    const options = (type === 'dropdown' || type === 'status')
      ? optionsText.split(',').map(s => s.trim()).filter(Boolean)
      : undefined;
    onAdd({ label: label.trim(), type, options });
    setLabel('');
    setType('text');
    setOptionsText('');
    setOpen(false);
  };

  const needsOptions = type === 'dropdown' || type === 'status';

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(p => !p)}
        className="btn-soft-accent whitespace-nowrap"
        title="Add new column"
      >
        <Plus size={12} />
        Add Column
      </button>
      {open && (
        <div className="absolute right-0 top-8 z-50 bg-white border border-gray-200 rounded-xl shadow-xl p-4 w-64">
          <p className="text-xs font-700 text-gray-700 mb-3">Add New Column</p>
          <div className="mb-2">
            <label className="text-xs text-gray-500 mb-1 block">Column Name</label>
            <input
              type="text"
              placeholder="e.g. Priority, Notes..."
              value={label}
              onChange={e => setLabel(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleAdd()}
              className="w-full text-xs border border-gray-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-400"
              autoFocus
            />
          </div>
          <div className="mb-2">
            <label className="text-xs text-gray-500 mb-1 block">Column Type</label>
            <div className="grid grid-cols-2 gap-1">
              {COLUMN_TYPES.map(ct => (
                <button
                  key={ct.value}
                  onClick={() => setType(ct.value)}
                  className={`text-xs py-1.5 px-2 rounded-lg border transition-colors ${
                    type === ct.value
                      ? 'bg-blue-600 text-white border-blue-600' :'border-gray-200 text-gray-600 hover:border-blue-300 hover:text-blue-600'
                  }`}
                >
                  {ct.label}
                </button>
              ))}
            </div>
          </div>
          {needsOptions && (
            <div className="mb-2">
              <label className="text-xs text-gray-500 mb-1 block">Options (comma-separated)</label>
              <input
                type="text"
                placeholder="Option1, Option2, Option3"
                value={optionsText}
                onChange={e => setOptionsText(e.target.value)}
                className="w-full text-xs border border-gray-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-400"
              />
            </div>
          )}
          <div className="flex gap-1.5 mt-3">
            <button
              onClick={handleAdd}
              disabled={!label.trim()}
              className="flex-1 text-xs bg-blue-600 text-white rounded-lg py-1.5 hover:bg-blue-700 disabled:opacity-40 transition-colors font-500"
            >
              Add Column
            </button>
            <button
              onClick={() => setOpen(false)}
              className="flex-1 text-xs border border-gray-200 rounded-lg py-1.5 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function EditableTable({
  group, columnHeaders, onHeaderChange,
  onUpdateRow, onDeleteRow, onDuplicateRow,
  onAddColumn, onDeleteColumn, onReorderRows, columnOrder,
}: EditableTableProps) {
  const [deletingRow, setDeletingRow] = useState<string | null>(null);
  const [dragOverRowId, setDragOverRowId] = useState<string | null>(null);
  const dragRowId = useRef<string | null>(null);

  const handleDelete = (rowId: string) => {
    setDeletingRow(rowId);
    setTimeout(() => {
      onDeleteRow(rowId);
      setDeletingRow(null);
    }, 250);
  };

  // Drag and drop handlers
  const handleDragStart = (e: React.DragEvent, rowId: string) => {
    dragRowId.current = rowId;
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', rowId);
  };

  const handleDragOver = (e: React.DragEvent, rowId: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragRowId.current !== rowId) setDragOverRowId(rowId);
  };

  const handleDrop = (e: React.DragEvent, targetRowId: string) => {
    e.preventDefault();
    const sourceId = dragRowId.current;
    if (!sourceId || sourceId === targetRowId) {
      setDragOverRowId(null);
      return;
    }
    const rows = [...group.rows];
    const sourceIdx = rows.findIndex(r => r.id === sourceId);
    const targetIdx = rows.findIndex(r => r.id === targetRowId);
    if (sourceIdx === -1 || targetIdx === -1) return;
    const [moved] = rows.splice(sourceIdx, 1);
    rows.splice(targetIdx, 0, moved);
    const reordered = rows.map((r, i) => ({ ...r, sortOrder: i }));
    onReorderRows(group.id, reordered);
    setDragOverRowId(null);
    dragRowId.current = null;
  };

  const handleDragEnd = () => {
    setDragOverRowId(null);
    dragRowId.current = null;
  };

  const fixedColumnDefs: { key: string; field?: keyof BookRow; width: string; editable?: boolean; type?: string }[] = [
    { key: 'bookName', field: 'bookName', width: 'min-w-[160px]', editable: true, type: 'text' },
    { key: 'totalPages', field: 'totalPages', width: 'min-w-[90px]', editable: true, type: 'number' },
    { key: 'translationDone', field: 'translationDone', width: 'min-w-[110px]', editable: true, type: 'number' },
    { key: 'translator', field: 'translator', width: 'min-w-[110px]', editable: true, type: 'text' },
    { key: 'translationStatus', field: 'translationStatus', width: 'min-w-[130px]', editable: true, type: 'status' },
    { key: 'checkingPhase', field: 'checkingPhase', width: 'min-w-[100px]', editable: true, type: 'number' },
    { key: 'checker', field: 'checker', width: 'min-w-[100px]', editable: true, type: 'text' },
    { key: 'checkingStatus', field: 'checkingStatus', width: 'min-w-[130px]', editable: true, type: 'status' },
    { key: 'proofReader', field: 'proofReader', width: 'min-w-[110px]', editable: true, type: 'text' },
    { key: 'proofReadingStatus', field: 'proofReadingStatus', width: 'min-w-[140px]', editable: true, type: 'status' },
    { key: 'proofReadingDate', field: 'proofReadingDate', width: 'min-w-[130px]', editable: true, type: 'date' },
    { key: 'notesAfterChecking', field: 'notesAfterChecking', width: 'min-w-[160px]', editable: true, type: 'text' },
    { key: 'indesignPh1', field: 'indesignPh1', width: 'min-w-[100px]', editable: true, type: 'number' },
    { key: 'ph1Percent', width: 'min-w-[80px]' },
    { key: 'designer', field: 'designer', width: 'min-w-[130px]', editable: true, type: 'designer' },
    { key: 'indesignPh2', field: 'indesignPh2', width: 'min-w-[100px]', editable: true, type: 'number' },
    { key: 'indesignPh2Status', field: 'indesignPh2Status', width: 'min-w-[140px]', editable: true, type: 'status' },
    { key: 'designerAfterPh2Percent', field: 'designer', width: 'min-w-[130px]', editable: true, type: 'designer' },
    { key: 'finalProofreading', field: 'finalProofreading', width: 'min-w-[110px]', editable: true, type: 'number' },
    { key: 'finalIndesignUpdate', field: 'finalIndesignUpdate', width: 'min-w-[130px]', editable: true, type: 'number' },
    { key: 'finalIndesignStatus', field: 'finalIndesignStatus', width: 'min-w-[150px]', editable: true, type: 'status' },
    { key: 'finalPercent', width: 'min-w-[80px]' },
    { key: 'designerAfterFinalPercent', field: 'designer', width: 'min-w-[130px]', editable: true, type: 'designer' },
  ];

  const customCols = group.customColumns || [];
  const fixedByKey = fixedColumnDefs.reduce<Record<string, typeof fixedColumnDefs[number]>>((acc, col) => {
    acc[col.key] = col;
    return acc;
  }, {});
  const orderedFixedColumnDefs = columnOrder
    .map(key => fixedByKey[key])
    .filter((col): col is typeof fixedColumnDefs[number] => Boolean(col));

  const getStatusOptions = (key: string): string[] => {
    if (key === 'translationStatus') return STATUS_OPTIONS.translation;
    if (key === 'checkingStatus') return STATUS_OPTIONS.checking;
    if (key === 'proofReadingStatus') return STATUS_OPTIONS.proofReading;
    if (key === 'indesignPh2Status' || key === 'finalIndesignStatus') return STATUS_OPTIONS.indesign;
    return [];
  };

  const designerOptions = Array.from(
    new Set(group.rows.map(r => String(r.designer || '').trim()).filter(Boolean))
  );

  return (
    <div className="overflow-x-auto scrollbar-thin">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr>
            <th className="table-th w-8 px-2">#</th>
            <th className="table-th w-24 px-2">
              <span className="inline-flex items-center justify-center rounded-full border border-blue-200 bg-blue-50 px-2 py-0.5 text-[10px] font-700 tracking-wide text-blue-700">
                Actions
              </span>
            </th>
            {orderedFixedColumnDefs.map((col) => (
              <th key={`th-${group.id}-${col.key}`} className={`table-th ${col.width}`}>
                <div className="flex items-center gap-1">
                  <input
                    type="text"
                    value={columnHeaders[col.key] || col.key}
                    onChange={e => onHeaderChange(col.key, e.target.value)}
                    className="header-editable"
                    aria-label={`Edit column header ${col.key}`}
                    title="Click to rename this column"
                  />
                </div>
              </th>
            ))}
            {customCols.map((col) => (
              <th key={`th-custom-${col.id}`} className="table-th min-w-[110px]">
                <div className="flex items-center gap-1 group/colhead">
                  <input
                    type="text"
                    value={col.label}
                    onChange={e => onHeaderChange(`custom_${col.id}`, e.target.value)}
                    className="header-editable flex-1 min-w-0"
                    aria-label={`Edit custom column ${col.label}`}
                    title="Click to rename this column"
                  />
                  <button
                    onClick={() => onDeleteColumn(group.id, col.id)}
                    className="icon-btn-danger opacity-0 group-hover/colhead:opacity-100 flex-shrink-0"
                    title="Delete this column"
                    aria-label={`Delete column ${col.label}`}
                  >
                    <X size={11} />
                  </button>
                </div>
              </th>
            ))}
            <th className="table-th w-32 px-2">
              <AddColumnPopover
                onAdd={(colDef) => {
                  const newCol: CustomColumn = {
                    id: `col-${Date.now()}-${Math.floor(Math.random() * 9999)}`,
                    ...colDef,
                  };
                  onAddColumn(group.id, newCol);
                }}
              />
            </th>
          </tr>
        </thead>
        <tbody>
          {group.rows.length === 0 && (
            <tr>
              <td colSpan={fixedColumnDefs.length + customCols.length + 3} className="px-4 py-8 text-center text-gray-400 text-sm">
                No books in this group yet. Click &quot;Add Row&quot; to get started.
              </td>
            </tr>
          )}
          {group.rows.map((row, idx) => {
            const ph1 = calcPh1Percent(row);
            const finalPct = calcFinalPercent(row);
            const isDeleting = deletingRow === row.id;
            const isDragOver = dragOverRowId === row.id;

            return (
              <tr
                key={row.id}
                draggable
                onDragStart={e => handleDragStart(e, row.id)}
                onDragOver={e => handleDragOver(e, row.id)}
                onDrop={e => handleDrop(e, row.id)}
                onDragEnd={handleDragEnd}
                className={`group/row transition-all duration-200 ${isDeleting ? 'opacity-0 scale-95' : 'opacity-100'} ${isDragOver ? 'bg-blue-100 border-t-2 border-blue-400' : idx % 2 === 0 ? 'bg-white hover:bg-blue-50/40' : 'bg-gray-50/50 hover:bg-blue-50/40'}`}
              >
                <td className="table-td text-center text-gray-400 text-xs w-8 px-2">
                  <div className="flex items-center justify-center gap-0.5">
                    <GripVertical
                      size={13}
                      className="text-gray-400 cursor-grab active:cursor-grabbing transition-opacity"
                      title="Drag to reorder"
                    />
                    <span>{idx + 1}</span>
                  </div>
                </td>

                {/* Actions */}
                <td className="table-td w-24 px-2">
                  <div className="flex items-center justify-center gap-1 rounded-full border border-slate-200 bg-white/80 px-1.5 py-1 shadow-sm">
                    <button
                      onClick={() => onDuplicateRow(row.id)}
                      className="icon-btn-soft"
                      title="Duplicate this row"
                      aria-label="Duplicate row"
                    >
                      <Copy size={13} />
                    </button>
                    <button
                      onClick={() => handleDelete(row.id)}
                      className="icon-btn-danger"
                      title="Delete this row"
                      aria-label="Delete row"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </td>

                {orderedFixedColumnDefs.map(col => {
                  if (col.key === 'ph1Percent') {
                    return (
                      <td key={`td-${row.id}-ph1`} className="table-td px-2">
                        <PercentCell value={ph1} color={group.color} />
                      </td>
                    );
                  }
                  if (col.key === 'finalPercent') {
                    return (
                      <td key={`td-${row.id}-final`} className="table-td px-2">
                        <PercentCell value={finalPct} color={group.color} />
                      </td>
                    );
                  }
                  if (!col.field) return null;
                  const field = col.field;
                  const isNumeric = NUMERIC_FIELDS.includes(field as NumericField);
                  const value = row[field] ?? '';

                  // Status fields
                  if (col.type === 'status') {
                    const opts = getStatusOptions(col.key);
                    return (
                      <td key={`td-${row.id}-${col.key}`} className={`table-td ${col.width}`}>
                        <StatusBadge
                          value={String(value)}
                          options={opts}
                          onChange={v => onUpdateRow(row.id, field, v)}
                        />
                      </td>
                    );
                  }

                  if (col.type === 'designer') {
                    return (
                      <td key={`td-${row.id}-${col.key}`} className={`table-td ${col.width}`}>
                        <select
                          value={String(value)}
                          onChange={e => onUpdateRow(row.id, field, e.target.value)}
                          className="cell-input text-xs"
                          aria-label={`${columnHeaders[col.key] || col.key} for ${row.bookName}`}
                        >
                          <option value="">Select Designer</option>
                          {designerOptions.map(option => (
                            <option key={option} value={option}>{option}</option>
                          ))}
                        </select>
                      </td>
                    );
                  }

                  // Date fields
                  if (col.type === 'date') {
                    return (
                      <td key={`td-${row.id}-${col.key}`} className={`table-td ${col.width}`}>
                        <input
                          type="date"
                          value={String(value)}
                          onChange={e => onUpdateRow(row.id, field, e.target.value)}
                          className="cell-input text-xs"
                          aria-label={`${columnHeaders[col.key] || col.key} for ${row.bookName}`}
                        />
                      </td>
                    );
                  }

                  return (
                    <td key={`td-${row.id}-${col.key}`} className={`table-td ${col.width}`}>
                      <input
                        type={col.type === 'number' ? 'number' : 'text'}
                        value={String(value)}
                        onChange={e => {
                          const newVal = isNumeric ? (parseInt(e.target.value) || 0) : e.target.value;
                          onUpdateRow(row.id, field, newVal);
                        }}
                        className={`cell-input ${isNumeric ? 'text-right tabular-nums' : ''}`}
                        aria-label={`${columnHeaders[col.key] || col.key} for ${row.bookName}`}
                        min={isNumeric ? 0 : undefined}
                      />
                    </td>
                  );
                })}

                {/* Custom column cells */}
                {customCols.map(col => {
                  const isCustomNumeric = col.type === 'number' || col.type === 'percentage';
                  const val = row[col.id] ?? (isCustomNumeric ? 0 : '');

                  if (col.type === 'status' || col.type === 'dropdown') {
                    const opts = col.options || [];
                    return (
                      <td key={`td-${row.id}-custom-${col.id}`} className="table-td min-w-[110px]">
                        <select
                          value={String(val)}
                          onChange={e => onUpdateRow(row.id, col.id as keyof BookRow, e.target.value)}
                          className="cell-input text-xs"
                          aria-label={`${col.label} for ${row.bookName}`}
                        >
                          <option value="">— Select —</option>
                          {opts.map(o => <option key={o} value={o}>{o}</option>)}
                        </select>
                      </td>
                    );
                  }

                  if (col.type === 'date') {
                    return (
                      <td key={`td-${row.id}-custom-${col.id}`} className="table-td min-w-[110px]">
                        <input
                          type="date"
                          value={String(val)}
                          onChange={e => onUpdateRow(row.id, col.id as keyof BookRow, e.target.value)}
                          className="cell-input text-xs"
                          aria-label={`${col.label} for ${row.bookName}`}
                        />
                      </td>
                    );
                  }

                  return (
                    <td key={`td-${row.id}-custom-${col.id}`} className="table-td min-w-[110px]">
                      <div className="relative">
                        <input
                          type={isCustomNumeric ? 'number' : 'text'}
                          value={String(val)}
                          onChange={e => {
                            if (col.type === 'percentage') {
                              const rawValue = e.target.value;
                              const parsed = rawValue === '' ? 0 : Number(rawValue);
                              const newVal = Number.isFinite(parsed) ? Math.max(0, Math.min(100, parsed)) : 0;
                              onUpdateRow(row.id, col.id as keyof BookRow, newVal);
                              return;
                            }
                            const newVal = col.type === 'number' ? (parseInt(e.target.value) || 0) : e.target.value;
                            onUpdateRow(row.id, col.id as keyof BookRow, newVal);
                          }}
                          className={`cell-input ${isCustomNumeric ? 'text-right tabular-nums' : ''} ${col.type === 'percentage' ? 'pr-5' : ''}`}
                          aria-label={`${col.label} for ${row.bookName}`}
                          min={isCustomNumeric ? 0 : undefined}
                          max={col.type === 'percentage' ? 100 : undefined}
                          step={col.type === 'percentage' ? '0.01' : undefined}
                        />
                        {col.type === 'percentage' && (
                          <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-xs text-gray-400">%</span>
                        )}
                      </div>
                    </td>
                  );
                })}

                {/* Empty add-column spacer cell */}
                <td className="table-td w-32" />
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
