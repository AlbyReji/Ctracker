import { useState, useMemo, useEffect } from 'react';
import {
  Search,
  Bookmark,
  CheckCircle2,
  Circle,
  Lightbulb,
  Eye,
  EyeOff,
  ArrowLeft,
  Brain,
  History,
  RotateCw,
  AlertTriangle,
} from 'lucide-react';
import {
  ProblemCategory,
  LearningStatus,
  ProblemProgressRecord,
  ProblemAttempt,
  MistakeEntry,
} from '../types';
import {
  ALL_CODING_PROBLEMS,
  CODING_PROBLEM_BY_ID,
  PROBLEM_CATEGORIES,
} from '../data/codingProblems';
import { TOPIC_BY_ID } from '../data/curriculum';
import { PythonRunner } from './PythonRunner';
import { learningStatusStyles } from './LearningStatusBadge';

interface CodingPracticeViewProps {
  problemProgress: Record<string, ProblemProgressRecord>;
  selectedProblemId: string | null;
  onSelectProblem: (id: string | null) => void;
  onUpdateProblemProgress: (
    id: string,
    patch: Partial<ProblemProgressRecord>,
    title?: string
  ) => void;
  onRecordAttempt: (id: string, attempt: ProblemAttempt, title: string) => void;
  onAddMistake: (entry: Omit<MistakeEntry, 'id' | 'createdAt' | 'resolved'>) => void;
  onOpenTopic: (topicId: string) => void;
}

const LOGICAL_STEPS = [
  '1. Understand the problem in your own words.',
  '2. Identify the exact input types and expected output.',
  '3. Break the problem into smaller sub-steps.',
  '4. Write the logic in plain English.',
  '5. Sketch pseudocode before Python syntax.',
  '6. Dry run the logic on a small sample input.',
  '7. Convert the logic into clean Python.',
  '8. Test edge cases (empty, 0, negative, duplicates).',
  '9. Optimize time & space complexity if needed.',
];

const DEFAULT_PROB_PROGRESS: ProblemProgressRecord = {
  status: 'Not Started',
  bookmarked: false,
  draftCode: '',
  notes: '',
  attempts: [],
};

