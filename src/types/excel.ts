export type AppScreen = 'roadmap' | 'practice' | 'formulas' | 'profile';

export type MonthId = 'month-1' | 'month-2' | 'month-3';

export type ModuleStatus = 'completed' | 'in_progress' | 'locked';

export type FormulaCategory =
  | 'All'
  | 'Dasar'
  | 'Logika'
  | 'Lookup'
  | 'Teks'
  | 'Dynamic Arrays';

export type LearningTrack = 'office' | 'umkm' | 'student' | 'beginner';

export type ExerciseSegmentTag = 'Dasar' | 'Kantor' | 'UMKM' | 'Mahasiswa';

export interface CurriculumModule {
  id: string;
  monthId: MonthId;
  weekLabel: string;
  title: string;
  description: string;
  totalLessons: number;
  baseCompletedLessons: number;
  status: ModuleStatus;
  exerciseIds: string[];
}

export interface FormulaCardItem {
  id: string;
  name: string;
  category: Exclude<FormulaCategory, 'All'>;
  description: string;
  syntax: string;
  exerciseId: string;
}

export type CellAlign = 'left' | 'right' | 'center';

export interface GridCell {
  raw: string;
  display?: string;
  align?: CellAlign;
  isHeader?: boolean;
  isFormulaTarget?: boolean;
}

export interface PracticeExercise {
  id: string;
  moduleId: string;
  monthLabel: string;
  weekLabel: string;
  lessonLabel: string;
  shortLabel?: string;
  lessonIndex: number;
  totalInSet: number;
  title: string;
  instruction: string;
  highlightTokens: string[];
  targetCell: string;
  expectedOutputDisplay: string;
  expectedNumericValue?: number;
  expectedTextValue?: string;
  hintExplanation: string;
  hintFormula: string;
  initialFormula: string;
  defaultSolved: boolean;
  successTitle: string;
  successDetail: string;
  errorDetail: string;
  xpReward: number;
  grid: Record<string, GridCell>;
  prevExerciseId?: string;
  nextExerciseId?: string;
  formatAsNumber?: boolean;
  segmentTag?: ExerciseSegmentTag;
  recommendedTracks?: LearningTrack[];
}

export interface MiniProjectBadge {
  id: string;
  title: string;
  description: string;
  icon:
    | 'award'
    | 'fact_check'
    | 'wallet'
    | 'boxes'
    | 'graduation_cap'
    | 'bar_chart'
    | 'piggy_bank';
  unlocked: boolean;
  filename: string;
  sheetTitle: string;
  tags: string[];
  recommendedTracks?: LearningTrack[];
  columns: string[];
  rows: (string | number)[][];
}

export interface UserProgress {
  xp: number;
  todayXp: number;
  streakDays: number;
  completedExerciseIds: string[];
  totalAttempts: number;
  correctAttempts: number;
}
