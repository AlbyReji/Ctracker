import { useState, useMemo } from 'react';
import {
  Search,
  ChevronDown,
  ChevronRight,
  CheckCircle2,
  Circle,
  Bookmark,
  Clock,
  BookOpen,
  RotateCw,
} from 'lucide-react';
import {
  DifficultyLevel,
  LearningStatus,
  TopicProgressRecord,
  PersonalNote,
} from '../types';
import { CURRICULUM_MODULES, TOPIC_BY_ID } from '../data/curriculum';
import { LevelBadge, learningStatusStyles } from './LearningStatusBadge';
import { TopicDetailView } from './TopicDetailView';

interface PythonRoadmapViewProps {
  topicProgress: Record<string, TopicProgressRecord>;
  notes: PersonalNote[];
  selectedTopicId: string | null;
  onSelectTopic: (topicId: string | null) => void;
  onUpdateTopicProgress: (
    topicId: string,
    patch: Partial<TopicProgressRecord>,
    title?: string
  ) => void;
  onAddNote: (note: Omit<PersonalNote, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onUpdateNote: (id: string, patch: Partial<PersonalNote>) => void;
}

const DEFAULT_PROGRESS: TopicProgressRecord = {
  status: 'Not Started',
  bookmarked: false,
  confidence: 3,
  timeSpentMins: 0,
};

export function PythonRoadmapView({
  topicProgress,
  notes,
  selectedTopicId,
  onSelectTopic,
  onUpdateTopicProgress,
  onAddNote,
  onUpdateNote,
}: PythonRoadmapViewProps) {
  const [search, setSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState<DifficultyLevel | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<LearningStatus | 'all'>('all');
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);
  const [openModules, setOpenModules] = useState<Record<string, boolean>>({
    'py-m01': true,
    'py-m02': true,
  });

  const levelStats = useMemo(() => {
    const levels: DifficultyLevel[] = ['Beginner', 'Intermediate', 'Advanced'];
    return levels.map((lvl) => {
      const topics = CURRICULUM_MODULES.filter((m) => m.level === lvl).flatMap(
        (m) => m.topics
      );
      const completed = topics.filter(
        (t) => topicProgress[t.id]?.status === 'Completed'
      ).length;
      const pct = topics.length > 0 ? Math.round((completed / topics.length) * 100) : 0;
      return { level: lvl, total: topics.length, completed, pct };
    });
  }, [topicProgress]);

  const filteredModules = useMemo(() => {
    const q = search.trim().toLowerCase();
    return CURRICULUM_MODULES.map((mod) => {
      if (levelFilter !== 'all' && mod.level !== levelFilter) return null;
      const matchingTopics = mod.topics.filter((t) => {
        const prog = topicProgress[t.id] ?? DEFAULT_PROGRESS;
        if (statusFilter !== 'all' && prog.status !== statusFilter) return false;
        if (bookmarkedOnly && !prog.bookmarked) return false;
        if (!q) return true;
        return (
          t.title.toLowerCase().includes(q) ||
          mod.title.toLowerCase().includes(q) ||
          t.simpleExplanation.toLowerCase().includes(q)
        );
      });
      if (matchingTopics.length === 0) return null;
      return { ...mod, topics: matchingTopics };
    }).filter((m): m is NonNullable<typeof m> => m !== null);
  }, [search, levelFilter, statusFilter, bookmarkedOnly, topicProgress]);

  if (selectedTopicId && TOPIC_BY_ID[selectedTopicId]) {
    const topic = TOPIC_BY_ID[selectedTopicId];
    return (
      <TopicDetailView
        topic={topic}
        progress={topicProgress[topic.id] ?? DEFAULT_PROGRESS}
        notes={notes}
        onBack={() => onSelectTopic(null)}
        onSelectTopic={(id) => onSelectTopic(id)}
        onUpdateProgress={onUpdateTopicProgress}
        onAddNote={onAddNote}
        onUpdateNote={onUpdateNote}
      />
    );
  }

  const isFiltering =
    search.trim() !== '' ||
    levelFilter !== 'all' ||
    statusFilter !== 'all' ||
    bookmarkedOnly;

  return (
    <div className="space-y-4">
      {/* Level Progress Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {levelStats.map((stat) => {
          const active = levelFilter === stat.level;
          return (
            <button
              key={stat.level}
              type="button"
              onClick={() => setLevelFilter(active ? 'all' : stat.level)}
              className={`rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                active
                  ? 'bg-indigo-500/15 border-indigo-500/50'
                  : 'bg-zinc-900/70 border-zinc-800 hover:border-zinc-700'
              }`}
            >
              <div className="flex items-center justify-between text-xs">
                <LevelBadge level={stat.level} />
                <span className="font-mono text-zinc-300 font-semibold">
                  {stat.completed}/{stat.total} ({stat.pct}%)
                </span>
              </div>
              <div className="h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden mt-3">
                <div
                  className="h-full bg-indigo-500 transition-all duration-300"
                  style={{ width: `${stat.pct}%` }}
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
              placeholder="Search 25 modules & topics (decorators, GIL, asyncio, dicts)..."
              className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-zinc-800 bg-zinc-950 text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            />
          </div>

          <select
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value as DifficultyLevel | 'all')}
            className="px-2.5 py-1.5 rounded-lg border border-zinc-800 bg-zinc-950 text-xs text-zinc-200 cursor-pointer"
          >
            <option value="all">All Levels</option>
            <option value="Beginner">Beginner (M1–14)</option>
            <option value="Intermediate">Intermediate (M15–21)</option>
            <option value="Advanced">Advanced (M22–25)</option>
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
                : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:text-zinc-200'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" /> Bookmarked
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            const allOpen = CURRICULUM_MODULES.every((m) => openModules[m.id]);
            const next: Record<string, boolean> = {};
            CURRICULUM_MODULES.forEach((m) => {
              next[m.id] = !allOpen;
            });
            setOpenModules(next);
          }}
          className="px-3 py-1.5 rounded-lg border border-zinc-800 bg-zinc-950 text-xs text-zinc-300 hover:bg-zinc-800 cursor-pointer shrink-0"
        >
          Toggle Expand All
        </button>
      </div>

      {/* Empty State */}
      {filteredModules.length === 0 ? (
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-8 text-center space-y-2">
          <p className="text-sm font-medium text-zinc-200">No matching topics found</p>
          <p className="text-xs text-zinc-400">
            Try clearing your search or status/level filters.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredModules.map((mod) => {
            const fullMod = CURRICULUM_MODULES.find((m) => m.id === mod.id)!;
            const completedCount = fullMod.topics.filter(
              (t) => topicProgress[t.id]?.status === 'Completed'
            ).length;
            const pct = Math.round((completedCount / fullMod.topics.length) * 100);
            const isOpen = isFiltering ? true : Boolean(openModules[mod.id]);

            return (
              <div
                key={mod.id}
                className="rounded-xl border border-zinc-800 bg-zinc-900/60 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() =>
                    setOpenModules((p) => ({ ...p, [mod.id]: !p[mod.id] }))
                  }
                  className="w-full px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-zinc-900/90 hover:bg-zinc-800/60 transition-colors cursor-pointer text-left"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {isOpen ? (
                      <ChevronDown className="w-4 h-4 text-zinc-400 shrink-0" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-zinc-400 shrink-0" />
                    )}
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-mono text-indigo-400">
                          Module {mod.number}
                        </span>
                        <span className="text-sm font-semibold text-zinc-100 truncate">
                          {mod.title}
                        </span>
                        <LevelBadge level={mod.level} />
                      </div>
                      <p className="text-xs text-zinc-400 mt-0.5 line-clamp-1">
                        {mod.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0 pl-6 sm:pl-0">
                    <span className="text-xs font-mono text-zinc-400">
                      {completedCount}/{fullMod.topics.length}
                    </span>
                    <div className="w-24 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all ${
                          pct === 100 ? 'bg-emerald-500' : 'bg-indigo-500'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </button>

                {isOpen && (
                  <div className="divide-y divide-zinc-800/70 border-t border-zinc-800">
                    {mod.topics.map((topic) => {
                      const prog = topicProgress[topic.id] ?? DEFAULT_PROGRESS;
                      const isDone = prog.status === 'Completed';
                      return (
                        <div
                          key={topic.id}
                          className="px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-zinc-900/90 transition-colors"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateTopicProgress(
                                  topic.id,
                                  { status: isDone ? 'Not Started' : 'Completed' },
                                  topic.title
                                )
                              }
                              className="shrink-0 text-zinc-400 hover:text-emerald-400 cursor-pointer"
                              title={isDone ? 'Mark as Not Started' : 'Mark as Completed'}
                            >
                              {isDone ? (
                                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                              ) : prog.status === 'Needs Revision' ? (
                                <RotateCw className="w-4 h-4 text-amber-400" />
                              ) : (
                                <Circle className="w-4 h-4" />
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={() => onSelectTopic(topic.id)}
                              className="text-left min-w-0 group cursor-pointer"
                            >
                              <div className="text-xs sm:text-sm font-medium text-zinc-100 group-hover:text-indigo-300 transition-colors truncate">
                                {topic.title}
                              </div>
                              <div className="text-[11px] text-zinc-400 truncate">
                                {topic.simpleExplanation}
                              </div>
                            </button>
                          </div>

                          <div className="flex items-center gap-2 shrink-0 pl-7 sm:pl-0">
                            <span className="text-[11px] font-mono text-zinc-500 flex items-center gap-1">
                              <Clock className="w-3 h-3" /> {topic.estimatedMins}m
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateTopicProgress(topic.id, {
                                  bookmarked: !prog.bookmarked,
                                })
                              }
                              className={`p-1 rounded cursor-pointer ${
                                prog.bookmarked
                                  ? 'text-amber-400'
                                  : 'text-zinc-600 hover:text-zinc-300'
                              }`}
                              title="Toggle Bookmark"
                            >
                              <Bookmark className="w-3.5 h-3.5" />
                            </button>
                            <select
                              value={prog.status}
                              onChange={(e) =>
                                onUpdateTopicProgress(
                                  topic.id,
                                  { status: e.target.value as LearningStatus },
                                  topic.title
                                )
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
                            <button
                              type="button"
                              onClick={() => onSelectTopic(topic.id)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 hover:bg-indigo-500/25 cursor-pointer"
                            >
                              <BookOpen className="w-3 h-3" /> Study
                            </button>
                          </div>
                        </div>
                      );
                    })}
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
