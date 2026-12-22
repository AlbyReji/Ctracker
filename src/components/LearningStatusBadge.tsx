import { DifficultyLevel, LearningStatus } from '../types';

export const learningStatusStyles: Record<LearningStatus, string> = {
  'Not Started': 'bg-zinc-900 text-zinc-300 border-zinc-700',
  'In Progress': 'bg-sky-500/15 text-sky-300 border-sky-500/40',
  Completed: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
  'Needs Revision': 'bg-amber-500/15 text-amber-300 border-amber-500/40',
};

export function LevelBadge({ level }: { level: DifficultyLevel }) {
  const styles: Record<DifficultyLevel, string> = {
    Beginner: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
    Intermediate: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
    Advanced: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
  };
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium border ${styles[level]}`}
    >
      {level}
    </span>
  );
}
