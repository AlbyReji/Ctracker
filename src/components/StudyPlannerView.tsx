import { useState, useEffect, useMemo } from 'react';
import {
  Play,
  Pause,
  CheckCircle2,
  Circle,
  Plus,
  Trash2,
  Calendar,
  Clock,
  RotateCcw,
  AlertTriangle,
} from 'lucide-react';
import {
  StudyTask,
  StudySession,
  ActiveTimerState,
} from '../types';
import { todayIsoDate, addDaysToIsoDate } from '../utils/learningStorage';

interface StudyPlannerViewProps {
  tasks: StudyTask[];
  sessions: StudySession[];
  activeTimer: ActiveTimerState;
  learningDeadline: string;
  onAddTask: (task: Omit<StudyTask, 'id'>) => void;
  onUpdateTask: (id: string, patch: Partial<StudyTask>) => void;
  onDeleteTask: (id: string) => void;
  onUpdateActiveTimer: (patch: Partial<ActiveTimerState>) => void;
  onLogSession: (session: Omit<StudySession, 'id'>) => void;
  onUpdateDeadline: (deadline: string) => void;
}

const DEFAULT_FOUR_WEEK_PLAN = [
  { week: 1, title: 'Week 1: Python Fundamentals', focus: 'Modules 1–14 + 7-Day Challenge + 40 Beginner Coding Problems' },
  { week: 2, title: 'Week 2: Intermediate Python & Logical Problem Solving', focus: 'Modules 15–21 + 40 Intermediate Problems + 2 Beginner Projects' },
  { week: 3, title: 'Week 3: Advanced Python & Concurrency', focus: 'Modules 22–25 (GIL, asyncio, internals, clean code) + 1 Intermediate/Advanced Project' },
  { week: 4, title: 'Week 4: DSA Foundations & Interview Preparation', focus: '29 DSA Topics + 2–4 YOE Interview Q&A + Level Assessments' },
];

