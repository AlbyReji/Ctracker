export type DayStatus = 'Not Started' | 'In Progress' | 'Completed' | 'Skipped';

export type LeetCodeDifficulty = 'Easy' | 'Medium' | 'Hard';

export type LeetCodeStatus =
  | 'Not Started'
  | 'Solved Independently'
  | 'Solved with Hint'
  | 'Needs Revision';

export type BackendPriority = 'High' | 'Medium' | 'Low';

export type BackendStatus =
  | 'Not Started'
  | 'In Progress'
  | 'Needs Review'
  | 'Mastered';

export type DesignStatus =
  | 'Not Started'
  | 'Outlined'
  | 'Practiced'
  | 'Confident';

export type StarStatus = 'Not Started' | 'Drafted' | 'Rehearsed';

export type PythonBasicCategory =
  | 'Lists & Arrays'
  | 'Loops & Logic'
  | 'Strings'
  | 'Dicts & Sets'
  | 'Functions & Gotchas';

export type PythonBasicStatus = 'Not Started' | 'Practiced' | 'Mastered';

export type SqlCategory =
  | 'Joins & Aggregations'
  | 'Window Functions'
  | 'CTEs & Subqueries'
  | 'Indexing & Optimization'
  | 'Transactions & Locking';

export type SqlStatus = 'Not Started' | 'Practiced' | 'Mastered';

export interface SqlQuestion {
  id: number;
  category: SqlCategory;
  title: string;
  prompt: string;
  edgeCases: string;
  solution: string;
  explanation: string;
  status: SqlStatus;
  notes: string;
}

export interface PythonBasicQuestion {
  id: number;
  category: PythonBasicCategory;
  title: string;
  prompt: string;
  edgeCases: string;
  solution: string;
  explanation: string;
  status: PythonBasicStatus;
  notes: string;
}

export interface MockLog {
  durationMins: number;
  hintsUsed: number;
  rating: number; // 1..5
  takeaway: string;
}

export interface StudyDay {
  day: number;
  week: number;
  phase: string;
  block1Focus: string;
  targetProblems: string[];
  block2Task: string;
  block3Topic: string;
  status: DayStatus;
  notes: string;
  block1Checked?: boolean;
  block2Checked?: boolean;
  block3Checked?: boolean;
  mockLog?: MockLog;
}

export interface LeetCodeProblem {
  id: number; // 1..72 (Phase 1), 73..107 (Phase 2)
  lcNumber: number;
  week: number; // 1..8 (Phase 1), 9..12 (Phase 2)
  phase?: 1 | 2;
  pattern: string;
  name: string;
  url: string;
  difficulty: LeetCodeDifficulty;
  targetTimeMins: number;
  status: LeetCodeStatus;
  recallDone: boolean;
  solvedAt?: string; // ISO timestamp when first/last solved
  notes: string;
}

export interface BackendTopic {
  id: number; // 1..41
  module: string;
  moduleGroup: string;
  subtopic: string;
  interviewFocus: string;
  assignedDay: number;
  priority: BackendPriority;
  status: BackendStatus;
  notes: string;
}

export interface SystemDesignItem {
  id: number;
  category: 'LLD' | 'HLD';
  phase?: 1 | 2;
  title: string;
  assignedDay: number;
  keyFocus: string;
  status: DesignStatus;
  rating: number; // 0..5 (0 = unrated)
  notes: string;
}

export interface DdiaChapter {
  id: number;
  part: string;
  title: string;
  keyTakeaways: string;
  completed: boolean;
  notes: string;
}

export interface StarStory {
  id: number;
  theme: string;
  prompt: string;
  situationTask: string;
  action: string;
  result: string;
  status: StarStatus;
}

export interface TrackerState {
  version: number;
  startDate: string; // YYYY-MM-DD (Day 1)
  days: StudyDay[];
  problems: LeetCodeProblem[];
  backendTopics: BackendTopic[];
  systemDesignItems: SystemDesignItem[];
  starStories: StarStory[];
  ddiaChapters: DdiaChapter[];
  pythonBasics: PythonBasicQuestion[];
  sqlQuestions: SqlQuestion[];
  activityDates: string[]; // YYYY-MM-DD
  lastUpdated: string;
}

export type ViewTab =
  | 'dashboard'
  | 'schedule'
  | 'leetcode'
  | 'backend'
  | 'design'
  | 'python-basics'
  | 'sql';
