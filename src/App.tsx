import { useState, useRef, useEffect } from 'react';
import {
  LayoutDashboard,
  CalendarDays,
  Code2,
  Server,
  Layers,
  BookOpen,
  FileCode2,
  Database,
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
} from 'lucide-react';
import { ViewTab } from './types';
import { useTrackerState } from './hooks/useTrackerState';
import { DashboardView } from './components/DashboardView';
import { ScheduleView } from './components/ScheduleView';
import { LeetCodeView } from './components/LeetCodeView';
import { BackendChecklistView } from './components/BackendChecklistView';
import { SystemDesignView } from './components/SystemDesignView';
import { PythonBasicsView } from './components/PythonBasicsView';
import { SqlView } from './components/SqlView';
import { CheatSheetDrawer } from './components/CheatSheetDrawer';

const CORE_NAV_ITEMS: {
  id: ViewTab;
  label: string;
  icon: typeof LayoutDashboard;
  subtitle: string;
}[] = [
  {
    id: 'dashboard',
    label: 'Today / Dashboard',
    icon: LayoutDashboard,
    subtitle: 'Daily focus, spaced repetition & 20-20-20 interview timer',
  },
  {
    id: 'schedule',
    label: '56-Day Schedule',
    icon: CalendarDays,
    subtitle: '8-week structured Python, DSA & System Design plan',
  },
  {
    id: 'leetcode',
    label: 'LeetCode Problem Bank',
    icon: Code2,
    subtitle: '72 curated pattern-based problems & pattern mastery radar',
  },
  {
    id: 'backend',
    label: 'Backend Stack Checklist',
    icon: Server,
    subtitle: '9 modules • 41 essential Python backend topics',
  },
];

const EXTRA_NAV_ITEMS: {
  id: ViewTab;
  label: string;
  icon: typeof LayoutDashboard;
  subtitle: string;
}[] = [
  {
    id: 'python-basics',
    label: 'Python Basics & Drills',
    icon: FileCode2,
    subtitle: '250 Python coding questions (50 per category: lists, loops, strings, dicts, gotchas)',
  },
  {
    id: 'sql',
    label: 'SQL Drills & Queries',
    icon: Database,
    subtitle: '26 SQL interview queries (Joins, Window Functions, CTEs, Indexing, Locking)',
  },
  {
    id: 'design',
    label: 'System Design & STAR',
    icon: Layers,
    subtitle: '5 LLD + 11 HLD case studies, DDIA & 6 Behavioral STAR stories',
  },
];

const NAV_ITEMS = [...CORE_NAV_ITEMS, ...EXTRA_NAV_ITEMS];

