// Backend integration point: replace with server-side export if needed
import type { LanguageGroup } from '@/data/sampleData';
import { calcPh1Percent, calcFinalPercent, calcPendingWork, calcGroupStats, calcGlobalStats } from './formulas';

function toSafeSheetName(name: string): string {
  const cleaned = name
    .replace(/[\\/?*\[\]:]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return (cleaned || 'Sheet').slice(0, 31);
}

export async function exportToExcel(groups: LanguageGroup[], columnHeaders: Record<string, string>): Promise<void> {
  const XLSX = await import('xlsx');

  const wb = XLSX.utils.book_new();
  const usedSheetNames = new Set<string>();

  const nextUniqueSheetName = (rawName: string): string => {
    const base = toSafeSheetName(rawName);
    if (!usedSheetNames.has(base)) {
      usedSheetNames.add(base);
      return base;
    }
    let i = 2;
    while (true) {
      const suffix = ` (${i})`;
      const candidate = `${base.slice(0, 31 - suffix.length)}${suffix}`;
      if (!usedSheetNames.has(candidate)) {
        usedSheetNames.add(candidate);
        return candidate;
      }
      i++;
    }
  };

  groups.forEach(group => {
    const customCols = group.customColumns || [];
    const headers = [
      columnHeaders.bookName || 'Book Name',
      columnHeaders.totalPages || 'Total Pages',
      columnHeaders.translationDone || 'Translation Done',
      columnHeaders.translator || 'Translator',
      columnHeaders.translationStatus || 'Translation Status',
      columnHeaders.checkingPhase || 'Checking Phase',
      columnHeaders.checker || 'Checker',
      columnHeaders.checkingStatus || 'Checking Status',
      columnHeaders.proofReader || 'Proof Reader',
      columnHeaders.proofReadingStatus || 'Proof Reading Status',
      columnHeaders.proofReadingDate || 'Proof Reading Date',
      columnHeaders.notesAfterChecking || 'Notes After Checking',
      columnHeaders.indesignPh1 || 'InDesign Ph.1',
      columnHeaders.ph1Percent || 'Ph.1 %',
      columnHeaders.designer || 'Designer',
      columnHeaders.indesignPh2 || 'InDesign Ph.2',
      columnHeaders.indesignPh2Status || 'InDesign Ph.2 Status',
      columnHeaders.designerAfterPh2Percent || 'Designer',
      columnHeaders.finalProofreading || 'Final Proofread',
      columnHeaders.finalIndesignUpdate || 'Final InDesign Update',
      columnHeaders.finalIndesignStatus || 'Final InDesign Status',
      columnHeaders.finalPercent || 'Final %',
      columnHeaders.designerAfterFinalPercent || 'Designer',
      'Pending Work',
      ...customCols.map(c => c.label),
    ];

    const dataRows = group.rows.map(r => [
      r.bookName,
      r.totalPages,
      r.translationDone,
      r.translator,
      r.translationStatus || '',
      r.checkingPhase,
      r.checker,
      r.checkingStatus || '',
      r.proofReader || '',
      r.proofReadingStatus || '',
      r.proofReadingDate || '',
      r.notesAfterChecking || '',
      r.indesignPh1,
      `${calcPh1Percent(r)}%`,
      r.designer,
      r.indesignPh2,
      r.indesignPh2Status || '',
      r.designer || '',
      r.finalProofreading,
      r.finalIndesignUpdate,
      r.finalIndesignStatus || '',
      `${calcFinalPercent(r)}%`,
      r.designer || '',
      calcPendingWork(r),
      ...customCols.map(c => r[c.id] ?? ''),
    ]);

    const stats = calcGroupStats(group.rows);
    const footerRow = [
      `TOTAL (${stats.totalBooks} books)`,
      stats.totalPages,
      '', '', '', '', '', '', '', '', '', '',
      '', '', '', '', '', '', '',
      '', '',
      stats.completedPages,
      '',
      `${stats.avgCompletion}%`,
      stats.pendingPages,
      ...customCols.map(() => ''),
    ];

    const wsData = [headers, ...dataRows, footerRow];
    const ws = XLSX.utils.aoa_to_sheet(wsData);
    ws['!cols'] = headers.map((_, i) => ({ wch: i === 0 ? 30 : i === 11 ? 25 : 14 }));
    XLSX.utils.book_append_sheet(wb, ws, nextUniqueSheetName(group.language));
  });

  // Summary sheet
  const global = calcGlobalStats(groups);
  const wf = global.workflow;
  const summaryData = [
    ['Metric', 'Value'],
    ['Total Projects', global.totalBooks],
    ['Total Pages', global.totalPages],
    ['Completed Pages', global.completedPages],
    ['Pending Pages', global.pendingPages],
    ['Overall Completion %', `${global.overallPercent}%`],
    ['', ''],
    ['Translation Pending', wf.pendingTranslation],
    ['Translation Completed', wf.completedTranslation],
    ['Checking Pending', wf.pendingChecking],
    ['Checking Completed', wf.completedChecking],
    ['Proof Reading Pending', wf.pendingProofReading],
    ['Proof Reading Completed', wf.completedProofReading],
    ['', ''],
    ['Delayed Tasks', wf.delayedTasks],
    ['Today Completed', wf.todayCompleted],
    ['Active Translators', global.activeTranslators],
    ['Active Designers', global.activeDesigners],
    ['Final Ready Books', global.finalReadyBooks],
  ];
  const summaryWs = XLSX.utils.aoa_to_sheet(summaryData);
  summaryWs['!cols'] = [{ wch: 28 }, { wch: 16 }];
  XLSX.utils.book_append_sheet(wb, summaryWs, 'Summary Dashboard');

  XLSX.writeFile(wb, 'Translation_Seva_Report.xlsx');
}
