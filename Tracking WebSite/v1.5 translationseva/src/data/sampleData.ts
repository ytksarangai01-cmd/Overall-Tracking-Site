export interface BookRow {
  id: string;
  bookName: string;
  totalPages: number;
  translationDone: number;
  translator: string;
  translationStatus: string;
  checkingPhase: number;
  checker: string;
  checkingStatus: string;
  proofReader: string;
  proofReadingStatus: string;
  proofReadingDate: string;
  notesAfterChecking: string;
  indesignPh1: number;
  designer: string;
  indesignPh2: number;
  indesignPh2Status?: string;
  finalProofreading: number;
  finalIndesignUpdate: number;
  finalIndesignStatus?: string;
  sortOrder?: number;
  [key: string]: string | number | undefined;
}

export interface CustomColumn {
  id: string;
  label: string;
  type: 'text' | 'number' | 'percentage' | 'date' | 'dropdown' | 'status';
  options?: string[]; // for dropdown/status types
}

export interface LanguageGroup {
  id: string;
  language: string;
  color: string;
  rows: BookRow[];
  customColumns: CustomColumn[];
}

export const LANGUAGE_COLORS = [
  '#F97316', '#8B5CF6', '#10B981', '#3B82F6', '#EF4444',
  '#F59E0B', '#EC4899', '#14B8A6', '#6366F1', '#84CC16',
];

export const INITIAL_COLUMN_HEADERS: Record<string, string> = {
  bookName: 'Book Name',
  totalPages: 'Total Pages',
  translationDone: 'Translation Done',
  translator: 'Translator',
  translationStatus: 'Translation Status',
  checkingPhase: 'Checking Phase',
  checker: 'Checker',
  checkingStatus: 'Checking Status',
  proofReader: 'Proof Reader',
  proofReadingStatus: 'Proof Reading Status',
  proofReadingDate: 'Proof Reading Date',
  notesAfterChecking: 'Notes After Checking',
  indesignPh1: 'InDesign Ph.1',
  ph1Percent: 'Ph.1 %',
  designer: 'Designer',
  designerAfterPh2Percent: 'Designer',
  indesignPh2: 'InDesign Ph.2',
  indesignPh2Status: 'InDesign Ph.2 Status',
  finalProofreading: 'Final Proofread',
  finalIndesignUpdate: 'Final InDesign Update',
  finalIndesignStatus: 'Final InDesign Status',
  finalPercent: 'Final %',
  designerAfterFinalPercent: 'Designer',
};

export const STATUS_OPTIONS = {
  translation: ['Pending', 'In Progress', 'Completed', 'On Hold'],
  checking: ['Pending', 'In Progress', 'Completed', 'Needs Revision'],
  proofReading: ['Pending', 'In Progress', 'Completed', 'Approved'],
  indesign: ['Pending', 'In Progress', 'Completed', 'Needs Revision'],
};

