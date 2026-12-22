import {
  CheckCircle2,
  Circle,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Code2,
  Layers,
  Server,
  AlertCircle,
  RotateCw,
  CalendarCheck,
  Flame,
  Trophy,
  Star,
  Calendar,
} from 'lucide-react';
import {
  StudyDay,
  LeetCodeProblem,
  BackendTopic,
  DayStatus,
  MockLog,
  LearningPlatformState,
  ViewTab,
} from '../types';
import { InterviewTimer } from './InterviewTimer';
import { DifficultyBadge, dayStatusSelectStyles } from './StatusBadges';
import { daysSinceIso, formatShortDate } from '../hooks/useTrackerState';
import { PythonDashboardOverview } from './PythonDashboardOverview';

interface DashboardViewProps {
  startDate: string;
  onSetStartDate: (date: string) => void;
  days: StudyDay[];
  problems: LeetCodeProblem[];
  backendTopics: BackendTopic[];
  selectedDayNum: number;
  onSelectDay: (dayNum: number) => void;
  onUpdateDay: (dayNum: number, patch: Partial<StudyDay>) => void;
  onUpdateProblem: (id: number, patch: Partial<LeetCodeProblem>) => void;
  onUpdateProblemByLcNumber: (
    lcNumber: number,
    patch: Partial<LeetCodeProblem>
  ) => void;
  onNavigateToLeetCodeFilter: () => void;
  learning?: LearningPlatformState;
  onContinueLearning?: (topicId: string) => void;
  onNavigateTab?: (tab: ViewTab) => void;
  onUpdateLearningDeadline?: (deadline: string) => void;
  onToggleStudyTask?: (taskId: string, completed: boolean) => void;
  metrics: {
    daysCompleted: number;
    daysTotal: number;
    daysPct: number;
    problemsSolved: number;
    problemsTotal: number;
    problemsPct: number;
    needsRevisionCount: number;
    recallDueCount: number;
    spacedRepetitionQueue: LeetCodeProblem[];
    backendMastered: number;
    backendTotal: number;
    backendPct: number;
    firstIncompleteDay: number;
    currentStreak: number;
    longestStreak?: number;
    calendarDay: number;
    rawElapsedDays: number;
  };
}

function parseLcNumber(token: string): number | null {
  const match = token.match(/^LC\s+(\d+)$/i);
  return match ? Number(match[1]) : null;
}

