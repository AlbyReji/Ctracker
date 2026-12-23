import { useState, useRef, useEffect, lazy, Suspense } from 'react';
import {
  LayoutDashboard,
  CalendarDays,
  Code2,
  BookOpen,
  Download,
  Upload,
  Menu,
  X,
  Terminal,
  RotateCcw,
  Sun,
  Moon,
  CheckCircle2,
  AlertTriangle,
  Info,
  Map,
  Cpu,
  FolderGit2,
  Briefcase,
  RotateCw,
  Settings,
  Loader2,
  Cloud,
  Lock,
} from 'lucide-react';
import { ViewTab } from './types';
import { useTrackerState } from './hooks/useTrackerState';
import { LockScreen } from './components/LockScreen';
import {
  isLockEnabled,
  isSessionUnlocked,
  setSessionUnlocked,
} from './utils/appLock';
import { DashboardView } from './components/DashboardView';
import { ScheduleView } from './components/ScheduleView';
import { LeetCodeView } from './components/LeetCodeView';
import { BackendChecklistView } from './components/BackendChecklistView';
import { SystemDesignView } from './components/SystemDesignView';
import { PythonBasicsView } from './components/PythonBasicsView';
import { SqlView } from './components/SqlView';
import { CheatSheetDrawer } from './components/CheatSheetDrawer';

const PythonRoadmapView = lazy(() =>
  import('./components/PythonRoadmapView').then((m) => ({ default: m.PythonRoadmapView }))
);
const SevenDayChallengeView = lazy(() =>
  import('./components/SevenDayChallengeView').then((m) => ({
    default: m.SevenDayChallengeView,
  }))
);
const CodingPracticeView = lazy(() =>
  import('./components/CodingPracticeView').then((m) => ({ default: m.CodingPracticeView }))
);
const DsaRoadmapView = lazy(() =>
  import('./components/DsaRoadmapView').then((m) => ({ default: m.DsaRoadmapView }))
);
const ProjectsView = lazy(() =>
  import('./components/ProjectsView').then((m) => ({ default: m.ProjectsView }))
);
const InterviewPrepView = lazy(() =>
  import('./components/InterviewPrepView').then((m) => ({ default: m.InterviewPrepView }))
);
const AssessmentsView = lazy(() =>
  import('./components/AssessmentsView').then((m) => ({ default: m.AssessmentsView }))
);
const StudyPlannerView = lazy(() =>
  import('./components/StudyPlannerView').then((m) => ({ default: m.StudyPlannerView }))
);
const RevisionView = lazy(() =>
  import('./components/RevisionView').then((m) => ({ default: m.RevisionView }))
);
const NotesView = lazy(() =>
  import('./components/NotesView').then((m) => ({ default: m.NotesView }))
);
const ResourcesView = lazy(() =>
  import('./components/ResourcesView').then((m) => ({ default: m.ResourcesView }))
);
const SettingsView = lazy(() =>
  import('./components/SettingsView').then((m) => ({ default: m.SettingsView }))
);

type HubId =
  | 'dashboard'
  | 'plan'
  | 'curriculum'
  | 'practice'
  | 'dsa-design'
  | 'projects'
  | 'interview-quiz'
  | 'knowledge'
  | 'settings';

interface NavItem {
  id: HubId;
  label: string;
  icon: typeof LayoutDashboard;
  subtitle: string;
}

