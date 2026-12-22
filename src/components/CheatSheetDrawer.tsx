import { useState, useMemo } from 'react';
import { X, Copy, Check, Search, BookOpen } from 'lucide-react';
import { CHEAT_SHEET_SNIPPETS } from '../data/cheatSheetData';

interface CheatSheetDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function CheatSheetDrawer({ open, onClose }: CheatSheetDrawerProps) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<
    'All' | 'DSA Templates' | 'Python Backend'
  >('All');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return CHEAT_SHEET_SNIPPETS.filter((s) => {
      if (category !== 'All' && s.category !== category) return false;
      if (!q) return true;
      return (
        s.title.toLowerCase().includes(q) ||
        s.summary.toLowerCase().includes(q) ||
        s.code.toLowerCase().includes(q)
      );
    });
  }, [search, category]);

  if (!open) return null;

  const handleCopy = async (id: string, code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-xs"
        onClick={onClose}
      />

      {/* Drawer Panel */}
      <div className="relative z-10 w-full max-w-2xl h-full bg-zinc-950 border-l border-zinc-800 flex flex-col shadow-2xl">
        {/* Header */}
        <div className="px-5 py-4 border-b border-zinc-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-lg bg-indigo-500/15 text-indigo-400 border border-indigo-500/30">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-zinc-100">
                Python & Backend Cheat Sheet
              </h2>
              <p className="text-xs text-zinc-400">
                Quick-reference templates for 20m Learn & Mock blocks
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Filter Bar */}
        <div className="p-4 border-b border-zinc-800/80 flex flex-wrap items-center gap-2.5 bg-zinc-900/40">
          <div className="relative flex-1 min-w-[180px]">
            <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search heapq, select_related, FastAPI..."
              className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-zinc-800 bg-zinc-950 text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            />
          </div>
          <div className="flex items-center gap-1">
            {(['All', 'DSA Templates', 'Python Backend'] as const).map(
              (cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                    category === cat
                      ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40'
                      : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:text-zinc-200'
                  }`}
                >
                  {cat}
                </button>
              )
            )}
          </div>
        </div>

        {/* Snippets List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {filtered.map((snippet) => (
            <div
              key={snippet.id}
              className="rounded-xl border border-zinc-800 bg-zinc-900/60 overflow-hidden"
            >
              <div className="px-4 py-2.5 border-b border-zinc-800/80 flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-zinc-800 text-zinc-300">
                      {snippet.category}
                    </span>
                    <h3 className="text-xs font-semibold text-zinc-100">
                      {snippet.title}
                    </h3>
                  </div>
                  <p className="text-[11px] text-zinc-400 mt-1">
                    {snippet.summary}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(snippet.id, snippet.code)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium bg-zinc-800 text-zinc-300 hover:bg-zinc-700 hover:text-zinc-100 shrink-0 cursor-pointer"
                >
                  {copiedId === snippet.id ? (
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
              <pre className="p-3.5 text-[11px] leading-relaxed font-mono text-zinc-200 bg-zinc-950/90 overflow-x-auto">
                <code>{snippet.code}</code>
              </pre>
            </div>
          ))}

          {filtered.length === 0 && (
            <div className="text-center py-10 text-xs text-zinc-500">
              No snippets match your search.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
