import { useState, useMemo } from 'react';
import {
  CheckCircle2,
  Circle,
  ExternalLink,
  Code2,
  BookOpen,
  ClipboardCheck,
  Flame,
  Calendar,
} from 'lucide-react';
import {
  SevenDayChallengeConfig,
  SevenDayDayProgress,
  TopicProgressRecord,
  ProblemProgressRecord,
} from '../types';
import { SEVEN_DAY_CHALLENGE } from '../data/sevenDayData';
import { TOPIC_BY_ID } from '../data/curriculum';
import { CODING_PROBLEM_BY_ID } from '../data/codingProblems';

interface SevenDayChallengeViewProps {
  config: SevenDayChallengeConfig;
  dayProgress: Record<number, SevenDayDayProgress>;
  topicProgress: Record<string, TopicProgressRecord>;
  problemProgress: Record<string, ProblemProgressRecord>;
  onUpdateConfig: (patch: Partial<SevenDayChallengeConfig>) => void;
  onUpdateDayProgress: (dayNum: number, patch: Partial<SevenDayDayProgress>) => void;
  onUpdateTopicProgress: (topicId: string, patch: Partial<TopicProgressRecord>, title?: string) => void;
  onOpenTopic: (topicId: string) => void;
  onOpenProblem: (problemId: string) => void;
  onOpenAssessment: (assessmentId: string) => void;
}

