import { useState } from 'react';
import {
  Layers,
  MessageSquare,
  Star,
  BookMarked,
  CheckCircle2,
  Circle,
} from 'lucide-react';
import {
  SystemDesignItem,
  StarStory,
  DdiaChapter,
  DesignStatus,
  StarStatus,
} from '../types';
import {
  designStatusSelectStyles,
  starStatusSelectStyles,
} from './StatusBadges';

interface SystemDesignViewProps {
  items: SystemDesignItem[];
  stories: StarStory[];
  ddiaChapters: DdiaChapter[];
  onUpdateItem: (id: number, patch: Partial<SystemDesignItem>) => void;
  onUpdateStory: (id: number, patch: Partial<StarStory>) => void;
  onUpdateDdiaChapter: (id: number, patch: Partial<DdiaChapter>) => void;
  onJumpToDayOnDashboard: (dayNum: number) => void;
}

export function SystemDesignView({
  items,
  stories,
  ddiaChapters,
  onUpdateItem,
  onUpdateStory,
  onUpdateDdiaChapter,
  onJumpToDayOnDashboard,
}: SystemDesignViewProps) {
  const [section, setSection] = useState<'design' | 'star' | 'ddia'>('design');
  const [phaseFilter, setPhaseFilter] = useState<'all' | 1 | 2>('all');
  const [categoryFilter, setCategoryFilter] = useState<'All' | 'LLD' | 'HLD'>(
    'All'
  );

  const designReadyCount = items.filter(
    (i) => i.status === 'Practiced' || i.status === 'Confident'
  ).length;
  const starReadyCount = stories.filter((s) => s.status === 'Rehearsed').length;
  const ddiaDoneCount = ddiaChapters.filter((c) => c.completed).length;

  const visibleItems = items.filter((i) => {
    if (phaseFilter !== 'all' && (i.phase ?? 1) !== phaseFilter) return false;
    if (categoryFilter !== 'All' && i.category !== categoryFilter) return false;
    return true;
  });

  return (
    <div className="space-y-5">
      {/* Top Sub-nav & Summary */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSection('design')}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
              section === 'design'
                ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40'
                : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:text-zinc-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            LLD & HLD ({designReadyCount}/{items.length})
          </button>
          <button
            type="button"
            onClick={() => setSection('star')}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
              section === 'star'
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:text-zinc-200'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            STAR Bank ({starReadyCount}/{stories.length})
          </button>
          <button
            type="button"
            onClick={() => setSection('ddia')}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
              section === 'ddia'
                ? 'bg-sky-500/20 text-sky-300 border-sky-500/40'
                : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:text-zinc-200'
            }`}
          >
            <BookMarked className="w-3.5 h-3.5" />
            DDIA Reading ({ddiaDoneCount}/{ddiaChapters.length})
          </button>
        </div>

        {section === 'design' && (
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-lg border border-zinc-800 bg-zinc-950 p-0.5 gap-0.5">
              {(
                [
                  { key: 'all', label: 'All Phases' },
                  { key: 1, label: 'Core (16)' },
                  { key: 2, label: 'Month 3+ Senior (8)' },
                ] as const
              ).map((p) => (
                <button
                  key={String(p.key)}
                  type="button"
                  onClick={() => setPhaseFilter(p.key)}
                  className={`px-2 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                    phaseFilter === p.key
                      ? 'bg-zinc-800 text-zinc-100'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1">
              {(['All', 'LLD', 'HLD'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                    categoryFilter === cat
                      ? 'bg-zinc-800 text-zinc-100 border-zinc-600'
                      : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:text-zinc-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* LLD & HLD Grid */}
      {section === 'design' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {visibleItems.map((item) => {
            const isPhase2 = item.phase === 2;
            return (
              <div
                key={item.id}
                className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${
                            item.category === 'LLD'
                              ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                              : 'bg-sky-500/15 text-sky-300 border-sky-500/30'
                          }`}
                        >
                          {item.category}
                        </span>
                        {isPhase2 ? (
                          <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                            Month 3+ Senior
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              onJumpToDayOnDashboard(item.assignedDay)
                            }
                            className="text-[11px] font-mono text-indigo-300 hover:text-indigo-200 cursor-pointer"
                          >
                            Day {item.assignedDay}
                          </button>
                        )}
                      </div>
                      <h3 className="text-sm font-semibold text-zinc-100">
                        {item.title}
                      </h3>
                    </div>

                    <select
                      value={item.status}
                      onChange={(e) =>
                        onUpdateItem(item.id, {
                          status: e.target.value as DesignStatus,
                        })
                      }
                      className={`px-2.5 py-1 rounded-md text-xs font-medium border focus:outline-none cursor-pointer ${
                        designStatusSelectStyles[item.status]
                      }`}
                    >
                      <option value="Not Started">Not Started</option>
                      <option value="Outlined">Outlined</option>
                      <option value="Practiced">Practiced</option>
                      <option value="Confident">Confident</option>
                    </select>
                  </div>

                  <p className="text-xs text-zinc-400 leading-relaxed">
                    {item.keyFocus}
                  </p>
                </div>

                <div className="space-y-2 pt-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] text-zinc-500">
                      Confidence Rating
                    </span>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() =>
                            onUpdateItem(item.id, {
                              rating: item.rating === star ? 0 : star,
                            })
                          }
                          className="p-0.5 cursor-pointer"
                          title={`Rate ${star}/5`}
                        >
                          <Star
                            className={`w-3.5 h-3.5 ${
                              star <= item.rating
                                ? 'text-amber-400 fill-amber-400'
                                : 'text-zinc-700 hover:text-zinc-500'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <textarea
                    rows={2}
                    value={item.notes}
                    onChange={(e) =>
                      onUpdateItem(item.id, { notes: e.target.value })
                    }
                    placeholder="Capacity math (QPS/storage), schema, trade-offs..."
                    className="w-full rounded-lg border border-zinc-800 bg-zinc-950/80 p-2.5 text-xs text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-indigo-500/40 resize-y"
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Behavioral STAR Stories */}
      {section === 'star' && (
        <div className="space-y-4">
          {stories.map((story) => (
            <div
              key={story.id}
              className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 sm:p-5 space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-mono text-amber-400">
                    STAR Story #{story.id}
                  </div>
                  <h3 className="text-sm font-semibold text-zinc-100">
                    {story.theme}
                  </h3>
                  <p className="text-xs text-zinc-400 mt-0.5">{story.prompt}</p>
                </div>

                <select
                  value={story.status}
                  onChange={(e) =>
                    onUpdateStory(story.id, {
                      status: e.target.value as StarStatus,
                    })
                  }
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border focus:outline-none cursor-pointer shrink-0 ${
                    starStatusSelectStyles[story.status]
                  }`}
                >
                  <option value="Not Started">Not Started</option>
                  <option value="Drafted">Drafted</option>
                  <option value="Rehearsed">Rehearsed</option>
                </select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-medium text-zinc-400">
                    Situation & Task
                  </label>
                  <textarea
                    rows={3}
                    value={story.situationTask}
                    onChange={(e) =>
                      onUpdateStory(story.id, { situationTask: e.target.value })
                    }
                    placeholder="Context, scale, and your specific responsibility..."
                    className="w-full rounded-lg border border-zinc-800 bg-zinc-950/80 p-2.5 text-xs text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-indigo-500/40 resize-y"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-medium text-zinc-400">
                    Action (What YOU did)
                  </label>
                  <textarea
                    rows={3}
                    value={story.action}
                    onChange={(e) =>
                      onUpdateStory(story.id, { action: e.target.value })
                    }
                    placeholder="Technical decisions, trade-offs, execution..."
                    className="w-full rounded-lg border border-zinc-800 bg-zinc-950/80 p-2.5 text-xs text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-indigo-500/40 resize-y"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-medium text-zinc-400">
                    Result & Metrics
                  </label>
                  <textarea
                    rows={3}
                    value={story.result}
                    onChange={(e) =>
                      onUpdateStory(story.id, { result: e.target.value })
                    }
                    placeholder="Latency drop, cost saved, uptime, team impact..."
                    className="w-full rounded-lg border border-zinc-800 bg-zinc-950/80 p-2.5 text-xs text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-indigo-500/40 resize-y"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* DDIA Reading Checklist (Month 3+) */}
      {section === 'ddia' && (
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 divide-y divide-zinc-800/80">
          {ddiaChapters.map((ch) => (
            <div
              key={ch.id}
              className="p-4 grid grid-cols-1 lg:grid-cols-12 gap-3 items-start hover:bg-zinc-900/90 transition-colors"
            >
              <div className="lg:col-span-7 flex items-start gap-3">
                <button
                  type="button"
                  onClick={() =>
                    onUpdateDdiaChapter(ch.id, { completed: !ch.completed })
                  }
                  className="mt-0.5 text-zinc-500 hover:text-emerald-400 transition-colors shrink-0 cursor-pointer"
                >
                  {ch.completed ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <Circle className="w-4 h-4" />
                  )}
                </button>
                <div className="space-y-1">
                  <div className="text-[11px] font-mono text-sky-400">
                    {ch.part}
                  </div>
                  <div
                    className={`text-sm font-medium ${
                      ch.completed
                        ? 'text-zinc-400 line-through'
                        : 'text-zinc-100'
                    }`}
                  >
                    {ch.title}
                  </div>
                  <p className="text-xs text-zinc-400">{ch.keyTakeaways}</p>
                </div>
              </div>
              <div className="lg:col-span-5">
                <input
                  type="text"
                  value={ch.notes}
                  onChange={(e) =>
                    onUpdateDdiaChapter(ch.id, { notes: e.target.value })
                  }
                  placeholder="Chapter summary & interview takeaways..."
                  className="w-full px-3 py-1.5 rounded-lg border border-zinc-800 bg-zinc-950/80 text-xs text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-indigo-500/40"
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
