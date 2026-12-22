import {
  LearningPlatformState,
  LearningStatus,
  TopicProgressRecord,
  ProblemProgressRecord,
  DsaProgressRecord,
  ProjectProgressRecord,
  InterviewProgressRecord,
  RecentActivityItem,
  TrackerState,
} from '../types';

export function todayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysToIsoDate(isoDate: string, daysToAdd: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y || 2026, (m || 1) - 1, d || 1);
  dt.setDate(dt.getDate() + daysToAdd);
  const yy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const dd = String(dt.getDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

export function createDefaultLearningState(startDate?: string): LearningPlatformState {
  const baseDate = startDate && /^\d{4}-\d{2}-\d{2}$/.test(startDate) ? startDate : todayIsoDate();
  return {
    schemaVersion: 1,
    topicProgress: {},
    problemProgress: {},
    dsaProgress: {},
    projectProgress: {},
    interviewProgress: {},
    assessmentAttempts: [],
    sevenDayConfig: {
      startDate: baseDate,
      targetDeadline: addDaysToIsoDate(baseDate, 6),
      availableHoursPerDay: 3,
      dailyCodingTarget: 10,
    },
    sevenDayProgress: {},
    studyTasks: [
      {
        id: 'default-task-1',
        title: 'Complete Module 1: Introduction to Python',
        scheduledDate: baseDate,
        category: 'Curriculum',
        estimatedMins: 45,
        completed: false,
        linkedView: 'roadmap',
      },
      {
        id: 'default-task-2',
        title: 'Solve 3 Conditions & Arithmetic problems',
        scheduledDate: baseDate,
        category: 'Coding',
        estimatedMins: 45,
        completed: false,
        linkedView: 'coding-practice',
      },
      {
        id: 'default-task-3',
        title: 'Review Time & Space Complexity foundations',
        scheduledDate: addDaysToIsoDate(baseDate, 1),
        category: 'DSA',
        estimatedMins: 30,
        completed: false,
        linkedView: 'dsa',
      },
    ],
    studySessions: [],
    activeTimer: {
      running: false,
      mode: 'study',
      label: 'Python Study Session',
      startedAtMs: null,
      accumulatedSecs: 0,
      targetSecs: 25 * 60,
    },
    notes: [],
    flashcards: [],
    mistakes: [],
    recentActivity: [],
    settings: {
      dailyStudyTargetMins: 90,
      dailyCodingTarget: 5,
      learningDeadline: addDaysToIsoDate(baseDate, 55),
    },
  };
}

export function sanitizeLearningState(
  raw: Partial<LearningPlatformState> | undefined,
  fallbackStartDate?: string
): LearningPlatformState {
  const def = createDefaultLearningState(fallbackStartDate);
  if (!raw || typeof raw !== 'object') return def;

  return {
    schemaVersion: 1,
    topicProgress:
      raw.topicProgress && typeof raw.topicProgress === 'object' ? raw.topicProgress : def.topicProgress,
    problemProgress:
      raw.problemProgress && typeof raw.problemProgress === 'object' ? raw.problemProgress : def.problemProgress,
    dsaProgress:
      raw.dsaProgress && typeof raw.dsaProgress === 'object' ? raw.dsaProgress : def.dsaProgress,
    projectProgress:
      raw.projectProgress && typeof raw.projectProgress === 'object' ? raw.projectProgress : def.projectProgress,
    interviewProgress:
      raw.interviewProgress && typeof raw.interviewProgress === 'object'
        ? raw.interviewProgress
        : def.interviewProgress,
    assessmentAttempts: Array.isArray(raw.assessmentAttempts)
      ? raw.assessmentAttempts
      : def.assessmentAttempts,
    sevenDayConfig:
      raw.sevenDayConfig && typeof raw.sevenDayConfig === 'object'
        ? { ...def.sevenDayConfig, ...raw.sevenDayConfig }
        : def.sevenDayConfig,
    sevenDayProgress:
      raw.sevenDayProgress && typeof raw.sevenDayProgress === 'object'
        ? raw.sevenDayProgress
        : def.sevenDayProgress,
    studyTasks: Array.isArray(raw.studyTasks) ? raw.studyTasks : def.studyTasks,
    studySessions: Array.isArray(raw.studySessions) ? raw.studySessions : def.studySessions,
    activeTimer:
      raw.activeTimer && typeof raw.activeTimer === 'object'
        ? { ...def.activeTimer, ...raw.activeTimer }
        : def.activeTimer,
    notes: Array.isArray(raw.notes) ? raw.notes : def.notes,
    flashcards: Array.isArray(raw.flashcards) ? raw.flashcards : def.flashcards,
    mistakes: Array.isArray(raw.mistakes) ? raw.mistakes : def.mistakes,
    recentActivity: Array.isArray(raw.recentActivity) ? raw.recentActivity.slice(0, 50) : def.recentActivity,
    settings:
      raw.settings && typeof raw.settings === 'object'
        ? { ...def.settings, ...raw.settings }
        : def.settings,
  };
}

export function appendActivity(
  list: RecentActivityItem[],
  item: Omit<RecentActivityItem, 'id' | 'timestamp'>
): RecentActivityItem[] {
  const entry: RecentActivityItem = {
    id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toISOString(),
    ...item,
  };
  return [entry, ...list].slice(0, 50);
}

export function calculateLongestStreak(dates: string[]): number {
  if (dates.length === 0) return 0;
  const sorted = Array.from(new Set(dates)).sort();
  let longest = 1;
  let current = 1;
  for (let i = 1; i < sorted.length; i++) {
    const prev = new Date(sorted[i - 1] + 'T00:00:00');
    const curr = new Date(sorted[i] + 'T00:00:00');
    const diffDays = Math.round((curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays === 1) {
      current++;
      if (current > longest) longest = current;
    } else if (diffDays > 1) {
      current = 1;
    }
  }
  return longest;
}

const STATUS_RANK: Record<LearningStatus, number> = {
  'Not Started': 0,
  'In Progress': 1,
  'Needs Revision': 2,
  Completed: 3,
};

function mergeStatus(a: LearningStatus, b: LearningStatus): LearningStatus {
  return STATUS_RANK[b] > STATUS_RANK[a] ? b : a;
}

function mergeRecordMap<T extends { status: LearningStatus }>(
  existing: Record<string, T>,
  incoming: Record<string, T>,
  customMerge: (a: T, b: T) => T
): Record<string, T> {
  const result: Record<string, T> = { ...existing };
  for (const [key, inc] of Object.entries(incoming)) {
    const cur = result[key];
    result[key] = cur ? customMerge(cur, inc) : inc;
  }
  return result;
}

function mergeById<T extends { id: string }>(existing: T[], incoming: T[]): T[] {
  const map = new Map<string, T>();
  for (const item of existing) map.set(item.id, item);
  for (const item of incoming) {
    if (!map.has(item.id)) map.set(item.id, item);
  }
  return Array.from(map.values());
}

export function mergeLearningStates(
  current: LearningPlatformState,
  incoming: LearningPlatformState
): LearningPlatformState {
  return {
    schemaVersion: 1,
    topicProgress: mergeRecordMap<TopicProgressRecord>(
      current.topicProgress,
      incoming.topicProgress,
      (a, b) => ({
        ...a,
        ...b,
        status: mergeStatus(a.status, b.status),
        bookmarked: a.bookmarked || b.bookmarked,
        confidence: Math.max(a.confidence, b.confidence) as TopicProgressRecord['confidence'],
        timeSpentMins: Math.max(a.timeSpentMins, b.timeSpentMins),
      })
    ),
    problemProgress: mergeRecordMap<ProblemProgressRecord>(
      current.problemProgress,
      incoming.problemProgress,
      (a, b) => ({
        ...a,
        ...b,
        status: mergeStatus(a.status, b.status),
        bookmarked: a.bookmarked || b.bookmarked,
        draftCode: b.draftCode || a.draftCode,
        notes: [a.notes, b.notes].filter(Boolean).join('\n').trim(),
        attempts: mergeById(a.attempts, b.attempts),
      })
    ),
    dsaProgress: mergeRecordMap<DsaProgressRecord>(
      current.dsaProgress,
      incoming.dsaProgress,
      (a, b) => ({
        ...a,
        ...b,
        status: mergeStatus(a.status, b.status),
        bookmarked: a.bookmarked || b.bookmarked,
        notes: b.notes || a.notes,
        confidence: Math.max(a.confidence, b.confidence) as DsaProgressRecord['confidence'],
      })
    ),
    projectProgress: mergeRecordMap<ProjectProgressRecord>(
      current.projectProgress,
      incoming.projectProgress,
      (a, b) => ({
        ...a,
        ...b,
        status: mergeStatus(a.status, b.status),
        completedMilestoneIds: Array.from(
          new Set([...a.completedMilestoneIds, ...b.completedMilestoneIds])
        ),
        notes: b.notes || a.notes,
        repoUrl: b.repoUrl || a.repoUrl,
      })
    ),
    interviewProgress: mergeRecordMap<InterviewProgressRecord>(
      current.interviewProgress,
      incoming.interviewProgress,
      (a, b) => ({
        ...a,
        ...b,
        status: mergeStatus(a.status, b.status),
        bookmarked: a.bookmarked || b.bookmarked,
        notes: b.notes || a.notes,
        confidence: Math.max(a.confidence, b.confidence) as InterviewProgressRecord['confidence'],
      })
    ),
    assessmentAttempts: mergeById(current.assessmentAttempts, incoming.assessmentAttempts),
    sevenDayConfig: current.sevenDayConfig,
    sevenDayProgress: { ...current.sevenDayProgress, ...incoming.sevenDayProgress },
    studyTasks: mergeById(current.studyTasks, incoming.studyTasks),
    studySessions: mergeById(current.studySessions, incoming.studySessions),
    activeTimer: current.activeTimer,
    notes: mergeById(current.notes, incoming.notes),
    flashcards: mergeById(current.flashcards, incoming.flashcards),
    mistakes: mergeById(current.mistakes, incoming.mistakes),
    recentActivity: mergeById(current.recentActivity, incoming.recentActivity).slice(0, 50),
    settings: current.settings,
  };
}

export interface BackupImportSummary {
  ok: boolean;
  message: string;
  details?: {
    schemaVersion: number;
    topicsCount: number;
    problemsCount: number;
    notesCount: number;
    sessionsCount: number;
    assessmentsCount: number;
    mode: 'merge' | 'replace';
  };
}

export function validateBackupPayload(parsed: unknown): parsed is Partial<TrackerState> & { exportedAt?: string } {
  if (!parsed || typeof parsed !== 'object') return false;
  const p = parsed as Partial<TrackerState>;
  if (!Array.isArray(p.days) || p.days.length !== 56) return false;
  if (!Array.isArray(p.problems) || p.problems.length < 72) return false;
  if (!Array.isArray(p.backendTopics) || p.backendTopics.length !== 41) return false;
  return true;
}