export const INITIAL_DATA: LanguageGroup[] = [
  {
    id: 'lang-hindi',
    language: 'Hindi',
    color: '#F97316',
    customColumns: [],
    rows: [
      { id: 'hi-001', bookName: 'Ramcharitmanas Vol.1', totalPages: 320, translationDone: 320, translator: 'Arjun Sharma', translationStatus: 'Completed', checkingPhase: 310, checker: 'Priya Nair', checkingStatus: 'Completed', proofReader: 'Sunita Rao', proofReadingStatus: 'Completed', proofReadingDate: '2024-03-15', notesAfterChecking: 'Minor corrections done', indesignPh1: 290, designer: 'Rahul Verma', indesignPh2: 260, indesignPh2Status: 'Completed', finalProofreading: 250, finalIndesignUpdate: 240, finalIndesignStatus: 'Completed', sortOrder: 0 },
      { id: 'hi-002', bookName: 'Bhagavad Gita Commentary', totalPages: 480, translationDone: 480, translator: 'Meera Joshi', translationStatus: 'Completed', checkingPhase: 460, checker: 'Sunita Rao', checkingStatus: 'Completed', proofReader: 'Anita Gupta', proofReadingStatus: 'In Progress', proofReadingDate: '2024-04-01', notesAfterChecking: 'Glossary needs review', indesignPh1: 420, designer: 'Deepak Kumar', indesignPh2: 380, indesignPh2Status: 'In Progress', finalProofreading: 360, finalIndesignUpdate: 340, finalIndesignStatus: 'In Progress', sortOrder: 1 },
      { id: 'hi-003', bookName: 'Panchatantra Stories', totalPages: 210, translationDone: 200, translator: 'Vikram Singh', translationStatus: 'In Progress', checkingPhase: 190, checker: 'Anita Gupta', checkingStatus: 'In Progress', proofReader: '', proofReadingStatus: 'Pending', proofReadingDate: '', notesAfterChecking: '', indesignPh1: 170, designer: 'Rahul Verma', indesignPh2: 140, indesignPh2Status: 'In Progress', finalProofreading: 120, finalIndesignUpdate: 100, finalIndesignStatus: 'Pending', sortOrder: 2 },
      { id: 'hi-004', bookName: 'Upanishads Essence', totalPages: 560, translationDone: 520, translator: 'Arjun Sharma', translationStatus: 'In Progress', checkingPhase: 490, checker: 'Priya Nair', checkingStatus: 'In Progress', proofReader: '', proofReadingStatus: 'Pending', proofReadingDate: '', notesAfterChecking: '', indesignPh1: 440, designer: 'Neha Patel', indesignPh2: 380, indesignPh2Status: 'In Progress', finalProofreading: 320, finalIndesignUpdate: 280, finalIndesignStatus: 'Pending', sortOrder: 3 },
      { id: 'hi-005', bookName: 'Vedic Mathematics', totalPages: 180, translationDone: 180, translator: 'Ravi Tiwari', translationStatus: 'Completed', checkingPhase: 180, checker: 'Sunita Rao', checkingStatus: 'Completed', proofReader: 'Priya Nair', proofReadingStatus: 'Completed', proofReadingDate: '2024-02-20', notesAfterChecking: 'All clear', indesignPh1: 180, designer: 'Deepak Kumar', indesignPh2: 180, indesignPh2Status: 'Completed', finalProofreading: 180, finalIndesignUpdate: 180, finalIndesignStatus: 'Completed', sortOrder: 4 },
      { id: 'hi-006', bookName: 'Yoga Sutras of Patanjali', totalPages: 240, translationDone: 230, translator: 'Meera Joshi', translationStatus: 'In Progress', checkingPhase: 215, checker: 'Anita Gupta', checkingStatus: 'In Progress', proofReader: '', proofReadingStatus: 'Pending', proofReadingDate: '', notesAfterChecking: '', indesignPh1: 190, designer: 'Neha Patel', indesignPh2: 160, indesignPh2Status: 'In Progress', finalProofreading: 130, finalIndesignUpdate: 110, finalIndesignStatus: 'Pending', sortOrder: 5 },
    ],
  },
  {
    id: 'lang-marathi',
    language: 'Marathi',
    color: '#8B5CF6',
    customColumns: [],
    rows: [
      { id: 'mr-001', bookName: 'Dnyaneshwari Abridged', totalPages: 400, translationDone: 400, translator: 'Suresh Kulkarni', translationStatus: 'Completed', checkingPhase: 385, checker: 'Kavita Desai', checkingStatus: 'Completed', proofReader: 'Rekha Shinde', proofReadingStatus: 'Completed', proofReadingDate: '2024-03-10', notesAfterChecking: 'Approved', indesignPh1: 360, designer: 'Amit Joshi', indesignPh2: 330, indesignPh2Status: 'In Progress', finalProofreading: 310, finalIndesignUpdate: 295, finalIndesignStatus: 'In Progress', sortOrder: 0 },
      { id: 'mr-002', bookName: 'Tukaram Gatha Vol.2', totalPages: 290, translationDone: 280, translator: 'Anand Pawar', translationStatus: 'In Progress', checkingPhase: 265, checker: 'Rekha Shinde', checkingStatus: 'In Progress', proofReader: '', proofReadingStatus: 'Pending', proofReadingDate: '', notesAfterChecking: '', indesignPh1: 240, designer: 'Priti Patil', indesignPh2: 200, indesignPh2Status: 'In Progress', finalProofreading: 180, finalIndesignUpdate: 155, finalIndesignStatus: 'Pending', sortOrder: 1 },
      { id: 'mr-003', bookName: 'Shivaji Maharaj Chronicles', totalPages: 510, translationDone: 490, translator: 'Suresh Kulkarni', translationStatus: 'In Progress', checkingPhase: 470, checker: 'Kavita Desai', checkingStatus: 'In Progress', proofReader: '', proofReadingStatus: 'Pending', proofReadingDate: '', notesAfterChecking: '', indesignPh1: 430, designer: 'Amit Joshi', indesignPh2: 370, indesignPh2Status: 'In Progress', finalProofreading: 300, finalIndesignUpdate: 250, finalIndesignStatus: 'Pending', sortOrder: 2 },
      { id: 'mr-004', bookName: 'Marathi Lokgeet Collection', totalPages: 160, translationDone: 160, translator: 'Nirmala Bhosle', translationStatus: 'Completed', checkingPhase: 160, checker: 'Rekha Shinde', checkingStatus: 'Completed', proofReader: 'Kavita Desai', proofReadingStatus: 'Completed', proofReadingDate: '2024-01-25', notesAfterChecking: 'Perfect', indesignPh1: 160, designer: 'Priti Patil', indesignPh2: 160, indesignPh2Status: 'Completed', finalProofreading: 160, finalIndesignUpdate: 160, finalIndesignStatus: 'Completed', sortOrder: 3 },
      { id: 'mr-005', bookName: 'Sant Eknath Charitra', totalPages: 350, translationDone: 320, translator: 'Anand Pawar', translationStatus: 'In Progress', checkingPhase: 290, checker: 'Kavita Desai', checkingStatus: 'In Progress', proofReader: '', proofReadingStatus: 'Pending', proofReadingDate: '', notesAfterChecking: '', indesignPh1: 250, designer: 'Amit Joshi', indesignPh2: 200, indesignPh2Status: 'In Progress', finalProofreading: 160, finalIndesignUpdate: 120, finalIndesignStatus: 'Pending', sortOrder: 4 },
    ],
  },
  {
    id: 'lang-bengali',
    language: 'Bengali',
    color: '#10B981',
    customColumns: [],
    rows: [
      { id: 'bn-001', bookName: 'Gitanjali Modern Edition', totalPages: 220, translationDone: 220, translator: 'Dipankar Bose', translationStatus: 'Completed', checkingPhase: 215, checker: 'Sudha Chatterjee', checkingStatus: 'Completed', proofReader: 'Mita Sen', proofReadingStatus: 'Completed', proofReadingDate: '2024-03-05', notesAfterChecking: 'Excellent work', indesignPh1: 210, designer: 'Ratan Das', indesignPh2: 205, indesignPh2Status: 'Completed', finalProofreading: 200, finalIndesignUpdate: 198, finalIndesignStatus: 'Completed', sortOrder: 0 },
      { id: 'bn-002', bookName: 'Feluda Samagra Vol.3', totalPages: 380, translationDone: 360, translator: 'Arnab Ghosh', translationStatus: 'In Progress', checkingPhase: 340, checker: 'Mita Sen', checkingStatus: 'In Progress', proofReader: '', proofReadingStatus: 'Pending', proofReadingDate: '', notesAfterChecking: '', indesignPh1: 310, designer: 'Kamalika Roy', indesignPh2: 270, indesignPh2Status: 'In Progress', finalProofreading: 230, finalIndesignUpdate: 195, finalIndesignStatus: 'Pending', sortOrder: 1 },
      { id: 'bn-003', bookName: 'Rabindra Rachanabali Pt.5', totalPages: 620, translationDone: 580, translator: 'Dipankar Bose', translationStatus: 'In Progress', checkingPhase: 540, checker: 'Sudha Chatterjee', checkingStatus: 'In Progress', proofReader: '', proofReadingStatus: 'Pending', proofReadingDate: '', notesAfterChecking: '', indesignPh1: 490, designer: 'Ratan Das', indesignPh2: 420, indesignPh2Status: 'In Progress', finalProofreading: 350, finalIndesignUpdate: 290, finalIndesignStatus: 'Pending', sortOrder: 2 },
      { id: 'bn-004', bookName: 'Bankimchandra Omnibus', totalPages: 440, translationDone: 420, translator: 'Priya Bandyopadhyay', translationStatus: 'In Progress', checkingPhase: 400, checker: 'Mita Sen', checkingStatus: 'In Progress', proofReader: '', proofReadingStatus: 'Pending', proofReadingDate: '', notesAfterChecking: '', indesignPh1: 370, designer: 'Kamalika Roy', indesignPh2: 320, indesignPh2Status: 'In Progress', finalProofreading: 270, finalIndesignUpdate: 220, finalIndesignStatus: 'Pending', sortOrder: 3 },
      { id: 'bn-005', bookName: 'Sukumar Ray Collected Works', totalPages: 190, translationDone: 190, translator: 'Arnab Ghosh', translationStatus: 'Completed', checkingPhase: 190, checker: 'Sudha Chatterjee', checkingStatus: 'Completed', proofReader: 'Mita Sen', proofReadingStatus: 'Completed', proofReadingDate: '2024-02-14', notesAfterChecking: 'No issues', indesignPh1: 190, designer: 'Ratan Das', indesignPh2: 190, indesignPh2Status: 'Completed', finalProofreading: 190, finalIndesignUpdate: 190, finalIndesignStatus: 'Completed', sortOrder: 4 },
      { id: 'bn-006', bookName: 'Mahabharata Bengali Retelling', totalPages: 750, translationDone: 680, translator: 'Priya Bandyopadhyay', translationStatus: 'In Progress', checkingPhase: 610, checker: 'Mita Sen', checkingStatus: 'In Progress', proofReader: '', proofReadingStatus: 'Pending', proofReadingDate: '', notesAfterChecking: '', indesignPh1: 520, designer: 'Kamalika Roy', indesignPh2: 420, indesignPh2Status: 'In Progress', finalProofreading: 320, finalIndesignUpdate: 240, finalIndesignStatus: 'Pending', sortOrder: 5 },
    ],
  },
];
