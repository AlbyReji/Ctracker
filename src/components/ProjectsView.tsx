import { useState, useMemo } from 'react';
import {
  CheckSquare,
  Square,
  Lightbulb,
  FolderGit2,
  Clock,
  Terminal,
} from 'lucide-react';
import {
  DifficultyLevel,
  LearningStatus,
  ProjectProgressRecord,
} from '../types';
import { LEARNING_PROJECTS } from '../data/projectsData';
import { LevelBadge, learningStatusStyles } from './LearningStatusBadge';

interface ProjectsViewProps {
  projectProgress: Record<string, ProjectProgressRecord>;
  onUpdateProjectProgress: (
    projectId: string,
    patch: Partial<ProjectProgressRecord>,
    title?: string
  ) => void;
}

const DEFAULT_PROJ_PROG: ProjectProgressRecord = {
  status: 'Not Started',
  completedMilestoneIds: [],
  notes: '',
  repoUrl: '',
};

export function ProjectsView({
  projectProgress,
  onUpdateProjectProgress,
}: ProjectsViewProps) {
  const [levelFilter, setLevelFilter] = useState<DifficultyLevel | 'all'>('all');
  const [selectedId, setSelectedId] = useState<string>(LEARNING_PROJECTS[0].id);
  const [showHints, setShowHints] = useState(false);

  const filtered = useMemo(
    () =>
      levelFilter === 'all'
        ? LEARNING_PROJECTS
        : LEARNING_PROJECTS.filter((p) => p.level === levelFilter),
    [levelFilter]
  );

  const active =
    LEARNING_PROJECTS.find((p) => p.id === selectedId) ?? LEARNING_PROJECTS[0];
  const prog = projectProgress[active.id] ?? DEFAULT_PROJ_PROG;

  const toggleMilestone = (mid: string) => {
    const exists = prog.completedMilestoneIds.includes(mid);
    const nextIds = exists
      ? prog.completedMilestoneIds.filter((x) => x !== mid)
      : [...prog.completedMilestoneIds, mid];
    const nextStatus: LearningStatus =
      nextIds.length === active.milestones.length
        ? 'Completed'
        : nextIds.length > 0
        ? 'In Progress'
        : prog.status;
    onUpdateProjectProgress(
      active.id,
      { completedMilestoneIds: nextIds, status: nextStatus },
      active.title
    );
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-zinc-100">
            Project-Based Learning ({LEARNING_PROJECTS.length} Projects)
          </h2>
          <p className="text-xs text-zinc-400">
            Implement independently in your local VS Code environment — hints stay hidden by default
          </p>
        </div>
        <div className="flex gap-1.5">
          {(['all', 'Beginner', 'Intermediate', 'Advanced'] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setLevelFilter(lvl)}
              className={`px-3 py-1 rounded-lg text-xs border cursor-pointer ${
                levelFilter === lvl
                  ? 'bg-indigo-600 text-white border-indigo-500'
                  : 'bg-zinc-950 text-zinc-400 border-zinc-800'
              }`}
            >
              {lvl === 'all' ? 'All (17)' : lvl}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Project List */}
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 divide-y divide-zinc-800/70 max-h-[680px] overflow-y-auto">
          {filtered.map((proj) => {
            const p = projectProgress[proj.id] ?? DEFAULT_PROJ_PROG;
            const pct = Math.round(
              (p.completedMilestoneIds.length / proj.milestones.length) * 100
            );
            return (
              <button
                key={proj.id}
                type="button"
                onClick={() => {
                  setSelectedId(proj.id);
                  setShowHints(false);
                }}
                className={`w-full px-3.5 py-3 text-left transition-colors cursor-pointer ${
                  proj.id === active.id ? 'bg-indigo-500/15' : 'hover:bg-zinc-900/90'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-zinc-100 truncate">
                    {proj.title}
                  </span>
                  <LevelBadge level={proj.level} />
                </div>
                <div className="flex items-center justify-between text-[11px] text-zinc-400 mt-1.5">
                  <span>{p.status}</span>
                  <span className="font-mono">{pct}%</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Project Detail */}
        <div className="lg:col-span-2 rounded-xl border border-zinc-800 bg-zinc-900/70 p-5 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-xs text-zinc-400">
                <LevelBadge level={active.level} />
                <span className="font-mono flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" /> ~{active.estimatedHours}h
                </span>
              </div>
              <h3 className="text-lg font-bold text-zinc-100 mt-1">{active.title}</h3>
            </div>

            <select
              value={prog.status}
              onChange={(e) =>
                onUpdateProjectProgress(
                  active.id,
                  { status: e.target.value as LearningStatus },
                  active.title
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

          {active.isLocalBackendAssignment && (
            <div className="rounded-lg border border-sky-500/30 bg-sky-500/10 p-3 text-xs text-sky-200 flex items-start gap-2">
              <Terminal className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
              <span>
                Local Development Assignment: Build and test this project in your local Python environment (VS Code / Docker / pytest).
              </span>
            </div>
          )}

          <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
            {active.description}
          </p>

          <div className="flex flex-wrap gap-1.5">
            {active.requiredConcepts.map((c) => (
              <span
                key={c}
                className="px-2 py-0.5 rounded bg-zinc-800 text-zinc-300 text-[11px]"
              >
                {c}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="rounded-lg border border-zinc-800 bg-zinc-950/60 p-3 space-y-1.5">
              <div className="font-semibold text-zinc-200">Functional Requirements</div>
              <ul className="list-disc list-inside text-zinc-300 space-y-1">
                {active.functionalRequirements.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-lg border border-zinc-800 bg-zinc-950/60 p-3 space-y-1.5">
              <div className="font-semibold text-zinc-200">Acceptance Criteria</div>
              <ul className="list-disc list-inside text-zinc-300 space-y-1">
                {active.acceptanceCriteria.map((a, i) => (
                  <li key={i}>{a}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Implementation Milestones */}
          <div className="space-y-2">
            <div className="text-xs font-semibold text-zinc-200">
              Implementation Milestones ({prog.completedMilestoneIds.length}/{active.milestones.length})
            </div>
            <div className="space-y-1.5">
              {active.milestones.map((m) => {
                const checked = prog.completedMilestoneIds.includes(m.id);
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => toggleMilestone(m.id)}
                    className="w-full flex items-start gap-2.5 p-2.5 rounded-lg border border-zinc-800 bg-zinc-950/50 hover:bg-zinc-900 text-left cursor-pointer"
                  >
                    {checked ? (
                      <CheckSquare className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <Square className="w-4 h-4 text-zinc-500 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <div className={`text-xs font-medium ${checked ? 'line-through text-zinc-500' : 'text-zinc-200'}`}>
                        {m.title}
                      </div>
                      <div className="text-[11px] text-zinc-400">{m.description}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Optional Hints */}
          <div>
            <button
              type="button"
              onClick={() => setShowHints((h) => !h)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-amber-500/40 bg-amber-500/10 text-amber-300 cursor-pointer"
            >
              <Lightbulb className="w-3.5 h-3.5" />
              {showHints ? 'Hide Architecture Hints' : 'Show Architecture Hints'}
            </button>
            {showHints && (
              <div className="mt-2 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200 space-y-1">
                {active.hints.map((h, i) => (
                  <div key={i}>• {h}</div>
                ))}
              </div>
            )}
          </div>

          {/* Repo URL & Notes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs text-zinc-400 flex items-center gap-1.5">
                <FolderGit2 className="w-3.5 h-3.5" /> Optional Repository URL
              </label>
              <input
                type="url"
                value={prog.repoUrl}
                onChange={(e) =>
                  onUpdateProjectProgress(active.id, { repoUrl: e.target.value })
                }
                placeholder="https://github.com/..."
                className="w-full px-3 py-1.5 rounded-lg border border-zinc-800 bg-zinc-950 text-xs text-zinc-100"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-zinc-400">Implementation Notes</label>
              <input
                type="text"
                value={prog.notes}
                onChange={(e) =>
                  onUpdateProjectProgress(active.id, { notes: e.target.value })
                }
                placeholder="Design choices, libraries used, lessons..."
                className="w-full px-3 py-1.5 rounded-lg border border-zinc-800 bg-zinc-950 text-xs text-zinc-100"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
