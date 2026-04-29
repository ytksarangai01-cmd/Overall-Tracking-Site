import type { BookRow, LanguageGroup } from '@/data/sampleData';

export type StageField = 'translationDone' | 'checkingPhase' | 'indesignPh1' | 'indesignPh2' | 'finalProofreading' | 'finalIndesignUpdate';

export interface StageBreakdownItem {
  id: StageField;
  label: string;
  totalPages: number;
  completedPages: number;
  pendingPages: number;
  percent: number;
}

const STAGE_CONFIG: { id: StageField; label: string }[] = [
  { id: 'translationDone', label: 'Translation' },
  { id: 'checkingPhase', label: 'Checking' },
  { id: 'indesignPh1', label: 'InDesign Phase 1' },
  { id: 'indesignPh2', label: 'InDesign Phase 2' },
  { id: 'finalProofreading', label: 'Final Proof Reading' },
  { id: 'finalIndesignUpdate', label: 'Final InDesign' },
];

function getSafeTotalPages(row: BookRow): number {
  return Math.max(0, Number(row.totalPages) || 0);
}

function getStageCompletedPages(row: BookRow, field: StageField): number {
  const totalPages = getSafeTotalPages(row);
  const value = Math.max(0, Number(row[field]) || 0);
  return Math.min(totalPages, value);
}

function buildStageBreakdown(rows: BookRow[]): StageBreakdownItem[] {
  const totalPages = rows.reduce((sum, row) => sum + getSafeTotalPages(row), 0);

  return STAGE_CONFIG.map(stage => {
    const completedPages = rows.reduce((sum, row) => sum + getStageCompletedPages(row, stage.id), 0);
    const pendingPages = Math.max(0, totalPages - completedPages);
    const percent = totalPages > 0 ? Math.round((completedPages / totalPages) * 100) : 0;
    return {
      id: stage.id,
      label: stage.label,
      totalPages,
      completedPages,
      pendingPages,
      percent,
    };
  });
}

export function calcPh1Percent(row: BookRow): number {
  const totalPages = getSafeTotalPages(row);
  if (!totalPages) return 0;
  return Math.round((getStageCompletedPages(row, 'indesignPh1') / totalPages) * 100);
}

export function calcFinalPercent(row: BookRow): number {
  const totalPages = getSafeTotalPages(row);
  if (!totalPages) return 0;
  return Math.round((getStageCompletedPages(row, 'finalIndesignUpdate') / totalPages) * 100);
}

export function calcPendingWork(row: BookRow): number {
  return Math.max(0, getSafeTotalPages(row) - getStageCompletedPages(row, 'finalIndesignUpdate'));
}

export interface GroupStats {
  totalBooks: number;
  totalPages: number;
  completedPages: number;
  pendingPages: number;
  avgCompletion: number;
  stageBreakdown: StageBreakdownItem[];
}

export function calcGroupStats(rows: BookRow[]): GroupStats {
  const totalBooks = rows.length;
  const stageBreakdown = buildStageBreakdown(rows);
  const totalPages = stageBreakdown[0]?.totalPages || 0;
  const finalStage = stageBreakdown.find(stage => stage.id === 'finalIndesignUpdate');
  const completedPages = finalStage?.completedPages || 0;
  const pendingPages = Math.max(0, totalPages - completedPages);
  const avgCompletion = totalPages > 0 ? Math.round((completedPages / totalPages) * 100) : 0;
  return { totalBooks, totalPages, completedPages, pendingPages, avgCompletion, stageBreakdown };
}

export interface WorkflowStats {
  totalProjects: number;
  pendingTranslation: number;
  completedTranslation: number;
  pendingChecking: number;
  completedChecking: number;
  pendingProofReading: number;
  completedProofReading: number;
  overallProgress: number;
  delayedTasks: number;
  todayCompleted: number;
}

