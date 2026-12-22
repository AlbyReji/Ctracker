import { CurriculumModule, CurriculumTopic } from '../../types';
import { BEGINNER_MODULES_PART1 } from './beginnerPart1';
import { BEGINNER_MODULES_PART2 } from './beginnerPart2';
import { BEGINNER_MODULES_PART3 } from './beginnerPart3';
import { INTERMEDIATE_MODULES } from './intermediate';
import { ADVANCED_MODULES } from './advanced';

export const CURRICULUM_MODULES: CurriculumModule[] = [
  ...BEGINNER_MODULES_PART1,
  ...BEGINNER_MODULES_PART2,
  ...BEGINNER_MODULES_PART3,
  ...INTERMEDIATE_MODULES,
  ...ADVANCED_MODULES,
];

export const ALL_CURRICULUM_TOPICS: CurriculumTopic[] = CURRICULUM_MODULES.flatMap(
  (m) => m.topics
);

export const TOPIC_BY_ID: Record<string, CurriculumTopic> = Object.fromEntries(
  ALL_CURRICULUM_TOPICS.map((t) => [t.id, t])
);

export const MODULE_BY_ID: Record<string, CurriculumModule> = Object.fromEntries(
  CURRICULUM_MODULES.map((m) => [m.id, m])
);

export function getAdjacentTopics(topicId: string): {
  prev: CurriculumTopic | null;
  next: CurriculumTopic | null;
} {
  const idx = ALL_CURRICULUM_TOPICS.findIndex((t) => t.id === topicId);
  if (idx === -1) return { prev: null, next: null };
  return {
    prev: idx > 0 ? ALL_CURRICULUM_TOPICS[idx - 1] : null,
    next:
      idx < ALL_CURRICULUM_TOPICS.length - 1
        ? ALL_CURRICULUM_TOPICS[idx + 1]
        : null,
  };
}
