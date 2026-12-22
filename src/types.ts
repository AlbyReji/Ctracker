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
  linkedTopicIds?: string[];
  linkedPracticeIds?: string[];
  linkedDsaIds?: string[];
  linkedProjectId?: string;
  linkedAssessmentId?: string;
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

export type ViewTab =
  | 'dashboard'
  | 'roadmap'
  | 'seven-day'
  | 'coding-practice'
  | 'dsa'
  | 'projects'
  | 'interview'
  | 'assessments'
  | 'planner'
  | 'revision'
  | 'notes'
  | 'resources'
  | 'settings'
  | 'schedule'
  | 'leetcode'
  | 'backend'
  | 'design'
  | 'python-basics'
  | 'sql';

// ==========================================
// Enhanced Python Learning Platform Types
// ==========================================

export type LearningStatus =
  | 'Not Started'
  | 'In Progress'
  | 'Completed'
  | 'Needs Revision';

export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type ConfidenceLevel = 1 | 2 | 3 | 4 | 5;

export interface CodeExample {
  title: string;
  code: string;
  expectedOutput: string;
  executionSteps: string[];
}

export interface DryRunStep {
  step: number;
  state: string;
  explanation: string;
}

export interface TopicInterviewQA {
  question: string;
  answer: string;
}

export interface TopicExercise {
  title: string;
  prompt: string;
  hint: string;
  solution: string;
  linkedProblemId?: string;
}

export interface TopicResourceLink {
  label: string;
  url: string;
  kind: 'video' | 'docs' | 'tutorial' | 'practice';
}

export interface CurriculumTopic {
  id: string; // stable ID e.g. 'py-m01-t01'
  moduleId: string; // e.g. 'py-m01'
  title: string;
  level: DifficultyLevel;
  estimatedMins: number;
  prerequisites: string[];
  whyImportant: string;
  simpleExplanation: string;
  detailedExplanation: string;
  syntax: string;
  examples: CodeExample[];
  dryRun?: DryRunStep[];
  realWorldUseCases: string[];
  backendUseCases?: string[]; // Django & FastAPI use cases
  commonMistakes: string[];
  bestPractices: string[];
  interviewQA: TopicInterviewQA[];
  exercises: TopicExercise[];
  resources: TopicResourceLink[];
  pyodideSupported?: boolean;
}

export interface CurriculumModule {
  id: string; // e.g. 'py-m01'
  number: number; // 1..25
  title: string;
  level: DifficultyLevel;
  description: string;
  topics: CurriculumTopic[];
}

export interface TopicProgressRecord {
  status: LearningStatus;
  bookmarked: boolean;
  confidence: ConfidenceLevel;
  completedAt?: string;
  lastReviewedAt?: string;
  timeSpentMins: number;
}

export type ProblemCategory =
  | 'Conditions and arithmetic'
  | 'Loops and number programs'
  | 'Pattern programming'
  | 'Strings'
  | 'Lists and arrays'
  | 'Dictionaries and sets'
  | 'Functions and recursion'
  | 'Class-based programming';

export interface ProblemTestCase {
  input: string;
  expectedOutput: string;
  isHidden?: boolean;
}

export interface CodingProblem {
  id: string; // e.g. 'prob-cond-01'
  number: number; // 1..100+
  title: string;
  category: ProblemCategory;
  difficulty: 'Beginner' | 'Intermediate';
  relatedTopicIds: string[];
  description: string;
  inputFormat: string;
  expectedOutputFormat: string;
  examples: { input: string; output: string; explanation?: string }[];
  constraints: string[];
  testCases: ProblemTestCase[];
  starterCode: string;
  hints: string[]; // progressive hints
  solution: string;
  logicalExplanation: string[];
  alternativeApproaches?: string[];
  timeComplexity: string;
  spaceComplexity: string;
  pyodideSupported?: boolean;
}

export interface ProblemAttempt {
  id: string;
  timestamp: string;
  passed: boolean;
  passedCount: number;
  totalCount: number;
  durationSecs?: number;
  note?: string;
}

export interface ProblemProgressRecord {
  status: LearningStatus;
  bookmarked: boolean;
  draftCode: string;
  notes: string;
  attempts: ProblemAttempt[];
  lastAttemptAt?: string;
  solvedAt?: string;
}

export interface DsaTopic {
  id: string; // e.g. 'dsa-01'
  order: number; // 1..29
  title: string;
  group: 'Foundations' | 'Linear Structures' | 'Searching & Sorting' | 'Techniques' | 'Trees & Heaps' | 'Graphs & DP';
  difficulty: DifficultyLevel;
  explanation: string;
  pythonImplementation: string;
  dryRun: DryRunStep[];
  timeComplexity: string;
  spaceComplexity: string;
  keyProblems: { title: string; difficulty: DifficultyLevel; hint: string; linkedProblemId?: string }[];
  visualizationType?: 'sorting' | 'binary-search' | 'stack-queue' | 'big-o' | 'two-pointers';
}

export interface DsaProgressRecord {
  status: LearningStatus;
  bookmarked: boolean;
  notes: string;
  confidence: ConfidenceLevel;
  lastReviewedAt?: string;
}

export interface ProjectMilestone {
  id: string;
  title: string;
  description: string;
}

