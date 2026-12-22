import { useState, useMemo } from 'react';
import {
  CheckCircle2,
  Circle,
  Bookmark,
  Play,
  RotateCcw,
  Code2,
} from 'lucide-react';
import {
  DsaTopic,
  DsaProgressRecord,
  LearningStatus,
} from '../types';
import { DSA_TOPICS } from '../data/dsaData';
import { LevelBadge, learningStatusStyles } from './LearningStatusBadge';

interface DsaRoadmapViewProps {
  dsaProgress: Record<string, DsaProgressRecord>;
  onUpdateDsaProgress: (id: string, patch: Partial<DsaProgressRecord>, title?: string) => void;
  onOpenProblem: (problemId: string) => void;
}

const DEFAULT_DSA_PROG: DsaProgressRecord = {
  status: 'Not Started',
  bookmarked: false,
  notes: '',
  confidence: 3,
};

function InteractiveDsaVisualizer({ type }: { type?: DsaTopic['visualizationType'] }) {
  const [arr, setArr] = useState([28, 12, 42, 7, 19, 35]);
  const [stepIdx, setStepIdx] = useState(0);
  const [bsTarget] = useState(19);
  const sortedArr = [7, 12, 19, 28, 35, 42];
  const [bsRange, setBsRange] = useState<[number, number]>([0, 5]);
  const [stackItems, setStackItems] = useState<number[]>([10, 20]);

  if (!type) return null;

  if (type === 'sorting') {
    const stepBubble = () => {
      const next = [...arr];
      let swapped = false;
      for (let i = 0; i < next.length - 1; i++) {
        if (next[i] > next[i + 1]) {
          [next[i], next[i + 1]] = [next[i + 1], next[i]];
          swapped = true;
          break;
        }
      }
      if (swapped) {
        setArr(next);
        setStepIdx((s) => s + 1);
      }
    };
    return (
      <div className="rounded-lg border border-zinc-800 bg-zinc-950/70 p-3 space-y-2.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-indigo-300">Interactive Comparison Sort Step</span>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={stepBubble}
              className="inline-flex items-center gap-1 px-2 py-1 rounded bg-indigo-600 text-white text-[11px] cursor-pointer"
            >
              <Play className="w-3 h-3" /> Step ({stepIdx})
            </button>
            <button
              type="button"
              onClick={() => {
                setArr([28, 12, 42, 7, 19, 35]);
                setStepIdx(0);
              }}
              className="inline-flex items-center gap-1 px-2 py-1 rounded bg-zinc-800 text-zinc-300 text-[11px] cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" /> Reset
            </button>
          </div>
        </div>
        <div className="flex items-end gap-2 h-20 pt-2">
          {arr.map((val, i) => (
            <div key={i} className="flex-1 flex flex-col items-center gap-1">
              <div
                className="w-full bg-indigo-500/70 rounded-t transition-all duration-200"
                style={{ height: `${Math.max(14, val * 1.4)}px` }}
              />
              <span className="font-mono text-[11px] text-zinc-300">{val}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (type === 'binary-search') {
    const [lo, hi] = bsRange;
    const mid = Math.floor((lo + hi) / 2);
    const stepBs = () => {
      if (lo > hi || sortedArr[mid] === bsTarget) return;
      if (sortedArr[mid] < bsTarget) setBsRange([mid + 1, hi]);
      else setBsRange([lo, mid - 1]);
    };
    return (
      <div className="rounded-lg border border-zinc-800 bg-zinc-950/70 p-3 space-y-2.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-indigo-300">
            Binary Search (target = {bsTarget}) • lo={lo}, mid={mid}, hi={hi}
          </span>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={stepBs}
              className="px-2 py-1 rounded bg-indigo-600 text-white text-[11px] cursor-pointer"
            >
              Step
            </button>
            <button
              type="button"
              onClick={() => setBsRange([0, 5])}
              className="px-2 py-1 rounded bg-zinc-800 text-zinc-300 text-[11px] cursor-pointer"
            >
              Reset
            </button>
          </div>
        </div>
        <div className="grid grid-cols-6 gap-1.5">
          {sortedArr.map((v, idx) => {
            const inRange = idx >= lo && idx <= hi;
            const isMid = idx === mid;
            return (
              <div
                key={idx}
                className={`p-2 rounded text-center font-mono text-xs border ${
                  isMid && v === bsTarget
                    ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                    : isMid
                    ? 'bg-indigo-500/20 border-indigo-500 text-indigo-200'
                    : inRange
                    ? 'bg-zinc-900 border-zinc-700 text-zinc-200'
                    : 'bg-zinc-950 border-zinc-800/60 text-zinc-600'
                }`}
              >
                {v}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (type === 'stack-queue') {
    return (
      <div className="rounded-lg border border-zinc-800 bg-zinc-950/70 p-3 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-indigo-300">Interactive Stack / Deque</span>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => setStackItems((s) => [...s, (s[s.length - 1] ?? 0) + 10])}
              className="px-2 py-1 rounded bg-indigo-600 text-white text-[11px] cursor-pointer"
            >
              Push
            </button>
            <button
              type="button"
              onClick={() => setStackItems((s) => s.slice(0, -1))}
              className="px-2 py-1 rounded bg-zinc-800 text-zinc-200 text-[11px] cursor-pointer"
            >
              Pop End
            </button>
            <button
              type="button"
              onClick={() => setStackItems((s) => s.slice(1))}
              className="px-2 py-1 rounded bg-zinc-800 text-zinc-200 text-[11px] cursor-pointer"
            >
              Pop Left
            </button>
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {stackItems.length === 0 ? (
            <span className="text-xs text-zinc-500">Empty</span>
          ) : (
            stackItems.map((x, i) => (
              <span
                key={i}
                className="px-2.5 py-1 rounded bg-indigo-500/20 border border-indigo-500/40 font-mono text-xs text-indigo-200"
              >
                {x}
              </span>
            ))
          )}
        </div>
      </div>
    );
  }

  return null;
}

export function DsaRoadmapView({
  dsaProgress,
  onUpdateDsaProgress,
  onOpenProblem,
}: DsaRoadmapViewProps) {
  const [groupFilter, setGroupFilter] = useState<string>('all');
  const [selectedId, setSelectedId] = useState<string>(DSA_TOPICS[0].id);

  const groups = useMemo(
    () => Array.from(new Set(DSA_TOPICS.map((d) => d.group))),
    []
  );

  const filtered = useMemo(
    () =>
      groupFilter === 'all'
        ? DSA_TOPICS
        : DSA_TOPICS.filter((d) => d.group === groupFilter),
    [groupFilter]
  );

  const completedCount = useMemo(
    () => DSA_TOPICS.filter((d) => dsaProgress[d.id]?.status === 'Completed').length,
    [dsaProgress]
  );

  const active = DSA_TOPICS.find((d) => d.id === selectedId) ?? DSA_TOPICS[0];
  const activeProg = dsaProgress[active.id] ?? DEFAULT_DSA_PROG;

  return (
    <div className="space-y-4">
      {/* Header Progress */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-zinc-100">
            Data Structures & Algorithms Roadmap ({completedCount}/{DSA_TOPICS.length} Completed)
          </h2>
          <p className="text-xs text-zinc-400">
            29 foundational topics from Big O to Dynamic Programming with Python implementations
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setGroupFilter('all')}
            className={`px-2.5 py-1 rounded-lg text-xs border cursor-pointer ${
              groupFilter === 'all'
                ? 'bg-indigo-600 text-white border-indigo-500'
                : 'bg-zinc-950 text-zinc-400 border-zinc-800'
            }`}
          >
            All (29)
          </button>
          {groups.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGroupFilter(g)}
              className={`px-2.5 py-1 rounded-lg text-xs border cursor-pointer ${
                groupFilter === g
                  ? 'bg-indigo-600 text-white border-indigo-500'
                  : 'bg-zinc-950 text-zinc-400 border-zinc-800'
              }`}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      {/* Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left List */}
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 divide-y divide-zinc-800/70 max-h-[680px] overflow-y-auto">
          {filtered.map((item) => {
            const prog = dsaProgress[item.id] ?? DEFAULT_DSA_PROG;
            const isSelected = item.id === active.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedId(item.id)}
                className={`w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left transition-colors cursor-pointer ${
                  isSelected ? 'bg-indigo-500/15' : 'hover:bg-zinc-900/90'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {prog.status === 'Completed' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  ) : (
                    <Circle className="w-4 h-4 text-zinc-600 shrink-0" />
                  )}
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-zinc-100 truncate">
                      <span className="font-mono text-zinc-500 mr-1.5">
                        {String(item.order).padStart(2, '0')}.
                      </span>
                      {item.title}
                    </div>
                    <div className="text-[11px] text-zinc-500">{item.group}</div>
                  </div>
                </div>
                <LevelBadge level={item.difficulty} />
              </button>
            );
          })}
        </div>

        {/* Right Detail */}
        <div className="lg:col-span-2 rounded-xl border border-zinc-800 bg-zinc-900/70 p-5 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-xs text-zinc-400">
                <span className="font-mono text-indigo-400">#{active.order}</span>
                <span>{active.group}</span>
                <LevelBadge level={active.difficulty} />
              </div>
              <h3 className="text-lg font-bold text-zinc-100 mt-1">{active.title}</h3>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  onUpdateDsaProgress(active.id, { bookmarked: !activeProg.bookmarked })
                }
                className={`p-1.5 rounded-lg border cursor-pointer ${
                  activeProg.bookmarked
                    ? 'bg-amber-500/15 text-amber-300 border-amber-500/40'
                    : 'bg-zinc-950 text-zinc-400 border-zinc-800'
                }`}
              >
                <Bookmark className="w-4 h-4" />
              </button>

              <select
                value={activeProg.status}
                onChange={(e) =>
                  onUpdateDsaProgress(
                    active.id,
                    { status: e.target.value as LearningStatus },
                    active.title
                  )
                }
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                  learningStatusStyles[activeProg.status]
                }`}
              >
                <option value="Not Started">Not Started</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
                <option value="Needs Revision">Needs Revision</option>
              </select>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
            {active.explanation}
          </p>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-lg border border-zinc-800 bg-zinc-950/60 p-3">
              <span className="text-zinc-400 block">Time Complexity</span>
              <span className="font-mono text-indigo-300 font-semibold">
                {active.timeComplexity}
              </span>
            </div>
            <div className="rounded-lg border border-zinc-800 bg-zinc-950/60 p-3">
              <span className="text-zinc-400 block">Space Complexity</span>
              <span className="font-mono text-emerald-300 font-semibold">
                {active.spaceComplexity}
              </span>
            </div>
          </div>

          <InteractiveDsaVisualizer type={active.visualizationType} />

          <div>
            <div className="text-xs font-semibold text-zinc-300 mb-1.5">
              Python Implementation
            </div>
            <pre className="p-3.5 rounded-lg bg-zinc-950/90 border border-zinc-800 text-xs font-mono text-zinc-100 overflow-x-auto">
              <code>{active.pythonImplementation}</code>
            </pre>
          </div>

          {active.dryRun.length > 0 && (
            <div className="rounded-lg border border-zinc-800 bg-zinc-950/60 p-3 text-xs space-y-1">
              <div className="font-semibold text-zinc-300">Dry-Run Trace</div>
              {active.dryRun.map((d) => (
                <div key={d.step} className="text-zinc-300">
                  <span className="font-mono text-indigo-400">{d.state}</span> — {d.explanation}
                </div>
              ))}
            </div>
          )}

          {active.keyProblems.length > 0 && (
            <div className="space-y-2">
              <div className="text-xs font-semibold text-zinc-300">Practice Problems</div>
              {active.keyProblems.map((kp, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-zinc-800 bg-zinc-950/60 text-xs"
                >
                  <div>
                    <div className="font-medium text-zinc-100">{kp.title}</div>
                    <div className="text-[11px] text-zinc-400">{kp.hint}</div>
                  </div>
                  {kp.linkedProblemId && (
                    <button
                      type="button"
                      onClick={() => onOpenProblem(kp.linkedProblemId!)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-600 text-white text-[11px] font-semibold hover:bg-emerald-500 cursor-pointer shrink-0"
                    >
                      <Code2 className="w-3 h-3" /> Solve
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-400">Personal Notes</label>
            <textarea
              value={activeProg.notes}
              onChange={(e) =>
                onUpdateDsaProgress(active.id, { notes: e.target.value })
              }
              rows={3}
              placeholder="Write pattern triggers, edge cases, or Python tricks..."
              className="w-full px-3 py-2 rounded-lg border border-zinc-800 bg-zinc-950 text-xs text-zinc-100 placeholder:text-zinc-500"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