export function StudyPlannerView({
  tasks,
  sessions,
  activeTimer,
  learningDeadline,
  onAddTask,
  onUpdateTask,
  onDeleteTask,
  onUpdateActiveTimer,
  onLogSession,
  onUpdateDeadline,
}: StudyPlannerViewProps) {
  const today = todayIsoDate();
  const [planTab, setPlanTab] = useState<'daily' | 'weekly' | 'monthly' | 'calendar'>('daily');
  const [newTitle, setNewTitle] = useState('');
  const [newDate, setNewDate] = useState(today);
  const [newMins, setNewMins] = useState(45);
  const [newCategory, setNewCategory] = useState<StudyTask['category']>('Curriculum');
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [pendingConfirmSession, setPendingConfirmSession] = useState<{
    durationMins: number;
    label: string;
    mode: ActiveTimerState['mode'];
  } | null>(null);

  useEffect(() => {
    if (!activeTimer.running) return;
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [activeTimer.running]);

  const elapsedSecs = useMemo(() => {
    const runningExtra =
      activeTimer.running && activeTimer.startedAtMs
        ? Math.max(0, Math.floor((nowMs - activeTimer.startedAtMs) / 1000))
        : 0;
    return activeTimer.accumulatedSecs + runningExtra;
  }, [activeTimer, nowMs]);

  const handleToggleTimer = () => {
    if (activeTimer.running) {
      onUpdateActiveTimer({
        running: false,
        startedAtMs: null,
        accumulatedSecs: elapsedSecs,
      });
    } else {
      onUpdateActiveTimer({
        running: true,
        startedAtMs: Date.now(),
      });
    }
  };

  const handleFinishSession = () => {
    const mins = Math.max(1, Math.round(elapsedSecs / 60));
    onUpdateActiveTimer({
      running: false,
      startedAtMs: null,
      accumulatedSecs: 0,
    });
    if (elapsedSecs < 60) return;
    // Require confirmation so abandoned/unintended sessions aren't silently counted
    setPendingConfirmSession({
      durationMins: mins,
      label: activeTimer.label || 'Python Study Session',
      mode: activeTimer.mode,
    });
  };

  const confirmLogSession = () => {
    if (!pendingConfirmSession) return;
    const end = new Date();
    const start = new Date(end.getTime() - pendingConfirmSession.durationMins * 60000);
    onLogSession({
      startedAt: start.toISOString(),
      endedAt: end.toISOString(),
      durationMins: pendingConfirmSession.durationMins,
      mode: pendingConfirmSession.mode,
      label: pendingConfirmSession.label,
      confirmed: true,
    });
    setPendingConfirmSession(null);
  };

  const overdueTasks = useMemo(
    () => tasks.filter((t) => !t.completed && t.scheduledDate < today),
    [tasks, today]
  );

  const visibleTasks = useMemo(() => {
    if (planTab === 'daily') {
      return tasks.filter((t) => t.scheduledDate === today);
    }
    if (planTab === 'weekly') {
      const endWeek = addDaysToIsoDate(today, 6);
      return tasks.filter((t) => t.scheduledDate >= today && t.scheduledDate <= endWeek);
    }
    return tasks;
  }, [tasks, planTab, today]);

  const weeklyHours = useMemo(() => {
    const weekAgo = addDaysToIsoDate(today, -6);
    const mins = sessions
      .filter((s) => s.confirmed && s.endedAt.slice(0, 10) >= weekAgo)
      .reduce((acc, s) => acc + s.durationMins, 0);
    return (mins / 60).toFixed(1);
  }, [sessions, today]);

  const fmtClock = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="space-y-5">
      {/* Timer & Deadline Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Timestamp-accurate Study / Pomodoro Timer */}
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-indigo-400" />
              <h3 className="text-sm font-semibold text-zinc-100">
                Study & Pomodoro Timer
              </h3>
            </div>
            <div className="flex gap-1.5 text-xs">
              {(['study', 'pomodoro'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() =>
                    onUpdateActiveTimer({
                      mode,
                      targetSecs: mode === 'pomodoro' ? 25 * 60 : 60 * 60,
                    })
                  }
                  className={`px-2.5 py-1 rounded-md border capitalize cursor-pointer ${
                    activeTimer.mode === mode
                      ? 'bg-indigo-600 text-white border-indigo-500'
                      : 'bg-zinc-950 text-zinc-400 border-zinc-800'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          <input
            type="text"
            value={activeTimer.label}
            onChange={(e) => onUpdateActiveTimer({ label: e.target.value })}
            className="w-full px-3 py-1.5 rounded-lg border border-zinc-800 bg-zinc-950 text-xs text-zinc-100"
            placeholder="What are you studying?"
          />

          <div className="flex items-center justify-between bg-zinc-950/80 border border-zinc-800 rounded-lg px-4 py-3">
            <div className="font-mono text-3xl font-bold text-zinc-100">
              {fmtClock(elapsedSecs)}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleToggleTimer}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  activeTimer.running
                    ? 'bg-amber-600 text-white'
                    : 'bg-indigo-600 text-white hover:bg-indigo-500'
                }`}
              >
                {activeTimer.running ? (
                  <>
                    <Pause className="w-3.5 h-3.5" /> Pause
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" /> Start
                  </>
                )}
              </button>
              <button
                type="button"
                disabled={elapsedSecs < 60}
                onClick={handleFinishSession}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-500 disabled:opacity-40 cursor-pointer"
              >
                Finish & Log
              </button>
              <button
                type="button"
                onClick={() =>
                  onUpdateActiveTimer({
                    running: false,
                    startedAtMs: null,
                    accumulatedSecs: 0,
                  })
                }
                className="p-1.5 rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-zinc-200 cursor-pointer"
                title="Reset timer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {pendingConfirmSession && (
            <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-3 flex items-center justify-between gap-2 text-xs">
              <span className="text-emerald-200">
                Log <strong>{pendingConfirmSession.durationMins} mins</strong> for "{pendingConfirmSession.label}"?
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setPendingConfirmSession(null)}
                  className="px-2.5 py-1 rounded bg-zinc-800 text-zinc-300 cursor-pointer"
                >
                  Discard
                </button>
                <button
                  type="button"
                  onClick={confirmLogSession}
                  className="px-2.5 py-1 rounded bg-emerald-600 text-white font-semibold cursor-pointer"
                >
                  Confirm
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Weekly Report & Deadline */}
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-zinc-100 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-indigo-400" /> Schedule & Weekly Report
            </h3>
            <span className="text-xs font-mono text-emerald-400">
              {weeklyHours}h studied (7d)
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-lg border border-zinc-800 bg-zinc-950/60 p-3">
              <span className="text-zinc-400 block">Target Deadline</span>
              <input
                type="date"
                value={learningDeadline}
                onChange={(e) => onUpdateDeadline(e.target.value)}
                className="mt-1 px-2 py-1 rounded border border-zinc-800 bg-zinc-900 text-zinc-100 font-mono text-xs w-full"
              />
            </div>
            <div className="rounded-lg border border-zinc-800 bg-zinc-950/60 p-3">
              <span className="text-zinc-400 block">Pending Tasks</span>
              <div className="text-xl font-bold font-mono text-zinc-100 mt-1">
                {tasks.filter((t) => !t.completed).length}
                {overdueTasks.length > 0 && (
                  <span className="text-xs text-rose-400 ml-2">
                    ({overdueTasks.length} overdue)
                  </span>
                )}
              </div>
            </div>
          </div>

          {overdueTasks.length > 0 && (
            <div className="flex items-center justify-between rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
              <span className="flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                {overdueTasks.length} incomplete task(s) from earlier dates
              </span>
              <button
                type="button"
                onClick={() =>
                  overdueTasks.forEach((t) =>
                    onUpdateTask(t.id, { scheduledDate: today })
                  )
                }
                className="px-2.5 py-1 rounded bg-amber-600 text-white font-semibold cursor-pointer"
              >
                Reschedule to Today
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Add Task & Plan View Tabs */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-1.5">
            {(['daily', 'weekly', 'monthly', 'calendar'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setPlanTab(tab)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize border cursor-pointer ${
                  planTab === tab
                    ? 'bg-indigo-600 text-white border-indigo-500'
                    : 'bg-zinc-950 text-zinc-400 border-zinc-800'
                }`}
              >
                {tab} View
              </button>
            ))}
          </div>
        </div>

        {/* Add Task Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!newTitle.trim()) return;
            onAddTask({
              title: newTitle.trim(),
              scheduledDate: newDate,
              category: newCategory,
              estimatedMins: newMins,
              completed: false,
            });
            setNewTitle('');
          }}
          className="flex flex-wrap items-center gap-2"
        >
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Add a study task..."
            className="flex-1 min-w-[200px] px-3 py-1.5 rounded-lg border border-zinc-800 bg-zinc-950 text-xs text-zinc-100"
          />
          <select
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value as StudyTask['category'])}
            className="px-2.5 py-1.5 rounded-lg border border-zinc-800 bg-zinc-950 text-xs text-zinc-200"
          >
            <option value="Curriculum">Curriculum</option>
            <option value="Coding">Coding</option>
            <option value="DSA">DSA</option>
            <option value="Project">Project</option>
            <option value="Interview">Interview</option>
            <option value="Revision">Revision</option>
          </select>
          <input
            type="date"
            value={newDate}
            onChange={(e) => setNewDate(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg border border-zinc-800 bg-zinc-950 text-xs text-zinc-200 font-mono"
          />
          <input
            type="number"
            min={5}
            max={300}
            value={newMins}
            onChange={(e) => setNewMins(Number(e.target.value) || 30)}
            className="w-16 px-2 py-1.5 rounded-lg border border-zinc-800 bg-zinc-950 text-xs text-zinc-200 font-mono"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-500 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Add Task
          </button>
        </form>

        {/* Task List */}
        {planTab === 'calendar' ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2">
            {Array.from({ length: 14 }, (_, i) => addDaysToIsoDate(today, i)).map((date) => {
              const dayTasks = tasks.filter((t) => t.scheduledDate === date);
              return (
                <div
                  key={date}
                  className="rounded-lg border border-zinc-800 bg-zinc-950/60 p-2.5 space-y-1.5 min-h-[90px]"
                >
                  <div className="text-[11px] font-mono text-indigo-300">{date}</div>
                  {dayTasks.length === 0 ? (
                    <div className="text-[10px] text-zinc-600">No tasks</div>
                  ) : (
                    dayTasks.map((t) => (
                      <div
                        key={t.id}
                        className={`text-[11px] truncate ${
                          t.completed ? 'line-through text-zinc-500' : 'text-zinc-200'
                        }`}
                      >
                        • {t.title}
                      </div>
                    ))
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="divide-y divide-zinc-800/70 border border-zinc-800 rounded-lg overflow-hidden">
            {visibleTasks.length === 0 ? (
              <div className="p-6 text-center text-xs text-zinc-400">
                No tasks scheduled for this view. Add one above!
              </div>
            ) : (
              visibleTasks.map((t) => (
                <div
                  key={t.id}
                  className="px-3.5 py-2.5 flex items-center justify-between gap-3 bg-zinc-950/40"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <button
                      type="button"
                      onClick={() => onUpdateTask(t.id, { completed: !t.completed })}
                      className="text-zinc-400 hover:text-emerald-400 cursor-pointer shrink-0"
                    >
                      {t.completed ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <Circle className="w-4 h-4" />
                      )}
                    </button>
                    <div className="min-w-0">
                      <div
                        className={`text-xs font-medium truncate ${
                          t.completed ? 'line-through text-zinc-500' : 'text-zinc-100'
                        }`}
                      >
                        {t.title}
                      </div>
                      <div className="text-[11px] text-zinc-400 font-mono">
                        {t.category} • {t.scheduledDate} • {t.estimatedMins}m
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteTask(t.id)}
                    className="p-1 text-zinc-500 hover:text-rose-400 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Default 4-Week Learning Plan */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 space-y-3">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
          Recommended 4-Week Learning Roadmap
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {DEFAULT_FOUR_WEEK_PLAN.map((w) => (
            <div
              key={w.week}
              className="rounded-lg border border-zinc-800 bg-zinc-950/60 p-3 space-y-1"
            >
              <div className="text-xs font-semibold text-indigo-300">{w.title}</div>
              <p className="text-[11px] text-zinc-400 leading-relaxed">{w.focus}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Study Session History */}
      {sessions.length > 0 && (
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
            Recent Study Sessions
          </h3>
          <div className="divide-y divide-zinc-800/70">
            {sessions.slice(0, 8).map((s) => (
              <div key={s.id} className="py-2 flex items-center justify-between text-xs">
                <span className="text-zinc-200">{s.label}</span>
                <span className="font-mono text-zinc-400">
                  {s.durationMins}m • {new Date(s.endedAt).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
