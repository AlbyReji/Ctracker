import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  TrackerState,
  StudyDay,
  LeetCodeProblem,
  BackendTopic,
  SystemDesignItem,
  StarStory,
  DdiaChapter,
  PythonBasicQuestion,
  SqlQuestion,
} from '../types';
import { initialScheduleData } from '../data/scheduleData';
import { initialLeetCodeData } from '../data/leetcodeData';
import { initialBackendChecklistData } from '../data/backendChecklistData';
import {
  initialSystemDesignData,
  initialStarStoriesData,
} from '../data/systemDesignData';
import {
  phase2LeetCodeData,
  phase2SystemDesignData,
  initialDdiaChapters,
} from '../data/phase2Data';
import { initialPythonBasicsData } from '../data/pythonBasicsData';
import { initialSqlData } from '../data/sqlData';

const STORAGE_KEY = 'ctracker_prep_state_v1';

const ALL_SEED_PROBLEMS: LeetCodeProblem[] = [
  ...initialLeetCodeData.map((p) => ({ ...p, phase: 1 as const })),
  ...phase2LeetCodeData,
];

const ALL_SEED_DESIGN: SystemDesignItem[] = [
  ...initialSystemDesignData.map((i) => ({ ...i, phase: 1 as const })),
  ...phase2SystemDesignData,
];

function todayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDayDate(startDateStr: string, dayNum: number): Date {
  const [y, m, d] = startDateStr.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  dt.setDate(dt.getDate() + (dayNum - 1));
  return dt;
}

export function formatShortDate(
  startDateStr: string,
  dayNum: number,
  withWeekday = false
): string {
  const dt = getDayDate(startDateStr, dayNum);
  return dt.toLocaleDateString('en-US', {
    ...(withWeekday ? { weekday: 'short' } : {}),
    month: 'short',
    day: 'numeric',
  });
}

function recordActivity(dates: string[]): string[] {
  const today = todayKey();
  if (dates.includes(today)) return dates;
  return [...dates, today].sort();
}

export function daysSinceIso(iso?: string): number {
  if (!iso) return 0;
  const ms = Date.now() - new Date(iso).getTime();
  return Math.max(0, Math.floor(ms / (1000 * 60 * 60 * 24)));
}

