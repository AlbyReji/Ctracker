import {
  DayStatus,
  LeetCodeDifficulty,
  LeetCodeStatus,
  BackendPriority,
  BackendStatus,
  DesignStatus,
  StarStatus,
  PythonBasicStatus,
} from '../types';

export function DifficultyBadge({ difficulty }: { difficulty: LeetCodeDifficulty }) {
  const styles: Record<LeetCodeDifficulty, string> = {
    Easy: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
    Medium: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
    Hard: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
  };
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium border ${styles[difficulty]}`}
    >
      {difficulty}
    </span>
  );
}

export function PriorityBadge({ priority }: { priority: BackendPriority }) {
  const styles: Record<BackendPriority, string> = {
    High: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
    Medium: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
    Low: 'bg-zinc-500/15 text-zinc-400 border-zinc-500/30',
  };
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium border ${styles[priority]}`}
    >
      {priority}
    </span>
  );
}

export const dayStatusSelectStyles: Record<DayStatus, string> = {
  'Not Started': 'bg-zinc-900 text-zinc-300 border-zinc-700',
  'In Progress': 'bg-sky-500/15 text-sky-300 border-sky-500/40',
  Completed: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
  Skipped: 'bg-zinc-800/80 text-zinc-400 border-zinc-700',
};

export const lcStatusSelectStyles: Record<LeetCodeStatus, string> = {
  'Not Started': 'bg-zinc-900 text-zinc-300 border-zinc-700',
  'Solved Independently': 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
  'Solved with Hint': 'bg-sky-500/15 text-sky-300 border-sky-500/40',
  'Needs Revision': 'bg-amber-500/15 text-amber-300 border-amber-500/40',
};

export const backendStatusSelectStyles: Record<BackendStatus, string> = {
  'Not Started': 'bg-zinc-900 text-zinc-300 border-zinc-700',
  'In Progress': 'bg-sky-500/15 text-sky-300 border-sky-500/40',
  'Needs Review': 'bg-amber-500/15 text-amber-300 border-amber-500/40',
  Mastered: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
};

export const designStatusSelectStyles: Record<DesignStatus, string> = {
  'Not Started': 'bg-zinc-900 text-zinc-300 border-zinc-700',
  Outlined: 'bg-sky-500/15 text-sky-300 border-sky-500/40',
  Practiced: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/40',
  Confident: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
};

export const starStatusSelectStyles: Record<StarStatus, string> = {
  'Not Started': 'bg-zinc-900 text-zinc-300 border-zinc-700',
  Drafted: 'bg-sky-500/15 text-sky-300 border-sky-500/40',
  Rehearsed: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
};

export const pythonBasicStatusSelectStyles: Record<PythonBasicStatus, string> = {
  'Not Started': 'bg-zinc-900 text-zinc-300 border-zinc-700',
  Practiced: 'bg-sky-500/15 text-sky-300 border-sky-500/40',
  Mastered: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
};

export const dayRowTintStyles: Record<DayStatus, string> = {
  'Not Started': 'hover:bg-zinc-900/90 border-l-4 border-l-transparent',
  'In Progress': 'bg-sky-500/10 hover:bg-sky-500/15 border-l-4 border-l-sky-500',
  Completed: 'bg-emerald-500/10 hover:bg-emerald-500/15 border-l-4 border-l-emerald-500',
  Skipped: 'bg-zinc-800/40 opacity-75 hover:opacity-90 border-l-4 border-l-zinc-500',
};

export const lcRowTintStyles: Record<LeetCodeStatus, string> = {
  'Not Started': 'hover:bg-zinc-900/90 border-l-4 border-l-transparent',
  'Solved Independently': 'bg-emerald-500/10 hover:bg-emerald-500/15 border-l-4 border-l-emerald-500',
  'Solved with Hint': 'bg-sky-500/10 hover:bg-sky-500/15 border-l-4 border-l-sky-500',
  'Needs Revision': 'bg-amber-500/10 hover:bg-amber-500/15 border-l-4 border-l-amber-500',
};

export const backendRowTintStyles: Record<BackendStatus, string> = {
  'Not Started': 'hover:bg-zinc-900/90 border-l-4 border-l-transparent',
  'In Progress': 'bg-sky-500/10 hover:bg-sky-500/15 border-l-4 border-l-sky-500',
  'Needs Review': 'bg-amber-500/10 hover:bg-amber-500/15 border-l-4 border-l-amber-500',
  Mastered: 'bg-emerald-500/10 hover:bg-emerald-500/15 border-l-4 border-l-emerald-500',
};

export const drillCardTintStyles: Record<PythonBasicStatus, string> = {
  'Not Started': 'bg-zinc-900/70 border-zinc-800',
  Practiced: 'bg-sky-500/10 border-sky-500/40',
  Mastered: 'bg-emerald-500/10 border-emerald-500/40',
};