export function DashboardView({
  startDate,
  onSetStartDate,
  days,
  problems,
  backendTopics,
  selectedDayNum,
  onSelectDay,
  onUpdateDay,
  onUpdateProblem,
  onUpdateProblemByLcNumber,
  onNavigateToLeetCodeFilter,
  learning,
  onContinueLearning,
  onNavigateTab,
  onUpdateLearningDeadline,
  onToggleStudyTask,
  metrics,
}: DashboardViewProps) {
  const currentDay = days.find((d) => d.day === selectedDayNum) ?? days[0];

  const assignedBackendTopics = backendTopics.filter(
    (t) => t.assignedDay === currentDay.day
  );

  const isMockDay =
    currentDay.phase.toLowerCase().includes('mock') ||
    currentDay.phase.toLowerCase().includes('rehearsal') ||
    currentDay.targetProblems.some((t) =>
      /mock|rehearsal|sprint|drill/i.test(t)
    );

  const mockLog: MockLog = currentDay.mockLog ?? {
    durationMins: 45,
    hintsUsed: 0,
    rating: 0,
    takeaway: '',
  };

  const updateMockLog = (patch: Partial<MockLog>) => {
    onUpdateDay(currentDay.day, {
      mockLog: { ...mockLog, ...patch },
    });
  };

  const toggleDayCompleted = () => {
    const nextStatus: DayStatus =
      currentDay.status === 'Completed' ? 'Not Started' : 'Completed';
    onUpdateDay(currentDay.day, { status: nextStatus });
  };

  return (
    <div className="space-y-6">
      {learning && onContinueLearning && onNavigateTab && onUpdateLearningDeadline && onToggleStudyTask && (
        <PythonDashboardOverview
          learning={learning}
          currentStreak={metrics.currentStreak}
          longestStreak={metrics.longestStreak ?? metrics.currentStreak}
          onContinueLearning={onContinueLearning}
          onNavigateTab={onNavigateTab}
          onUpdateDeadline={onUpdateLearningDeadline}
          onToggleTask={onToggleStudyTask}
        />
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Days Completed */}
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-zinc-400">
              Days Completed
            </span>
            <CalendarCheck className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="flex items-baseline justify-between">
            <div className="text-2xl font-bold text-zinc-100 font-mono">
              {metrics.daysCompleted}{' '}
              <span className="text-sm font-normal text-zinc-500">
                / {metrics.daysTotal}
              </span>
            </div>
            <span className="text-xs font-semibold text-indigo-400 font-mono">
              {metrics.daysPct.toFixed(1)}%
            </span>
          </div>
          <div className="h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-indigo-500 transition-all duration-300"
              style={{ width: `${metrics.daysPct}%` }}
            />
          </div>
        </div>

        {/* LeetCode Problems Solved */}
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-zinc-400">
              LeetCode Solved
            </span>
            <Code2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="flex items-baseline justify-between">
            <div className="text-2xl font-bold text-zinc-100 font-mono">
              {metrics.problemsSolved}{' '}
              <span className="text-sm font-normal text-zinc-500">
                / {metrics.problemsTotal}
              </span>
            </div>
            <span className="text-xs font-semibold text-emerald-400 font-mono">
              {metrics.problemsPct.toFixed(1)}%
            </span>
          </div>
          <div className="h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${metrics.problemsPct}%` }}
            />
          </div>
        </div>

        {/* Backend Topics Mastered */}
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-zinc-400">
              Backend Mastered
            </span>
            <Server className="w-4 h-4 text-sky-400" />
          </div>
          <div className="flex items-baseline justify-between">
            <div className="text-2xl font-bold text-zinc-100 font-mono">
              {metrics.backendMastered}{' '}
              <span className="text-sm font-normal text-zinc-500">
                / {metrics.backendTotal}
              </span>
            </div>
            <span className="text-xs font-semibold text-sky-400 font-mono">
              {metrics.backendPct.toFixed(1)}%
            </span>
          </div>
          <div className="h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-sky-500 transition-all duration-300"
              style={{ width: `${metrics.backendPct}%` }}
            />
          </div>
        </div>

        {/* Review Queue & Streak */}
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-zinc-400">
              Review & Streak
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-orange-400">
              <Flame className="w-3.5 h-3.5" /> {metrics.currentStreak}d streak
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onNavigateToLeetCodeFilter}
              className="flex-1 min-w-[100px] flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-sky-500/10 border border-sky-500/30 text-sky-300 hover:bg-sky-500/20 transition-colors cursor-pointer"
            >
              <span className="text-xs font-medium flex items-center gap-1">
                <RotateCw className="w-3 h-3" /> Recall
              </span>
              <span className="font-mono text-sm font-bold">
                {metrics.recallDueCount}
              </span>
            </button>
            <button
              type="button"
              onClick={onNavigateToLeetCodeFilter}
              className="flex-1 min-w-[100px] flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-300 hover:bg-amber-500/20 transition-colors cursor-pointer"
            >
              <span className="text-xs font-medium flex items-center gap-1">
                <AlertCircle className="w-3 h-3" /> Revision
              </span>
              <span className="font-mono text-sm font-bold">
                {metrics.needsRevisionCount}
              </span>
            </button>
          </div>
          <p className="text-[11px] text-zinc-500">
            Click a badge to filter Problem Bank
          </p>
        </div>
      </div>

      {/* Spaced Repetition Queue (surfaces when problems are due >= 3 days or marked Needs Revision) */}
      {metrics.spacedRepetitionQueue.length > 0 && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <RotateCw className="w-4 h-4 text-amber-400" />
              <h2 className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                Spaced Repetition Queue ({metrics.spacedRepetitionQueue.length}{' '}
                due now)
              </h2>
            </div>
            <button
              type="button"
              onClick={onNavigateToLeetCodeFilter}
              className="text-xs text-amber-300 hover:text-amber-200 underline cursor-pointer"
            >
              View all in Problem Bank
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2.5">
            {metrics.spacedRepetitionQueue.slice(0, 6).map((prob) => {
              const ageDays = daysSinceIso(prob.solvedAt);
              const isRevision = prob.status === 'Needs Revision';
              return (
                <div
                  key={prob.id}
                  className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-zinc-950/80 border border-zinc-800"
                >
                  <div className="min-w-0">
                    <a
                      href={prob.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-medium text-zinc-100 hover:text-indigo-300 truncate block"
                    >
                      {prob.name}
                    </a>
                    <span className="text-[10px] font-mono text-zinc-400">
                      {isRevision
                        ? 'Flagged: Needs Revision'
                        : `Solved ${ageDays}d ago • 3-Day Recall Due`}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateProblem(
                        prob.id,
                        isRevision
                          ? { status: 'Solved Independently', recallDone: true }
                          : { recallDone: true }
                      )
                    }
                    className="px-2 py-1 rounded text-[11px] font-medium bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/25 shrink-0 cursor-pointer"
                  >
                    Mark Done
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Study Start Date & Schedule Alignment Bar */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <label
            htmlFor="study-start-date"
            className="inline-flex items-center gap-1.5 font-medium text-zinc-300"
          >
            <Calendar className="w-3.5 h-3.5 text-indigo-400" />
            Study Start Date:
          </label>
          <input
            id="study-start-date"
            type="date"
            value={startDate}
            onChange={(e) => onSetStartDate(e.target.value)}
            className="px-2.5 py-1 rounded-lg border border-zinc-700 bg-zinc-950 text-xs font-mono text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 cursor-pointer"
          />
          <span className="text-zinc-500 hidden md:inline">•</span>
          <span className="text-zinc-400">
            Target Finish (Day 56):{' '}
            <span className="font-mono font-semibold text-zinc-200">
              {formatShortDate(startDate, 56, true)}
            </span>
          </span>
        </div>

        <div className="flex items-center gap-2 text-xs">
          {metrics.rawElapsedDays < 1 ? (
            <span className="px-2.5 py-1 rounded-md bg-sky-500/15 text-sky-300 border border-sky-500/30 font-medium">
              Starts in {Math.abs(metrics.rawElapsedDays - 1)}d
            </span>
          ) : (
            (() => {
              const targetDone = Math.min(56, metrics.rawElapsedDays - 1);
              const diff = metrics.daysCompleted - targetDone;
              if (diff > 0) {
                return (
                  <span className="px-2.5 py-1 rounded-md bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-medium">
                    {diff}d ahead of schedule
                  </span>
                );
              }
              if (diff < 0) {
                return (
                  <span className="px-2.5 py-1 rounded-md bg-amber-500/15 text-amber-300 border border-amber-500/30 font-medium">
                    {Math.abs(diff)}d behind schedule
                  </span>
                );
              }
              return (
                <span className="px-2.5 py-1 rounded-md bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-medium">
                  On Track
                </span>
              );
            })()
          )}
        </div>
      </div>

      {/* Day Selector Bar */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onSelectDay(Math.max(1, currentDay.day - 1))}
              disabled={currentDay.day <= 1}
              className="p-2 rounded-lg border border-zinc-800 bg-zinc-950 text-zinc-300 hover:bg-zinc-800 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              title="Previous Day"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <select
              value={currentDay.day}
              onChange={(e) => onSelectDay(Number(e.target.value))}
              className="px-3 py-2 rounded-lg border border-zinc-700 bg-zinc-950 text-sm font-medium text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 cursor-pointer max-w-[360px] sm:max-w-none"
            >
              {days.map((d) => (
                <option key={d.day} value={d.day}>
                  Day {d.day} ({formatShortDate(startDate, d.day)}) • W{d.week} — {d.phase}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => onSelectDay(Math.min(56, currentDay.day + 1))}
              disabled={currentDay.day >= 56}
              className="p-2 rounded-lg border border-zinc-800 bg-zinc-950 text-zinc-300 hover:bg-zinc-800 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              title="Next Day"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {currentDay.day !== metrics.firstIncompleteDay && (
            <button
              type="button"
              onClick={() => onSelectDay(metrics.firstIncompleteDay)}
              className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 hover:bg-indigo-500/25 cursor-pointer"
            >
              Next Incomplete (Day {metrics.firstIncompleteDay})
            </button>
          )}

          {metrics.rawElapsedDays >= 1 &&
            metrics.rawElapsedDays <= 56 &&
            currentDay.day !== metrics.calendarDay && (
              <button
                type="button"
                onClick={() => onSelectDay(metrics.calendarDay)}
                className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-zinc-800 text-zinc-200 border border-zinc-700 hover:bg-zinc-700 cursor-pointer"
              >
                Today (Day {metrics.calendarDay})
              </button>
            )}
        </div>

        <div className="flex items-center gap-2.5">
          <select
            value={currentDay.status}
            onChange={(e) =>
              onUpdateDay(currentDay.day, {
                status: e.target.value as DayStatus,
              })
            }
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border focus:outline-none cursor-pointer ${
              dayStatusSelectStyles[currentDay.status]
            }`}
          >
            <option value="Not Started">Not Started</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
            <option value="Skipped">Skipped</option>
          </select>

          <button
            type="button"
            onClick={toggleDayCompleted}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              currentDay.status === 'Completed'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30'
                : 'bg-emerald-600 text-white hover:bg-emerald-500'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            {currentDay.status === 'Completed'
              ? 'Day Completed'
              : 'Complete Day'}
          </button>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Today's 3 Blocks + Optional Mock Scorecard */}
        <div className="lg:col-span-2 space-y-4">
          {/* Block 1 */}
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 sm:p-5 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <button
                  type="button"
                  onClick={() =>
                    onUpdateDay(currentDay.day, {
                      block1Checked: !currentDay.block1Checked,
                    })
                  }
                  className="mt-0.5 text-zinc-400 hover:text-emerald-400 transition-colors cursor-pointer"
                  title="Toggle Block 1 Complete"
                >
                  {currentDay.block1Checked ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  ) : (
                    <Circle className="w-5 h-5" />
                  )}
                </button>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
                      Block 1 • 1.5–2 hrs
                    </span>
                    <span className="text-xs text-zinc-500">
                      Python & DSA Toolkit
                    </span>
                  </div>
                  <p
                    className={`mt-1 text-sm font-medium ${
                      currentDay.block1Checked
                        ? 'text-zinc-500 line-through'
                        : 'text-zinc-100'
                    }`}
                  >
                    {currentDay.block1Focus}
                  </p>
                </div>
              </div>
            </div>

            {/* Target LeetCode Problems */}
            <div className="pl-8 space-y-2 pt-1">
              <div className="text-xs font-medium text-zinc-400">
                Target LeetCode Problems (1-click check-off):
              </div>
              <div className="space-y-1.5">
                {currentDay.targetProblems.map((token, idx) => {
                  const lcNum = parseLcNumber(token);
                  const problem =
                    lcNum !== null
                      ? problems.find((p) => p.lcNumber === lcNum)
                      : undefined;

                  if (!problem) {
                    return (
                      <div
                        key={idx}
                        className="flex items-center gap-2 px-3 py-2 rounded-lg bg-zinc-950/60 border border-zinc-800/80 text-xs text-zinc-300"
                      >
                        <Code2 className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                        <span>{token}</span>
                      </div>
                    );
                  }

                  const isSolved =
                    problem.status === 'Solved Independently' ||
                    problem.status === 'Solved with Hint';

                  return (
                    <div
                      key={problem.id}
                      className="flex items-center justify-between gap-3 px-3 py-2 rounded-lg bg-zinc-950/70 border border-zinc-800/80 hover:border-zinc-700 transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateProblemByLcNumber(problem.lcNumber, {
                              status: isSolved
                                ? 'Not Started'
                                : 'Solved Independently',
                            })
                          }
                          className="shrink-0 text-zinc-400 hover:text-emerald-400 transition-colors cursor-pointer"
                          title={
                            isSolved
                              ? 'Mark Not Started'
                              : 'Mark Solved Independently'
                          }
                        >
                          {isSolved ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                          ) : (
                            <Circle className="w-4 h-4" />
                          )}
                        </button>
                        <a
                          href={problem.url}
                          target="_blank"
                          rel="noreferrer"
                          className={`text-xs font-medium truncate hover:text-indigo-300 inline-flex items-center gap-1.5 ${
                            isSolved
                              ? 'text-zinc-400 line-through'
                              : 'text-zinc-200'
                          }`}
                        >
                          <span className="truncate">{problem.name}</span>
                          <ExternalLink className="w-3 h-3 shrink-0 opacity-60" />
                        </a>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-[11px] font-mono text-zinc-500 hidden sm:inline">
                          {problem.targetTimeMins}m
                        </span>
                        <DifficultyBadge difficulty={problem.difficulty} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Block 2 */}
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 sm:p-5">
            <div className="flex items-start gap-3">
              <button
                type="button"
                onClick={() =>
                  onUpdateDay(currentDay.day, {
                    block2Checked: !currentDay.block2Checked,
                  })
                }
                className="mt-0.5 text-zinc-400 hover:text-emerald-400 transition-colors cursor-pointer"
                title="Toggle Block 2 Complete"
              >
                {currentDay.block2Checked ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                ) : (
                  <Circle className="w-5 h-5" />
                )}
              </button>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-amber-400 flex items-center gap-1">
                    <Layers className="w-3.5 h-3.5" /> Block 2 • 45–60 mins
                  </span>
                  <span className="text-xs text-zinc-500">
                    OOP / LLD / System Design
                  </span>
                </div>
                <p
                  className={`text-sm font-medium ${
                    currentDay.block2Checked
                      ? 'text-zinc-500 line-through'
                      : 'text-zinc-100'
                  }`}
                >
                  {currentDay.block2Task}
                </p>
              </div>
            </div>
          </div>

          {/* Block 3 */}
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 sm:p-5 space-y-3">
            <div className="flex items-start gap-3">
              <button
                type="button"
                onClick={() =>
                  onUpdateDay(currentDay.day, {
                    block3Checked: !currentDay.block3Checked,
                  })
                }
                className="mt-0.5 text-zinc-400 hover:text-emerald-400 transition-colors cursor-pointer"
                title="Toggle Block 3 Complete"
              >
                {currentDay.block3Checked ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                ) : (
                  <Circle className="w-5 h-5" />
                )}
              </button>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-sky-400 flex items-center gap-1">
                    <Server className="w-3.5 h-3.5" /> Block 3 • 30–45 mins
                  </span>
                  <span className="text-xs text-zinc-500">
                    Python Backend Stack
                  </span>
                </div>
                <p
                  className={`text-sm font-medium ${
                    currentDay.block3Checked
                      ? 'text-zinc-500 line-through'
                      : 'text-zinc-100'
                  }`}
                >
                  {currentDay.block3Topic}
                </p>
              </div>
            </div>

            {assignedBackendTopics.length > 0 && (
              <div className="pl-8 pt-1 flex flex-wrap gap-1.5">
                {assignedBackendTopics.map((bt) => (
                  <span
                    key={bt.id}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] bg-zinc-950 border border-zinc-800 text-zinc-300"
                  >
                    <span className="text-sky-400 font-medium">
                      {bt.module}:
                    </span>
                    <span className="truncate max-w-[260px]">
                      {bt.subtopic}
                    </span>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Mock Interview Scorecard (auto-shown on Mock / Sprint / Rehearsal days) */}
          {isMockDay && (
            <div className="rounded-xl border border-indigo-500/30 bg-indigo-500/5 p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-indigo-400" />
                  <h3 className="text-sm font-semibold text-zinc-100">
                    Mock / Timed Drill Scorecard
                  </h3>
                </div>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() =>
                        updateMockLog({
                          rating: mockLog.rating === s ? 0 : s,
                        })
                      }
                      className="p-0.5 cursor-pointer"
                      title={`Self-rating ${s}/5`}
                    >
                      <Star
                        className={`w-4 h-4 ${
                          s <= mockLog.rating
                            ? 'text-amber-400 fill-amber-400'
                            : 'text-zinc-700 hover:text-zinc-500'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="text-[11px] text-zinc-400 block mb-1">
                    Time Taken (mins)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={180}
                    value={mockLog.durationMins}
                    onChange={(e) =>
                      updateMockLog({
                        durationMins: Number(e.target.value) || 0,
                      })
                    }
                    className="w-full px-2.5 py-1.5 rounded-lg border border-zinc-800 bg-zinc-950 text-xs font-mono text-zinc-100 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-zinc-400 block mb-1">
                    Hints Needed
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={20}
                    value={mockLog.hintsUsed}
                    onChange={(e) =>
                      updateMockLog({
                        hintsUsed: Number(e.target.value) || 0,
                      })
                    }
                    className="w-full px-2.5 py-1.5 rounded-lg border border-zinc-800 bg-zinc-950 text-xs font-mono text-zinc-100 focus:outline-none"
                  />
                </div>
                <div className="col-span-2">
                  <label className="text-[11px] text-zinc-400 block mb-1">
                    Post-Mortem Takeaway
                  </label>
                  <input
                    type="text"
                    value={mockLog.takeaway}
                    onChange={(e) =>
                      updateMockLog({ takeaway: e.target.value })
                    }
                    placeholder="What slowed you down? Edge case missed?"
                    className="w-full px-2.5 py-1.5 rounded-lg border border-zinc-800 bg-zinc-950 text-xs text-zinc-100 placeholder:text-zinc-600 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right: Timer + Quick Notes */}
        <div className="space-y-4">
          <InterviewTimer />

          <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 sm:p-5 space-y-2.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="day-notes"
                className="text-sm font-semibold text-zinc-100"
              >
                Day {currentDay.day} Quick Notes
              </label>
              <span className="text-[11px] text-zinc-500">Auto-saved</span>
            </div>
            <textarea
              id="day-notes"
              rows={6}
              value={currentDay.notes}
              onChange={(e) =>
                onUpdateDay(currentDay.day, { notes: e.target.value })
              }
              placeholder="Jot down patterns missed, time complexities, or system design trade-offs..."
              className="w-full rounded-lg border border-zinc-800 bg-zinc-950/80 p-3 text-xs text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 resize-y"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
