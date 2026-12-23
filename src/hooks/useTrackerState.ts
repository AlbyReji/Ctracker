import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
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
  LearningPlatformState,
  TopicProgressRecord,
  ProblemProgressRecord,
  ProblemAttempt,
  DsaProgressRecord,
  ProjectProgressRecord,
  InterviewProgressRecord,
  AssessmentAttempt,
  SevenDayChallengeConfig,
  SevenDayDayProgress,
  StudyTask,
  StudySession,
  ActiveTimerState,
  PersonalNote,
  MistakeEntry,
  UserLearningSettings,
} from '../types';
import {
  GSheetSyncConfig,
  loadGSheetConfig,
  saveGSheetConfig,
  pushToGoogleSheet,
  fetchFromGoogleSheet,
} from '../utils/googleSheetsSync';
import {
  createDefaultLearningState,
  sanitizeLearningState,
  appendActivity,
  calculateLongestStreak,
  mergeLearningStates,
  validateBackupPayload,
  BackupImportSummary,
  addDaysToIsoDate,
} from '../utils/learningStorage';
import { initialScheduleData } from '../data/scheduleData';
import { enrichScheduleDays } from '../data/scheduleContentMap';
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

const getInitialState = (): TrackerState => {
  const start = todayKey();
  return {
    version: 6,
    startDate: start,
    days: enrichScheduleDays(initialScheduleData),
    problems: ALL_SEED_PROBLEMS,
    backendTopics: initialBackendChecklistData,
    systemDesignItems: ALL_SEED_DESIGN,
    starStories: initialStarStoriesData,
    ddiaChapters: initialDdiaChapters,
    pythonBasics: initialPythonBasicsData,
    sqlQuestions: initialSqlData,
    activityDates: [],
    lastUpdated: new Date().toISOString(),
    learning: createDefaultLearningState(start),
  };
};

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
    const startDate =
      typeof parsed.startDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(parsed.startDate)
        ? parsed.startDate
        : todayKey();
    return {
      version: 6,
      startDate,
      days: enrichScheduleDays(parsed.days),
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
      learning: sanitizeLearningState(parsed.learning, startDate),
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
  const [storageError, setStorageError] = useState<string | null>(null);
  const [gsheetConfig, setGsheetConfig] = useState<GSheetSyncConfig>(loadGSheetConfig);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'synced' | 'error'>('idle');
  const [syncMessage, setSyncMessage] = useState<string>('');
  const saveTimerRef = useRef<number | null>(null);
  const sheetSyncTimerRef = useRef<number | null>(null);
  const isInitialMountRef = useRef(true);
  const skipNextAutoSyncRef = useRef(false);

  useEffect(() => {
    if (saveTimerRef.current !== null) {
      window.clearTimeout(saveTimerRef.current);
    }
    saveTimerRef.current = window.setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        setStorageError(null);
      } catch (e) {
        console.error('Failed to save tracker state to localStorage:', e);
        setStorageError(
          'Browser storage quota exceeded or unavailable. Export a JSON backup to avoid losing changes.'
        );
      }
    }, 150);
    return () => {
      if (saveTimerRef.current !== null) {
        window.clearTimeout(saveTimerRef.current);
      }
    };
  }, [state]);

  // Cross-tab synchronization
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        setState(loadState());
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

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

  const updateLearning = useCallback(
    (updater: (prev: LearningPlatformState) => LearningPlatformState, recordDayActivity = true) => {
      setState((prev) => {
        const currentLearning = prev.learning ?? createDefaultLearningState(prev.startDate);
        return {
          ...prev,
          version: 6,
          lastUpdated: new Date().toISOString(),
          activityDates: recordDayActivity ? recordActivity(prev.activityDates) : prev.activityDates,
          learning: updater(currentLearning),
        };
      });
    },
    []
  );

  const updateTopicProgress = useCallback(
    (topicId: string, patch: Partial<TopicProgressRecord>, activityTitle?: string) => {
      updateLearning((l) => {
        const prevRec: TopicProgressRecord = l.topicProgress[topicId] ?? {
          status: 'Not Started',
          bookmarked: false,
          confidence: 3,
          timeSpentMins: 0,
        };
        const nextRec: TopicProgressRecord = {
          ...prevRec,
          ...patch,
          completedAt:
            patch.status === 'Completed'
              ? prevRec.completedAt ?? new Date().toISOString()
              : patch.status === 'Not Started'
              ? undefined
              : prevRec.completedAt,
          lastReviewedAt: new Date().toISOString(),
        };
        return {
          ...l,
          topicProgress: { ...l.topicProgress, [topicId]: nextRec },
          settings: { ...l.settings, lastVisitedTopicId: topicId },
          recentActivity: activityTitle
            ? appendActivity(l.recentActivity, {
                type: 'topic',
                title: activityTitle,
                detail: `Status: ${nextRec.status}`,
              })
            : l.recentActivity,
        };
      });
    },
    [updateLearning]
  );

  const updateProblemProgress = useCallback(
    (problemId: string, patch: Partial<ProblemProgressRecord>, activityTitle?: string) => {
      updateLearning((l) => {
        const prevRec: ProblemProgressRecord = l.problemProgress[problemId] ?? {
          status: 'Not Started',
          bookmarked: false,
          draftCode: '',
          notes: '',
          attempts: [],
        };
        const nextRec: ProblemProgressRecord = {
          ...prevRec,
          ...patch,
          solvedAt:
            patch.status === 'Completed'
              ? prevRec.solvedAt ?? new Date().toISOString()
              : patch.status === 'Not Started'
              ? undefined
              : prevRec.solvedAt,
        };
        return {
          ...l,
          problemProgress: { ...l.problemProgress, [problemId]: nextRec },
          settings: { ...l.settings, lastVisitedProblemId: problemId },
          recentActivity: activityTitle
            ? appendActivity(l.recentActivity, {
                type: 'problem',
                title: activityTitle,
                detail: `Status: ${nextRec.status}`,
              })
            : l.recentActivity,
        };
      }, patch.status !== undefined);
    },
    [updateLearning]
  );

  const recordProblemAttempt = useCallback(
    (problemId: string, attempt: ProblemAttempt, problemTitle: string) => {
      updateLearning((l) => {
        const prevRec: ProblemProgressRecord = l.problemProgress[problemId] ?? {
          status: 'Not Started',
          bookmarked: false,
          draftCode: '',
          notes: '',
          attempts: [],
        };
        const nextStatus = attempt.passed
          ? 'Completed'
          : prevRec.status === 'Not Started'
          ? 'In Progress'
          : prevRec.status;
        const nextRec: ProblemProgressRecord = {
          ...prevRec,
          status: nextStatus,
          attempts: [attempt, ...prevRec.attempts].slice(0, 25),
          lastAttemptAt: attempt.timestamp,
          solvedAt: attempt.passed ? prevRec.solvedAt ?? attempt.timestamp : prevRec.solvedAt,
        };
        return {
          ...l,
          problemProgress: { ...l.problemProgress, [problemId]: nextRec },
          settings: { ...l.settings, lastVisitedProblemId: problemId },
          recentActivity: appendActivity(l.recentActivity, {
            type: 'problem',
            title: problemTitle,
            detail: attempt.passed
              ? `Passed all ${attempt.totalCount} tests`
              : `Passed ${attempt.passedCount}/${attempt.totalCount} tests`,
          }),
        };
      });
    },
    [updateLearning]
  );

  const updateDsaProgress = useCallback(
    (dsaId: string, patch: Partial<DsaProgressRecord>, title?: string) => {
      updateLearning((l) => {
        const prevRec: DsaProgressRecord = l.dsaProgress[dsaId] ?? {
          status: 'Not Started',
          bookmarked: false,
          notes: '',
          confidence: 3,
        };
        const nextRec: DsaProgressRecord = {
          ...prevRec,
          ...patch,
          lastReviewedAt: new Date().toISOString(),
        };
        return {
          ...l,
          dsaProgress: { ...l.dsaProgress, [dsaId]: nextRec },
          recentActivity: title
            ? appendActivity(l.recentActivity, {
                type: 'dsa',
                title,
                detail: `DSA: ${nextRec.status}`,
              })
            : l.recentActivity,
        };
      });
    },
    [updateLearning]
  );

  const updateProjectProgress = useCallback(
    (projectId: string, patch: Partial<ProjectProgressRecord>, title?: string) => {
      updateLearning((l) => {
        const prevRec: ProjectProgressRecord = l.projectProgress[projectId] ?? {
          status: 'Not Started',
          completedMilestoneIds: [],
          notes: '',
          repoUrl: '',
        };
        const nextRec: ProjectProgressRecord = {
          ...prevRec,
          ...patch,
          updatedAt: new Date().toISOString(),
        };
        return {
          ...l,
          projectProgress: { ...l.projectProgress, [projectId]: nextRec },
          recentActivity: title
            ? appendActivity(l.recentActivity, {
                type: 'project',
                title,
                detail: `Project: ${nextRec.status}`,
              })
            : l.recentActivity,
        };
      });
    },
    [updateLearning]
  );

  const updateInterviewProgress = useCallback(
    (questionId: string, patch: Partial<InterviewProgressRecord>) => {
      updateLearning((l) => {
        const prevRec: InterviewProgressRecord = l.interviewProgress[questionId] ?? {
          status: 'Not Started',
          confidence: 3,
          bookmarked: false,
          notes: '',
        };
        return {
          ...l,
          interviewProgress: {
            ...l.interviewProgress,
            [questionId]: { ...prevRec, ...patch, lastReviewedAt: new Date().toISOString() },
          },
        };
      });
    },
    [updateLearning]
  );

  const addAssessmentAttempt = useCallback(
    (attempt: AssessmentAttempt, title: string) => {
      updateLearning((l) => ({
        ...l,
        assessmentAttempts: [attempt, ...l.assessmentAttempts].slice(0, 100),
        recentActivity: appendActivity(l.recentActivity, {
          type: 'assessment',
          title,
          detail: `Score: ${attempt.score}/${attempt.total} (${attempt.pct}%)`,
        }),
      }));
    },
    [updateLearning]
  );

  const updateSevenDayConfig = useCallback(
    (patch: Partial<SevenDayChallengeConfig>) => {
      updateLearning(
        (l) => ({
          ...l,
          sevenDayConfig: { ...l.sevenDayConfig, ...patch },
        }),
        false
      );
    },
    [updateLearning]
  );

  const updateSevenDayDayProgress = useCallback(
    (dayNum: number, patch: Partial<SevenDayDayProgress>) => {
      updateLearning((l) => {
        const prev = l.sevenDayProgress[dayNum] ?? {
          notes: '',
          studyMins: 0,
          assessmentCompleted: false,
        };
        return {
          ...l,
          sevenDayProgress: {
            ...l.sevenDayProgress,
            [dayNum]: { ...prev, ...patch },
          },
        };
      });
    },
    [updateLearning]
  );

  const addStudyTask = useCallback(
    (task: Omit<StudyTask, 'id'>) => {
      updateLearning(
        (l) => ({
          ...l,
          studyTasks: [
            { ...task, id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}` },
            ...l.studyTasks,
          ],
        }),
        false
      );
    },
    [updateLearning]
  );

  const updateStudyTask = useCallback(
    (id: string, patch: Partial<StudyTask>) => {
      updateLearning((l) => ({
        ...l,
        studyTasks: l.studyTasks.map((t) => (t.id === id ? { ...t, ...patch } : t)),
      }));
    },
    [updateLearning]
  );

  const deleteStudyTask = useCallback(
    (id: string) => {
      updateLearning(
        (l) => ({
          ...l,
          studyTasks: l.studyTasks.filter((t) => t.id !== id),
        }),
        false
      );
    },
    [updateLearning]
  );

  const updateActiveTimer = useCallback(
    (patch: Partial<ActiveTimerState>) => {
      updateLearning(
        (l) => ({
          ...l,
          activeTimer: { ...l.activeTimer, ...patch },
        }),
        false
      );
    },
    [updateLearning]
  );

  const logStudySession = useCallback(
    (session: Omit<StudySession, 'id'>) => {
      updateLearning((l) => ({
        ...l,
        studySessions: [
          { ...session, id: `sess-${Date.now()}` },
          ...l.studySessions,
        ].slice(0, 200),
        recentActivity: appendActivity(l.recentActivity, {
          type: 'study',
          title: session.label,
          detail: `${session.durationMins} mins (${session.mode})`,
        }),
      }));
    },
    [updateLearning]
  );

  const addNote = useCallback(
    (note: Omit<PersonalNote, 'id' | 'createdAt' | 'updatedAt'>) => {
      const now = new Date().toISOString();
      updateLearning((l) => ({
        ...l,
        notes: [
          {
            ...note,
            id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            createdAt: now,
            updatedAt: now,
          },
          ...l.notes,
        ],
      }));
    },
    [updateLearning]
  );

  const updateNote = useCallback(
    (id: string, patch: Partial<PersonalNote>) => {
      updateLearning((l) => ({
        ...l,
        notes: l.notes.map((n) =>
          n.id === id ? { ...n, ...patch, updatedAt: new Date().toISOString() } : n
        ),
      }));
    },
    [updateLearning]
  );

  const deleteNote = useCallback(
    (id: string) => {
      updateLearning(
        (l) => ({
          ...l,
          notes: l.notes.filter((n) => n.id !== id),
        }),
        false
      );
    },
    [updateLearning]
  );

  const addFlashcard = useCallback(
    (card: { front: string; back: string; topicId?: string }) => {
      const today = todayKey();
      updateLearning((l) => ({
        ...l,
        flashcards: [
          {
            id: `fc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            front: card.front,
            back: card.back,
            topicId: card.topicId,
            easeFactor: 2.5,
            intervalDays: 0,
            repetitions: 0,
            nextReviewDate: today,
          },
          ...l.flashcards,
        ],
      }));
    },
    [updateLearning]
  );

  // Deterministic SM-2 spaced repetition scheduling (quality: 1=Again, 3=Good, 5=Easy)
  const reviewFlashcard = useCallback(
    (id: string, quality: 1 | 3 | 5) => {
      const today = todayKey();
      updateLearning((l) => ({
        ...l,
        flashcards: l.flashcards.map((fc) => {
          if (fc.id !== id) return fc;
          let repetitions = fc.repetitions;
          let intervalDays = fc.intervalDays;
          let easeFactor = fc.easeFactor;

          if (quality < 3) {
            repetitions = 0;
            intervalDays = 1;
          } else {
            if (repetitions === 0) intervalDays = 1;
            else if (repetitions === 1) intervalDays = 3;
            else intervalDays = Math.round(intervalDays * easeFactor);
            repetitions += 1;
          }

          easeFactor = Math.max(
            1.3,
            easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))
          );

          return {
            ...fc,
            repetitions,
            intervalDays,
            easeFactor: Number(easeFactor.toFixed(2)),
            nextReviewDate: addDaysToIsoDate(today, intervalDays),
            lastReviewedAt: new Date().toISOString(),
          };
        }),
      }));
    },
    [updateLearning]
  );

  const deleteFlashcard = useCallback(
    (id: string) => {
      updateLearning(
        (l) => ({
          ...l,
          flashcards: l.flashcards.filter((fc) => fc.id !== id),
        }),
        false
      );
    },
    [updateLearning]
  );

  const addMistake = useCallback(
    (entry: Omit<MistakeEntry, 'id' | 'createdAt' | 'resolved'>) => {
      updateLearning((l) => ({
        ...l,
        mistakes: [
          {
            ...entry,
            id: `err-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            createdAt: new Date().toISOString(),
            resolved: false,
          },
          ...l.mistakes,
        ],
      }));
    },
    [updateLearning]
  );

  const toggleMistakeResolved = useCallback(
    (id: string) => {
      updateLearning((l) => ({
        ...l,
        mistakes: l.mistakes.map((m) =>
          m.id === id ? { ...m, resolved: !m.resolved } : m
        ),
      }));
    },
    [updateLearning]
  );

  const deleteMistake = useCallback(
    (id: string) => {
      updateLearning(
        (l) => ({
          ...l,
          mistakes: l.mistakes.filter((m) => m.id !== id),
        }),
        false
      );
    },
    [updateLearning]
  );

  const updateLearningSettings = useCallback(
    (patch: Partial<UserLearningSettings>) => {
      updateLearning(
        (l) => ({
          ...l,
          settings: { ...l.settings, ...patch },
        }),
        false
      );
    },
    [updateLearning]
  );

  const exportJson = useCallback(() => {
    const payload = {
      ...state,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const dateStr = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `ctracker-python-backup-${dateStr}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [state]);

  const applyParsedBackup = useCallback(
    (parsed: Partial<TrackerState>, mode: 'replace' | 'merge'): BackupImportSummary => {
      const incomingStartDate =
        typeof parsed.startDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(parsed.startDate)
          ? parsed.startDate
          : todayKey();
      const incomingLearning = sanitizeLearningState(parsed.learning, incomingStartDate);

      setState((prev) => {
        const prevLearning = prev.learning ?? createDefaultLearningState(prev.startDate);
        const nextLearning =
          mode === 'merge'
            ? mergeLearningStates(prevLearning, incomingLearning)
            : incomingLearning;

        const nextActivityDates =
          mode === 'merge'
            ? Array.from(
                new Set([
                  ...prev.activityDates,
                  ...(Array.isArray(parsed.activityDates) ? parsed.activityDates : []),
                ])
              ).sort()
            : Array.isArray(parsed.activityDates)
            ? parsed.activityDates
            : [];

        return {
          version: 6,
          startDate: mode === 'merge' ? prev.startDate : incomingStartDate,
          days: enrichScheduleDays(parsed.days!),
          problems: mergeProblems(parsed.problems!),
          backendTopics: parsed.backendTopics!,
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
          activityDates: nextActivityDates,
          lastUpdated: new Date().toISOString(),
          learning: nextLearning,
        };
      });

      return {
        ok: true,
        message:
          mode === 'merge'
            ? 'Backup merged with existing progress successfully.'
            : 'Backup imported (replaced existing progress).',
        details: {
          schemaVersion: parsed.version ?? 5,
          topicsCount: Object.keys(incomingLearning.topicProgress).length,
          problemsCount: Object.keys(incomingLearning.problemProgress).length,
          notesCount: incomingLearning.notes.length,
          sessionsCount: incomingLearning.studySessions.length,
          assessmentsCount: incomingLearning.assessmentAttempts.length,
          mode,
        },
      };
    },
    []
  );

  const importJson = useCallback(
    async (
      file: File,
      mode: 'replace' | 'merge' = 'replace'
    ): Promise<BackupImportSummary> => {
      try {
        const text = await file.text();
        const parsed = JSON.parse(text) as unknown;
        if (!validateBackupPayload(parsed)) {
          return {
            ok: false,
            message:
              'Invalid backup file: expected 56 days, 72+ problems, and 41 backend topics.',
          };
        }
        return applyParsedBackup(parsed, mode);
      } catch {
        return { ok: false, message: 'Could not parse JSON file.' };
      }
    },
    [applyParsedBackup]
  );

  const updateGsheetConfig = useCallback((patch: Partial<GSheetSyncConfig>) => {
    setGsheetConfig((prev) => {
      const next = { ...prev, ...patch };
      saveGSheetConfig(next);
      return next;
    });
  }, []);

  const pushToGoogleSheetNow = useCallback(async () => {
    if (!gsheetConfig.webAppUrl.trim()) {
      return { ok: false, message: 'Please enter your Google Apps Script Web App URL first.' };
    }
    setSyncStatus('syncing');
    const res = await pushToGoogleSheet(
      gsheetConfig.webAppUrl,
      state,
      gsheetConfig.syncToken
    );
    if (res.ok) {
      const now = new Date().toISOString();
      setSyncStatus('synced');
      setSyncMessage('Saved to Google Sheet');
      updateGsheetConfig({ lastSyncedAt: now });
    } else {
      setSyncStatus('error');
      setSyncMessage(res.message);
    }
    return res;
  }, [gsheetConfig.webAppUrl, gsheetConfig.syncToken, state, updateGsheetConfig]);

  const pullFromGoogleSheet = useCallback(
    async (mode: 'merge' | 'replace' = 'merge'): Promise<BackupImportSummary> => {
      if (!gsheetConfig.webAppUrl.trim()) {
        return { ok: false, message: 'Please enter your Google Apps Script Web App URL first.' };
      }
      setSyncStatus('syncing');
      const res = await fetchFromGoogleSheet(
        gsheetConfig.webAppUrl,
        gsheetConfig.syncToken
      );
      if (!res.ok || !res.payload) {
        setSyncStatus('error');
        setSyncMessage(res.message);
        return { ok: false, message: res.message };
      }
      skipNextAutoSyncRef.current = true;
      const summary = applyParsedBackup(res.payload, mode);
      const now = new Date().toISOString();
      setSyncStatus('synced');
      setSyncMessage('Fetched from Google Sheet');
      updateGsheetConfig({ lastSyncedAt: now });
      return summary;
    },
    [gsheetConfig.webAppUrl, gsheetConfig.syncToken, applyParsedBackup, updateGsheetConfig]
  );

  // Auto-save to Google Sheet whenever state changes (debounced 2.5s)
  useEffect(() => {
    if (isInitialMountRef.current) {
      isInitialMountRef.current = false;
      return;
    }
    if (skipNextAutoSyncRef.current) {
      skipNextAutoSyncRef.current = false;
      return;
    }
    if (
      !gsheetConfig.autoSave ||
      !gsheetConfig.webAppUrl.trim() ||
      !gsheetConfig.syncToken.trim()
    ) {
      return;
    }

    if (sheetSyncTimerRef.current !== null) {
      window.clearTimeout(sheetSyncTimerRef.current);
    }
    sheetSyncTimerRef.current = window.setTimeout(async () => {
      setSyncStatus('syncing');
      const res = await pushToGoogleSheet(
        gsheetConfig.webAppUrl,
        state,
        gsheetConfig.syncToken
      );
      if (res.ok) {
        const now = new Date().toISOString();
        setSyncStatus('synced');
        setSyncMessage('Auto-saved');
        setGsheetConfig((prev) => {
          const next = { ...prev, lastSyncedAt: now };
          saveGSheetConfig(next);
          return next;
        });
      } else {
        setSyncStatus('error');
        setSyncMessage(res.message);
      }
    }, 2500);

    return () => {
      if (sheetSyncTimerRef.current !== null) {
        window.clearTimeout(sheetSyncTimerRef.current);
      }
    };
  }, [state, gsheetConfig.autoSave, gsheetConfig.webAppUrl, gsheetConfig.syncToken]);

  // Auto-fetch on app startup if enabled
  useEffect(() => {
    if (
      gsheetConfig.autoFetchOnLoad &&
      gsheetConfig.webAppUrl.trim() &&
      gsheetConfig.syncToken.trim()
    ) {
      void pullFromGoogleSheet('merge');
    }
    // Run only on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
    const longestStreak = Math.max(currentStreak, calculateLongestStreak(state.activityDates));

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
      longestStreak,
      calendarDay,
      rawElapsedDays,
    };
  }, [state]);

  const learning = useMemo(
    () => state.learning ?? createDefaultLearningState(state.startDate),
    [state.learning, state.startDate]
  );

  return {
    state,
    learning,
    metrics,
    storageError,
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
    updateTopicProgress,
    updateProblemProgress,
    recordProblemAttempt,
    updateDsaProgress,
    updateProjectProgress,
    updateInterviewProgress,
    addAssessmentAttempt,
    updateSevenDayConfig,
    updateSevenDayDayProgress,
    addStudyTask,
    updateStudyTask,
    deleteStudyTask,
    updateActiveTimer,
    logStudySession,
    addNote,
    updateNote,
    deleteNote,
    addFlashcard,
    reviewFlashcard,
    deleteFlashcard,
    addMistake,
    toggleMistakeResolved,
    deleteMistake,
    updateLearningSettings,
    exportJson,
    importJson,
    gsheetConfig,
    updateGsheetConfig,
    syncStatus,
    syncMessage,
    pushToGoogleSheetNow,
    pullFromGoogleSheet,
    resetAll,
  };
}
