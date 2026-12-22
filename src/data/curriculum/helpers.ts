import {
  CurriculumTopic,
  DifficultyLevel,
  CodeExample,
  DryRunStep,
  TopicInterviewQA,
  TopicExercise,
  TopicResourceLink,
} from '../../types';

export const PRIMARY_RESOURCES = {
  cs50: 'https://cs50.harvard.edu/python/',
  programiz: 'https://www.programiz.com/python-programming',
  docs: 'https://docs.python.org/3/tutorial/',
  hackerrank: 'https://www.hackerrank.com/domains/python',
  codingbat: 'https://codingbat.com/python',
  neetcode: 'https://neetcode.io/roadmap',
} as const;

export interface TopicInput {
  id: string;
  moduleId: string;
  title: string;
  level: DifficultyLevel;
  estimatedMins?: number;
  prerequisites?: string[];
  whyImportant: string;
  simpleExplanation: string;
  detailedExplanation: string;
  syntax: string;
  examples: CodeExample[];
  dryRun?: DryRunStep[];
  realWorldUseCases: string[];
  backendUseCases?: string[];
  commonMistakes: string[];
  bestPractices: string[];
  interviewQA: TopicInterviewQA[];
  exercises: TopicExercise[];
  resources?: TopicResourceLink[];
  pyodideSupported?: boolean;
}

export function createTopic(input: TopicInput): CurriculumTopic {
  const defaultResources: TopicResourceLink[] =
    input.resources ?? [
      {
        label: 'Official Python Tutorial',
        url: PRIMARY_RESOURCES.docs,
        kind: 'docs',
      },
      {
        label: 'CS50 Python Video Lectures',
        url: PRIMARY_RESOURCES.cs50,
        kind: 'video',
      },
      {
        label: 'Programiz Python Guide',
        url: PRIMARY_RESOURCES.programiz,
        kind: 'tutorial',
      },
    ];

  return {
    id: input.id,
    moduleId: input.moduleId,
    title: input.title,
    level: input.level,
    estimatedMins: input.estimatedMins ?? (input.level === 'Beginner' ? 20 : input.level === 'Intermediate' ? 30 : 40),
    prerequisites: input.prerequisites ?? [],
    whyImportant: input.whyImportant,
    simpleExplanation: input.simpleExplanation,
    detailedExplanation: input.detailedExplanation,
    syntax: input.syntax,
    examples: input.examples,
    dryRun: input.dryRun,
    realWorldUseCases: input.realWorldUseCases,
    backendUseCases: input.backendUseCases,
    commonMistakes: input.commonMistakes,
    bestPractices: input.bestPractices,
    interviewQA: input.interviewQA,
    exercises: input.exercises,
    resources: defaultResources,
    pyodideSupported: input.pyodideSupported ?? true,
  };
}
