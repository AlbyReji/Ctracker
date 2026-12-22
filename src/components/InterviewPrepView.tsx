import { useState, useMemo } from 'react';
import {
  Search,
  Eye,
  EyeOff,
  Bookmark,
  Shuffle,
  CheckCircle2,
  RotateCw,
} from 'lucide-react';
import {
  InterviewCategory,
  DifficultyLevel,
  LearningStatus,
  InterviewProgressRecord,
  ConfidenceLevel,
} from '../types';
import { INTERVIEW_QUESTIONS, INTERVIEW_CATEGORIES } from '../data/interviewData';
import { LevelBadge, learningStatusStyles } from './LearningStatusBadge';

interface InterviewPrepViewProps {
  interviewProgress: Record<string, InterviewProgressRecord>;
  onUpdateInterviewProgress: (
    questionId: string,
    patch: Partial<InterviewProgressRecord>
  ) => void;
  onOpenTopic: (topicId: string) => void;
}

const DEFAULT_IQ_PROG: InterviewProgressRecord = {
  status: 'Not Started',
  confidence: 3,
  bookmarked: false,
  notes: '',
};

export function InterviewPrepView({
  interviewProgress,
  onUpdateInterviewProgress,
  onOpenTopic,
}: InterviewPrepViewProps) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<InterviewCategory | 'all'>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<DifficultyLevel | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<LearningStatus | 'all'>('all');
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [mockMode, setMockMode] = useState(false);
  const [mockIndex, setMockIndex] = useState(0);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return INTERVIEW_QUESTIONS.filter((item) => {
      const prog = interviewProgress[item.id] ?? DEFAULT_IQ_PROG;
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      if (difficultyFilter !== 'all' && item.difficulty !== difficultyFilter) return false;
      if (statusFilter !== 'all' && prog.status !== statusFilter) return false;
      if (bookmarkedOnly && !prog.bookmarked) return false;
      if (!q) return true;
      return (
        item.question.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q)
      );
    });
  }, [search, categoryFilter, difficultyFilter, statusFilter, bookmarkedOnly, interviewProgress]);

  const listToRender = mockMode
    ? filtered.slice(mockIndex, mockIndex + 1)
    : filtered;

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Python, GIL, asyncio, FastAPI, Django interview Q&A..."
              className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-zinc-800 bg-zinc-950 text-xs text-zinc-100 placeholder:text-zinc-500"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) =>
              setCategoryFilter(e.target.value as InterviewCategory | 'all')
            }
            className="px-2.5 py-1.5 rounded-lg border border-zinc-800 bg-zinc-950 text-xs text-zinc-200 cursor-pointer"
          >
            <option value="all">All Categories</option>
            {INTERVIEW_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={difficultyFilter}
            onChange={(e) =>
              setDifficultyFilter(e.target.value as DifficultyLevel | 'all')
            }
            className="px-2.5 py-1.5 rounded-lg border border-zinc-800 bg-zinc-950 text-xs text-zinc-200 cursor-pointer"
          >
            <option value="all">All Levels</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as LearningStatus | 'all')}
            className="px-2.5 py-1.5 rounded-lg border border-zinc-800 bg-zinc-950 text-xs text-zinc-200 cursor-pointer"
          >
            <option value="all">All Statuses</option>
            <option value="Not Started">Not Started</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
            <option value="Needs Revision">Needs Revision</option>
          </select>

          <button
            type="button"
            onClick={() => setBookmarkedOnly((b) => !b)}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs border cursor-pointer ${
              bookmarkedOnly
                ? 'bg-amber-500/15 text-amber-300 border-amber-500/40'
                : 'bg-zinc-950 text-zinc-400 border-zinc-800'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" /> Saved
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            setMockMode((m) => !m);
            setMockIndex(0);
          }}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer shrink-0 ${
            mockMode
              ? 'bg-indigo-600 text-white border-indigo-500'
              : 'bg-zinc-950 text-indigo-300 border-indigo-500/30'
          }`}
        >
          <Shuffle className="w-3.5 h-3.5" />
          {mockMode ? 'Exit Mock Mode' : 'Mock Interview Mode'}
        </button>
      </div>

      {mockMode && filtered.length > 0 && (
        <div className="flex items-center justify-between text-xs px-1">
          <span className="font-mono text-zinc-400">
            Mock Question {mockIndex + 1} of {filtered.length}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={mockIndex === 0}
              onClick={() => setMockIndex((i) => Math.max(0, i - 1))}
              className="px-3 py-1 rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-200 disabled:opacity-40 cursor-pointer"
            >
              Prev
            </button>
            <button
              type="button"
              disabled={mockIndex >= filtered.length - 1}
              onClick={() => setMockIndex((i) => Math.min(filtered.length - 1, i + 1))}
              className="px-3 py-1 rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-200 disabled:opacity-40 cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {listToRender.length === 0 ? (
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-8 text-center text-xs text-zinc-400">
          No interview questions match your filters.
        </div>
      ) : (
        <div className="space-y-3">
          {listToRender.map((item) => {
            const prog = interviewProgress[item.id] ?? DEFAULT_IQ_PROG;
            const isShown = Boolean(revealed[item.id]);

            return (
              <div
                key={item.id}
                className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="px-2 py-0.5 rounded bg-zinc-800 text-indigo-300 font-medium">
                      {item.category}
                    </span>
                    <LevelBadge level={item.difficulty} />
                    {item.relatedTopicId && (
                      <button
                        type="button"
                        onClick={() => onOpenTopic(item.relatedTopicId!)}
                        className="text-[11px] text-zinc-400 hover:text-indigo-300 underline cursor-pointer"
                      >
                        Review Lesson
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateInterviewProgress(item.id, {
                          bookmarked: !prog.bookmarked,
                        })
                      }
                      className={`p-1 rounded cursor-pointer ${
                        prog.bookmarked ? 'text-amber-400' : 'text-zinc-600 hover:text-zinc-300'
                      }`}
                    >
                      <Bookmark className="w-3.5 h-3.5" />
                    </button>

                    <select
                      value={prog.status}
                      onChange={(e) =>
                        onUpdateInterviewProgress(item.id, {
                          status: e.target.value as LearningStatus,
                        })
                      }
                      className={`px-2 py-1 rounded-md text-[11px] font-medium border cursor-pointer ${
                        learningStatusStyles[prog.status]
                      }`}
                    >
                      <option value="Not Started">Not Started</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                      <option value="Needs Revision">Needs Revision</option>
                    </select>
                  </div>
                </div>

                <p className="text-sm font-semibold text-zinc-100">{item.question}</p>

                {item.codeSnippet && (
                  <pre className="p-3 rounded-lg bg-zinc-950/90 border border-zinc-800 text-xs font-mono text-zinc-100 overflow-x-auto">
                    <code>{item.codeSnippet}</code>
                  </pre>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setRevealed((r) => ({ ...r, [item.id]: !r[item.id] }))
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-zinc-700 bg-zinc-800 text-zinc-200 hover:bg-zinc-700 cursor-pointer"
                  >
                    {isShown ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5" /> Hide Answer
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5" /> Reveal Answer
                      </>
                    )}
                  </button>

                  <div className="flex items-center gap-1.5 text-xs">
                    <span className="text-zinc-500">Confidence:</span>
                    {([1, 2, 3, 4, 5] as ConfidenceLevel[]).map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() =>
                          onUpdateInterviewProgress(item.id, { confidence: c })
                        }
                        className={`w-6 h-6 rounded font-mono text-[11px] border cursor-pointer ${
                          prog.confidence === c
                            ? 'bg-indigo-600 text-white border-indigo-500'
                            : 'bg-zinc-950 text-zinc-400 border-zinc-800'
                        }`}
                      >
                        {c}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateInterviewProgress(item.id, {
                          status: prog.status === 'Completed' ? 'Needs Revision' : 'Completed',
                        })
                      }
                      className="ml-1 p-1 rounded text-zinc-400 hover:text-emerald-400 cursor-pointer"
                      title="Toggle Completed / Needs Revision"
                    >
                      {prog.status === 'Completed' ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <RotateCw className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                {isShown && (
                  <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-3.5 space-y-2 text-xs">
                    <div className="font-semibold text-emerald-300">{item.answer}</div>
                    <p className="text-zinc-300 leading-relaxed">{item.explanation}</p>
                    {item.exampleCode && (
                      <pre className="p-2.5 rounded bg-zinc-950/90 border border-zinc-800 font-mono text-zinc-100 overflow-x-auto">
                        <code>{item.exampleCode}</code>
                      </pre>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
