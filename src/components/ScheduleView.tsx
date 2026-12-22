import { useState, useMemo } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Search,
  CheckCircle2,
  BookOpen,
  Code2,
  Cpu,
  FolderGit2,
  ClipboardCheck,
} from 'lucide-react';
import { StudyDay, DayStatus } from '../types';
import { dayStatusSelectStyles, dayRowTintStyles } from './StatusBadges';
import { formatShortDate } from '../hooks/useTrackerState';
import { TOPIC_BY_ID } from '../data/curriculum';
import { CODING_PROBLEM_BY_ID } from '../data/codingProblems';

interface ScheduleViewProps {
  startDate: string;
  days: StudyDay[];
  onUpdateDay: (dayNum: number, patch: Partial<StudyDay>) => void;
  onJumpToDayOnDashboard: (dayNum: number) => void;
  onOpenTopic?: (topicId: string) => void;
  onOpenProblem?: (problemId: string) => void;
  onOpenDsa?: () => void;
  onOpenProject?: () => void;
  onOpenAssessment?: (assessmentId: string) => void;
}

const WEEK_THEMES: Record<number, string> = {
  1: 'Python Toolkit, Arrays & Hashing, Two Pointers, Sliding Window, Machine Coding 1',
  2: 'Stacks, Binary Search, Linked Lists, Design Patterns, Git & Machine Coding 2',
  3: 'Trees, Heaps / Priority Queues, SQL First → Django ORM & Machine Coding 3',
  4: 'Graphs, Intervals, 6 STAR Stories, DRF/Channels & Machine Coding 4',
  5: '1D Dynamic Programming, Backtracking/Tries, FastAPI, SQLAlchemy & HLD 3–7',
  6: 'Greedy, Weak-Spot Sprints, Celery/Redis, SQL Tuning & HLD 8–11',
  7: 'Interview Mode: Full Mocks, Async Concurrency, Docker/NGINX/Cloud & Optional 2D DP',
  8: 'Consolidation, Revision Sprints, Full Mock 2 & Dress Rehearsal',
};

