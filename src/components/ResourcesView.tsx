import { ExternalLink, Video, BookOpen, Code2, FileText } from 'lucide-react';
import { CURRICULUM_MODULES } from '../data/curriculum';
import { LevelBadge } from './LearningStatusBadge';

const PRIMARY_PLATFORMS = [
  {
    name: 'CS50 Python (Harvard)',
    url: 'https://cs50.harvard.edu/python/',
    kind: 'Video Lectures & Problem Sets',
    description: 'Best structured video course for Python fundamentals, exceptions, unit tests, and OOP.',
    icon: Video,
  },
  {
    name: 'Official Python Tutorial',
    url: 'https://docs.python.org/3/tutorial/',
    kind: 'Official Documentation',
    description: 'Authoritative reference for data structures, modules, classes, and standard library.',
    icon: BookOpen,
  },
  {
    name: 'Programiz Python Guide',
    url: 'https://www.programiz.com/python-programming',
    kind: 'Written Tutorials',
    description: 'Clear beginner-to-intermediate written guides with step-by-step examples.',
    icon: FileText,
  },
  {
    name: 'CodingBat Python',
    url: 'https://codingbat.com/python',
    kind: 'Logic & String/List Drills',
    description: 'Short, focused drills for building fluency in conditionals, loops, strings, and lists.',
    icon: Code2,
  },
  {
    name: 'HackerRank Python Domain',
    url: 'https://www.hackerrank.com/domains/python',
    kind: 'Syntax & Stdlib Practice',
    description: 'Targeted exercises for Python sets, itertools, collections, regex, and classes.',
    icon: Code2,
  },
  {
    name: 'NeetCode Roadmap',
    url: 'https://neetcode.io/roadmap',
    kind: 'DSA & Interview Roadmap',
    description: 'Structured pattern-based DSA progression with Python solutions.',
    icon: Code2,
  },
];

const MODULE_PRIMARY_RESOURCE: Record<number, { label: string; url: string }> = {
  1: { label: 'CS50 Python: Functions & Variables', url: 'https://cs50.harvard.edu/python/' },
  2: { label: 'Official Docs: Informal Introduction', url: 'https://docs.python.org/3/tutorial/introduction.html' },
  3: { label: 'Programiz: Python Operators', url: 'https://www.programiz.com/python-programming/operators' },
  4: { label: 'CS50 Python: Conditionals', url: 'https://cs50.harvard.edu/python/' },
  5: { label: 'CS50 Python: Loops', url: 'https://cs50.harvard.edu/python/' },
  6: { label: 'CodingBat: String-1 & String-2', url: 'https://codingbat.com/python' },
  7: { label: 'Official Docs: Data Structures', url: 'https://docs.python.org/3/tutorial/datastructures.html' },
  8: { label: 'Programiz: Python Tuples', url: 'https://www.programiz.com/python-programming/tuple' },
  9: { label: 'Programiz: Python Sets', url: 'https://www.programiz.com/python-programming/set' },
  10: { label: 'Official Docs: Dictionaries', url: 'https://docs.python.org/3/tutorial/datastructures.html#dictionaries' },
  11: { label: 'Programiz: Python Functions', url: 'https://www.programiz.com/python-programming/function' },
  12: { label: 'CS50 Python: Object-Oriented Programming', url: 'https://cs50.harvard.edu/python/' },
  13: { label: 'Official Docs: Errors & Exceptions', url: 'https://docs.python.org/3/tutorial/errors.html' },
  14: { label: 'Official Docs: Modules & Packages', url: 'https://docs.python.org/3/tutorial/modules.html' },
  15: { label: 'CS50 Python: File I/O', url: 'https://cs50.harvard.edu/python/' },
  16: { label: 'Official Docs: Functional Programming HOWTO', url: 'https://docs.python.org/3/howto/functional.html' },
  17: { label: 'Programiz: Iterators & Generators', url: 'https://www.programiz.com/python-programming/generator' },
  18: { label: 'Programiz: Python Decorators', url: 'https://www.programiz.com/python-programming/decorator' },
  19: { label: 'Official Docs: Classes & Inheritance', url: 'https://docs.python.org/3/tutorial/classes.html' },
  20: { label: 'Official Docs: Brief Tour of Stdlib', url: 'https://docs.python.org/3/tutorial/stdlib.html' },
  21: { label: 'CS50 Python: Unit Tests', url: 'https://cs50.harvard.edu/python/' },
  22: { label: 'Official Docs: Python Data Model', url: 'https://docs.python.org/3/reference/datamodel.html' },
  23: { label: 'Official Docs: asyncio & Concurrency', url: 'https://docs.python.org/3/library/asyncio.html' },
  24: { label: 'Official Docs: typing & contextlib', url: 'https://docs.python.org/3/library/typing.html' },
  25: { label: 'Official Python Packaging Guide', url: 'https://packaging.python.org/en/latest/tutorials/packaging-projects/' },
};

export function ResourcesView({ onOpenModuleTopic }: { onOpenModuleTopic: (topicId: string) => void }) {
  return (
    <div className="space-y-6">
      {/* Primary Free Platforms */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {PRIMARY_PLATFORMS.map((p) => {
          const Icon = p.icon;
          return (
            <a
              key={p.name}
              href={p.url}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 flex flex-col justify-between gap-3 hover:border-indigo-500/50 transition-colors"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-indigo-300">
                    <Icon className="w-4 h-4" /> {p.kind}
                  </span>
                  <ExternalLink className="w-3.5 h-3.5 text-zinc-400" />
                </div>
                <h3 className="text-sm font-bold text-zinc-100">{p.name}</h3>
                <p className="text-xs text-zinc-400 leading-relaxed">{p.description}</p>
              </div>
            </a>
          );
        })}
      </div>

      {/* Module-by-Module Primary Resource */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 overflow-hidden">
        <div className="px-4 py-3 border-b border-zinc-800">
          <h3 className="text-sm font-semibold text-zinc-100">
            Module-by-Module Primary Resource Guide
          </h3>
          <p className="text-xs text-zinc-400">
            One curated free supplement per module so you stay focused without course overload
          </p>
        </div>
        <div className="divide-y divide-zinc-800/70">
          {CURRICULUM_MODULES.map((m) => {
            const res = MODULE_PRIMARY_RESOURCE[m.number];
            return (
              <div
                key={m.id}
                className="px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="font-mono text-indigo-400 shrink-0">M{m.number}</span>
                  <button
                    type="button"
                    onClick={() => onOpenModuleTopic(m.topics[0].id)}
                    className="font-medium text-zinc-100 hover:text-indigo-300 truncate cursor-pointer text-left"
                  >
                    {m.title}
                  </button>
                  <LevelBadge level={m.level} />
                </div>
                {res && (
                  <a
                    href={res.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-indigo-300 hover:underline shrink-0"
                  >
                    <span>{res.label}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