function calculateStreak(dates: string[]): number {
  if (dates.length === 0) return 0;
  const uniqueSet = new Set(dates);
  const today = new Date();
  const todayStr = today.toISOString().slice(0, 10);
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().slice(0, 10);

  if (!uniqueSet.has(todayStr) && !uniqueSet.has(yesterdayStr)) {
    return 0;
  }

  let streak = 0;
  const cursor = new Date(uniqueSet.has(todayStr) ? todayStr : yesterdayStr);
  while (uniqueSet.has(cursor.toISOString().slice(0, 10))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

function mergeProblems(saved: LeetCodeProblem[]): LeetCodeProblem[] {
  const byId = new Map(saved.map((p) => [p.id, p]));
  return ALL_SEED_PROBLEMS.map((seed) => {
    const existing = byId.get(seed.id);
    return existing ? { ...seed, ...existing, phase: seed.phase } : seed;
  });
}

function mergeDesignItems(saved?: SystemDesignItem[]): SystemDesignItem[] {
  if (!Array.isArray(saved)) return ALL_SEED_DESIGN;
  const byId = new Map(saved.map((i) => [i.id, i]));
  return ALL_SEED_DESIGN.map((seed) => {
    const existing = byId.get(seed.id);
    return existing ? { ...seed, ...existing, phase: seed.phase } : seed;
  });
}

function mergePythonBasics(
  saved?: PythonBasicQuestion[]
): PythonBasicQuestion[] {
  if (!Array.isArray(saved)) return initialPythonBasicsData;
  const byId = new Map(saved.map((q) => [q.id, q]));
  return initialPythonBasicsData.map((seed) => {
    const existing = byId.get(seed.id);
    return existing ? { ...seed, ...existing } : seed;
  });
}

const getInitialState = (): TrackerState => ({
  version: 5,
  startDate: todayKey(),
  days: initialScheduleData,
  problems: ALL_SEED_PROBLEMS,
  backendTopics: initialBackendChecklistData,
  systemDesignItems: ALL_SEED_DESIGN,
  starStories: initialStarStoriesData,
  ddiaChapters: initialDdiaChapters,
  pythonBasics: initialPythonBasicsData,
  sqlQuestions: initialSqlData,
  activityDates: [],
  lastUpdated: new Date().toISOString(),
});

function loadState(): TrackerState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getInitialState();
    const parsed = JSON.parse(raw) as Partial<TrackerState>;
    if (
      !Array.isArray(parsed.days) ||
      !Array.isArray(parsed.problems) ||
      !Array.isArray(parsed.backendTopics)
    ) {
      return getInitialState();
    }
    return {
      version: 5,
      startDate:
        typeof parsed.startDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(parsed.startDate)
          ? parsed.startDate
          : todayKey(),
      days: parsed.days,
      problems: mergeProblems(parsed.problems),
      backendTopics: parsed.backendTopics,
      systemDesignItems: mergeDesignItems(parsed.systemDesignItems),
      starStories: Array.isArray(parsed.starStories)
        ? parsed.starStories
        : initialStarStoriesData,
      ddiaChapters: Array.isArray(parsed.ddiaChapters)
        ? parsed.ddiaChapters
        : initialDdiaChapters,
      pythonBasics: mergePythonBasics(parsed.pythonBasics),
      sqlQuestions: Array.isArray(parsed.sqlQuestions)
        ? parsed.sqlQuestions
        : initialSqlData,
      activityDates: Array.isArray(parsed.activityDates)
        ? parsed.activityDates
        : [],
      lastUpdated: parsed.lastUpdated ?? new Date().toISOString(),
    };
  } catch {
    return getInitialState();
  }
}

function applyProblemPatch(
  p: LeetCodeProblem,
  patch: Partial<LeetCodeProblem>
): LeetCodeProblem {
  const next = { ...p, ...patch };
  if (patch.status !== undefined) {
    if (
      patch.status === 'Solved Independently' ||
      patch.status === 'Solved with Hint'
    ) {
      if (!next.solvedAt) {
        next.solvedAt = new Date().toISOString();
      }
    } else if (patch.status === 'Not Started') {
      next.solvedAt = undefined;
    }
  }
  return next;
}

