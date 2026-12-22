import { useState, useMemo } from 'react';
import {
  RotateCw,
  Brain,
  Plus,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Code2,
  BookOpen,
} from 'lucide-react';
import {
  TopicProgressRecord,
  ProblemProgressRecord,
  AssessmentAttempt,
  Flashcard,
  MistakeEntry,
} from '../types';
import { ALL_CURRICULUM_TOPICS, TOPIC_BY_ID } from '../data/curriculum';
import { ALL_CODING_PROBLEMS } from '../data/codingProblems';
import { todayIsoDate } from '../utils/learningStorage';

interface RevisionViewProps {
  topicProgress: Record<string, TopicProgressRecord>;
  problemProgress: Record<string, ProblemProgressRecord>;
  assessmentAttempts: AssessmentAttempt[];
  flashcards: Flashcard[];
  mistakes: MistakeEntry[];
  onAddFlashcard: (card: { front: string; back: string; topicId?: string }) => void;
  onReviewFlashcard: (id: string, quality: 1 | 3 | 5) => void;
  onDeleteFlashcard: (id: string) => void;
  onToggleMistakeResolved: (id: string) => void;
  onDeleteMistake: (id: string) => void;
  onOpenTopic: (topicId: string) => void;
  onOpenProblem: (problemId: string) => void;
}