const UNIFIED_NAV_ITEMS: NavItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
    subtitle: 'Overall Python progress, today’s 56-day focus, streaks & 20-20-20 timer',
  },
  {
    id: 'plan',
    label: 'Study Plan',
    icon: CalendarDays,
    subtitle: '56-Day Master Schedule, 7-Day Fundamentals Kickstart & Study Planner',
  },
  {
    id: 'curriculum',
    label: 'Python & Backend',
    icon: Map,
    subtitle: '25 Python Modules (Beginner → Advanced) & 41 Backend Stack Topics',
  },
  {
    id: 'practice',
    label: 'Coding Practice',
    icon: Code2,
    subtitle: '100 Logical Problems (Pyodide), 107 LeetCode Bank, 250 Python & 26 SQL Drills',
  },
  {
    id: 'dsa-design',
    label: 'DSA & System Design',
    icon: Cpu,
    subtitle: '29 DSA Topics with Visualizers + LLD/HLD Case Studies & STAR Stories',
  },
  {
    id: 'projects',
    label: 'Projects',
    icon: FolderGit2,
    subtitle: '17 Guided Beginner, Intermediate & Advanced Python/Backend Projects',
  },
  {
    id: 'interview-quiz',
    label: 'Interview & Quizzes',
    icon: Briefcase,
    subtitle: '2–4 YOE Python/Django/FastAPI Q&A + Timed Assessments',
  },
  {
    id: 'knowledge',
    label: 'Revision & Notes',
    icon: RotateCw,
    subtitle: 'Spaced Repetition Flashcards, Mistake Log, Notes & Free Resources',
  },
  {
    id: 'settings',
    label: 'Settings & Backup',
    icon: Settings,
    subtitle: 'Daily targets, deadlines & JSON Merge/Replace Backup',
  },
];

