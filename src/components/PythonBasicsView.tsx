import { useState, useMemo } from 'react';
import {
  Search,
  CheckCircle2,
  Circle,
  Eye,
  EyeOff,
  Copy,
  Check,
} from 'lucide-react';
import {
  PythonBasicQuestion,
  PythonBasicCategory,
  PythonBasicStatus,
} from '../types';
import { PYTHON_BASIC_CATEGORIES } from '../data/pythonBasicsData';
import {
  pythonBasicStatusSelectStyles,
  drillCardTintStyles,
} from './StatusBadges';

interface PythonBasicsViewProps {
  questions: PythonBasicQuestion[];
  onUpdateQuestion: (id: number, patch: Partial<PythonBasicQuestion>) => void;
}

export function PythonBasicsView({
  questions,
  onUpdateQuestion,
}: PythonBasicsViewProps) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<
    PythonBasicCategory | 'all'
  >('all');
  const [statusFilter, setStatusFilter] = useState<PythonBasicStatus | 'all'>(
    'all'
  );
  const [visibleCount, setVisibleCount] = useState(25);
  const [revealedIds, setRevealedIds] = useState<Record<number, boolean>>({});
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const categoryStats = useMemo(() => {
    return PYTHON_BASIC_CATEGORIES.map((cat) => {
      const items = questions.filter((q) => q.category === cat);
      const mastered = items.filter((q) => q.status === 'Mastered').length;
      const pct =
        items.length > 0 ? Math.round((mastered / items.length) * 100) : 0;
      return { category: cat, total: items.length, mastered, pct };
    });
  }, [questions]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return questions.filter((item) => {
      if (categoryFilter !== 'all' && item.category !== categoryFilter)
        return false;
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.prompt.toLowerCase().includes(q) ||
        item.edgeCases.toLowerCase().includes(q) ||
        item.notes.toLowerCase().includes(q)
      );
    });
  }, [questions, search, categoryFilter, statusFilter]);

  const toggleReveal = (id: number) => {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopy = async (id: number, code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div className="space-y-4">
      {/* Category Progress Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
        {categoryStats.map((stat) => {
          const isSelected = categoryFilter === stat.category;
          return (
            <button
              key={stat.category}
              type="button"
              onClick={() =>
                setCategoryFilter(isSelected ? 'all' : stat.category)
              }
              className={`rounded-xl border p-3 text-left transition-colors cursor-pointer ${
                isSelected
                  ? 'bg-indigo-500/15 border-indigo-500/50'
                  : 'bg-zinc-900/70 border-zinc-800 hover:border-zinc-700'
              }`}
            >
              <div className="flex items-center justify-between gap-1 text-xs">
                <span className="font-medium text-zinc-200 truncate">
                  {stat.category}
                </span>
                <span className="font-mono text-zinc-400 shrink-0">
                  {stat.mastered}/{stat.total}
                </span>
              </div>
              <div className="h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden mt-2">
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

      {/* Filter Bar */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Python basics (lists, loops, decorators, dicts)..."
              className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-zinc-800 bg-zinc-950 text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) =>
              setCategoryFilter(e.target.value as PythonBasicCategory | 'all')
            }
            className="px-2.5 py-1.5 rounded-lg border border-zinc-800 bg-zinc-950 text-xs text-zinc-200 focus:outline-none cursor-pointer"
          >
            <option value="all">All Categories</option>
            {PYTHON_BASIC_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as PythonBasicStatus | 'all')
            }
            className="px-2.5 py-1.5 rounded-lg border border-zinc-800 bg-zinc-950 text-xs text-zinc-200 focus:outline-none cursor-pointer"
          >
            <option value="all">All Statuses</option>
            <option value="Not Started">Not Started</option>
            <option value="Practiced">Practiced</option>
            <option value="Mastered">Mastered</option>
          </select>
        </div>

        <span className="text-xs font-mono text-zinc-400 shrink-0">
          {filtered.length} / {questions.length} questions
        </span>
      </div>

      {/* Question Cards */}
      <div className="space-y-3">
        {filtered.slice(0, visibleCount).map((q) => {
          const isRevealed = Boolean(revealedIds[q.id]);
          const isMastered = q.status === 'Mastered';
          return (
            <div
              key={q.id}
              className={`rounded-xl border p-4 space-y-3 transition-colors ${
                drillCardTintStyles[q.status]
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateQuestion(q.id, {
                        status: isMastered ? 'Not Started' : 'Mastered',
                      })
                    }
                    className="mt-0.5 text-zinc-500 hover:text-emerald-400 transition-colors shrink-0 cursor-pointer"
                    title="1-Click Toggle Mastered"
                  >
                    {isMastered ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <Circle className="w-4 h-4" />
                    )}
                  </button>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-mono text-zinc-500">
                        #{q.id}
                      </span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                        {q.category}
                      </span>
                      <h3
                        className={`text-sm font-semibold ${
                          isMastered
                            ? 'text-zinc-400 line-through'
                            : 'text-zinc-100'
                        }`}
                      >
                        {q.title}
                      </h3>
                    </div>
                    <p className="text-xs text-zinc-300 leading-relaxed">
                      {q.prompt}
                    </p>
                    <p className="text-[11px] text-zinc-500">
                      <span className="font-medium text-zinc-400">
                        Edge cases:
                      </span>{' '}
                      {q.edgeCases}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 pl-6 sm:pl-0">
                  <button
                    type="button"
                    onClick={() => toggleReveal(q.id)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                      isRevealed
                        ? 'bg-zinc-800 text-zinc-100 border-zinc-600'
                        : 'bg-zinc-950 text-indigo-300 border-zinc-800 hover:border-indigo-500/40'
                    }`}
                  >
                    {isRevealed ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5" /> Hide Solution
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5" /> Show Solution
                      </>
                    )}
                  </button>

                  <select
                    value={q.status}
                    onChange={(e) =>
                      onUpdateQuestion(q.id, {
                        status: e.target.value as PythonBasicStatus,
                      })
                    }
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border focus:outline-none cursor-pointer ${
                      pythonBasicStatusSelectStyles[q.status]
                    }`}
                  >
                    <option value="Not Started">Not Started</option>
                    <option value="Practiced">Practiced</option>
                    <option value="Mastered">Mastered</option>
                  </select>
                </div>
              </div>

              {/* Collapsible Solution & Explanation */}
              {isRevealed && (
                <div className="rounded-lg border border-zinc-800 bg-zinc-950/90 overflow-hidden">
                  <div className="px-3 py-2 border-b border-zinc-800/80 flex items-center justify-between gap-2 bg-zinc-900/50">
                    <span className="text-[11px] text-zinc-400">
                      {q.explanation}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy(q.id, q.solution)}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium bg-zinc-800 text-zinc-300 hover:bg-zinc-700 shrink-0 cursor-pointer"
                    >
                      {copiedId === q.id ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-400" /> Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" /> Copy
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="p-3 text-xs font-mono text-zinc-200 overflow-x-auto leading-relaxed">
                    <code>{q.solution}</code>
                  </pre>
                </div>
              )}

              {/* Notes */}
              <input
                type="text"
                value={q.notes}
                onChange={(e) =>
                  onUpdateQuestion(q.id, { notes: e.target.value })
                }
                placeholder="Your notes or alternative approach..."
                className="w-full px-2.5 py-1.5 rounded-lg border border-zinc-800 bg-zinc-950/80 text-xs text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-indigo-500/40"
              />
            </div>
          );
        })}
      </div>

      {filtered.length > visibleCount && (
        <div className="flex items-center justify-center gap-2 pt-2">
          <button
            type="button"
            onClick={() => setVisibleCount((c) => c + 25)}
            className="px-4 py-2 rounded-lg text-xs font-medium border border-zinc-800 bg-zinc-900 text-zinc-200 hover:bg-zinc-800 cursor-pointer"
          >
            Load 25 more ({filtered.length - visibleCount} remaining)
          </button>
          <button
            type="button"
            onClick={() => setVisibleCount(filtered.length)}
            className="px-3 py-2 rounded-lg text-xs font-medium text-indigo-300 hover:text-indigo-200 cursor-pointer"
          >
            Show All
          </button>
        </div>
      )}

      {filtered.length === 0 && (
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-8 text-center text-sm text-zinc-400">
          No Python basics questions match your current filters.
        </div>
      )}
    </div>
  );
}