export function calcWorkflowStats(groups: LanguageGroup[]): WorkflowStats {
  const allRows = groups.flatMap(g => g.rows);
  const totalProjects = allRows.length;

  const pendingTranslation = allRows.filter(r =>
    !r.translationStatus || r.translationStatus === 'Pending' || r.translationStatus === 'In Progress'
  ).length;
  const completedTranslation = allRows.filter(r => r.translationStatus === 'Completed').length;

  const pendingChecking = allRows.filter(r =>
    !r.checkingStatus || r.checkingStatus === 'Pending' || r.checkingStatus === 'In Progress'
  ).length;
  const completedChecking = allRows.filter(r => r.checkingStatus === 'Completed').length;

  const pendingProofReading = allRows.filter(r =>
    !r.proofReadingStatus || r.proofReadingStatus === 'Pending' || r.proofReadingStatus === 'In Progress'
  ).length;
  const completedProofReading = allRows.filter(r => r.proofReadingStatus === 'Completed').length;

  const totalPages = allRows.reduce((s, r) => s + (r.totalPages || 0), 0);
  const completedPages = allRows.reduce((s, r) => s + (r.finalIndesignUpdate || 0), 0);
  const overallProgress = totalPages > 0 ? Math.round((completedPages / totalPages) * 100) : 0;

  // Delayed: translation done but checking not started, or checking done but proofread not started
  const delayedTasks = allRows.filter(r =>
    (r.translationStatus === 'Completed' && (!r.checkingStatus || r.checkingStatus === 'Pending')) ||
    (r.checkingStatus === 'Completed' && (!r.proofReadingStatus || r.proofReadingStatus === 'Pending'))
  ).length;

  // Today completed: rows with proofReadingDate = today
  const today = new Date().toISOString().split('T')[0];
  const todayCompleted = allRows.filter(r => r.proofReadingDate === today).length;

  return {
    totalProjects,
    pendingTranslation,
    completedTranslation,
    pendingChecking,
    completedChecking,
    pendingProofReading,
    completedProofReading,
    overallProgress,
    delayedTasks,
    todayCompleted,
  };
}

export interface GlobalStats {
  totalBooks: number;
  totalPages: number;
  completedPages: number;
  pendingPages: number;
  overallPercent: number;
  activeTranslators: number;
  activeDesigners: number;
  activeCheckers: number;
  activeProofReaders: number;
  finalReadyBooks: number;
  workflow: WorkflowStats;
}

export function calcGlobalStats(groups: LanguageGroup[]): GlobalStats {
  const allRows = groups.flatMap(g => g.rows);
  const totalBooks = allRows.length;
  const totalPages = allRows.reduce((sum, row) => sum + getSafeTotalPages(row), 0);
  const completedPages = allRows.reduce((sum, row) => sum + getStageCompletedPages(row, 'finalIndesignUpdate'), 0);
  const pendingPages = Math.max(0, totalPages - completedPages);
  const overallPercent = totalPages > 0 ? Math.round((completedPages / totalPages) * 100) : 0;
  const activeTranslators = new Set(allRows.map(r => r.translator).filter(Boolean)).size;
  const activeDesigners = new Set(allRows.map(r => r.designer).filter(Boolean)).size;
  const activeCheckers = new Set(allRows.map(r => r.checker).filter(Boolean)).size;
  const activeProofReaders = new Set(allRows.map(r => r.proofReader).filter(Boolean)).size;
  const finalReadyBooks = allRows.filter(r => calcFinalPercent(r) >= 100).length;
  const workflow = calcWorkflowStats(groups);
  return { totalBooks, totalPages, completedPages, pendingPages, overallPercent, activeTranslators, activeDesigners, activeCheckers, activeProofReaders, finalReadyBooks, workflow };
}

export function getTranslatorWorkload(groups: LanguageGroup[]): { name: string; pages: number; books: number; completed: number }[] {
  const allRows = groups.flatMap(g => g.rows);
  const map: Record<string, { pages: number; books: number; completed: number }> = {};
  allRows.forEach(r => {
    if (!r.translator) return;
    if (!map[r.translator]) map[r.translator] = { pages: 0, books: 0, completed: 0 };
    map[r.translator].pages += r.translationDone || 0;
    map[r.translator].books += 1;
    if (r.translationStatus === 'Completed') map[r.translator].completed += 1;
  });
  return Object.entries(map).map(([name, v]) => ({ name, ...v })).sort((a, b) => b.pages - a.pages);
}

