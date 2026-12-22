import { useState, useMemo } from 'react';
import { Search, ChevronDown, ChevronRight, CheckCircle2 } from 'lucide-react';
import { BackendTopic, BackendPriority, BackendStatus } from '../types';
import { BACKEND_MODULES } from '../data/backendChecklistData';
import {
  PriorityBadge,
  backendStatusSelectStyles,
  backendRowTintStyles,
} from './StatusBadges';

interface BackendChecklistViewProps {
  topics: BackendTopic[];
  onUpdateTopic: (id: number, patch: Partial<BackendTopic>) => void;
  onJumpToDayOnDashboard: (dayNum: number) => void;
}

export function BackendChecklistView({
  topics,
  onUpdateTopic,
  onJumpToDayOnDashboard,
}: BackendChecklistViewProps) {
  const [search, setSearch] = useState('');
  const [moduleFilter, setModuleFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<BackendPriority | 'all'>(
    'all'
  );
  const [statusFilter, setStatusFilter] = useState<BackendStatus | 'all'>(
    'all'
  );
  const [openModules, setOpenModules] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    BACKEND_MODULES.forEach((m) => {
      init[m] = true;
    });
    return init;
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return topics.filter((t) => {
      if (moduleFilter !== 'all' && t.moduleGroup !== moduleFilter)
        return false;
      if (priorityFilter !== 'all' && t.priority !== priorityFilter)
        return false;
      if (statusFilter !== 'all' && t.status !== statusFilter) return false;
      if (!q) return true;
      return (
        t.subtopic.toLowerCase().includes(q) ||
        t.interviewFocus.toLowerCase().includes(q) ||
        t.module.toLowerCase().includes(q) ||
        t.notes.toLowerCase().includes(q)
      );
    });
  }, [topics, search, moduleFilter, priorityFilter, statusFilter]);

  const isFiltering =
    search.trim() !== '' ||
    moduleFilter !== 'all' ||
    priorityFilter !== 'all' ||
    statusFilter !== 'all';

  return (
    <div className="space-y-4">
      {/* Filter Bar */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search subtopics, interview focus, or notes..."
              className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-zinc-800 bg-zinc-950 text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            />
          </div>

          <select
            value={moduleFilter}
            onChange={(e) => setModuleFilter(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg border border-zinc-800 bg-zinc-950 text-xs text-zinc-200 focus:outline-none cursor-pointer max-w-[240px]"
          >
            <option value="all">All 9 Modules</option>
            {BACKEND_MODULES.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>

          <select
            value={priorityFilter}
            onChange={(e) =>
              setPriorityFilter(e.target.value as BackendPriority | 'all')
            }
            className="px-2.5 py-1.5 rounded-lg border border-zinc-800 bg-zinc-950 text-xs text-zinc-200 focus:outline-none cursor-pointer"
          >
            <option value="all">All Priorities</option>
            <option value="High">High Priority</option>
            <option value="Medium">Medium Priority</option>
            <option value="Low">Low Priority</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as BackendStatus | 'all')
            }
            className="px-2.5 py-1.5 rounded-lg border border-zinc-800 bg-zinc-950 text-xs text-zinc-200 focus:outline-none cursor-pointer"
          >
            <option value="all">All Statuses</option>
            <option value="Not Started">Not Started</option>
            <option value="In Progress">In Progress</option>
            <option value="Needs Review">Needs Review</option>
            <option value="Mastered">Mastered</option>
          </select>
        </div>

        <span className="text-xs font-mono text-zinc-400 shrink-0">
          {filtered.length} / {topics.length} topics
        </span>
      </div>

      {/* 9 Module Groups */}
      <div className="space-y-3">
        {BACKEND_MODULES.map((modGroup) => {
          const allModTopics = topics.filter((t) => t.moduleGroup === modGroup);
          const visibleModTopics = filtered.filter(
            (t) => t.moduleGroup === modGroup
          );

          if (isFiltering && visibleModTopics.length === 0) return null;

          const masteredCount = allModTopics.filter(
            (t) => t.status === 'Mastered'
          ).length;
          const pct =
            allModTopics.length > 0
              ? Math.round((masteredCount / allModTopics.length) * 100)
              : 0;
          const isOpen = isFiltering ? true : openModules[modGroup];

          return (
            <div
              key={modGroup}
              className="rounded-xl border border-zinc-800 bg-zinc-900/60 overflow-hidden"
            >
              <button
                type="button"
                onClick={() =>
                  setOpenModules((prev) => ({
                    ...prev,
                    [modGroup]: !prev[modGroup],
                  }))
                }
                className="w-full px-4 py-3 flex items-center justify-between gap-3 bg-zinc-900/90 hover:bg-zinc-800/60 transition-colors text-left cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  {isOpen ? (
                    <ChevronDown className="w-4 h-4 text-zinc-400 shrink-0" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-zinc-400 shrink-0" />
                  )}
                  <span className="text-sm font-semibold text-zinc-100">
                    {modGroup}
                  </span>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <div className="w-20 sm:w-24 h-1.5 bg-zinc-800 rounded-full overflow-hidden hidden sm:block">
                    <div
                      className="h-full bg-sky-500 transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="text-xs font-mono font-semibold text-zinc-300">
                    {masteredCount}/{allModTopics.length} ({pct}%)
                  </span>
                </div>
              </button>

              {isOpen && (
                <div className="divide-y divide-zinc-800/80 border-t border-zinc-800">
                  {visibleModTopics.map((topic) => (
                    <div
                      key={topic.id}
                      className={`p-4 transition-colors grid grid-cols-1 xl:grid-cols-12 gap-3 items-start ${
                        backendRowTintStyles[topic.status]
                      }`}
                    >
                      {/* Subtopic & Interview Focus */}
                      <div className="xl:col-span-6 flex items-start gap-2.5">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateTopic(topic.id, {
                              status:
                                topic.status === 'Mastered'
                                  ? 'Not Started'
                                  : 'Mastered',
                            })
                          }
                          className={`mt-0.5 shrink-0 transition-colors cursor-pointer ${
                            topic.status === 'Mastered'
                              ? 'text-emerald-400'
                              : 'text-zinc-600 hover:text-zinc-400'
                          }`}
                          title="1-Click Toggle Mastered"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                        </button>
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            {topic.module !== modGroup && (
                              <span className="px-1.5 py-0.5 rounded bg-sky-500/10 border border-sky-500/30 text-[10px] font-medium text-sky-300">
                                {topic.module}
                              </span>
                            )}
                            <span
                              className={`text-sm font-medium ${
                                topic.status === 'Mastered'
                                  ? 'text-zinc-400 line-through'
                                  : 'text-zinc-100'
                              }`}
                            >
                              {topic.subtopic}
                            </span>
                          </div>
                          <p className="text-xs text-zinc-400">
                            {topic.interviewFocus}
                          </p>
                        </div>
                      </div>

                      {/* Assigned Day + Priority + Status */}
                      <div className="xl:col-span-3 flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            onJumpToDayOnDashboard(topic.assignedDay)
                          }
                          className="px-2 py-1 rounded-md bg-zinc-950 border border-zinc-800 text-[11px] font-mono text-indigo-300 hover:border-indigo-500/50 cursor-pointer"
                          title="Jump to this Day in Dashboard"
                        >
                          Day {topic.assignedDay}
                        </button>
                        <PriorityBadge priority={topic.priority} />
                        <select
                          value={topic.status}
                          onChange={(e) =>
                            onUpdateTopic(topic.id, {
                              status: e.target.value as BackendStatus,
                            })
                          }
                          className={`flex-1 min-w-[130px] px-2.5 py-1 rounded-md text-xs font-medium border focus:outline-none cursor-pointer ${
                            backendStatusSelectStyles[topic.status]
                          }`}
                        >
                          <option value="Not Started">Not Started</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Needs Review">Needs Review</option>
                          <option value="Mastered">Mastered</option>
                        </select>
                      </div>

                      {/* Interview Notes */}
                      <div className="xl:col-span-3">
                        <input
                          type="text"
                          value={topic.notes}
                          onChange={(e) =>
                            onUpdateTopic(topic.id, { notes: e.target.value })
                          }
                          placeholder="Interview notes & examples..."
                          className="w-full px-2.5 py-1.5 rounded-lg border border-zinc-800 bg-zinc-950/80 text-xs text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-indigo-500/40"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-8 text-center text-sm text-zinc-400">
          No backend topics match your current filters.
        </div>
      )}
    </div>
  );
}
