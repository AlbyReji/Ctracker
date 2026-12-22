export interface SevenDayPlanDay {
  day: number; // 1..7
  title: string;
  focusSummary: string;
  estimatedMins: number;
  theoryPct: number; // 30
  codingPct: number; // 70
  codingTarget: number;
  objectives: string[];
  topicIds: string[];
  problemIds: string[];
  assessmentId: string;
  recommendedResources: { label: string; url: string }[];
}

export const SEVEN_DAY_CHALLENGE: SevenDayPlanDay[] = [
  {
    day: 1,
    title: 'Variables, Data Types, Operators & Conditions',
    focusSummary: 'Variables, data types, operators and conditions',
    estimatedMins: 180,
    theoryPct: 30,
    codingPct: 70,
    codingTarget: 10,
    objectives: [
      'Understand Python object references, mutability, and strong dynamic typing',
      'Master division (`/` vs `//`), modulo, `==` vs `is`, and operator precedence',
      'Write flat, readable conditional logic using guard clauses and `match-case`',
    ],
    topicIds: [
      'py-m02-t01', 'py-m02-t03', 'py-m02-t06', 'py-m02-t09', 'py-m02-t12',
      'py-m03-t01', 'py-m03-t09', 'py-m04-t03', 'py-m04-t06', 'py-m04-t07',
    ],
    problemIds: [
      'prob-cond-01', 'prob-cond-02', 'prob-cond-03', 'prob-cond-04', 'prob-cond-05',
      'prob-cond-06', 'prob-cond-07', 'prob-cond-08', 'prob-cond-09', 'prob-cond-10',
    ],
    assessmentId: 'assess-beg-basics',
    recommendedResources: [
      { label: 'CS50 Python: Conditionals', url: 'https://cs50.harvard.edu/python/' },
      { label: 'Python Docs: Informal Intro', url: 'https://docs.python.org/3/tutorial/' },
    ],
  },
  {
    day: 2,
    title: 'Loops & Pattern Programming',
    focusSummary: 'Loops and pattern programming',
    estimatedMins: 180,
    theoryPct: 30,
    codingPct: 70,
    codingTarget: 10,
    objectives: [
      'Dry-run `for` and `while` loops step-by-step without guessing',
      'Use `enumerate()`, `zip()`, `break`, `continue`, and `for...else` idiomatically',
      'Translate row/column formulas into clean number and star pattern loops',
    ],
    topicIds: [
      'py-m05-t01', 'py-m05-t02', 'py-m05-t03', 'py-m05-t04', 'py-m05-t08',
      'py-m05-t09', 'py-m05-t10', 'py-m05-t12', 'py-m05-t13', 'py-m05-t14',
    ],
    problemIds: [
      'prob-loop-01', 'prob-loop-02', 'prob-loop-03', 'prob-loop-04', 'prob-loop-05',
      'prob-pat-01', 'prob-pat-03', 'prob-pat-04', 'prob-pat-06', 'prob-pat-07',
    ],
    assessmentId: 'assess-beg-loops',
    recommendedResources: [
      { label: 'CS50 Python: Loops', url: 'https://cs50.harvard.edu/python/' },
      { label: 'CodingBat Python Warmups', url: 'https://codingbat.com/python' },
    ],
  },
  {
    day: 3,
    title: 'Strings & Lists',
    focusSummary: 'Strings and lists',
    estimatedMins: 180,
    theoryPct: 30,
    codingPct: 70,
    codingTarget: 10,
    objectives: [
      'Use string slicing, `split()`/`join()`, and `"".join()` for O(n) string building',
      'Understand `sort()` vs `sorted()`, shallow vs deep copy, and list comprehensions',
      'Solve two-pointer palindrome, sliding window, and in-place array problems',
    ],
    topicIds: [
      'py-m06-t03', 'py-m06-t04', 'py-m06-t07', 'py-m06-t12', 'py-m06-t13',
      'py-m07-t04', 'py-m07-t06', 'py-m07-t09', 'py-m07-t10', 'py-m07-t11',
    ],
    problemIds: [
      'prob-str-01', 'prob-str-02', 'prob-str-03', 'prob-str-06', 'prob-str-14',
      'prob-arr-01', 'prob-arr-03', 'prob-arr-07', 'prob-arr-08', 'prob-arr-10',
    ],
    assessmentId: 'assess-beg-strings-lists',
    recommendedResources: [
      { label: 'Programiz: Python Lists & Strings', url: 'https://www.programiz.com/python-programming' },
      { label: 'HackerRank Python Strings', url: 'https://www.hackerrank.com/domains/python' },
    ],
  },
  {
    day: 4,
    title: 'Tuples, Sets & Dictionaries',
    focusSummary: 'Tuples, sets and dictionaries',
    estimatedMins: 180,
    theoryPct: 30,
    codingPct: 70,
    codingTarget: 10,
    objectives: [
      'Know tuple packing/unpacking, 1-tuple syntax, and hashability requirements',
      'Use sets for O(1) membership, deduplication, and set algebra',
      'Build O(n) frequency maps and lookup tables with `dict`, `.get()`, and `setdefault()`',
    ],
    topicIds: [
      'py-m08-t01', 'py-m08-t03', 'py-m08-t04', 'py-m08-t06',
      'py-m09-t01', 'py-m09-t04', 'py-m09-t08',
      'py-m10-t05', 'py-m10-t08', 'py-m10-t09', 'py-m10-t10',
    ],
    problemIds: [
      'prob-dict-01', 'prob-dict-02', 'prob-dict-03', 'prob-dict-04', 'prob-dict-05',
      'prob-dict-06', 'prob-dict-07', 'prob-dict-08', 'prob-dict-09', 'prob-dict-10',
    ],
    assessmentId: 'assess-beg-dicts-sets',
    recommendedResources: [
      { label: 'Python Docs: Data Structures', url: 'https://docs.python.org/3/tutorial/datastructures.html' },
    ],
  },
  {
    day: 5,
    title: 'Functions & Recursion',
    focusSummary: 'Functions and recursion',
    estimatedMins: 180,
    theoryPct: 30,
    codingPct: 70,
    codingTarget: 8,
    objectives: [
      'Avoid the mutable default argument trap and master `*args` / `**kwargs`',
      'Understand LEGB scope, `nonlocal` closures, and first-class functions',
      'Trace recursive call stacks and apply memoization (`@lru_cache`)',
    ],
    topicIds: [
      'py-m11-t02', 'py-m11-t05', 'py-m11-t06', 'py-m11-t07',
      'py-m11-t09', 'py-m11-t10', 'py-m11-t11', 'py-m11-t12', 'py-m11-t14',
    ],
    problemIds: [
      'prob-rec-01', 'prob-rec-02', 'prob-rec-03', 'prob-rec-04',
      'prob-rec-05', 'prob-rec-06', 'prob-rec-07', 'prob-rec-09',
    ],
    assessmentId: 'assess-beg-functions',
    recommendedResources: [
      { label: 'CS50 Python: Functions', url: 'https://cs50.harvard.edu/python/' },
    ],
  },
  {
    day: 6,
    title: 'Classes & Object-Oriented Programming',
    focusSummary: 'Classes and OOP',
    estimatedMins: 180,
    theoryPct: 30,
    codingPct: 70,
    codingTarget: 7,
    objectives: [
      'Differentiate instance vs class variables, `@classmethod`, and `@staticmethod`',
      'Apply encapsulation, inheritance, `super()`, polymorphism, and `ABC`',
      'Implement dunder methods (`__repr__`, `__eq__`, `__add__`, `__len__`) cleanly',
    ],
    topicIds: [
      'py-m12-t04', 'py-m12-t05', 'py-m12-t07', 'py-m12-t09',
      'py-m12-t11', 'py-m12-t18', 'py-m12-t19', 'py-m12-t23', 'py-m12-t24', 'py-m12-t25',
    ],
    problemIds: [
      'prob-oop-01', 'prob-oop-02', 'prob-oop-03', 'prob-oop-04',
      'prob-oop-05', 'prob-oop-06', 'prob-oop-07',
    ],
    assessmentId: 'assess-beg-oop',
    recommendedResources: [
      { label: 'CS50 Python: OOP', url: 'https://cs50.harvard.edu/python/' },
      { label: 'Python Docs: Classes', url: 'https://docs.python.org/3/tutorial/classes.html' },
    ],
  },
  {
    day: 7,
    title: 'Exceptions, Modules, Revision & Mini-Project',
    focusSummary: 'Exceptions, modules, revision and mini-project',
    estimatedMins: 180,
    theoryPct: 30,
    codingPct: 70,
    codingTarget: 5,
    objectives: [
      'Handle errors cleanly with `try/except/else/finally`, `raise`, and custom exceptions',
      'Structure modules/packages with `__init__.py`, `__name__ == "__main__"`, and `venv`',
      'Consolidate weak topics and complete a beginner CLI mini-project',
    ],
    topicIds: [
      'py-m13-t03', 'py-m13-t05', 'py-m13-t06', 'py-m13-t07',
      'py-m14-t02', 'py-m14-t06', 'py-m14-t07', 'py-m14-t09',
    ],
    problemIds: [
      'prob-oop-08', 'prob-oop-09', 'prob-oop-10', 'prob-str-15', 'prob-arr-19',
    ],
    assessmentId: 'assess-level-beginner',
    recommendedResources: [
      { label: 'Python Docs: Errors & Exceptions', url: 'https://docs.python.org/3/tutorial/errors.html' },
      { label: 'Python Docs: Modules', url: 'https://docs.python.org/3/tutorial/modules.html' },
    ],
  },
];