export function CodingPracticeView({
  problemProgress,
  selectedProblemId,
  onSelectProblem,
  onUpdateProblemProgress,
  onRecordAttempt,
  onAddMistake,
  onOpenTopic,
}: CodingPracticeViewProps) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<ProblemCategory | 'all'>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<'all' | 'Beginner' | 'Intermediate'>('all');
  const [statusFilter, setStatusFilter] = useState<LearningStatus | 'all'>('all');
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);

  const [hintsShown, setHintsShown] = useState(0);
  const [showSolution, setShowSolution] = useState(false);
  const [showThinkingGuide, setShowThinkingGuide] = useState(false);
  const [mistakeInput, setMistakeInput] = useState('');

  const activeProblem = selectedProblemId
    ? CODING_PROBLEM_BY_ID[selectedProblemId] ?? null
    : null;

  useEffect(() => {
    setHintsShown(0);
    setShowSolution(false);
    setMistakeInput('');
  }, [selectedProblemId]);

  const categoryStats = useMemo(() => {
    return PROBLEM_CATEGORIES.map((cat) => {
      const items = ALL_CODING_PROBLEMS.filter((p) => p.category === cat);
      const solved = items.filter(
        (p) => problemProgress[p.id]?.status === 'Completed'
      ).length;
      const pct = items.length > 0 ? Math.round((solved / items.length) * 100) : 0;
      return { category: cat, total: items.length, solved, pct };
    });
  }, [problemProgress]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ALL_CODING_PROBLEMS.filter((p) => {
      const prog = problemProgress[p.id] ?? DEFAULT_PROB_PROGRESS;
      if (categoryFilter !== 'all' && p.category !== categoryFilter) return false;
      if (difficultyFilter !== 'all' && p.difficulty !== difficultyFilter) return false;
      if (statusFilter !== 'all' && prog.status !== statusFilter) return false;
      if (bookmarkedOnly && !prog.bookmarked) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
  }, [search, categoryFilter, difficultyFilter, statusFilter, bookmarkedOnly, problemProgress]);

  if (activeProblem) {
    const prog = problemProgress[activeProblem.id] ?? DEFAULT_PROB_PROGRESS;
    const code = prog.draftCode || activeProblem.starterCode;

    return (
      <div className="space-y-5">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onSelectProblem(null)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-800 bg-zinc-900 text-xs font-medium text-zinc-200 hover:bg-zinc-800 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> All {ALL_CODING_PROBLEMS.length} Problems
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                onUpdateProblemProgress(activeProblem.id, {
                  bookmarked: !prog.bookmarked,
                })
              }
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                prog.bookmarked
                  ? 'bg-amber-500/15 text-amber-300 border-amber-500/40'
                  : 'bg-zinc-900 text-zinc-300 border-zinc-800'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              {prog.bookmarked ? 'Bookmarked' : 'Bookmark'}
            </button>

            <select
              value={prog.status}
              onChange={(e) =>
                onUpdateProblemProgress(
                  activeProblem.id,
                  { status: e.target.value as LearningStatus },
                  activeProblem.title
                )
              }
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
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

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          {/* Left Pane: Problem Description, Logical Thinking, Hints, Solution */}
          <div className="space-y-4">
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-5 space-y-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-mono text-indigo-400">#{activeProblem.number}</span>
                  <span className="text-zinc-400">{activeProblem.category}</span>
                  <span
                    className={`px-2 py-0.5 rounded text-[11px] font-medium border ${
                      activeProblem.difficulty === 'Beginner'
                        ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                        : 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                    }`}
                  >
                    {activeProblem.difficulty}
                  </span>
                </div>
                <h2 className="text-lg font-bold text-zinc-100">{activeProblem.title}</h2>
              </div>

              <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                {activeProblem.description}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="rounded-lg border border-zinc-800 bg-zinc-950/60 p-3">
                  <div className="font-semibold text-zinc-400 mb-1">Input Format</div>
                  <div className="text-zinc-200 whitespace-pre-wrap">{activeProblem.inputFormat}</div>
                </div>
                <div className="rounded-lg border border-zinc-800 bg-zinc-950/60 p-3">
                  <div className="font-semibold text-zinc-400 mb-1">Expected Output</div>
                  <div className="text-zinc-200 whitespace-pre-wrap">{activeProblem.expectedOutputFormat}</div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-semibold text-zinc-300">Examples</div>
                {activeProblem.examples.map((ex, i) => (
                  <div
                    key={i}
                    className="rounded-lg border border-zinc-800 bg-zinc-950/80 p-3 font-mono text-xs grid grid-cols-1 sm:grid-cols-2 gap-2"
                  >
                    <div>
                      <span className="text-zinc-500 block text-[10px]">INPUT</span>
                      <pre className="text-zinc-200 whitespace-pre-wrap">{ex.input}</pre>
                    </div>
                    <div>
                      <span className="text-zinc-500 block text-[10px]">OUTPUT</span>
                      <pre className="text-emerald-300 whitespace-pre-wrap">{ex.output}</pre>
                    </div>
                  </div>
                ))}
              </div>

              {activeProblem.relatedTopicIds.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 text-xs pt-1">
                  <span className="text-zinc-400">Related Topics:</span>
                  {activeProblem.relatedTopicIds.map((tid) => {
                    const t = TOPIC_BY_ID[tid];
                    return t ? (
                      <button
                        key={tid}
                        type="button"
                        onClick={() => onOpenTopic(tid)}
                        className="px-2 py-0.5 rounded bg-zinc-800 text-indigo-300 hover:bg-zinc-700 cursor-pointer"
                      >
                        {t.title}
                      </button>
                    ) : null;
                  })}
                </div>
              )}
            </div>

            {/* 9-Step Logical Thinking Guide */}
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 overflow-hidden">
              <button
                type="button"
                onClick={() => setShowThinkingGuide((s) => !s)}
                className="w-full px-4 py-3 flex items-center justify-between text-xs font-semibold text-zinc-200 hover:bg-zinc-800/60 cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Brain className="w-4 h-4 text-indigo-400" /> 9-Step Logical Thinking Approach
                </span>
                <span className="text-zinc-400">{showThinkingGuide ? 'Hide' : 'Show'}</span>
              </button>
              {showThinkingGuide && (
                <div className="px-4 pb-4 pt-1 border-t border-zinc-800 text-xs text-zinc-300 space-y-1">
                  {LOGICAL_STEPS.map((s, i) => (
                    <div key={i}>{s}</div>
                  ))}
                </div>
              )}
            </div>

            {/* Progressive Hints & Hidden Solution */}
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={hintsShown >= activeProblem.hints.length}
                  onClick={() => setHintsShown((h) => Math.min(activeProblem.hints.length, h + 1))}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-amber-500/40 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20 disabled:opacity-40 cursor-pointer"
                >
                  <Lightbulb className="w-3.5 h-3.5" />
                  {hintsShown === 0
                    ? 'Show Hint 1'
                    : hintsShown < activeProblem.hints.length
                    ? `Reveal Hint ${hintsShown + 1}/${activeProblem.hints.length}`
                    : 'All Hints Shown'}
                </button>

                <button
                  type="button"
                  onClick={() => setShowSolution((s) => !s)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-zinc-700 bg-zinc-800 text-zinc-200 hover:bg-zinc-700 cursor-pointer"
                >
                  {showSolution ? (
                    <>
                      <EyeOff className="w-3.5 h-3.5" /> Hide Solution
                    </>
                  ) : (
                    <>
                      <Eye className="w-3.5 h-3.5" /> Reveal Solution
                    </>
                  )}
                </button>
              </div>

              {hintsShown > 0 && (
                <div className="space-y-2">
                  {activeProblem.hints.slice(0, hintsShown).map((hint, i) => (
                    <div
                      key={i}
                      className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-2.5 text-xs text-amber-200"
                    >
                      <span className="font-semibold">Hint {i + 1}:</span> {hint}
                    </div>
                  ))}
                </div>
              )}

              {showSolution && (
                <div className="space-y-3 pt-2 border-t border-zinc-800">
                  <pre className="p-3 rounded-lg bg-zinc-950/90 border border-zinc-800 text-xs font-mono text-emerald-300 overflow-x-auto">
                    <code>{activeProblem.solution}</code>
                  </pre>
                  <div className="text-xs text-zinc-300 space-y-1">
                    <div className="font-semibold text-zinc-200">Logical Explanation:</div>
                    <ul className="list-disc list-inside space-y-1">
                      {activeProblem.logicalExplanation.map((line, i) => (
                        <li key={i}>{line}</li>
                      ))}
                    </ul>
                    <div className="pt-1 font-mono text-[11px] text-indigo-300">
                      Time: {activeProblem.timeComplexity} • Space: {activeProblem.spaceComplexity}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Pane: Python Runner, Notes, Mistake Log, Attempt History */}
          <div className="space-y-4">
            <PythonRunner
              code={code}
              onCodeChange={(nextCode) =>
                onUpdateProblemProgress(activeProblem.id, { draftCode: nextCode })
              }
              starterCode={activeProblem.starterCode}
              testCases={activeProblem.testCases}
              pyodideSupported={activeProblem.pyodideSupported ?? true}
              onTestsCompleted={(passed, passedCount, totalCount) =>
                onRecordAttempt(
                  activeProblem.id,
                  {
                    id: `att-${Date.now()}`,
                    timestamp: new Date().toISOString(),
                    passed,
                    passedCount,
                    totalCount,
                  },
                  activeProblem.title
                )
              }
            />

            {/* Personal Notes & Mistake Logger */}
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 space-y-3">
              <div className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Personal Notes
              </div>
              <textarea
                value={prog.notes}
                onChange={(e) =>
                  onUpdateProblemProgress(activeProblem.id, { notes: e.target.value })
                }
                rows={3}
                placeholder="Write your approach, edge cases, or complexity notes..."
                className="w-full px-3 py-2 rounded-lg border border-zinc-800 bg-zinc-950 text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
              />

              <div className="flex gap-2 pt-1">
                <input
                  type="text"
                  value={mistakeInput}
                  onChange={(e) => setMistakeInput(e.target.value)}
                  placeholder="Record a mistake to review later..."
                  className="flex-1 px-3 py-1.5 rounded-lg border border-zinc-800 bg-zinc-950 text-xs text-zinc-100 placeholder:text-zinc-500"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!mistakeInput.trim()) return;
                    onAddMistake({
                      title: activeProblem.title,
                      description: mistakeInput.trim(),
                      lessonLearned: 'Review edge case & dry run',
                      problemId: activeProblem.id,
                    });
                    setMistakeInput('');
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-rose-500/15 text-rose-300 border border-rose-500/30 hover:bg-rose-500/25 cursor-pointer"
                >
                  <AlertTriangle className="w-3.5 h-3.5" /> Log Mistake
                </button>
              </div>
            </div>

            {/* Attempt History */}
            {prog.attempts.length > 0 && (
              <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 space-y-2">
                <div className="text-xs font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                  <History className="w-3.5 h-3.5" /> Attempt History ({prog.attempts.length})
                </div>
                <div className="space-y-1.5 max-h-40 overflow-y-auto">
                  {prog.attempts.map((att) => (
                    <div
                      key={att.id}
                      className="flex items-center justify-between text-xs px-2.5 py-1.5 rounded-lg bg-zinc-950/60 border border-zinc-800"
                    >
                      <span className={att.passed ? 'text-emerald-400 font-medium' : 'text-rose-400'}>
                        {att.passed ? 'Passed' : 'Failed'} ({att.passedCount}/{att.totalCount})
                      </span>
                      <span className="font-mono text-[11px] text-zinc-500">
                        {new Date(att.timestamp).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Category Progress Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {categoryStats.map((st) => {
          const active = categoryFilter === st.category;
          return (
            <button
              key={st.category}
              type="button"
              onClick={() => setCategoryFilter(active ? 'all' : st.category)}
              className={`rounded-xl border p-3 text-left transition-colors cursor-pointer ${
                active
                  ? 'bg-indigo-500/15 border-indigo-500/50'
                  : 'bg-zinc-900/70 border-zinc-800 hover:border-zinc-700'
              }`}
            >
              <div className="flex items-center justify-between gap-1 text-xs">
                <span className="font-medium text-zinc-200 truncate">{st.category}</span>
                <span className="font-mono text-zinc-400 shrink-0">
                  {st.solved}/{st.total}
                </span>
              </div>
              <div className="h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden mt-2">
                <div
                  className={`h-full ${st.pct === 100 ? 'bg-emerald-500' : 'bg-indigo-500'}`}
                  style={{ width: `${st.pct}%` }}
                />
              </div>
            </button>
          );
        })}
      </div>

      {/* Filter Bar */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search 100 coding problems..."
              className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-zinc-800 bg-zinc-950 text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            />
          </div>

          <select
            value={difficultyFilter}
            onChange={(e) =>
              setDifficultyFilter(e.target.value as 'all' | 'Beginner' | 'Intermediate')
            }
            className="px-2.5 py-1.5 rounded-lg border border-zinc-800 bg-zinc-950 text-xs text-zinc-200 cursor-pointer"
          >
            <option value="all">All Difficulties</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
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
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
              bookmarkedOnly
                ? 'bg-amber-500/15 text-amber-300 border-amber-500/40'
                : 'bg-zinc-950 text-zinc-400 border-zinc-800'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" /> Bookmarked
          </button>
        </div>

        <span className="text-xs font-mono text-zinc-400 shrink-0">
          {filtered.length} / {ALL_CODING_PROBLEMS.length} problems
        </span>
      </div>

      {/* Problem List */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 overflow-hidden divide-y divide-zinc-800/70">
        {filtered.length === 0 ? (
          <div className="p-8 text-center text-xs text-zinc-400">
            No problems match your current filters.
          </div>
        ) : (
          filtered.map((p) => {
            const prog = problemProgress[p.id] ?? DEFAULT_PROB_PROGRESS;
            return (
              <div
                key={p.id}
                className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-zinc-900/90 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {prog.status === 'Completed' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  ) : prog.status === 'Needs Revision' ? (
                    <RotateCw className="w-4 h-4 text-amber-400 shrink-0" />
                  ) : (
                    <Circle className="w-4 h-4 text-zinc-600 shrink-0" />
                  )}
                  <button
                    type="button"
                    onClick={() => onSelectProblem(p.id)}
                    className="text-left min-w-0 group cursor-pointer"
                  >
                    <div className="text-xs sm:text-sm font-medium text-zinc-100 group-hover:text-indigo-300 truncate">
                      <span className="font-mono text-zinc-500 mr-2">#{p.number}</span>
                      {p.title}
                    </div>
                    <div className="text-[11px] text-zinc-400 truncate">
                      {p.category} • {p.difficulty} • Time {p.timeComplexity}
                    </div>
                  </button>
                </div>

                <div className="flex items-center gap-2 shrink-0 pl-7 sm:pl-0">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateProblemProgress(p.id, { bookmarked: !prog.bookmarked })
                    }
                    className={`p-1 rounded cursor-pointer ${
                      prog.bookmarked ? 'text-amber-400' : 'text-zinc-600 hover:text-zinc-300'
                    }`}
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectProblem(p.id)}
                    className="px-3 py-1 rounded-md text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-500 cursor-pointer"
                  >
                    Solve
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