export function ScheduleView({
  startDate,
  days,
  onUpdateDay,
  onJumpToDayOnDashboard,
  onOpenTopic,
  onOpenProblem,
  onOpenDsa,
  onOpenProject,
  onOpenAssessment,
}: ScheduleViewProps) {
  const [search, setSearch] = useState('');
  const [weekFilter, setWeekFilter] = useState<number | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<DayStatus | 'all'>('all');
  const [openWeeks, setOpenWeeks] = useState<Record<number, boolean>>({
    1: true,
    2: true,
    3: false,
    4: false,
    5: false,
    6: false,
    7: false,
    8: false,
  });

  const filteredDays = useMemo(() => {
    const q = search.trim().toLowerCase();
    return days.filter((d) => {
      if (weekFilter !== 'all' && d.week !== weekFilter) return false;
      if (statusFilter !== 'all' && d.status !== statusFilter) return false;
      if (!q) return true;
      return (
        `day ${d.day}`.includes(q) ||
        d.phase.toLowerCase().includes(q) ||
        d.block1Focus.toLowerCase().includes(q) ||
        d.targetProblems.join(' ').toLowerCase().includes(q) ||
        d.block2Task.toLowerCase().includes(q) ||
        d.block3Topic.toLowerCase().includes(q) ||
        d.notes.toLowerCase().includes(q)
      );
    });
  }, [days, search, weekFilter, statusFilter]);

  const toggleWeek = (week: number) => {
    setOpenWeeks((prev) => ({ ...prev, [week]: !prev[week] }));
  };

  const expandAll = () => {
    const next: Record<number, boolean> = {};
    for (let w = 1; w <= 8; w++) next[w] = true;
    setOpenWeeks(next);
  };

  const collapseAll = () => {
    const next: Record<number, boolean> = {};
    for (let w = 1; w <= 8; w++) next[w] = false;
    setOpenWeeks(next);
  };

  const isFiltering =
    search.trim() !== '' || weekFilter !== 'all' || statusFilter !== 'all';

  return (
    <div className="space-y-4">
      {/* Filter Bar */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search days, LC problems, HLD, Django, FastAPI..."
              className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-zinc-800 bg-zinc-950 text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            />
          </div>

          <select
            value={weekFilter}
            onChange={(e) =>
              setWeekFilter(
                e.target.value === 'all' ? 'all' : Number(e.target.value)
              )
            }
            className="px-2.5 py-1.5 rounded-lg border border-zinc-800 bg-zinc-950 text-xs text-zinc-200 focus:outline-none cursor-pointer"
          >
            <option value="all">All Weeks (1–8)</option>
            {[1, 2, 3, 4, 5, 6, 7, 8].map((w) => (
              <option key={w} value={w}>
                Week {w}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as DayStatus | 'all')
            }
            className="px-2.5 py-1.5 rounded-lg border border-zinc-800 bg-zinc-950 text-xs text-zinc-200 focus:outline-none cursor-pointer"
          >
            <option value="all">All Statuses</option>
            <option value="Not Started">Not Started</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
            <option value="Skipped">Skipped</option>
          </select>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={expandAll}
            className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-zinc-800 text-zinc-300 hover:bg-zinc-700 cursor-pointer"
          >
            Expand All
          </button>
          <button
            type="button"
            onClick={collapseAll}
            className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-zinc-800 text-zinc-300 hover:bg-zinc-700 cursor-pointer"
          >
            Collapse All
          </button>
        </div>
      </div>

      {/* Week Accordions */}
      <div className="space-y-3">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((week) => {
          const allWeekDays = days.filter((d) => d.week === week);
          const visibleWeekDays = filteredDays.filter((d) => d.week === week);

          if (isFiltering && visibleWeekDays.length === 0) return null;

          const completedCount = allWeekDays.filter(
            (d) => d.status === 'Completed'
          ).length;
          const pct = Math.round((completedCount / allWeekDays.length) * 100);
          const isOpen = isFiltering ? true : openWeeks[week];

          return (
            <div
              key={week}
              className="rounded-xl border border-zinc-800 bg-zinc-900/60 overflow-hidden"
            >
              {/* Accordion Header */}
              <button
                type="button"
                onClick={() => toggleWeek(week)}
                className="w-full px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-zinc-900/90 hover:bg-zinc-800/60 transition-colors text-left cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  {isOpen ? (
                    <ChevronDown className="w-4 h-4 text-zinc-400 shrink-0" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-zinc-400 shrink-0" />
                  )}
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-zinc-100">
                        Week {week}
                      </span>
                      <span className="text-xs text-zinc-500 font-mono">
                        Days {(week - 1) * 7 + 1}–{week * 7}
                      </span>
                      <span className="text-xs text-indigo-300 font-mono">
                        ({formatShortDate(startDate, (week - 1) * 7 + 1)} –{' '}
                        {formatShortDate(startDate, week * 7)})
                      </span>
                    </div>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      {WEEK_THEMES[week]}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 pl-6 sm:pl-0 shrink-0">
                  <div className="w-24 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-indigo-500 transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="text-xs font-mono font-semibold text-zinc-300 min-w-[68px] text-right">
                    {completedCount}/{allWeekDays.length} ({pct}%)
                  </span>
                </div>
              </button>

              {/* Week Rows */}
              {isOpen && (
                <div className="divide-y divide-zinc-800/80 border-t border-zinc-800">
                  {visibleWeekDays.map((day) => (
                    <div
                      key={day.day}
                      className={`p-4 transition-colors grid grid-cols-1 xl:grid-cols-12 gap-4 items-start ${
                        dayRowTintStyles[day.status]
                      }`}
                    >
                      {/* Day + Phase */}
                      <div className="xl:col-span-2 flex xl:flex-col items-center xl:items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateDay(day.day, {
                                status:
                                  day.status === 'Completed'
                                    ? 'Not Started'
                                    : 'Completed',
                              })
                            }
                            className={`transition-colors cursor-pointer ${
                              day.status === 'Completed'
                                ? 'text-emerald-400'
                                : 'text-zinc-600 hover:text-zinc-400'
                            }`}
                            title="1-Click Toggle Completed"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onJumpToDayOnDashboard(day.day)}
                            className="text-sm font-bold text-indigo-300 hover:text-indigo-200 font-mono cursor-pointer"
                            title="Open in Today / Dashboard"
                          >
                            Day {day.day}
                          </button>
                        </div>
                        <span className="text-[11px] font-mono text-zinc-400">
                          {formatShortDate(startDate, day.day, true)}
                        </span>
                        <span className="text-xs font-medium text-zinc-300">
                          {day.phase}
                        </span>
                      </div>

                      {/* Blocks 1, 2, 3 */}
                      <div className="xl:col-span-7 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                        <div className="rounded-lg bg-zinc-950/60 border border-zinc-800/70 p-2.5 space-y-1.5">
                          <div className="font-semibold text-indigo-400 uppercase tracking-wider text-[10px]">
                            Block 1 • DSA
                          </div>
                          <p className="text-zinc-200 leading-relaxed">
                            {day.block1Focus}
                          </p>
                          <div className="flex flex-wrap gap-1 pt-0.5">
                            {day.targetProblems.map((prob, i) => (
                              <span
                                key={i}
                                className="px-1.5 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-[10px] font-mono text-zinc-300"
                              >
                                {prob}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="rounded-lg bg-zinc-950/60 border border-zinc-800/70 p-2.5 space-y-1.5">
                          <div className="font-semibold text-amber-400 uppercase tracking-wider text-[10px]">
                            Block 2 • OOP / Design
                          </div>
                          <p className="text-zinc-200 leading-relaxed">
                            {day.block2Task}
                          </p>
                        </div>

                        <div className="rounded-lg bg-zinc-950/60 border border-zinc-800/70 p-2.5 space-y-1.5">
                          <div className="font-semibold text-sky-400 uppercase tracking-wider text-[10px]">
                            Block 3 • Backend Stack
                          </div>
                          <p className="text-zinc-200 leading-relaxed">
                            {day.block3Topic}
                          </p>
                        </div>

                        {(day.linkedTopicIds?.length ||
                          day.linkedPracticeIds?.length ||
                          day.linkedDsaIds?.length ||
                          day.linkedProjectId ||
                          day.linkedAssessmentId) && (
                          <div className="md:col-span-3 flex flex-wrap items-center gap-1.5 pt-1">
                            {day.linkedTopicIds?.map((tid) => {
                              const t = TOPIC_BY_ID[tid];
                              return t && onOpenTopic ? (
                                <button
                                  key={tid}
                                  type="button"
                                  onClick={() => onOpenTopic(tid)}
                                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-indigo-500/15 border border-indigo-500/30 text-[10px] text-indigo-300 hover:bg-indigo-500/25 cursor-pointer"
                                >
                                  <BookOpen className="w-2.5 h-2.5" /> {t.title}
                                </button>
                              ) : null;
                            })}
                            {day.linkedPracticeIds?.map((pid) => {
                              const p = CODING_PROBLEM_BY_ID[pid];
                              return p && onOpenProblem ? (
                                <button
                                  key={pid}
                                  type="button"
                                  onClick={() => onOpenProblem(pid)}
                                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-[10px] text-emerald-300 hover:bg-emerald-500/25 cursor-pointer"
                                >
                                  <Code2 className="w-2.5 h-2.5" /> #{p.number} {p.title}
                                </button>
                              ) : null;
                            })}
                            {day.linkedDsaIds?.length && onOpenDsa ? (
                              <button
                                type="button"
                                onClick={onOpenDsa}
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-sky-500/15 border border-sky-500/30 text-[10px] text-sky-300 hover:bg-sky-500/25 cursor-pointer"
                              >
                                <Cpu className="w-2.5 h-2.5" /> DSA ({day.linkedDsaIds.length})
                              </button>
                            ) : null}
                            {day.linkedProjectId && onOpenProject ? (
                              <button
                                type="button"
                                onClick={onOpenProject}
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-[10px] text-amber-300 hover:bg-amber-500/25 cursor-pointer"
                              >
                                <FolderGit2 className="w-2.5 h-2.5" /> Project
                              </button>
                            ) : null}
                            {day.linkedAssessmentId && onOpenAssessment ? (
                              <button
                                type="button"
                                onClick={() => onOpenAssessment(day.linkedAssessmentId!)}
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-rose-500/15 border border-rose-500/30 text-[10px] text-rose-300 hover:bg-rose-500/25 cursor-pointer"
                              >
                                <ClipboardCheck className="w-2.5 h-2.5" /> Assessment
                              </button>
                            ) : null}
                          </div>
                        )}
                      </div>

                      {/* Status & Notes */}
                      <div className="xl:col-span-3 flex flex-col gap-2">
                        <select
                          value={day.status}
                          onChange={(e) =>
                            onUpdateDay(day.day, {
                              status: e.target.value as DayStatus,
                            })
                          }
                          className={`w-full px-2.5 py-1.5 rounded-lg text-xs font-medium border focus:outline-none cursor-pointer ${
                            dayStatusSelectStyles[day.status]
                          }`}
                        >
                          <option value="Not Started">Not Started</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Completed">Completed</option>
                          <option value="Skipped">Skipped</option>
                        </select>
                        <input
                          type="text"
                          value={day.notes}
                          onChange={(e) =>
                            onUpdateDay(day.day, { notes: e.target.value })
                          }
                          placeholder="Add day notes..."
                          className="w-full px-2.5 py-1.5 rounded-lg border border-zinc-800 bg-zinc-950/80 text-xs text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-indigo-500/40"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {filteredDays.length === 0 && (
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-8 text-center text-sm text-zinc-400">
          No schedule days match your current search/filters.
        </div>
      )}
    </div>
  );
}
