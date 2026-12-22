import { CodingProblem, ProblemCategory, ProblemTestCase } from '../../types';

export interface ProblemSpec {
  id: string;
  number: number;
  title: string;
  category: ProblemCategory;
  difficulty: 'Beginner' | 'Intermediate';
  relatedTopicIds: string[];
  description: string;
  inputFormat: string;
  expectedOutputFormat: string;
  testCases: ProblemTestCase[];
  starterCode: string;
  hints: string[];
  solution: string;
  logicalExplanation: string[];
  alternativeApproaches?: string[];
  timeComplexity: string;
  spaceComplexity: string;
}

export function makeProblem(spec: ProblemSpec): CodingProblem {
  return {
    id: spec.id,
    number: spec.number,
    title: spec.title,
    category: spec.category,
    difficulty: spec.difficulty,
    relatedTopicIds: spec.relatedTopicIds,
    description: spec.description,
    inputFormat: spec.inputFormat,
    expectedOutputFormat: spec.expectedOutputFormat,
    examples: spec.testCases.slice(0, 2).map((tc) => ({
      input: tc.input,
      output: tc.expectedOutput,
    })),
    constraints: ['Standard Python 3 input/output', 'Handle edge cases cleanly'],
    testCases: spec.testCases,
    starterCode: spec.starterCode,
    hints: spec.hints,
    solution: spec.solution,
    logicalExplanation: spec.logicalExplanation,
    alternativeApproaches: spec.alternativeApproaches,
    timeComplexity: spec.timeComplexity,
    spaceComplexity: spec.spaceComplexity,
    pyodideSupported: true,
  };
}
