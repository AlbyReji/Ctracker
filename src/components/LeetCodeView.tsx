import { useState, useMemo } from 'react';
import {
  Search,
  ExternalLink,
  RotateCw,
  CheckSquare,
  Square,
  BarChart3,
} from 'lucide-react';
import {
  LeetCodeProblem,
  LeetCodeDifficulty,
  LeetCodeStatus,
} from '../types';
import {
  DifficultyBadge,
  lcStatusSelectStyles,
  lcRowTintStyles,
} from './StatusBadges';
import { daysSinceIso } from '../hooks/useTrackerState';

interface LeetCodeViewProps {
  problems: LeetCodeProblem[];
  onUpdateProblem: (id: number, patch: Partial<LeetCodeProblem>) => void;
  revisionRecallOnly: boolean;
  onToggleRevisionRecallOnly: (val: boolean) => void;
}

export function LeetCodeView({
  problems,
  onUpdateProblem,
  revisionRecallOnly,
  onToggleRevisionRecallOnly,
}: LeetCodeViewProps) {
  const [phaseFilter, setPhaseFilter] = useState<'all' | 1 | 2>(1);
  const [search, setSearch] = useState('');
  const [patternFilter, setPatternFilter] = useState<string>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<
    LeetCodeDifficulty | 'all'
  >('all');
  const [statusFilter, setStatusFilter] = useState<LeetCodeStatus | 'all'>(
    'all'
  );
  const [showRadar, setShowRadar] = useState(true);

  const phaseProblems = useMemo(() => {
    if (phaseFilter === 'all') return problems;
    return problems.filter((p) => (p.phase ?? 1) === phaseFilter);
  }, [problems, phaseFilter]);

  const patternStats = useMemo(() => {
    const map = new Map<string, { total: number; solved: number }>();
    for (const p of phaseProblems) {
      const curr = map.get(p.pattern) ?? { total: 0, solved: 0 };
      curr.total += 1;
      if (
        p.status === 'Solved Independently' ||
        p.status === 'Solved with Hint'
      ) {
        curr.solved += 1;
      }
      map.set(p.pattern, curr);
    }
    return Array.from(map.entries()).map(([pattern, counts]) => ({
      pattern,
      total: counts.total,
      solved: counts.solved,
      pct:
        counts.total > 0 ? Math.round((counts.solved / counts.total) * 100) : 0,
    }));
  }, [phaseProblems]);

  const patterns = useMemo(() => {
    return Array.from(new Set(phaseProblems.map((p) => p.pattern)));
  }, [phaseProblems]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return phaseProblems.filter((p) => {
      if (patternFilter !== 'all' && p.pattern !== patternFilter) return false;
      if (difficultyFilter !== 'all' && p.difficulty !== difficultyFilter)
        return false;
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      if (revisionRecallOnly) {
        const isNeedsRevision = p.status === 'Needs Revision';
        const isRecallDue =
          (p.status === 'Solved Independently' ||
            p.status === 'Solved with Hint') &&
          !p.recallDone;
        if (!isNeedsRevision && !isRecallDue) return false;
      }
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.pattern.toLowerCase().includes(q) ||
        p.notes.toLowerCase().includes(q) ||
        String(p.lcNumber).includes(q)
      );
    });
  }, [
    phaseProblems,
    search,
    patternFilter,
    difficultyFilter,
    statusFilter,
    revisionRecallOnly,
  ]);

  const phase1Count = problems.filter((p) => (p.phase ?? 1) === 1).length;
  const phase2Count = problems.filter((p) => p.phase === 2).length;

  return (
    <div className="space-y-4">
      {/* Phase Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-lg border border-zinc-800 bg-zinc-900/70 p-1 gap-1">
          <button
            type="button"
            onClick={() => {
              setPhaseFilter(1);
              setPatternFilter('all');
            }}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
              phaseFilter === 1
                ? 'bg-indigo-600 text-white'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Phase 1: Core ({phase1Count})
          </button>
          <button
            type="button"
            onClick={() => {
              setPhaseFilter(2);
              setPatternFilter('all');
            }}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
              phaseFilter === 2
                ? 'bg-indigo-600 text-white'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Phase 2: Month 3+ Advanced ({phase2Count})
          </button>
          <button
            type="button"
            onClick={() => {
              setPhaseFilter('all');
              setPatternFilter('all');
            }}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
              phaseFilter === 'all'
                ? 'bg-indigo-600 text-white'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            All ({problems.length})
          </button>
        </div>

        <span className="text-xs font-mono text-zinc-400">
          Showing {filtered.length} of {phaseProblems.length}
        </span>
      </div>
      {/* Pattern Mastery Weak-Spot Radar */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-3.5 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-indigo-400" />
            <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
              Pattern Mastery Radar
            </h2>
            {patternFilter !== 'all' && (
              <button
                type="button"
                onClick={() => setPatternFilter('all')}
                className="text-[11px] text-indigo-400 hover:text-indigo-300 underline cursor-pointer"
              >
                Clear filter ({patternFilter})
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={() => setShowRadar((s) => !s)}
            className="text-xs text-zinc-400 hover:text-zinc-200 cursor-pointer"
          >
            {showRadar ? 'Hide' : 'Show'}
          </button>
        </div>

        {showRadar && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6 gap-2">
            {patternStats.map((stat) => {
              const isSelected = patternFilter === stat.pattern;
              return (
                <button
                  key={stat.pattern}
                  type="button"
                  onClick={() =>
                    setPatternFilter(isSelected ? 'all' : stat.pattern)
                  }
                  className={`p-2 rounded-lg border text-left transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-indigo-500/15 border-indigo-500/50'
                      : 'bg-zinc-950/70 border-zinc-800 hover:border-zinc-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 text-[11px]">
                    <span className="font-medium text-zinc-200 truncate">
                      {stat.pattern}
                    </span>
                    <span className="font-mono text-zinc-400 shrink-0">
                      {stat.solved}/{stat.total}
                    </span>
                  </div>
                  <div className="h-1 w-full bg-zinc-800 rounded-full overflow-hidden mt-1.5">
                    <div
                      className={`h-full transition-all duration-300 ${
                        stat.pct === 100
                          ? 'bg-emerald-500'
                          : stat.pct > 0
                          ? 'bg-indigo-500'
                          : 'bg-zinc-700'
                      }`}
                      style={{ width: `${stat.pct}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Filter Bar */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-3.5 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search problem #, name, pattern, or takeaway..."
              className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-zinc-800 bg-zinc-950 text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            />
          </div>

          <select
            value={patternFilter}
            onChange={(e) => setPatternFilter(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg border border-zinc-800 bg-zinc-950 text-xs text-zinc-200 focus:outline-none cursor-pointer"
          >
            <option value="all">All Patterns</option>
            {patterns.map((pat) => (
              <option key={pat} value={pat}>
                {pat}
              </option>
            ))}
          </select>

          <select
            value={difficultyFilter}
            onChange={(e) =>
              setDifficultyFilter(e.target.value as LeetCodeDifficulty | 'all')
            }
            className="px-2.5 py-1.5 rounded-lg border border-zinc-800 bg-zinc-950 text-xs text-zinc-200 focus:outline-none cursor-pointer"
          >
            <option value="all">All Difficulties</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as LeetCodeStatus | 'all')
            }
            className="px-2.5 py-1.5 rounded-lg border border-zinc-800 bg-zinc-950 text-xs text-zinc-200 focus:outline-none cursor-pointer"
          >
            <option value="all">All Statuses</option>
            <option value="Not Started">Not Started</option>
            <option value="Solved Independently">Solved Independently</option>
            <option value="Solved with Hint">Solved with Hint</option>
            <option value="Needs Revision">Needs Revision</option>
          </select>
        </div>

        <div className="flex items-center justify-between xl:justify-end gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onToggleRevisionRecallOnly(!revisionRecallOnly)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
              revisionRecallOnly
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/50'
                : 'bg-zinc-950 text-zinc-300 border-zinc-800 hover:border-zinc-700'
            }`}
          >
            <RotateCw className="w-3.5 h-3.5" />
            Needs Revision / Recall Due
          </button>
          <span className="text-xs font-mono text-zinc-400">
            {filtered.length} / {problems.length}
          </span>
        </div>
      </div>

      {/* Desktop Table */}
      <div className="hidden lg:block rounded-xl border border-zinc-800 bg-zinc-900/60 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-zinc-800 bg-zinc-900/90 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                <th className="py-3 px-3 w-12">#</th>
                <th className="py-3 px-3 w-16">Week</th>
                <th className="py-3 px-3 w-36">Pattern</th>
                <th className="py-3 px-3">Problem</th>
                <th className="py-3 px-3 w-24">Diff</th>
                <th className="py-3 px-3 w-16">Target</th>
                <th className="py-3 px-3 w-44">Status</th>
                <th className="py-3 px-3 w-28 text-center">3-Day Recall</th>
                <th className="py-3 px-3 min-w-[240px]">
                  Pattern / Takeaway Notes
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/70 text-xs">
              {filtered.map((prob) => {
                const age = prob.solvedAt ? daysSinceIso(prob.solvedAt) : null;
                return (
                  <tr
                    key={prob.id}
                    className={`transition-colors ${lcRowTintStyles[prob.status]}`}
                  >
                    <td className="py-2.5 px-3 font-mono text-zinc-500">
                      {prob.id}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-zinc-400">
                      W{prob.week}
                    </td>
                    <td className="py-2.5 px-3 text-zinc-300 font-medium">
                      {prob.pattern}
                    </td>
                    <td className="py-2.5 px-3">
                      <a
                        href={prob.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 font-medium text-zinc-100 hover:text-indigo-300"
                      >
                        <span>{prob.name}</span>
                        <ExternalLink className="w-3 h-3 text-zinc-500 shrink-0" />
                      </a>
                    </td>
                    <td className="py-2.5 px-3">
                      <DifficultyBadge difficulty={prob.difficulty} />
                    </td>
                    <td className="py-2.5 px-3 font-mono text-zinc-400">
                      {prob.targetTimeMins}m
                    </td>
                    <td className="py-2.5 px-3">
                      <select
                        value={prob.status}
                        onChange={(e) =>
                          onUpdateProblem(prob.id, {
                            status: e.target.value as LeetCodeStatus,
                          })
                        }
                        className={`w-full px-2 py-1 rounded-md text-xs font-medium border focus:outline-none cursor-pointer ${
                          lcStatusSelectStyles[prob.status]
                        }`}
                      >
                        <option value="Not Started">Not Started</option>
                        <option value="Solved Independently">
                          Solved Independently
                        </option>
                        <option value="Solved with Hint">
                          Solved with Hint
                        </option>
                        <option value="Needs Revision">Needs Revision</option>
                      </select>
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      <div className="inline-flex flex-col items-center gap-0.5">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateProblem(prob.id, {
                              recallDone: !prob.recallDone,
                            })
                          }
                          className="inline-flex items-center justify-center text-zinc-400 hover:text-emerald-400 cursor-pointer"
                          title="Toggle 3-Day Recall Done"
                        >
                          {prob.recallDone ? (
                            <CheckSquare className="w-4 h-4 text-emerald-400" />
                          ) : (
                            <Square className="w-4 h-4" />
                          )}
                        </button>
                        {age !== null && !prob.recallDone && (
                          <span
                            className={`text-[10px] font-mono ${
                              age >= 3 ? 'text-amber-400' : 'text-zinc-500'
                            }`}
                          >
                            {age >= 3 ? `${age}d due` : `${age}d ago`}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-2.5 px-3">
                      <input
                        type="text"
                        value={prob.notes}
                        onChange={(e) =>
                          onUpdateProblem(prob.id, { notes: e.target.value })
                        }
                        placeholder="Key pattern / takeaway..."
                        className="w-full px-2.5 py-1 rounded-md border border-zinc-800 bg-zinc-950/70 text-xs text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-indigo-500/40"
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile / Tablet Cards */}
      <div className="lg:hidden space-y-3">
        {filtered.map((prob) => (
          <div
            key={prob.id}
            className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 space-y-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-[11px] text-zinc-400 font-mono">
                  <span>#{prob.id}</span>
                  <span>•</span>
                  <span>Week {prob.week}</span>
                  <span>•</span>
                  <span className="text-indigo-300 font-sans font-medium">
                    {prob.pattern}
                  </span>
                </div>
                <a
                  href={prob.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-100 hover:text-indigo-300"
                >
                  <span>{prob.name}</span>
                  <ExternalLink className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                </a>
              </div>
              <DifficultyBadge difficulty={prob.difficulty} />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={prob.status}
                onChange={(e) =>
                  onUpdateProblem(prob.id, {
                    status: e.target.value as LeetCodeStatus,
                  })
                }
                className={`flex-1 min-w-[160px] px-2.5 py-1.5 rounded-lg text-xs font-medium border focus:outline-none cursor-pointer ${
                  lcStatusSelectStyles[prob.status]
                }`}
              >
                <option value="Not Started">Not Started</option>
                <option value="Solved Independently">
                  Solved Independently
                </option>
                <option value="Solved with Hint">Solved with Hint</option>
                <option value="Needs Revision">Needs Revision</option>
              </select>

              <button
                type="button"
                onClick={() =>
                  onUpdateProblem(prob.id, { recallDone: !prob.recallDone })
                }
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs border cursor-pointer ${
                  prob.recallDone
                    ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                    : 'bg-zinc-950 text-zinc-400 border-zinc-800'
                }`}
              >
                {prob.recallDone ? (
                  <CheckSquare className="w-3.5 h-3.5" />
                ) : (
                  <Square className="w-3.5 h-3.5" />
                )}
                3-Day Recall
              </button>
            </div>

            <input
              type="text"
              value={prob.notes}
              onChange={(e) =>
                onUpdateProblem(prob.id, { notes: e.target.value })
              }
              placeholder="Key pattern / takeaway..."
              className="w-full px-2.5 py-1.5 rounded-lg border border-zinc-800 bg-zinc-950/80 text-xs text-zinc-200 placeholder:text-zinc-600 focus:outline-none"
            />
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-8 text-center text-sm text-zinc-400">
          No LeetCode problems match your current filters.
        </div>
      )}
    </div>
  );
}