export function RevisionView({
  topicProgress,
  problemProgress,
  assessmentAttempts,
  flashcards,
  mistakes,
  onAddFlashcard,
  onReviewFlashcard,
  onDeleteFlashcard,
  onToggleMistakeResolved,
  onDeleteMistake,
  onOpenTopic,
  onOpenProblem,
}: RevisionViewProps) {
  const today = todayIsoDate();
  const [fcFront, setFcFront] = useState('');
  const [fcBack, setFcBack] = useState('');
  const [flippedCardId, setFlippedCardId] = useState<string | null>(null);

  const revisionTopics = useMemo(
    () =>
      ALL_CURRICULUM_TOPICS.filter((t) => {
        const p = topicProgress[t.id];
        if (!p) return false;
        return p.status === 'Needs Revision' || p.confidence <= 2;
      }),
    [topicProgress]
  );

  const revisionProblems = useMemo(
    () =>
      ALL_CODING_PROBLEMS.filter((p) => {
        const prog = problemProgress[p.id];
        return prog?.status === 'Needs Revision' || prog?.status === 'In Progress';
      }),
    [problemProgress]
  );

  const weakAssessmentTopicIds = useMemo(() => {
    const ids = new Set<string>();
    assessmentAttempts.slice(0, 10).forEach((a) => {
      a.weakTopicIds.forEach((tid) => ids.add(tid));
    });
    return Array.from(ids);
  }, [assessmentAttempts]);

  const overdueFlashcards = useMemo(
    () => flashcards.filter((fc) => fc.nextReviewDate <= today),
    [flashcards, today]
  );

  return (
    <div className="space-y-5">
      {/* Priority Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4">
          <div className="text-xs text-zinc-400">Topics to Revise</div>
          <div className="text-2xl font-bold font-mono text-amber-400 mt-1">
            {revisionTopics.length}
          </div>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4">
          <div className="text-xs text-zinc-400">Problems to Revisit</div>
          <div className="text-2xl font-bold font-mono text-indigo-400 mt-1">
            {revisionProblems.length}
          </div>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4">
          <div className="text-xs text-zinc-400">Overdue Flashcards</div>
          <div className="text-2xl font-bold font-mono text-rose-400 mt-1">
            {overdueFlashcards.length}
          </div>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4">
          <div className="text-xs text-zinc-400">Open Mistakes</div>
          <div className="text-2xl font-bold font-mono text-zinc-100 mt-1">
            {mistakes.filter((m) => !m.resolved).length}
          </div>
        </div>
      </div>

      {/* Spaced Repetition Flashcards */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-zinc-100 flex items-center gap-2">
            <Brain className="w-4 h-4 text-indigo-400" /> Spaced Repetition Flashcards ({overdueFlashcards.length} due today)
          </h3>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!fcFront.trim() || !fcBack.trim()) return;
            onAddFlashcard({ front: fcFront.trim(), back: fcBack.trim() });
            setFcFront('');
            setFcBack('');
          }}
          className="grid grid-cols-1 sm:grid-cols-5 gap-2"
        >
          <input
            type="text"
            value={fcFront}
            onChange={(e) => setFcFront(e.target.value)}
            placeholder="Front (Question / Concept)"
            className="sm:col-span-2 px-3 py-1.5 rounded-lg border border-zinc-800 bg-zinc-950 text-xs text-zinc-100"
          />
          <input
            type="text"
            value={fcBack}
            onChange={(e) => setFcBack(e.target.value)}
            placeholder="Back (Answer / Explanation)"
            className="sm:col-span-2 px-3 py-1.5 rounded-lg border border-zinc-800 bg-zinc-950 text-xs text-zinc-100"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-500 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Add Card
          </button>
        </form>

        {flashcards.length === 0 ? (
          <p className="text-xs text-zinc-400">
            No flashcards yet. Add concepts you want to retain via spaced repetition.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {(overdueFlashcards.length > 0 ? overdueFlashcards : flashcards).map((fc) => {
              const isFlipped = flippedCardId === fc.id;
              return (
                <div
                  key={fc.id}
                  className="rounded-lg border border-zinc-800 bg-zinc-950/70 p-3.5 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-semibold text-zinc-100">{fc.front}</span>
                    <button
                      type="button"
                      onClick={() => onDeleteFlashcard(fc.id)}
                      className="text-zinc-600 hover:text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {isFlipped ? (
                    <div className="space-y-2.5">
                      <div className="text-xs text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 rounded p-2.5">
                        {fc.back}
                      </div>
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="text-zinc-500 font-mono">
                          Next: {fc.nextReviewDate}
                        </span>
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              onReviewFlashcard(fc.id, 1);
                              setFlippedCardId(null);
                            }}
                            className="px-2 py-1 rounded bg-rose-600 text-white cursor-pointer"
                          >
                            Again (1d)
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onReviewFlashcard(fc.id, 3);
                              setFlippedCardId(null);
                            }}
                            className="px-2 py-1 rounded bg-indigo-600 text-white cursor-pointer"
                          >
                            Good
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onReviewFlashcard(fc.id, 5);
                              setFlippedCardId(null);
                            }}
                            className="px-2 py-1 rounded bg-emerald-600 text-white cursor-pointer"
                          >
                            Easy
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setFlippedCardId(fc.id)}
                      className="px-3 py-1 rounded-md text-xs font-medium bg-zinc-800 text-zinc-200 hover:bg-zinc-700 cursor-pointer"
                    >
                      Show Answer
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Priority Revision Queues */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
            <RotateCw className="w-3.5 h-3.5" /> Topics Needing Revision & Weak Quiz Areas
          </h3>
          {revisionTopics.length === 0 && weakAssessmentTopicIds.length === 0 ? (
            <p className="text-xs text-zinc-400">No topics currently flagged for revision.</p>
          ) : (
            <div className="space-y-2">
              {revisionTopics.map((t) => (
                <div
                  key={t.id}
                  className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-zinc-800 bg-zinc-950/60 text-xs"
                >
                  <span className="text-zinc-200 truncate">{t.title}</span>
                  <button
                    type="button"
                    onClick={() => onOpenTopic(t.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 cursor-pointer shrink-0"
                  >
                    <BookOpen className="w-3 h-3" /> Review
                  </button>
                </div>
              ))}
              {weakAssessmentTopicIds.map((tid) => {
                const t = TOPIC_BY_ID[tid];
                if (!t || revisionTopics.some((rt) => rt.id === tid)) return null;
                return (
                  <div
                    key={tid}
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-amber-500/30 bg-amber-500/5 text-xs"
                  >
                    <span className="text-amber-200 truncate">{t.title} (Assessment miss)</span>
                    <button
                      type="button"
                      onClick={() => onOpenTopic(t.id)}
                      className="px-2.5 py-1 rounded bg-amber-600 text-white cursor-pointer shrink-0"
                    >
                      Review
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
            <Code2 className="w-3.5 h-3.5" /> Coding Problems to Revisit
          </h3>
          {revisionProblems.length === 0 ? (
            <p className="text-xs text-zinc-400">No coding problems flagged for revision.</p>
          ) : (
            <div className="space-y-2">
              {revisionProblems.slice(0, 12).map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-zinc-800 bg-zinc-950/60 text-xs"
                >
                  <span className="text-zinc-200 truncate">
                    #{p.number} {p.title}
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenProblem(p.id)}
                    className="px-2.5 py-1 rounded bg-emerald-600 text-white cursor-pointer shrink-0"
                  >
                    Practice
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mistake Log */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 space-y-3">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-rose-400 flex items-center gap-1.5">
          <AlertTriangle className="w-3.5 h-3.5" /> Coding Practice Mistake Log ({mistakes.length})
        </h3>
        {mistakes.length === 0 ? (
          <p className="text-xs text-zinc-400">
            Log mistakes from Coding Practice to track recurring pitfalls.
          </p>
        ) : (
          <div className="divide-y divide-zinc-800/70">
            {mistakes.map((m) => (
              <div key={m.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                <div className="min-w-0">
                  <div className={`font-medium ${m.resolved ? 'line-through text-zinc-500' : 'text-zinc-100'}`}>
                    {m.title}: {m.description}
                  </div>
                  <div className="text-[11px] text-zinc-500">
                    {new Date(m.createdAt).toLocaleDateString()}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onToggleMistakeResolved(m.id)}
                    className={`p-1 rounded cursor-pointer ${
                      m.resolved ? 'text-emerald-400' : 'text-zinc-500 hover:text-emerald-400'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteMistake(m.id)}
                    className="p-1 text-zinc-500 hover:text-rose-400 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
