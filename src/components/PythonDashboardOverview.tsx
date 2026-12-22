import { useMemo } from 'react';
import {
  Play,
  Flame,
  Trophy,
  Clock,
  BookOpen,
  Code2,
  RotateCw,
  Calendar,
  CheckCircle2,
  Circle,
  Target,
} from 'lucide-react';
import { LearningPlatformState, ViewTab } from '../types';
import { ALL_CURRICULUM_TOPICS, CURRICULUM_MODULES } from '../data/curriculum';
import { ALL_CODING_PROBLEMS } from '../data/codingProblems';
import { LEARNING_PROJECTS } from '../data/projectsData';
import { todayIsoDate, addDaysToIsoDate } from '../utils/learningStorage';

interface PythonDashboardOverviewProps {
  learning: LearningPlatformState;
  currentStreak: number;
  longestStreak: number;
  onContinueLearning: (topicId: string) => void;
  onNavigateTab: (tab: ViewTab) => void;
  onUpdateDeadline: (deadline: string) => void;
  onToggleTask: (taskId: string, completed: boolean) => void;
}

export function PythonDashboardOverview({
  learning,
  currentStreak,
  longestStreak,
  onContinueLearning,
  onNavigateTab,
  onUpdateDeadline,
  onToggleTask,
}: PythonDashboardOverviewProps) {
  const today = todayIsoDate();

  const stats = useMemo(() => {
    const totalTopics = ALL_CURRICULUM_TOPICS.length;
    const completedTopics = ALL_CURRICULUM_TOPICS.filter(
      (t) => learning.topicProgress[t.id]?.status === 'Completed'
    ).length;
    const revisionTopics = ALL_CURRICULUM_TOPICS.filter(
      (t) => learning.topicProgress[t.id]?.status === 'Needs Revision'
    ).length;
    const pendingTopics = totalTopics - completedTopics;
    const overallPct =
      totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;

    const byLevel = (lvl: 'Beginner' | 'Intermediate' | 'Advanced') => {
      const items = ALL_CURRICULUM_TOPICS.filter((t) => t.level === lvl);
      const done = items.filter(
        (t) => learning.topicProgress[t.id]?.status === 'Completed'
      ).length;
      return {
        done,
        total: items.length,
        pct: items.length > 0 ? Math.round((done / items.length) * 100) : 0,
      };
    };

    const beginner = byLevel('Beginner');
    const intermediate = byLevel('Intermediate');
    const advanced = byLevel('Advanced');

    const totalCoding = ALL_CODING_PROBLEMS.length;
    const solvedCoding = ALL_CODING_PROBLEMS.filter(
      (p) => learning.problemProgress[p.id]?.status === 'Completed'
    ).length;

    const totalStudyMins = learning.studySessions
      .filter((s) => s.confirmed)
      .reduce((acc, s) => acc + s.durationMins, 0);
    const totalStudyHours = (totalStudyMins / 60).toFixed(1);

    const weekAgo = addDaysToIsoDate(today, -6);
    const weeklyStudyMins = learning.studySessions
      .filter((s) => s.confirmed && s.endedAt.slice(0, 10) >= weekAgo)
      .reduce((acc, s) => acc + s.durationMins, 0);
    const weeklyTargetMins = learning.settings.dailyStudyTargetMins * 7;
    const weeklyPct = Math.min(
      100,
      Math.round((weeklyStudyMins / Math.max(1, weeklyTargetMins)) * 100)
    );

    const deadlineMs = new Date(learning.settings.learningDeadline + 'T00:00:00').getTime();
    const todayMs = new Date(today + 'T00:00:00').getTime();
    const daysRemaining = Math.max(
      0,
      Math.ceil((deadlineMs - todayMs) / (1000 * 60 * 60 * 24))
    );

    const nextTopic =
      (learning.settings.lastVisitedTopicId &&
      learning.topicProgress[learning.settings.lastVisitedTopicId]?.status !== 'Completed'
        ? ALL_CURRICULUM_TOPICS.find((t) => t.id === learning.settings.lastVisitedTopicId)
        : undefined) ??
      ALL_CURRICULUM_TOPICS.find(
        (t) => learning.topicProgress[t.id]?.status !== 'Completed'
      ) ??
      ALL_CURRICULUM_TOPICS[0];

    const todayTasks = learning.studyTasks.filter((t) => t.scheduledDate === today);

    const upcomingMilestones = [
      {
        label: 'Level 1 Fundamentals (Modules 1–14)',
        done: beginner.done,
        total: beginner.total,
      },
      {
        label: '100 Logical Coding Problems',
        done: solvedCoding,
        total: totalCoding,
      },
      {
        label: 'Project-Based Portfolio',
        done: LEARNING_PROJECTS.filter(
          (p) => learning.projectProgress[p.id]?.status === 'Completed'
        ).length,
        total: LEARNING_PROJECTS.length,
      },
    ];

    return {
      totalTopics,
      completedTopics,
      pendingTopics,
      revisionTopics,
      overallPct,
      beginner,
      intermediate,
      advanced,
      totalCoding,
      solvedCoding,
      totalStudyHours,
      weeklyStudyMins,
      weeklyPct,
      daysRemaining,
      nextTopic,
      todayTasks,
      upcomingMilestones,
    };
  }, [learning, today]);

  return (
    <div className="space-y-4">
      {/* Continue Learning + Deadline Hero Bar */}
      <div className="rounded-xl border border-indigo-500/30 bg-indigo-500/10 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-indigo-300">
            Python Learning Platform • Overall Progress: {stats.overallPct}%
          </div>
          <h2 className="text-base font-bold text-zinc-100">
            Up Next: {stats.nextTopic.title}
          </h2>
          <p className="text-xs text-zinc-300">
            {stats.completedTopics}/{stats.totalTopics} topics completed • {stats.pendingTopics} pending • {stats.revisionTopics} need revision
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-zinc-800 bg-zinc-950/70 text-xs">
            <Calendar className="w-3.5 h-3.5 text-indigo-400" />
            <span className="text-zinc-400">Deadline:</span>
            <input
              type="date"
              value={learning.settings.learningDeadline}
              onChange={(e) => onUpdateDeadline(e.target.value)}
              className="bg-transparent text-zinc-100 font-mono text-xs focus:outline-none"
            />
            <span className="font-mono text-amber-300 font-semibold">
              ({stats.daysRemaining}d left)
            </span>
          </div>

          <button
            type="button"
            onClick={() => onContinueLearning(stats.nextTopic.id)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-500 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" /> Continue Learning
          </button>
        </div>
      </div>

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 space-y-2">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Topics Progress</span>
            <BookOpen className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-zinc-100">
            {stats.completedTopics}{' '}
            <span className="text-xs font-normal text-zinc-500">/ {stats.totalTopics}</span>
          </div>
          <div className="text-[11px] text-zinc-400">
            Beg {stats.beginner.pct}% • Int {stats.intermediate.pct}% • Adv {stats.advanced.pct}%
          </div>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 space-y-2">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Coding Problems</span>
            <Code2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-zinc-100">
            {stats.solvedCoding}{' '}
            <span className="text-xs font-normal text-zinc-500">/ {stats.totalCoding}</span>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('coding-practice')}
            className="text-[11px] text-indigo-400 hover:underline cursor-pointer"
          >
            Open Coding Practice →
          </button>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 space-y-2">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Study Hours & Target</span>
            <Clock className="w-4 h-4 text-sky-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-zinc-100">
            {stats.totalStudyHours}h
          </div>
          <div className="text-[11px] text-zinc-400">
            Daily target: {learning.settings.dailyStudyTargetMins}m • Weekly: {stats.weeklyPct}%
          </div>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 space-y-2">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Learning Streaks</span>
            <Flame className="w-4 h-4 text-orange-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-zinc-100">
            {currentStreak}d{' '}
            <span className="text-xs font-normal text-zinc-500">
              (best {longestStreak}d)
            </span>
          </div>
          <div className="text-[11px] text-amber-400 flex items-center gap-1">
            <RotateCw className="w-3 h-3" /> {stats.revisionTopics} topics need revision
          </div>
        </div>
      </div>

      {/* Level Bars + Today's Tasks + Milestones + Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Level & Module Progress */}
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Level & Topic-Wise Progress
            </h3>
            <button
              type="button"
              onClick={() => onNavigateTab('roadmap')}
              className="text-[11px] text-indigo-400 hover:underline cursor-pointer"
            >
              Roadmap →
            </button>
          </div>
          {[
            { label: 'Beginner (M1–14)', data: stats.beginner, color: 'bg-emerald-500' },
            { label: 'Intermediate (M15–21)', data: stats.intermediate, color: 'bg-amber-500' },
            { label: 'Advanced (M22–25)', data: stats.advanced, color: 'bg-rose-500' },
          ].map((lvl) => (
            <div key={lvl.label} className="space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="text-zinc-200">{lvl.label}</span>
                <span className="font-mono text-zinc-400">
                  {lvl.data.done}/{lvl.data.total} ({lvl.data.pct}%)
                </span>
              </div>
              <div className="h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden">
                <div className={`h-full ${lvl.color}`} style={{ width: `${lvl.data.pct}%` }} />
              </div>
            </div>
          ))}
          <div className="pt-2 border-t border-zinc-800/80 text-[11px] text-zinc-400 flex items-center justify-between">
            <span>{CURRICULUM_MODULES.length} Total Modules</span>
            <button
              type="button"
              onClick={() => onNavigateTab('seven-day')}
              className="text-orange-400 hover:underline cursor-pointer"
            >
              7-Day Challenge →
            </button>
          </div>
        </div>

        {/* Today's Tasks & Upcoming Milestones */}
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
              <Target className="w-3.5 h-3.5 text-indigo-400" /> Today’s Tasks ({stats.todayTasks.length})
            </h3>
            <button
              type="button"
              onClick={() => onNavigateTab('planner')}
              className="text-[11px] text-indigo-400 hover:underline cursor-pointer"
            >
              Planner →
            </button>
          </div>

          {stats.todayTasks.length === 0 ? (
            <p className="text-xs text-zinc-500">No tasks scheduled for today.</p>
          ) : (
            <div className="space-y-1.5">
              {stats.todayTasks.slice(0, 4).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onToggleTask(t.id, !t.completed)}
                  className="w-full flex items-center gap-2 text-left text-xs py-1 cursor-pointer"
                >
                  {t.completed ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  ) : (
                    <Circle className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                  )}
                  <span className={`truncate ${t.completed ? 'line-through text-zinc-500' : 'text-zinc-200'}`}>
                    {t.title}
                  </span>
                </button>
              ))}
            </div>
          )}

          <div className="pt-2 border-t border-zinc-800/80 space-y-1.5">
            <div className="text-[11px] font-semibold text-zinc-400 flex items-center gap-1">
              <Trophy className="w-3 h-3 text-amber-400" /> Upcoming Milestones
            </div>
            {stats.upcomingMilestones.map((m) => (
              <div key={m.label} className="flex items-center justify-between text-[11px]">
                <span className="text-zinc-300 truncate">{m.label}</span>
                <span className="font-mono text-zinc-400 shrink-0">
                  {m.done}/{m.total}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Learning Activity */}
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
            Recent Learning Activity
          </h3>
          {learning.recentActivity.length === 0 ? (
            <p className="text-xs text-zinc-500">
              Your recent lessons, coding attempts, assessments, and study sessions will appear here.
            </p>
          ) : (
            <div className="space-y-2 max-h-44 overflow-y-auto">
              {learning.recentActivity.slice(0, 8).map((act) => (
                <div
                  key={act.id}
                  className="flex items-start justify-between gap-2 text-xs border-b border-zinc-800/60 pb-1.5"
                >
                  <div className="min-w-0">
                    <div className="font-medium text-zinc-200 truncate">{act.title}</div>
                    <div className="text-[11px] text-zinc-400 truncate">{act.detail}</div>
                  </div>
                  <span className="text-[10px] font-mono text-zinc-500 shrink-0">
                    {new Date(act.timestamp).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