export function SevenDayChallengeView({
  config,
  dayProgress,
  topicProgress,
  problemProgress,
  onUpdateConfig,
  onUpdateDayProgress,
  onUpdateTopicProgress,
  onOpenTopic,
  onOpenProblem,
  onOpenAssessment,
}: SevenDayChallengeViewProps) {
  const [selectedDay, setSelectedDay] = useState<number>(1);

  const dayStats = useMemo(() => {
    return SEVEN_DAY_CHALLENGE.map((d) => {
      const topicsDone = d.topicIds.filter(
        (tid) => topicProgress[tid]?.status === 'Completed'
      ).length;
      const problemsDone = d.problemIds.filter(
        (pid) => problemProgress[pid]?.status === 'Completed'
      ).length;
      const totalItems = d.topicIds.length + d.problemIds.length;
      const doneItems = topicsDone + problemsDone;
      const pct = totalItems > 0 ? Math.round((doneItems / totalItems) * 100) : 0;
      return {
        day: d.day,
        topicsDone,
        topicsTotal: d.topicIds.length,
        problemsDone,
        problemsTotal: d.problemIds.length,
        pct,
      };
    });
  }, [topicProgress, problemProgress]);

  const activeDay =
    SEVEN_DAY_CHALLENGE.find((d) => d.day === selectedDay) ?? SEVEN_DAY_CHALLENGE[0];
  const activeStats = dayStats.find((s) => s.day === activeDay.day)!;
  const activeDayNote = dayProgress[activeDay.day]?.notes ?? '';

  return (
    <div className="space-y-5">
      {/* Configuration Header */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-orange-500/15 text-orange-400 border border-orange-500/30">
              <Flame className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-zinc-100">
                7-Day Intensive Python Fundamentals Plan
              </h2>
              <p className="text-xs text-zinc-400">
                30% Theory • 70% Independent Coding Practice (synced with main curriculum)
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs">
            <label className="flex items-center gap-1.5 text-zinc-400">
              <Calendar className="w-3.5 h-3.5" />
              <span>Start:</span>
              <input
                type="date"
                value={config.startDate}
                onChange={(e) => onUpdateConfig({ startDate: e.target.value })}
                className="px-2 py-1 rounded-md border border-zinc-800 bg-zinc-950 text-zinc-100 font-mono text-xs"
              />
            </label>
            <label className="flex items-center gap-1.5 text-zinc-400">
              <span>Deadline:</span>
              <input
                type="date"
                value={config.targetDeadline}
                onChange={(e) => onUpdateConfig({ targetDeadline: e.target.value })}
                className="px-2 py-1 rounded-md border border-zinc-800 bg-zinc-950 text-zinc-100 font-mono text-xs"
              />
            </label>
            <label className="flex items-center gap-1.5 text-zinc-400">
              <span>Hrs/day:</span>
              <input
                type="number"
                min={1}
                max={12}
                value={config.availableHoursPerDay}
                onChange={(e) =>
                  onUpdateConfig({ availableHoursPerDay: Number(e.target.value) || 3 })
                }
                className="w-14 px-2 py-1 rounded-md border border-zinc-800 bg-zinc-950 text-zinc-100 font-mono text-xs"
              />
            </label>
          </div>
        </div>

        {/* 7-Day Selector Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
          {SEVEN_DAY_CHALLENGE.map((d) => {
            const st = dayStats.find((s) => s.day === d.day)!;
            const isSelected = selectedDay === d.day;
            return (
              <button
                key={d.day}
                type="button"
                onClick={() => setSelectedDay(d.day)}
                className={`rounded-xl border p-3 text-left transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-indigo-500/15 border-indigo-500/50'
                    : 'bg-zinc-950/60 border-zinc-800 hover:border-zinc-700'
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono font-bold text-zinc-100">Day {d.day}</span>
                  <span className="font-mono text-[11px] text-indigo-400">{st.pct}%</span>
                </div>
                <div className="text-[11px] text-zinc-400 truncate mt-1">
                  {d.focusSummary}
                </div>
                <div className="h-1 w-full bg-zinc-800 rounded-full overflow-hidden mt-2">
                  <div
                    className={`h-full ${st.pct === 100 ? 'bg-emerald-500' : 'bg-indigo-500'}`}
                    style={{ width: `${st.pct}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Day Workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2 space-y-5">
          {/* Day Overview & Objectives */}
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs font-mono text-indigo-400">
                  Day {activeDay.day} • ~{Math.round(activeDay.estimatedMins / 60)}h ({activeDay.theoryPct}% Theory / {activeDay.codingPct}% Coding)
                </div>
                <h3 className="text-lg font-bold text-zinc-100">{activeDay.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => onOpenAssessment(activeDay.assessmentId)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-500 cursor-pointer"
              >
                <ClipboardCheck className="w-3.5 h-3.5" /> Take Day {activeDay.day} Assessment
              </button>
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Learning Objectives
              </div>
              <ul className="list-disc list-inside text-xs text-zinc-300 space-y-1">
                {activeDay.objectives.map((obj, i) => (
                  <li key={i}>{obj}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Theory Topics Checklist (30%) */}
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold text-zinc-100 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-indigo-400" /> Theory Lessons ({activeStats.topicsDone}/{activeStats.topicsTotal})
              </h4>
            </div>
            <div className="divide-y divide-zinc-800/70 border border-zinc-800 rounded-lg overflow-hidden">
              {activeDay.topicIds.map((tid) => {
                const topic = TOPIC_BY_ID[tid];
                if (!topic) return null;
                const isDone = topicProgress[tid]?.status === 'Completed';
                return (
                  <div
                    key={tid}
                    className="px-3.5 py-2.5 flex items-center justify-between gap-3 bg-zinc-950/40 hover:bg-zinc-900/80"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateTopicProgress(
                            tid,
                            { status: isDone ? 'Not Started' : 'Completed' },
                            topic.title
                          )
                        }
                        className="text-zinc-400 hover:text-emerald-400 cursor-pointer shrink-0"
                      >
                        {isDone ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <Circle className="w-4 h-4" />
                        )}
                      </button>
                      <span className={`text-xs truncate ${isDone ? 'line-through text-zinc-500' : 'text-zinc-200'}`}>
                        {topic.title}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenTopic(tid)}
                      className="px-2.5 py-1 rounded-md text-[11px] font-medium bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 hover:bg-indigo-500/25 cursor-pointer shrink-0"
                    >
                      Open Lesson
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Coding Exercises (70%) */}
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold text-zinc-100 flex items-center gap-2">
                <Code2 className="w-4 h-4 text-emerald-400" /> Coding Practice ({activeStats.problemsDone}/{activeStats.problemsTotal} • Target {activeDay.codingTarget})
              </h4>
            </div>
            <div className="divide-y divide-zinc-800/70 border border-zinc-800 rounded-lg overflow-hidden">
              {activeDay.problemIds.map((pid) => {
                const prob = CODING_PROBLEM_BY_ID[pid];
                if (!prob) return null;
                const isDone = problemProgress[pid]?.status === 'Completed';
                return (
                  <div
                    key={pid}
                    className="px-3.5 py-2.5 flex items-center justify-between gap-3 bg-zinc-950/40 hover:bg-zinc-900/80"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {isDone ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      ) : (
                        <Circle className="w-4 h-4 text-zinc-500 shrink-0" />
                      )}
                      <div className="min-w-0">
                        <div className="text-xs font-medium text-zinc-200 truncate">
                          #{prob.number} {prob.title}
                        </div>
                        <div className="text-[11px] text-zinc-400">
                          {prob.category} • {prob.difficulty}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenProblem(pid)}
                      className="px-2.5 py-1 rounded-md text-[11px] font-medium bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/25 cursor-pointer shrink-0"
                    >
                      Solve
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Resources & Notes */}
        <div className="space-y-5">
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 space-y-2.5">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Recommended Classes & Docs
            </h4>
            {activeDay.recommendedResources.map((r, i) => (
              <a
                key={i}
                href={r.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between px-3 py-2 rounded-lg border border-zinc-800 bg-zinc-950/60 text-xs text-indigo-300 hover:bg-zinc-800"
              >
                <span>{r.label}</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              </a>
            ))}
          </div>

          <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 space-y-2.5">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Day {activeDay.day} Personal Notes
            </h4>
            <textarea
              value={activeDayNote}
              onChange={(e) =>
                onUpdateDayProgress(activeDay.day, { notes: e.target.value })
              }
              rows={6}
              placeholder="Reflect on today's coding problems and mistakes..."
              className="w-full px-3 py-2 rounded-lg border border-zinc-800 bg-zinc-950 text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
