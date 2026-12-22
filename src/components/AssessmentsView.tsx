import { useState, useEffect, useMemo } from 'react';
import {
  ClipboardCheck,
  Clock,
  CheckCircle2,
  XCircle,
  ArrowLeft,
  Trophy,
  RotateCw,
} from 'lucide-react';
import { Assessment, AssessmentAttempt } from '../types';
import { ASSESSMENTS } from '../data/assessmentsData';
import { TOPIC_BY_ID } from '../data/curriculum';
import { LevelBadge } from './LearningStatusBadge';

interface AssessmentsViewProps {
  attempts: AssessmentAttempt[];
  initialAssessmentId?: string | null;
  onClearInitialAssessment?: () => void;
  onRecordAttempt: (attempt: AssessmentAttempt, title: string) => void;
  onMarkTopicForRevision: (topicId: string) => void;
  onOpenTopic: (topicId: string) => void;
}

export function AssessmentsView({
  attempts,
  initialAssessmentId,
  onClearInitialAssessment,
  onRecordAttempt,
  onMarkTopicForRevision,
  onOpenTopic,
}: AssessmentsViewProps) {
  const [activeId, setActiveId] = useState<string | null>(initialAssessmentId ?? null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submittedAttempt, setSubmittedAttempt] = useState<AssessmentAttempt | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number>(0);

  const activeAssessment: Assessment | null = activeId
    ? ASSESSMENTS.find((a) => a.id === activeId) ?? null
    : null;

  useEffect(() => {
    if (initialAssessmentId) {
      setActiveId(initialAssessmentId);
      const found = ASSESSMENTS.find((a) => a.id === initialAssessmentId);
      if (found) {
        setSecondsLeft(found.timeLimitMins * 60);
      }
      setAnswers({});
      setSubmittedAttempt(null);
      onClearInitialAssessment?.();
    }
  }, [initialAssessmentId, onClearInitialAssessment]);

  useEffect(() => {
    if (!activeAssessment || submittedAttempt) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [activeAssessment, submittedAttempt]);

  const startAssessment = (a: Assessment) => {
    setActiveId(a.id);
    setAnswers({});
    setSubmittedAttempt(null);
    setSecondsLeft(a.timeLimitMins * 60);
  };

  const handleSubmit = () => {
    if (!activeAssessment) return;
    let score = 0;
    const wrongIds: string[] = [];
    const weakTopics = new Set<string>();

    for (const q of activeAssessment.questions) {
      if (answers[q.id] === q.correctIndex) {
        score++;
      } else {
        wrongIds.push(q.id);
        weakTopics.add(q.topicId);
      }
    }

    const total = activeAssessment.questions.length;
    const pct = total > 0 ? Math.round((score / total) * 100) : 0;
    const durationSecs = activeAssessment.timeLimitMins * 60 - secondsLeft;

    const attempt: AssessmentAttempt = {
      id: `asmt-${Date.now()}`,
      assessmentId: activeAssessment.id,
      timestamp: new Date().toISOString(),
      score,
      total,
      pct,
      durationSecs: Math.max(0, durationSecs),
      wrongQuestionIds: wrongIds,
      weakTopicIds: Array.from(weakTopics),
    };

    setSubmittedAttempt(attempt);
    onRecordAttempt(attempt, activeAssessment.title);
  };

  const bestByAssessment = useMemo(() => {
    const map: Record<string, number> = {};
    for (const att of attempts) {
      map[att.assessmentId] = Math.max(map[att.assessmentId] ?? 0, att.pct);
    }
    return map;
  }, [attempts]);

  if (activeAssessment) {
    const mins = Math.floor(secondsLeft / 60);
    const secs = secondsLeft % 60;

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setActiveId(null)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-800 bg-zinc-900 text-xs font-medium text-zinc-200 hover:bg-zinc-800 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Assessments
          </button>

          {!submittedAttempt && (
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-zinc-800 bg-zinc-900 font-mono text-xs text-indigo-300">
              <Clock className="w-3.5 h-3.5" />
              {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-5 space-y-2">
          <div className="flex items-center gap-2">
            <LevelBadge level={activeAssessment.level} />
            <span className="text-xs font-mono text-zinc-400">
              {activeAssessment.questions.length} Questions
            </span>
          </div>
          <h2 className="text-lg font-bold text-zinc-100">{activeAssessment.title}</h2>
          <p className="text-xs text-zinc-400">{activeAssessment.description}</p>
        </div>

        {submittedAttempt && (
          <div className="rounded-xl border border-indigo-500/40 bg-indigo-500/10 p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-semibold uppercase text-indigo-300">
                  Assessment Result
                </div>
                <div className="text-2xl font-bold font-mono text-zinc-100">
                  {submittedAttempt.score} / {submittedAttempt.total} ({submittedAttempt.pct}%)
                </div>
              </div>
              <button
                type="button"
                onClick={() => startAssessment(activeAssessment)}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-500 cursor-pointer"
              >
                Retake Assessment
              </button>
            </div>

            {submittedAttempt.weakTopicIds.length > 0 && (
              <div className="space-y-1.5 pt-2 border-t border-indigo-500/20">
                <div className="text-xs font-semibold text-amber-300">
                  Recommended Revision Topics:
                </div>
                <div className="flex flex-wrap gap-2">
                  {submittedAttempt.weakTopicIds.map((tid) => {
                    const topic = TOPIC_BY_ID[tid];
                    if (!topic) return null;
                    return (
                      <div
                        key={tid}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-amber-500/30 bg-zinc-950/70 text-xs"
                      >
                        <button
                          type="button"
                          onClick={() => onOpenTopic(tid)}
                          className="text-indigo-300 hover:underline cursor-pointer"
                        >
                          {topic.title}
                        </button>
                        <button
                          type="button"
                          onClick={() => onMarkTopicForRevision(tid)}
                          className="text-amber-400 hover:text-amber-300 cursor-pointer"
                          title="Mark topic for revision"
                        >
                          <RotateCw className="w-3 h-3" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        <div className="space-y-4">
          {activeAssessment.questions.map((q, idx) => {
            const chosen = answers[q.id];
            const isCorrect = submittedAttempt && chosen === q.correctIndex;
            return (
              <div
                key={q.id}
                className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 space-y-3"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono text-indigo-400">
                    Q{idx + 1} • {q.type}
                  </span>
                  {submittedAttempt && (
                    <span
                      className={`inline-flex items-center gap-1 font-semibold ${
                        isCorrect ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {isCorrect ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" /> Correct
                        </>
                      ) : (
                        <>
                          <XCircle className="w-3.5 h-3.5" /> Incorrect
                        </>
                      )}
                    </span>
                  )}
                </div>

                <p className="text-sm font-medium text-zinc-100">{q.question}</p>

                <div className="space-y-2">
                  {q.options.map((opt, optIdx) => {
                    const selected = chosen === optIdx;
                    let borderClass = 'border-zinc-800 bg-zinc-950/60 text-zinc-200 hover:border-zinc-700';
                    if (submittedAttempt) {
                      if (optIdx === q.correctIndex) {
                        borderClass = 'border-emerald-500/60 bg-emerald-500/15 text-emerald-200';
                      } else if (selected && optIdx !== q.correctIndex) {
                        borderClass = 'border-rose-500/60 bg-rose-500/15 text-rose-200';
                      }
                    } else if (selected) {
                      borderClass = 'border-indigo-500 bg-indigo-500/15 text-indigo-200';
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        disabled={Boolean(submittedAttempt)}
                        onClick={() =>
                          setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                        }
                        className={`w-full text-left px-3.5 py-2.5 rounded-lg border text-xs font-mono transition-colors cursor-pointer ${borderClass}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {submittedAttempt && (
                  <div className="rounded-lg border border-zinc-800 bg-zinc-950/70 p-3 text-xs text-zinc-300">
                    <span className="font-semibold text-zinc-100">Explanation: </span>
                    {q.explanation}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {!submittedAttempt && (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleSubmit}
              className="px-5 py-2.5 rounded-lg text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-500 cursor-pointer"
            >
              Submit Assessment
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {ASSESSMENTS.map((a) => {
          const best = bestByAssessment[a.id];
          const count = attempts.filter((att) => att.assessmentId === a.id).length;
          return (
            <div
              key={a.id}
              className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <LevelBadge level={a.level} />
                  <span className="text-[11px] font-mono text-zinc-400">
                    {a.questions.length} Qs • {a.timeLimitMins}m
                  </span>
                </div>
                <h3 className="text-sm font-semibold text-zinc-100">{a.title}</h3>
                <p className="text-xs text-zinc-400">{a.description}</p>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-zinc-800/80">
                <div className="text-xs font-mono text-zinc-400">
                  {best !== undefined ? (
                    <span className="text-emerald-400 inline-flex items-center gap-1">
                      <Trophy className="w-3.5 h-3.5" /> Best: {best}% ({count}x)
                    </span>
                  ) : (
                    <span>Not attempted</span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => startAssessment(a)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-500 cursor-pointer"
                >
                  <ClipboardCheck className="w-3.5 h-3.5" /> Start
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {attempts.length > 0 && (
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
            Recent Assessment History
          </h3>
          <div className="divide-y divide-zinc-800/70">
            {attempts.slice(0, 10).map((att) => {
              const a = ASSESSMENTS.find((x) => x.id === att.assessmentId);
              return (
                <div
                  key={att.id}
                  className="py-2 flex items-center justify-between text-xs gap-2"
                >
                  <span className="text-zinc-200 truncate">{a?.title ?? att.assessmentId}</span>
                  <div className="flex items-center gap-3 shrink-0 font-mono">
                    <span className={att.pct >= 70 ? 'text-emerald-400' : 'text-amber-400'}>
                      {att.score}/{att.total} ({att.pct}%)
                    </span>
                    <span className="text-zinc-500 text-[11px]">
                      {new Date(att.timestamp).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