export interface LearningProject {
  id: string; // e.g. 'proj-beg-01'
  title: string;
  level: DifficultyLevel;
  description: string;
  learningObjectives: string[];
  requiredConcepts: string[];
  functionalRequirements: string[];
  milestones: ProjectMilestone[];
  acceptanceCriteria: string[];
  estimatedHours: number;
  hints: string[];
  isLocalBackendAssignment?: boolean;
}

export interface ProjectProgressRecord {
  status: LearningStatus;
  completedMilestoneIds: string[];
  notes: string;
  repoUrl: string;
  updatedAt?: string;
}

export type InterviewCategory =
  | 'Core Python'
  | 'OOP'
  | 'Python Internals'
  | 'Output Prediction'
  | 'Find the Bug'
  | 'Coding Interview'
  | 'Decorators & Generators'
  | 'Memory & GIL'
  | 'Concurrency & Async'
  | 'Exception Handling'
  | 'Backend Scenarios';

export interface InterviewQuestion {
  id: string;
  category: InterviewCategory;
  difficulty: DifficultyLevel;
  relatedTopicId?: string;
  question: string;
  codeSnippet?: string;
  answer: string;
  explanation: string;
  exampleCode?: string;
}

export interface InterviewProgressRecord {
  status: LearningStatus;
  confidence: ConfidenceLevel;
  bookmarked: boolean;
  notes: string;
  lastReviewedAt?: string;
}

export type AssessmentQuestionType =
  | 'mcq'
  | 'true-false'
  | 'output-prediction'
  | 'code-completion'
  | 'debugging';

export interface AssessmentQuestion {
  id: string;
  type: AssessmentQuestionType;
  topicId: string;
  question: string;
  code?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Assessment {
  id: string;
  title: string;
  level: DifficultyLevel;
  moduleId?: string;
  description: string;
  timeLimitMins: number;
  questions: AssessmentQuestion[];
}

export interface AssessmentAttempt {
  id: string;
  assessmentId: string;
  timestamp: string;
  score: number;
  total: number;
  pct: number;
  durationSecs: number;
  wrongQuestionIds: string[];
  weakTopicIds: string[];
}

export interface SevenDayChallengeConfig {
  startDate: string; // YYYY-MM-DD
  targetDeadline: string; // YYYY-MM-DD
  availableHoursPerDay: number;
  dailyCodingTarget: number;
}

export interface SevenDayDayProgress {
  notes: string;
  studyMins: number;
  assessmentCompleted: boolean;
}

export interface StudyTask {
  id: string;
  title: string;
  scheduledDate: string; // YYYY-MM-DD
  category: 'Curriculum' | 'Coding' | 'DSA' | 'Project' | 'Interview' | 'Revision';
  estimatedMins: number;
  completed: boolean;
  linkedView?: ViewTab;
  linkedItemId?: string;
}

export interface StudySession {
  id: string;
  startedAt: string; // ISO
  endedAt: string; // ISO
  durationMins: number;
  mode: 'study' | 'pomodoro' | 'challenge';
  label: string;
  confirmed: boolean;
}

export interface ActiveTimerState {
  running: boolean;
  mode: 'study' | 'pomodoro' | 'challenge';
  label: string;
  startedAtMs: number | null;
  accumulatedSecs: number;
  targetSecs: number;
}

export interface PersonalNote {
  id: string;
  title: string;
  content: string;
  codeSnippet?: string;
  topicId?: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Flashcard {
  id: string;
  front: string;
  back: string;
  topicId?: string;
  easeFactor: number; // default 2.5
  intervalDays: number; // 0, 1, 3, 7...
  repetitions: number;
  nextReviewDate: string; // YYYY-MM-DD
  lastReviewedAt?: string;
}

export interface MistakeEntry {
  id: string;
  title: string;
  description: string;
  lessonLearned: string;
  problemId?: string;
  topicId?: string;
  createdAt: string;
  resolved: boolean;
}

export interface RecentActivityItem {
  id: string;
  timestamp: string;
  type: 'topic' | 'problem' | 'assessment' | 'project' | 'study' | 'dsa' | 'interview';
  title: string;
  detail: string;
}

export interface UserLearningSettings {
  dailyStudyTargetMins: number;
  dailyCodingTarget: number;
  learningDeadline: string; // YYYY-MM-DD
  lastVisitedTopicId?: string;
  lastVisitedProblemId?: string;
}

export interface LearningPlatformState {
  schemaVersion: number;
  topicProgress: Record<string, TopicProgressRecord>;
  problemProgress: Record<string, ProblemProgressRecord>;
  dsaProgress: Record<string, DsaProgressRecord>;
  projectProgress: Record<string, ProjectProgressRecord>;
  interviewProgress: Record<string, InterviewProgressRecord>;
  assessmentAttempts: AssessmentAttempt[];
  sevenDayConfig: SevenDayChallengeConfig;
  sevenDayProgress: Record<number, SevenDayDayProgress>;
  studyTasks: StudyTask[];
  studySessions: StudySession[];
  activeTimer: ActiveTimerState;
  notes: PersonalNote[];
  flashcards: Flashcard[];
  mistakes: MistakeEntry[];
  recentActivity: RecentActivityItem[];
  settings: UserLearningSettings;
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
  learning?: LearningPlatformState;
}