function SubTabBar<T extends string>({
  tabs,
  active,
  onChange,
}: {
  tabs: { id: T; label: string }[];
  active: T;
  onChange: (id: T) => void;
}) {
  return (
    <div className="mb-5 flex flex-wrap gap-1.5 border-b border-zinc-800 pb-3">
      {tabs.map((t) => (
        <button
          key={t.id}
          type="button"
          onClick={() => onChange(t.id)}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
            active === t.id
              ? 'bg-indigo-600 text-white border-indigo-500'
              : 'bg-zinc-900/70 text-zinc-400 border-zinc-800 hover:text-zinc-200'
          }`}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

export function App() {
  const {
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
  } = useTrackerState();

  const [unlocked, setUnlocked] = useState<boolean>(() => isSessionUnlocked());
  const [activeHub, setActiveHub] = useState<HubId>('dashboard');
  const [planTab, setPlanTab] = useState<'56-day' | '7-day' | 'planner'>('56-day');
  const [curriculumTab, setCurriculumTab] = useState<'python' | 'backend'>('python');
  const [practiceTab, setPracticeTab] = useState<'logical' | 'leetcode' | 'drills' | 'sql'>('logical');
  const [dsaDesignTab, setDsaDesignTab] = useState<'dsa' | 'design'>('dsa');
  const [interviewTab, setInterviewTab] = useState<'qa' | 'assessments'>('qa');
  const [knowledgeTab, setKnowledgeTab] = useState<'revision' | 'notes' | 'resources'>('revision');

  const [selectedDayNum, setSelectedDayNum] = useState<number>(
    () => metrics.firstIncompleteDay
  );
  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(null);
  const [selectedProblemId, setSelectedProblemId] = useState<string | null>(null);
  const [pendingAssessmentId, setPendingAssessmentId] = useState<string | null>(null);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cheatSheetOpen, setCheatSheetOpen] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      return localStorage.getItem('ctracker_theme_v1') === 'light'
        ? 'light'
        : 'dark';
    } catch {
      return 'dark';
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'light') {
      root.classList.remove('dark');
      root.classList.add('light');
    } else {
      root.classList.remove('light');
      root.classList.add('dark');
    }
    try {
      localStorage.setItem('ctracker_theme_v1', theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  const [revisionRecallOnly, setRevisionRecallOnly] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [toasts, setToasts] = useState<
    { id: number; type: 'success' | 'error' | 'info'; text: string }[]
  >([]);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const toastIdRef = useRef(0);

  const showToast = (type: 'success' | 'error' | 'info', text: string) => {
    const id = ++toastIdRef.current;
    setToasts((prev) => [...prev, { id, type, text }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  };

  const dismissToast = (id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const navigateLegacyTab = (tab: ViewTab) => {
    switch (tab) {
      case 'dashboard':
        setActiveHub('dashboard');
        break;
      case 'schedule':
        setActiveHub('plan');
        setPlanTab('56-day');
        break;
      case 'seven-day':
        setActiveHub('plan');
        setPlanTab('7-day');
        break;
      case 'planner':
        setActiveHub('plan');
        setPlanTab('planner');
        break;
      case 'roadmap':
        setActiveHub('curriculum');
        setCurriculumTab('python');
        break;
      case 'backend':
        setActiveHub('curriculum');
        setCurriculumTab('backend');
        break;
      case 'coding-practice':
        setActiveHub('practice');
        setPracticeTab('logical');
        break;
      case 'leetcode':
        setActiveHub('practice');
        setPracticeTab('leetcode');
        break;
      case 'python-basics':
        setActiveHub('practice');
        setPracticeTab('drills');
        break;
      case 'sql':
        setActiveHub('practice');
        setPracticeTab('sql');
        break;
      case 'dsa':
        setActiveHub('dsa-design');
        setDsaDesignTab('dsa');
        break;
      case 'design':
        setActiveHub('dsa-design');
        setDsaDesignTab('design');
        break;
      case 'projects':
        setActiveHub('projects');
        break;
      case 'interview':
        setActiveHub('interview-quiz');
        setInterviewTab('qa');
        break;
      case 'assessments':
        setActiveHub('interview-quiz');
        setInterviewTab('assessments');
        break;
      case 'revision':
        setActiveHub('knowledge');
        setKnowledgeTab('revision');
        break;
      case 'notes':
        setActiveHub('knowledge');
        setKnowledgeTab('notes');
        break;
      case 'resources':
        setActiveHub('knowledge');
        setKnowledgeTab('resources');
        break;
      case 'settings':
        setActiveHub('settings');
        break;
    }
    setMobileMenuOpen(false);
  };

  const handleImportChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const res = await importJson(file, 'merge');
    showToast(res.ok ? 'success' : 'error', res.message);
    e.target.value = '';
  };

  const handleSetStartDate = (date: string) => {
    setStartDate(date);
    showToast('info', `Schedule aligned to start on ${date}.`);
  };

  const handleExport = () => {
    exportJson();
    showToast('success', 'JSON backup downloaded.');
  };

  const handleResetConfirm = () => {
    resetAll();
    setSelectedDayNum(1);
    setSelectedTopicId(null);
    setSelectedProblemId(null);
    setConfirmResetOpen(false);
    showToast('success', 'All progress reset to defaults.');
  };

  const handleJumpToDay = (dayNum: number) => {
    setSelectedDayNum(dayNum);
    setActiveHub('dashboard');
    setMobileMenuOpen(false);
  };

  const handleNavigateToLeetCodeFilter = () => {
    setRevisionRecallOnly(true);
    setActiveHub('practice');
    setPracticeTab('leetcode');
  };

  const openTopic = (topicId: string) => {
    setSelectedTopicId(topicId);
    setActiveHub('curriculum');
    setCurriculumTab('python');
    setMobileMenuOpen(false);
  };

  const openProblem = (problemId: string) => {
    setSelectedProblemId(problemId);
    setActiveHub('practice');
    setPracticeTab('logical');
    setMobileMenuOpen(false);
  };

  const openAssessment = (assessmentId: string) => {
    setPendingAssessmentId(assessmentId);
    setActiveHub('interview-quiz');
    setInterviewTab('assessments');
    setMobileMenuOpen(false);
  };

  const currentNav =
    UNIFIED_NAV_ITEMS.find((item) => item.id === activeHub) ?? UNIFIED_NAV_ITEMS[0];

  const isLocked = !unlocked && isLockEnabled();

  return (
    <div className="relative min-h-screen bg-zinc-950 text-zinc-100">
      {isLocked && (
        <LockScreen
          onUnlocked={() => {
            setSessionUnlocked(true);
            setUnlocked(true);
          }}
        />
      )}
      <div
        aria-hidden={isLocked}
        className={`min-h-screen bg-zinc-950 text-zinc-100 flex flex-col md:flex-row ${
          isLocked ? 'pointer-events-none select-none blur-[3px] opacity-60 overflow-hidden h-screen' : ''
        }`}
      >
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs md:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Left Sidebar (Simplified 9-item Unified Navigation) */}
      <aside
        className={`fixed md:sticky top-0 left-0 z-50 h-screen w-64 shrink-0 border-r border-zinc-800/90 bg-zinc-950 flex flex-col justify-between transition-transform duration-200 md:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col min-h-0 flex-1">
          <div className="h-16 px-4 flex items-center justify-between border-b border-zinc-800/80 shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
                <Terminal className="w-4 h-4" />
              </div>
              <div>
                <div className="text-sm font-bold tracking-tight text-zinc-100">
                  Ctracker
                </div>
                <div className="text-[11px] text-zinc-500 font-mono">
                  Python & Backend OS
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-200 md:hidden cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <nav className="p-3 space-y-1 overflow-y-auto flex-1">
            {UNIFIED_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeHub === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveHub(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-indigo-500/15 text-indigo-300 border border-indigo-500/30'
                      : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900 border border-transparent'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-indigo-400' : 'text-zinc-500'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="p-3 border-t border-zinc-800/80 space-y-2.5 shrink-0">
          <div className="rounded-lg bg-zinc-900/70 border border-zinc-800 p-2.5 space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-zinc-400">56-Day Prep</span>
              <span className="font-mono font-semibold text-indigo-300">
                {metrics.daysCompleted}/56d • {metrics.problemsSolved}/72lc
              </span>
            </div>
            <div className="h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-indigo-500 transition-all duration-300"
                style={{ width: `${metrics.daysPct}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => setConfirmResetOpen(true)}
            className="w-full flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-medium text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" /> Reset All Progress
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 border-b border-zinc-800/80 bg-zinc-950/90 backdrop-blur-md flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="p-2 rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-300 hover:bg-zinc-800 md:hidden cursor-pointer"
              aria-label="Open Navigation"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-semibold text-zinc-100 truncate">
                {currentNav.label}
              </h1>
              <p className="text-xs text-zinc-400 truncate hidden sm:block">
                {currentNav.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isLockEnabled() && (
              <button
                type="button"
                onClick={() => {
                  setSessionUnlocked(false);
                  setUnlocked(false);
                }}
                className="p-1.5 rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-300 hover:bg-zinc-800 transition-colors cursor-pointer"
                title="Lock Workspace"
                aria-label="Lock Workspace"
              >
                <Lock className="w-4 h-4 text-zinc-300" />
              </button>
            )}

            {gsheetConfig.webAppUrl && (
              <button
                type="button"
                onClick={() => setActiveHub('settings')}
                className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-mono border cursor-pointer ${
                  syncStatus === 'error'
                    ? 'border-rose-500/40 bg-rose-500/10 text-rose-300'
                    : syncStatus === 'syncing'
                    ? 'border-indigo-500/40 bg-indigo-500/10 text-indigo-300'
                    : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                }`}
                title="Google Sheets Sync Status"
              >
                <Cloud className="w-3.5 h-3.5" />
                <span>
                  {syncStatus === 'syncing'
                    ? 'Syncing...'
                    : syncStatus === 'error'
                    ? 'Sync Error'
                    : 'Sheet Synced'}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              className="p-1.5 rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-300 hover:bg-zinc-800 transition-colors cursor-pointer"
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label="Toggle Theme"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-indigo-400" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setCheatSheetOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-zinc-800 bg-zinc-900 text-indigo-300 hover:bg-zinc-800 hover:border-indigo-500/40 transition-colors cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Cheat Sheet</span>
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-zinc-800 bg-zinc-900 text-zinc-200 hover:bg-zinc-800 transition-colors cursor-pointer"
              title="Merge JSON backup"
            >
              <Upload className="w-3.5 h-3.5 text-zinc-400" />
              <span className="hidden sm:inline">Import JSON</span>
            </button>
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-indigo-600 text-white hover:bg-indigo-500 transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Export JSON</span>
            </button>
          </div>
        </header>

        {storageError && (
          <div className="mx-4 sm:mx-6 mt-4 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-200 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{storageError}</span>
          </div>
        )}

        {toasts.length > 0 && (
          <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0">
            {toasts.map((t) => (
              <div
                key={t.id}
                className={`pointer-events-auto flex items-center justify-between gap-3 px-4 py-3 rounded-xl border text-xs font-medium shadow-xl backdrop-blur-md ${
                  t.type === 'success'
                    ? 'bg-emerald-950/95 border-emerald-500/40 text-emerald-200'
                    : t.type === 'error'
                    ? 'bg-rose-950/95 border-rose-500/40 text-rose-200'
                    : 'bg-zinc-900/95 border-zinc-700 text-zinc-100'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {t.type === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  ) : t.type === 'error' ? (
                    <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                  ) : (
                    <Info className="w-4 h-4 text-indigo-400 shrink-0" />
                  )}
                  <span className="truncate">{t.text}</span>
                </div>
                <button
                  type="button"
                  onClick={() => dismissToast(t.id)}
                  className="p-0.5 rounded opacity-70 hover:opacity-100 cursor-pointer shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}

        {confirmResetOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
              className="fixed inset-0 bg-black/60 backdrop-blur-xs"
              onClick={() => setConfirmResetOpen(false)}
            />
            <div className="relative z-10 w-full max-w-md rounded-xl border border-zinc-800 bg-zinc-900 p-5 shadow-2xl space-y-4">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-rose-500/15 text-rose-400 border border-rose-500/30 shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-sm font-semibold text-zinc-100">
                    Reset All Progress?
                  </h3>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    This will clear all statuses, notes, and logs back to initial defaults. Export a JSON backup first if you want a copy.
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setConfirmResetOpen(false)}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium border border-zinc-700 bg-zinc-800 text-zinc-200 hover:bg-zinc-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleResetConfirm}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-600 text-white hover:bg-rose-500 cursor-pointer"
                >
                  Reset Everything
                </button>
              </div>
            </div>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto">
          <Suspense
            fallback={
              <div className="flex items-center justify-center py-16 text-xs text-zinc-400 gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-indigo-400" />
                <span>Loading section...</span>
              </div>
            }
          >
            {activeHub === 'dashboard' && (
              <DashboardView
                startDate={state.startDate}
                onSetStartDate={handleSetStartDate}
                days={state.days}
                problems={state.problems}
                backendTopics={state.backendTopics}
                selectedDayNum={selectedDayNum}
                onSelectDay={setSelectedDayNum}
                onUpdateDay={updateDay}
                onUpdateProblem={updateProblem}
                onUpdateProblemByLcNumber={updateProblemByLcNumber}
                onNavigateToLeetCodeFilter={handleNavigateToLeetCodeFilter}
                learning={learning}
                onContinueLearning={openTopic}
                onNavigateTab={navigateLegacyTab}
                onUpdateLearningDeadline={(deadline) =>
                  updateLearningSettings({ learningDeadline: deadline })
                }
                onToggleStudyTask={(taskId, completed) =>
                  updateStudyTask(taskId, { completed })
                }
                metrics={metrics}
              />
            )}

            {activeHub === 'plan' && (
              <div>
                <SubTabBar
                  tabs={[
                    { id: '56-day', label: '56-Day Master Schedule' },
                    { id: '7-day', label: '7-Day Fundamentals Kickstart' },
                    { id: 'planner', label: 'Study Planner & Timer' },
                  ]}
                  active={planTab}
                  onChange={setPlanTab}
                />
                {planTab === '56-day' && (
                  <ScheduleView
                    startDate={state.startDate}
                    days={state.days}
                    onUpdateDay={updateDay}
                    onJumpToDayOnDashboard={handleJumpToDay}
                    onOpenTopic={openTopic}
                    onOpenProblem={openProblem}
                    onOpenDsa={() => {
                      setActiveHub('dsa-design');
                      setDsaDesignTab('dsa');
                    }}
                    onOpenProject={() => setActiveHub('projects')}
                    onOpenAssessment={openAssessment}
                  />
                )}
                {planTab === '7-day' && (
                  <SevenDayChallengeView
                    config={learning.sevenDayConfig}
                    dayProgress={learning.sevenDayProgress}
                    topicProgress={learning.topicProgress}
                    problemProgress={learning.problemProgress}
                    onUpdateConfig={updateSevenDayConfig}
                    onUpdateDayProgress={updateSevenDayDayProgress}
                    onUpdateTopicProgress={updateTopicProgress}
                    onOpenTopic={openTopic}
                    onOpenProblem={openProblem}
                    onOpenAssessment={openAssessment}
                  />
                )}
                {planTab === 'planner' && (
                  <StudyPlannerView
                    tasks={learning.studyTasks}
                    sessions={learning.studySessions}
                    activeTimer={learning.activeTimer}
                    learningDeadline={learning.settings.learningDeadline}
                    onAddTask={addStudyTask}
                    onUpdateTask={updateStudyTask}
                    onDeleteTask={deleteStudyTask}
                    onUpdateActiveTimer={updateActiveTimer}
                    onLogSession={logStudySession}
                    onUpdateDeadline={(deadline) =>
                      updateLearningSettings({ learningDeadline: deadline })
                    }
                  />
                )}
              </div>
            )}

            {activeHub === 'curriculum' && (
              <div>
                <SubTabBar
                  tabs={[
                    { id: 'python', label: 'Python Curriculum (25 Modules)' },
                    { id: 'backend', label: 'Backend Stack Checklist (41 Topics)' },
                  ]}
                  active={curriculumTab}
                  onChange={setCurriculumTab}
                />
                {curriculumTab === 'python' && (
                  <PythonRoadmapView
                    topicProgress={learning.topicProgress}
                    notes={learning.notes}
                    selectedTopicId={selectedTopicId}
                    onSelectTopic={setSelectedTopicId}
                    onUpdateTopicProgress={updateTopicProgress}
                    onAddNote={addNote}
                    onUpdateNote={updateNote}
                  />
                )}
                {curriculumTab === 'backend' && (
                  <BackendChecklistView
                    topics={state.backendTopics}
                    onUpdateTopic={updateBackendTopic}
                    onJumpToDayOnDashboard={handleJumpToDay}
                  />
                )}
              </div>
            )}

            {activeHub === 'practice' && (
              <div>
                <SubTabBar
                  tabs={[
                    { id: 'logical', label: 'Logical Practice (100)' },
                    { id: 'leetcode', label: 'LeetCode Bank (107)' },
                    { id: 'drills', label: 'Python Drills (250)' },
                    { id: 'sql', label: 'SQL Drills (26)' },
                  ]}
                  active={practiceTab}
                  onChange={setPracticeTab}
                />
                {practiceTab === 'logical' && (
                  <CodingPracticeView
                    problemProgress={learning.problemProgress}
                    selectedProblemId={selectedProblemId}
                    onSelectProblem={setSelectedProblemId}
                    onUpdateProblemProgress={updateProblemProgress}
                    onRecordAttempt={recordProblemAttempt}
                    onAddMistake={addMistake}
                    onOpenTopic={openTopic}
                  />
                )}
                {practiceTab === 'leetcode' && (
                  <LeetCodeView
                    problems={state.problems}
                    onUpdateProblem={updateProblem}
                    revisionRecallOnly={revisionRecallOnly}
                    onToggleRevisionRecallOnly={setRevisionRecallOnly}
                  />
                )}
                {practiceTab === 'drills' && (
                  <PythonBasicsView
                    questions={state.pythonBasics}
                    onUpdateQuestion={updatePythonBasic}
                  />
                )}
                {practiceTab === 'sql' && (
                  <SqlView
                    questions={state.sqlQuestions}
                    onUpdateQuestion={updateSqlQuestion}
                  />
                )}
              </div>
            )}

            {activeHub === 'dsa-design' && (
              <div>
                <SubTabBar
                  tabs={[
                    { id: 'dsa', label: 'DSA Roadmap (29 Topics)' },
                    { id: 'design', label: 'System Design (LLD/HLD/STAR)' },
                  ]}
                  active={dsaDesignTab}
                  onChange={setDsaDesignTab}
                />
                {dsaDesignTab === 'dsa' && (
                  <DsaRoadmapView
                    dsaProgress={learning.dsaProgress}
                    onUpdateDsaProgress={updateDsaProgress}
                    onOpenProblem={openProblem}
                  />
                )}
                {dsaDesignTab === 'design' && (
                  <SystemDesignView
                    items={state.systemDesignItems}
                    stories={state.starStories}
                    ddiaChapters={state.ddiaChapters}
                    onUpdateItem={updateSystemDesignItem}
                    onUpdateStory={updateStarStory}
                    onUpdateDdiaChapter={updateDdiaChapter}
                    onJumpToDayOnDashboard={handleJumpToDay}
                  />
                )}
              </div>
            )}

            {activeHub === 'projects' && (
              <ProjectsView
                projectProgress={learning.projectProgress}
                onUpdateProjectProgress={updateProjectProgress}
              />
            )}

            {activeHub === 'interview-quiz' && (
              <div>
                <SubTabBar
                  tabs={[
                    { id: 'qa', label: 'Interview Q&A (2–4 YOE)' },
                    { id: 'assessments', label: 'Assessments & Quizzes' },
                  ]}
                  active={interviewTab}
                  onChange={setInterviewTab}
                />
                {interviewTab === 'qa' && (
                  <InterviewPrepView
                    interviewProgress={learning.interviewProgress}
                    onUpdateInterviewProgress={updateInterviewProgress}
                    onOpenTopic={openTopic}
                  />
                )}
                {interviewTab === 'assessments' && (
                  <AssessmentsView
                    attempts={learning.assessmentAttempts}
                    initialAssessmentId={pendingAssessmentId}
                    onClearInitialAssessment={() => setPendingAssessmentId(null)}
                    onRecordAttempt={addAssessmentAttempt}
                    onMarkTopicForRevision={(tid) =>
                      updateTopicProgress(tid, { status: 'Needs Revision' })
                    }
                    onOpenTopic={openTopic}
                  />
                )}
              </div>
            )}

            {activeHub === 'knowledge' && (
              <div>
                <SubTabBar
                  tabs={[
                    { id: 'revision', label: 'Revision & Flashcards' },
                    { id: 'notes', label: 'Personal Notes' },
                    { id: 'resources', label: 'Free Resources' },
                  ]}
                  active={knowledgeTab}
                  onChange={setKnowledgeTab}
                />
                {knowledgeTab === 'revision' && (
                  <RevisionView
                    topicProgress={learning.topicProgress}
                    problemProgress={learning.problemProgress}
                    assessmentAttempts={learning.assessmentAttempts}
                    flashcards={learning.flashcards}
                    mistakes={learning.mistakes}
                    onAddFlashcard={addFlashcard}
                    onReviewFlashcard={reviewFlashcard}
                    onDeleteFlashcard={deleteFlashcard}
                    onToggleMistakeResolved={toggleMistakeResolved}
                    onDeleteMistake={deleteMistake}
                    onOpenTopic={openTopic}
                    onOpenProblem={openProblem}
                  />
                )}
                {knowledgeTab === 'notes' && (
                  <NotesView
                    notes={learning.notes}
                    onAddNote={addNote}
                    onUpdateNote={updateNote}
                    onDeleteNote={deleteNote}
                    onOpenTopic={openTopic}
                  />
                )}
                {knowledgeTab === 'resources' && (
                  <ResourcesView onOpenModuleTopic={openTopic} />
                )}
              </div>
            )}

            {activeHub === 'settings' && (
              <SettingsView
                settings={learning.settings}
                onUpdateSettings={updateLearningSettings}
                onExportJson={handleExport}
                onImportJson={importJson}
                gsheetConfig={gsheetConfig}
                onUpdateGsheetConfig={updateGsheetConfig}
                syncStatus={syncStatus}
                syncMessage={syncMessage}
                onPushToSheet={pushToGoogleSheetNow}
                onPullFromSheet={pullFromGoogleSheet}
                onRequestReset={() => setConfirmResetOpen(true)}
              />
            )}
          </Suspense>
        </main>
      </div>

      <CheatSheetDrawer
        open={cheatSheetOpen}
        onClose={() => setCheatSheetOpen(false)}
      />
      </div>
    </div>
  );
}

export default App;