export function useTrackerState() {
  const [state, setState] = useState<TrackerState>(loadState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.error('Failed to save tracker state to localStorage:', e);
    }
  }, [state]);

  const setStartDate = useCallback((startDate: string) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate)) return;
    setState((prev) => ({
      ...prev,
      startDate,
      lastUpdated: new Date().toISOString(),
    }));
  }, []);

  const updateDay = useCallback((dayNum: number, patch: Partial<StudyDay>) => {
    setState((prev) => ({
      ...prev,
      lastUpdated: new Date().toISOString(),
      activityDates: recordActivity(prev.activityDates),
      days: prev.days.map((d) => (d.day === dayNum ? { ...d, ...patch } : d)),
    }));
  }, []);

  const updateProblem = useCallback(
    (id: number, patch: Partial<LeetCodeProblem>) => {
      setState((prev) => ({
        ...prev,
        lastUpdated: new Date().toISOString(),
        activityDates: recordActivity(prev.activityDates),
        problems: prev.problems.map((p) =>
          p.id === id ? applyProblemPatch(p, patch) : p
        ),
      }));
    },
    []
  );

  const updateProblemByLcNumber = useCallback(
    (lcNumber: number, patch: Partial<LeetCodeProblem>) => {
      setState((prev) => ({
        ...prev,
        lastUpdated: new Date().toISOString(),
        activityDates: recordActivity(prev.activityDates),
        problems: prev.problems.map((p) =>
          p.lcNumber === lcNumber ? applyProblemPatch(p, patch) : p
        ),
      }));
    },
    []
  );

  const updateBackendTopic = useCallback(
    (id: number, patch: Partial<BackendTopic>) => {
      setState((prev) => ({
        ...prev,
        lastUpdated: new Date().toISOString(),
        activityDates: recordActivity(prev.activityDates),
        backendTopics: prev.backendTopics.map((t) =>
          t.id === id ? { ...t, ...patch } : t
        ),
      }));
    },
    []
  );

  const updateSystemDesignItem = useCallback(
    (id: number, patch: Partial<SystemDesignItem>) => {
      setState((prev) => ({
        ...prev,
        lastUpdated: new Date().toISOString(),
        activityDates: recordActivity(prev.activityDates),
        systemDesignItems: prev.systemDesignItems.map((item) =>
          item.id === id ? { ...item, ...patch } : item
        ),
      }));
    },
    []
  );

  const updateStarStory = useCallback(
    (id: number, patch: Partial<StarStory>) => {
      setState((prev) => ({
        ...prev,
        lastUpdated: new Date().toISOString(),
        activityDates: recordActivity(prev.activityDates),
        starStories: prev.starStories.map((story) =>
          story.id === id ? { ...story, ...patch } : story
        ),
      }));
    },
    []
  );

  const updateDdiaChapter = useCallback(
    (id: number, patch: Partial<DdiaChapter>) => {
      setState((prev) => ({
        ...prev,
        lastUpdated: new Date().toISOString(),
        activityDates: recordActivity(prev.activityDates),
        ddiaChapters: prev.ddiaChapters.map((ch) =>
          ch.id === id ? { ...ch, ...patch } : ch
        ),
      }));
    },
    []
  );

  const updatePythonBasic = useCallback(
    (id: number, patch: Partial<PythonBasicQuestion>) => {
      setState((prev) => ({
        ...prev,
        lastUpdated: new Date().toISOString(),
        activityDates: recordActivity(prev.activityDates),
        pythonBasics: prev.pythonBasics.map((q) =>
          q.id === id ? { ...q, ...patch } : q
        ),
      }));
    },
    []
  );

  const updateSqlQuestion = useCallback(
    (id: number, patch: Partial<SqlQuestion>) => {
      setState((prev) => ({
        ...prev,
        lastUpdated: new Date().toISOString(),
        activityDates: recordActivity(prev.activityDates),
        sqlQuestions: prev.sqlQuestions.map((q) =>
          q.id === id ? { ...q, ...patch } : q
        ),
      }));
    },
    []
  );

  const exportJson = useCallback(() => {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const dateStr = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `backend-prep-tracker-${dateStr}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [state]);

  const importJson = useCallback(
    async (file: File): Promise<{ ok: boolean; message: string }> => {
      try {
        const text = await file.text();
        const parsed = JSON.parse(text) as Partial<TrackerState>;
        if (
          !Array.isArray(parsed.days) ||
          parsed.days.length !== 56 ||
          !Array.isArray(parsed.problems) ||
          parsed.problems.length < 72 ||
          !Array.isArray(parsed.backendTopics) ||
          parsed.backendTopics.length !== 41
        ) {
          return {
            ok: false,
            message:
              'Invalid backup file: expected 56 days, 72+ problems, and 41 backend topics.',
          };
        }
        setState({
          version: 5,
          startDate:
            typeof parsed.startDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(parsed.startDate)
              ? parsed.startDate
              : todayKey(),
          days: parsed.days,
          problems: mergeProblems(parsed.problems),
          backendTopics: parsed.backendTopics,
          systemDesignItems: mergeDesignItems(parsed.systemDesignItems),
          starStories: Array.isArray(parsed.starStories)
            ? parsed.starStories
            : initialStarStoriesData,
          ddiaChapters: Array.isArray(parsed.ddiaChapters)
            ? parsed.ddiaChapters
            : initialDdiaChapters,
          pythonBasics: mergePythonBasics(parsed.pythonBasics),
          sqlQuestions: Array.isArray(parsed.sqlQuestions)
            ? parsed.sqlQuestions
            : initialSqlData,
          activityDates: Array.isArray(parsed.activityDates)
            ? parsed.activityDates
            : [],
          lastUpdated: new Date().toISOString(),
        });
        return { ok: true, message: 'Backup imported successfully.' };
      } catch {
        return { ok: false, message: 'Could not parse JSON file.' };
      }
    },
    []
  );

  const resetAll = useCallback(() => {
    setState(getInitialState());
  }, []);

  const metrics = useMemo(() => {
    const daysTotal = state.days.length;
    const daysCompleted = state.days.filter(
      (d) => d.status === 'Completed'
    ).length;
    const daysPct = daysTotal > 0 ? (daysCompleted / daysTotal) * 100 : 0;

    // Core 72 (Phase 1) KPI
    const phase1Problems = state.problems.filter((p) => (p.phase ?? 1) === 1);
    const problemsTotal = phase1Problems.length;
    const problemsSolved = phase1Problems.filter(
      (p) =>
        p.status === 'Solved Independently' || p.status === 'Solved with Hint'
    ).length;
    const problemsPct =
      problemsTotal > 0 ? (problemsSolved / problemsTotal) * 100 : 0;

    const needsRevisionCount = state.problems.filter(
      (p) => p.status === 'Needs Revision'
    ).length;

    const recallDueCount = state.problems.filter(
      (p) =>
        (p.status === 'Solved Independently' ||
          p.status === 'Solved with Hint') &&
        !p.recallDone
    ).length;

    const spacedRepetitionQueue = state.problems.filter((p) => {
      if (p.status === 'Needs Revision') return true;
      if (
        (p.status === 'Solved Independently' ||
          p.status === 'Solved with Hint') &&
        !p.recallDone &&
        daysSinceIso(p.solvedAt) >= 3
      ) {
        return true;
      }
      return false;
    });

    const backendTotal = state.backendTopics.length;
    const backendMastered = state.backendTopics.filter(
      (t) => t.status === 'Mastered'
    ).length;
    const backendPct =
      backendTotal > 0 ? (backendMastered / backendTotal) * 100 : 0;

    const firstIncompleteDay =
      state.days.find(
        (d) => d.status !== 'Completed' && d.status !== 'Skipped'
      )?.day ?? 1;

    const currentStreak = calculateStreak(state.activityDates);

    // Calendar day relative to startDate (1..56, or <=0 if before start, >56 if past end)
    const [sy, sm, sd] = state.startDate.split('-').map(Number);
    const startMs = new Date(sy, (sm || 1) - 1, sd || 1).getTime();
    const now = new Date();
    const todayMs = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    ).getTime();
    const rawElapsedDays = Math.floor((todayMs - startMs) / (1000 * 60 * 60 * 24)) + 1;
    const calendarDay = Math.min(56, Math.max(1, rawElapsedDays));

    return {
      daysCompleted,
      daysTotal,
      daysPct,
      problemsSolved,
      problemsTotal,
      problemsPct,
      needsRevisionCount,
      recallDueCount,
      spacedRepetitionQueue,
      backendMastered,
      backendTotal,
      backendPct,
      firstIncompleteDay,
      currentStreak,
      calendarDay,
      rawElapsedDays,
    };
  }, [state]);

  return {
    state,
    metrics,
    setStartDate,
    updateDay,
    updateProblem,
    updateProblemByLcNumber,
    updateBackendTopic,
    updateSystemDesignItem,
    updateStarStory,
    updateDdiaChapter,
    updatePythonBasic,
    updateSqlQuestion,
    exportJson,
    importJson,
    resetAll,
  };
}