export function getCheckerWorkload(groups: LanguageGroup[]): { name: string; pages: number; books: number; completed: number }[] {
  const allRows = groups.flatMap(g => g.rows);
  const map: Record<string, { pages: number; books: number; completed: number }> = {};
  allRows.forEach(r => {
    if (!r.checker) return;
    if (!map[r.checker]) map[r.checker] = { pages: 0, books: 0, completed: 0 };
    map[r.checker].pages += r.checkingPhase || 0;
    map[r.checker].books += 1;
    if (r.checkingStatus === 'Completed') map[r.checker].completed += 1;
  });
  return Object.entries(map).map(([name, v]) => ({ name, ...v })).sort((a, b) => b.pages - a.pages);
}

export function getProofReaderWorkload(groups: LanguageGroup[]): { name: string; pages: number; books: number; completed: number }[] {
  const allRows = groups.flatMap(g => g.rows);
  const map: Record<string, { pages: number; books: number; completed: number }> = {};
  allRows.forEach(r => {
    if (!r.proofReader) return;
    if (!map[r.proofReader]) map[r.proofReader] = { pages: 0, books: 0, completed: 0 };
    map[r.proofReader].pages += r.finalProofreading || 0;
    map[r.proofReader].books += 1;
    if (r.proofReadingStatus === 'Completed') map[r.proofReader].completed += 1;
  });
  return Object.entries(map).map(([name, v]) => ({ name, ...v })).sort((a, b) => b.pages - a.pages);
}

export function getDesignerProductivity(groups: LanguageGroup[]): { name: string; ph1: number; ph2: number }[] {
  const allRows = groups.flatMap(g => g.rows);
  const map: Record<string, { ph1: number; ph2: number }> = {};
  allRows.forEach(r => {
    if (!r.designer) return;
    if (!map[r.designer]) map[r.designer] = { ph1: 0, ph2: 0 };
    map[r.designer].ph1 += r.indesignPh1 || 0;
    map[r.designer].ph2 += r.indesignPh2 || 0;
  });
  return Object.entries(map).map(([name, v]) => ({ name, ...v })).sort((a, b) => (b.ph1 + b.ph2) - (a.ph1 + a.ph2));
}

export function getLanguageProgress(groups: LanguageGroup[]): { language: string; total: number; completed: number; percent: number }[] {
  return groups.map(g => {
    const stats = calcGroupStats(g.rows);
    return { language: g.language, total: stats.totalPages, completed: stats.completedPages, percent: stats.avgCompletion };
  });
}

export function getPendingComparison(groups: LanguageGroup[]): { language: string; pending: number; completed: number }[] {
  return groups.map(g => {
    const stats = calcGroupStats(g.rows);
    return { language: g.language, pending: stats.pendingPages, completed: stats.completedPages };
  });
}

export function getBookProgressData(groups: LanguageGroup[]): { name: string; final: number; language: string }[] {
  return groups.flatMap(g =>
    g.rows.map(r => ({
      name: r.bookName.length > 20 ? r.bookName.slice(0, 18) + '…' : r.bookName,
      final: calcFinalPercent(r),
      language: g.language,
    }))
  );
}
export function getStageProgressByLanguage(
  groups: LanguageGroup[],
  field: StageField
): { language: string; totalPages: number; completedPages: number; pendingPages: number; percent: number }[] {
  return groups.map(g => {
    const totalPages = g.rows.reduce((sum, row) => sum + getSafeTotalPages(row), 0);
    const completedPages = g.rows.reduce((sum, row) => sum + getStageCompletedPages(row, field), 0);
    const pendingPages = Math.max(0, totalPages - completedPages);
    const percent = totalPages > 0 ? Math.round((completedPages / totalPages) * 100) : 0;
    return { language: g.language, totalPages, completedPages, pendingPages, percent };
  });
}

export function getCustomNumericColumnsSummary(
  groups: LanguageGroup[]
): { label: string; total: number }[] {
  const accumulator: Record<string, number> = {};
  groups.forEach(group => {
    const customCols = group.customColumns || [];
    customCols.forEach(col => {
      if (col.type !== 'number' && col.type !== 'percentage') return;
      const total = group.rows.reduce((sum, row) => sum + (Number(row[col.id]) || 0), 0);
      accumulator[col.label] = (accumulator[col.label] || 0) + total;
    });
  });

  return Object.entries(accumulator)
    .map(([label, total]) => ({ label, total }))
    .sort((a, b) => b.total - a.total);
}
