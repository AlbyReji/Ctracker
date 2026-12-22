import { CodingProblem, ProblemCategory } from '../../types';
import { CODING_PROBLEMS_PART1 } from './part1';
import { CODING_PROBLEMS_PART2 } from './part2';
import { CODING_PROBLEMS_PART3 } from './part3';

export const PROBLEM_CATEGORIES: ProblemCategory[] = [
  'Conditions and arithmetic',
  'Loops and number programs',
  'Pattern programming',
  'Strings',
  'Lists and arrays',
  'Dictionaries and sets',
  'Functions and recursion',
  'Class-based programming',
];

export const ALL_CODING_PROBLEMS: CodingProblem[] = [
  ...CODING_PROBLEMS_PART1,
  ...CODING_PROBLEMS_PART2,
  ...CODING_PROBLEMS_PART3,
];

export const CODING_PROBLEM_BY_ID: Record<string, CodingProblem> = Object.fromEntries(
  ALL_CODING_PROBLEMS.map((p) => [p.id, p])
);