export function App() {
  const {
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
  } = useTrackerState();

  const [activeTab, setActiveTab] = useState<ViewTab>('dashboard');
  const [selectedDayNum, setSelectedDayNum] = useState<number>(
    () => metrics.firstIncompleteDay
  );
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
  const [focusMode, setFocusMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('ctracker_focus_mode_v1') === 'true';
    } catch {
      return false;
    }
  });
  const [revisionRecallOnly, setRevisionRecallOnly] = useState(false);

  const toggleFocusMode = () => {
    setFocusMode((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('ctracker_focus_mode_v1', String(next));
      } catch {
        // Ignore storage errors
      }
      if (next && EXTRA_NAV_ITEMS.some((i) => i.id === activeTab)) {
        setActiveTab('dashboard');
      }
      return next;
    });
  };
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

  const handleImportChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const res = await importJson(file);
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
    setConfirmResetOpen(false);
    showToast('success', 'All progress reset to defaults.');
  };

  const handleJumpToDay = (dayNum: number) => {
    setSelectedDayNum(dayNum);
    setActiveTab('dashboard');
    setMobileMenuOpen(false);
  };

  const handleNavigateToLeetCodeFilter = () => {
    setRevisionRecallOnly(true);
    setActiveTab('leetcode');
  };

  const currentNav =
    NAV_ITEMS.find((item) => item.id === activeTab) ?? NAV_ITEMS[0];

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col md:flex-row">
      {/* Mobile Overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs md:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Left Sidebar */}
      <aside
        className={`fixed md:sticky top-0 left-0 z-50 h-screen w-64 shrink-0 border-r border-zinc-800/90 bg-zinc-950 flex flex-col justify-between transition-transform duration-200 md:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          {/* Brand */}
          <div className="h-16 px-4 flex items-center justify-between border-b border-zinc-800/80">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
                <Terminal className="w-4 h-4" />
              </div>
              <div>
                <div className="text-sm font-bold tracking-tight text-zinc-100">
                  Ctracker
                </div>
                <div className="text-[11px] text-zinc-500 font-mono">
                  56-Day Prep OS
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

          {/* Nav Links */}
          <nav className="p-3 space-y-4">
            <div className="space-y-1">
              <div className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                Core 56-Day Prep
              </div>
              {CORE_NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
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
            </div>

            {!focusMode && (
              <div className="space-y-1">
                <div className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                  Practice & Extensions
                </div>
                {EXTRA_NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveTab(item.id);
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
              </div>
            )}
          </nav>
        </div>

        {/* Sidebar Footer Summary */}
        <div className="p-4 border-t border-zinc-800/80 space-y-3">
          <button
            type="button"
            onClick={toggleFocusMode}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
              focusMode
                ? 'bg-indigo-500/15 text-indigo-300 border-indigo-500/40'
                : 'bg-zinc-900/70 text-zinc-400 border-zinc-800 hover:text-zinc-200'
            }`}
            title="Hide secondary practice/extension tabs to stay focused on the 56-day core plan"
          >
            <span>Focus Mode</span>
            <span
              className={`px-1.5 py-0.5 rounded text-[10px] font-mono ${
                focusMode
                  ? 'bg-indigo-500/30 text-indigo-200'
                  : 'bg-zinc-800 text-zinc-400'
              }`}
            >
              {focusMode ? 'ON' : 'OFF'}
            </span>
          </button>
          <div className="rounded-lg bg-zinc-900/70 border border-zinc-800 p-3 space-y-2">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-zinc-400">Overall Readiness</span>
              <span className="font-mono font-semibold text-indigo-300">
                {Math.round(
                  (metrics.daysPct +
                    metrics.problemsPct +
                    metrics.backendPct) /
                    3
                )}
                %
              </span>
            </div>
            <div className="h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-indigo-500 transition-all duration-300"
                style={{
                  width: `${
                    (metrics.daysPct +
                      metrics.problemsPct +
                      metrics.backendPct) /
                    3
                  }%`,
                }}
              />
            </div>
            <div className="flex items-center justify-between text-[10px] text-zinc-500 font-mono">
              <span>{metrics.daysCompleted}/56d</span>
              <span>{metrics.problemsSolved}/72lc</span>
              <span>{metrics.backendMastered}/41be</span>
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
        {/* Top Header */}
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

          {/* Header Actions: Theme Toggle + Cheat Sheet + Export / Import JSON */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                setTheme((t) => (t === 'dark' ? 'light' : 'dark'))
              }
              className="p-1.5 rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-300 hover:bg-zinc-800 transition-colors cursor-pointer"
              title={
                theme === 'dark'
                  ? 'Switch to Light Mode'
                  : 'Switch to Dark Mode'
              }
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
              title="Open Python & Backend Cheat Sheet"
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
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-zinc-800 bg-zinc-900 text-zinc-200 hover:bg-zinc-800 hover:border-zinc-700 transition-colors cursor-pointer"
              title="Import JSON backup"
            >
              <Upload className="w-3.5 h-3.5 text-zinc-400" />
              <span className="hidden sm:inline">Import JSON</span>
            </button>
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-indigo-600 text-white hover:bg-indigo-500 transition-colors cursor-pointer"
              title="Export JSON backup"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Export JSON</span>
            </button>
          </div>
        </header>

        {/* Toaster Stack */}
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
                  aria-label="Dismiss notification"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* In-App Reset Confirmation Modal (replaces browser confirm) */}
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
                    This will clear all statuses, notes, and mock logs back to
                    the initial defaults. Export a JSON backup first if you want
                    to keep a copy.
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

        {/* Active View */}
        <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto">
          {activeTab === 'dashboard' && (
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
              metrics={metrics}
            />
          )}

          {activeTab === 'schedule' && (
            <ScheduleView
              startDate={state.startDate}
              days={state.days}
              onUpdateDay={updateDay}
              onJumpToDayOnDashboard={handleJumpToDay}
            />
          )}

          {activeTab === 'leetcode' && (
            <LeetCodeView
              problems={state.problems}
              onUpdateProblem={updateProblem}
              revisionRecallOnly={revisionRecallOnly}
              onToggleRevisionRecallOnly={setRevisionRecallOnly}
            />
          )}

          {activeTab === 'backend' && (
            <BackendChecklistView
              topics={state.backendTopics}
              onUpdateTopic={updateBackendTopic}
              onJumpToDayOnDashboard={handleJumpToDay}
            />
          )}

          {activeTab === 'design' && (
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

          {activeTab === 'python-basics' && (
            <PythonBasicsView
              questions={state.pythonBasics}
              onUpdateQuestion={updatePythonBasic}
            />
          )}

          {activeTab === 'sql' && (
            <SqlView
              questions={state.sqlQuestions}
              onUpdateQuestion={updateSqlQuestion}
            />
          )}
        </main>
      </div>

      {/* Cheat Sheet Slide-Over Drawer */}
      <CheatSheetDrawer
        open={cheatSheetOpen}
        onClose={() => setCheatSheetOpen(false)}
      />
    </div>
  );
}

export default App;
