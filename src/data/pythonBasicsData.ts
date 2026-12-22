import { PythonBasicQuestion, PythonBasicCategory } from '../types';
import { extraListsArraysQuestions } from './pythonBasics/listsArrays';
import { extraLoopsLogicQuestions } from './pythonBasics/loopsLogic';
import { extraStringsQuestions } from './pythonBasics/strings';
import { extraDictsSetsQuestions } from './pythonBasics/dictsSets';
import { extraFunctionsGotchasQuestions } from './pythonBasics/functionsGotchas';

export const PYTHON_BASIC_CATEGORIES: PythonBasicCategory[] = [
  'Lists & Arrays',
  'Loops & Logic',
  'Strings',
  'Dicts & Sets',
  'Functions & Gotchas',
];

export const corePythonBasicsData: PythonBasicQuestion[] = [
  // Lists & Arrays (8)
  {
    id: 1,
    category: 'Lists & Arrays',
    title: 'Remove Duplicates Preserving Order',
    prompt: 'Given a list of items, return a new list with duplicates removed while keeping the original order.',
    edgeCases: 'Empty list, all duplicates, unhashable items vs hashable items.',
    solution: `def dedupe(items: list) -> list:
    seen = set()
    result = []
    for item in items:
        if item not in seen:
            seen.add(item)
            result.append(item)
    return result

# Python 3.7+ shortcut for hashable items:
# list(dict.fromkeys(items))`,
    explanation: 'O(N) time and space. Using list(set(items)) loses order, whereas dict.fromkeys() preserves insertion order.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 2,
    category: 'Lists & Arrays',
    title: 'Flatten a Nested List (Arbitrary Depth)',
    prompt: 'Write a function to flatten a list that may contain nested lists of arbitrary depth (e.g., [1, [2, [3, 4], 5]] -> [1, 2, 3, 4, 5]).',
    edgeCases: 'Empty sublists, deeply nested lists, strings (do not iterate strings as lists!).',
    solution: `def flatten(nested: list) -> list:
    result = []
    for item in nested:
        if isinstance(item, list):
            result.extend(flatten(item))
        else:
            result.append(item)
    return result`,
    explanation: 'Check isinstance(item, list) rather than Iterable so strings are not split into characters.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 3,
    category: 'Lists & Arrays',
    title: 'Find Second Largest Element',
    prompt: 'Find the second largest distinct number in a list in a single pass without sorting.',
    edgeCases: 'Fewer than 2 distinct elements, negative numbers, duplicate maximums ([5, 5, 3] -> 3).',
    solution: `def second_largest(nums: list[int]) -> int | None:
    first = second = float('-inf')
    for n in nums:
        if n > first:
            first, second = n, first
        elif first > n > second:
            second = n
    return int(second) if second != float('-inf') else None`,
    explanation: 'O(N) time, O(1) space. Sorting takes O(N log N).',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 4,
    category: 'Lists & Arrays',
    title: 'Rotate List Right by K Steps',
    prompt: 'Rotate a list to the right by k positions (e.g., [1,2,3,4,5], k=2 -> [4,5,1,2,3]).',
    edgeCases: 'Empty list, k > len(nums), k == 0, negative k.',
    solution: `def rotate_right(nums: list[int], k: int) -> list[int]:
    if not nums:
        return nums
    k %= len(nums)
    return nums[-k:] + nums[:-k] if k else nums[:]`,
    explanation: 'O(N) time and space using slicing. For in-place O(1) space, reverse whole array, then reverse [:k] and [k:].',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 5,
    category: 'Lists & Arrays',
    title: 'Find Missing Number in 0..N',
    prompt: 'Given a list of N distinct numbers taken from 0..N, find the single missing number.',
    edgeCases: 'Missing 0, missing N, single element [0] -> 1.',
    solution: `def missing_number(nums: list[int]) -> int:
    n = len(nums)
    expected = n * (n + 1) // 2
    return expected - sum(nums)`,
    explanation: 'O(N) time, O(1) space using Gauss sum formula (or XOR all indices and values).',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 6,
    category: 'Lists & Arrays',
    title: 'Chunk a List into Batches of Size N',
    prompt: 'Split a list into sublists of length at most size (e.g., chunk([1,2,3,4,5], 2) -> [[1,2],[3,4],[5]]).',
    edgeCases: 'size <= 0 (raise ValueError), list shorter than size, empty list.',
    solution: `def chunk_list(items: list, size: int) -> list[list]:
    if size <= 0:
        raise ValueError("Chunk size must be positive")
    return [items[i : i + size] for i in range(0, len(items), size)]`,
    explanation: 'Clean Pythonic slicing with range step. In Python 3.12+, itertools.batched() also exists.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 7,
    category: 'Lists & Arrays',
    title: 'Move All Zeros to End In-Place',
    prompt: 'Move all 0s in a list to the end while maintaining the relative order of non-zero elements.',
    edgeCases: 'All zeros, no zeros, single element.',
    solution: `def move_zeros(nums: list[int]) -> None:
    write = 0
    for read in range(len(nums)):
        if nums[read] != 0:
            nums[write], nums[read] = nums[read], nums[write]
            write += 1`,
    explanation: 'Two-pointer in-place swap in O(N) time and O(1) space.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 8,
    category: 'Lists & Arrays',
    title: 'List Comprehension vs Generator Expression',
    prompt: 'Filter even squares from 1..1,000,000. Explain when to use a list comprehension vs a generator expression.',
    edgeCases: 'Generators are single-use iterators and cannot be indexed.',
    solution: `# List comprehension: eager, stores all items in memory O(N)
squares_list = [x * x for x in range(10) if x % 2 == 0]

# Generator expression: lazy, O(1) memory, ideal for sum()/any()/all()
squares_gen = (x * x for x in range(1_000_000) if x % 2 == 0)
total = sum(squares_gen)`,
    explanation: 'Use generators when iterating once over large streams; use lists when you need len(), indexing, or multiple passes.',
    status: 'Not Started',
    notes: '',
  },

  // Loops & Logic (6)
  {
    id: 9,
    category: 'Loops & Logic',
    title: 'FizzBuzz (Clean & Extensible)',
    prompt: 'Print/return numbers 1 to N: "Fizz" for multiples of 3, "Buzz" for 5, "FizzBuzz" for both.',
    edgeCases: 'N <= 0, checking 15 before 3 and 5 (or building string incrementally).',
    solution: `def fizzbuzz(n: int) -> list[str]:
    out = []
    for i in range(1, n + 1):
        s = ""
        if i % 3 == 0:
            s += "Fizz"
        if i % 5 == 0:
            s += "Buzz"
        out.append(s or str(i))
    return out`,
    explanation: 'String accumulation avoids a separate % 15 branch and scales easily if more divisors are added.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 10,
    category: 'Loops & Logic',
    title: 'Check Prime Number (O(sqrt(N)))',
    prompt: 'Write a function is_prime(n) that efficiently checks whether an integer n is prime.',
    edgeCases: 'n <= 1 (not prime), n == 2 (prime), even numbers > 2.',
    solution: `def is_prime(n: int) -> bool:
    if n < 2:
        return False
    if n == 2:
        return True
    if n % 2 == 0:
        return False
    for d in range(3, int(n ** 0.5) + 1, 2):
        if n % d == 0:
            return False
    return True`,
    explanation: 'Only test odd divisors up to sqrt(n) for O(sqrt(N)) time.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 11,
    category: 'Loops & Logic',
    title: 'Fibonacci: Iterative & Generator',
    prompt: 'Return the nth Fibonacci number iteratively in O(1) space, and write a Fibonacci generator.',
    edgeCases: 'n == 0 -> 0, n == 1 -> 1.',
    solution: `def fib(n: int) -> int:
    a, b = 0, 1
    for _ in range(n):
        a, b = b, a + b
    return a

def fib_gen(limit: int):
    a, b = 0, 1
    for _ in range(limit):
        yield a
        a, b = b, a + b`,
    explanation: 'Tuple unpacking a, b = b, a + b evaluates the right-hand side before assigning.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 12,
    category: 'Loops & Logic',
    title: 'Factorial (Iterative vs Recursive)',
    prompt: 'Compute n! iteratively and explain why iterative is preferred over naive recursion in Python.',
    edgeCases: 'n == 0 -> 1, negative n -> raise ValueError, Python recursion limit (1000).',
    solution: `def factorial(n: int) -> int:
    if n < 0:
        raise ValueError("n must be non-negative")
    res = 1
    for i in range(2, n + 1):
        res *= i
    return res`,
    explanation: 'Iterative uses O(1) stack space and avoids RecursionError for n > ~1000.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 13,
    category: 'Loops & Logic',
    title: 'Iterate Two Lists & Index with enumerate/zip',
    prompt: 'Pair two lists (names, scores) with their 1-based rank without using range(len(...)).',
    edgeCases: 'Lists of unequal length (zip stops at shortest; itertools.zip_longest pads).',
    solution: `def format_leaderboard(names: list[str], scores: list[int]) -> list[str]:
    return [
        f"{rank}. {name}: {score}"
        for rank, (name, score) in enumerate(zip(names, scores), start=1)
    ]`,
    explanation: 'Idiomatic Python avoids manual index variables by combining enumerate(..., start=1) with zip().',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 14,
    category: 'Loops & Logic',
    title: 'Python for...else Loop Behavior',
    prompt: 'Explain when the else block of a for loop executes, and write a search example using it.',
    edgeCases: 'else runs ONLY if the loop finishes normally without hitting break.',
    solution: `def find_first_even(nums: list[int]) -> int | None:
    for n in nums:
        if n % 2 == 0:
            print(f"Found: {n}")
            return n
    else:
        print("No even number found")
        return None`,
    explanation: 'Think of for...else as "for...no-break". If break is executed, the else block is skipped.',
    status: 'Not Started',
    notes: '',
  },

  // Strings (6)
  {
    id: 15,
    category: 'Strings',
    title: 'Reverse Words in a Sentence',
    prompt: 'Reverse the order of words in a string while trimming extra spaces (e.g., "  hello   world  " -> "world hello").',
    edgeCases: 'Multiple spaces, leading/trailing spaces, empty string.',
    solution: `def reverse_words(s: str) -> str:
    return " ".join(s.split()[::-1])`,
    explanation: 's.split() with no arguments splits on any whitespace and strips leading/trailing spaces automatically.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 16,
    category: 'Strings',
    title: 'Palindrome Check (Alphanumeric Only)',
    prompt: 'Check if a string is a palindrome, ignoring case and non-alphanumeric characters.',
    edgeCases: 'Empty string, punctuation-only string, mixed case.',
    solution: `def is_palindrome(s: str) -> bool:
    left, right = 0, len(s) - 1
    while left < right:
        while left < right and not s[left].isalnum():
            left += 1
        while left < right and not s[right].isalnum():
            right -= 1
        if s[left].lower() != s[right].lower():
            return False
        left += 1
        right -= 1
    return True`,
    explanation: 'Two pointers gives O(N) time and O(1) extra space.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 17,
    category: 'Strings',
    title: 'First Non-Repeating Character',
    prompt: 'Return the index (or char) of the first character in a string that appears only once, or -1.',
    edgeCases: 'All repeating ("aabb" -> -1), empty string.',
    solution: `from collections import Counter

def first_unique_char(s: str) -> int:
    counts = Counter(s)
    for idx, ch in enumerate(s):
        if counts[ch] == 1:
            return idx
    return -1`,
    explanation: 'Two-pass O(N) time using collections.Counter.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 18,
    category: 'Strings',
    title: 'Check if Two Strings Are Anagrams',
    prompt: 'Determine if two strings s and t are anagrams of each other.',
    edgeCases: 'Different lengths, Unicode characters, case sensitivity.',
    solution: `from collections import Counter

def is_anagram(s: str, t: str) -> bool:
    if len(s) != len(t):
        return False
    return Counter(s) == Counter(t)`,
    explanation: 'O(N) time and O(K) space where K is alphabet size; faster than O(N log N) sorting.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 19,
    category: 'Strings',
    title: 'Run-Length String Compression',
    prompt: 'Compress consecutive repeated characters (e.g., "aaabbc" -> "a3b2c1").',
    edgeCases: 'Empty string -> "", single character "a" -> "a1".',
    solution: `def compress_string(s: str) -> str:
    if not s:
        return ""
    parts = []
    count = 1
    for i in range(1, len(s)):
        if s[i] == s[i - 1]:
            count += 1
        else:
            parts.append(f"{s[i - 1]}{count}")
            count = 1
    parts.append(f"{s[-1]}{count}")
    return "".join(parts)`,
    explanation: 'Use a list + "".join() instead of += string concatenation inside a loop to stay O(N).',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 20,
    category: 'Strings',
    title: 'Reverse a String Without [::-1]',
    prompt: 'Reverse a string using a loop or two pointers without using slice [::-1] or reversed().',
    edgeCases: 'Empty string, single char.',
    solution: `def reverse_str(s: str) -> str:
    chars = list(s)
    l, r = 0, len(chars) - 1
    while l < r:
        chars[l], chars[r] = chars[r], chars[l]
        l += 1
        r -= 1
    return "".join(chars)`,
    explanation: 'Strings are immutable in Python, so convert to list of chars, swap in place, and join.',
    status: 'Not Started',
    notes: '',
  },

  // Dicts & Sets (6)
  {
    id: 21,
    category: 'Dicts & Sets',
    title: 'Group Items by Key (defaultdict)',
    prompt: 'Group a list of (department, employee) tuples into a dict mapping department -> list of employees.',
    edgeCases: 'Empty input, duplicate employees.',
    solution: `from collections import defaultdict

def group_by_dept(records: list[tuple[str, str]]) -> dict[str, list[str]]:
    grouped: dict[str, list[str]] = defaultdict(list)
    for dept, emp in records:
        grouped[dept].append(emp)
    return dict(grouped)`,
    explanation: 'defaultdict(list) avoids boilerplate if key not in dict checks.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 22,
    category: 'Dicts & Sets',
    title: 'Sort a Dictionary by Value (Descending)',
    prompt: 'Given a dict of {word: count}, return items sorted by highest count first, breaking ties alphabetically.',
    edgeCases: 'Ties in value, empty dict.',
    solution: `def sort_by_value(counts: dict[str, int]) -> list[tuple[str, int]]:
    return sorted(counts.items(), key=lambda kv: (-kv[1], kv[0]))`,
    explanation: 'Negate numeric value (-kv[1]) for descending sort while keeping kv[0] ascending for tie-breaking.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 23,
    category: 'Dicts & Sets',
    title: 'Merge Two Dicts Summing Shared Keys',
    prompt: 'Merge two dictionaries of {item: qty}; if a key exists in both, sum their quantities.',
    edgeCases: 'Disjoint keys, empty dicts, negative quantities.',
    solution: `def merge_sum(d1: dict[str, int], d2: dict[str, int]) -> dict[str, int]:
    merged = d1.copy()
    for k, v in d2.items():
        merged[k] = merged.get(k, 0) + v
    return merged

# Or with Counter: dict(Counter(d1) + Counter(d2)) (drops <= 0 counts!)`,
    explanation: 'Note that Counter addition drops zero/negative counts, whereas explicit .get(k, 0) + v preserves them.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 24,
    category: 'Dicts & Sets',
    title: 'Invert a Dictionary (Handling Duplicate Values)',
    prompt: 'Invert {key: val} into {val: [keys...]} so no keys are lost if multiple keys share a value.',
    edgeCases: 'Unhashable values, duplicate values.',
    solution: `from collections import defaultdict

def invert_dict(d: dict) -> dict[object, list]:
    inv = defaultdict(list)
    for k, v in d.items():
        inv[v].append(k)
    return dict(inv)`,
    explanation: 'A naive {v: k for k, v in d.items()} silently overwrites keys when values collide.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 25,
    category: 'Dicts & Sets',
    title: 'Find Common Elements Across Multiple Lists',
    prompt: 'Given a list of lists, find elements present in ALL lists.',
    edgeCases: 'Empty outer list, one empty inner list.',
    solution: `def common_elements(lists: list[list[int]]) -> list[int]:
    if not lists:
        return []
    common = set(lists[0])
    for lst in lists[1:]:
        common &= set(lst)
    return list(common)`,
    explanation: 'Set intersection (&=) runs in O(total elements) average time.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 26,
    category: 'Dicts & Sets',
    title: 'Top K Most Frequent Words in Text',
    prompt: 'Given a paragraph, return the top K most frequent lowercase words (ignoring punctuation).',
    edgeCases: 'K > unique words, punctuation attached to words.',
    solution: `import re
from collections import Counter

def top_k_words(text: str, k: int) -> list[tuple[str, int]]:
    words = re.findall(r"[a-z0-9]+", text.lower())
    return Counter(words).most_common(k)`,
    explanation: 'Counter.most_common(k) uses a heap internally when k < N for O(N log k).',
    status: 'Not Started',
    notes: '',
  },

  // Functions & Gotchas (6)
  {
    id: 27,
    category: 'Functions & Gotchas',
    title: 'Mutable Default Argument Trap',
    prompt: 'Why is def append_item(val, items=[]): buggy, and how do you fix it?',
    edgeCases: 'Default arguments are evaluated ONCE at function definition time, not per call.',
    solution: `# Buggy: items=[] is shared across all calls!
# Fix: use None as sentinel
def append_item(val, items: list | None = None) -> list:
    if items is None:
        items = []
    items.append(val)
    return items`,
    explanation: 'One of the most common Python screening questions. Always default mutable args to None.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 28,
    category: 'Functions & Gotchas',
    title: 'Write a Timing Decorator with functools.wraps',
    prompt: 'Write a @timer decorator that logs how long any function (with any args/kwargs) takes to run.',
    edgeCases: 'Preserving __name__ and __doc__ with @functools.wraps(func).',
    solution: `import functools
import time

def timer(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        start = time.perf_counter()
        try:
            return func(*args, **kwargs)
        finally:
            elapsed = time.perf_counter() - start
            print(f"{func.__name__} took {elapsed:.4f}s")
    return wrapper`,
    explanation: 'Use time.perf_counter() for benchmarking and @functools.wraps so metadata is preserved.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 29,
    category: 'Functions & Gotchas',
    title: 'Closure Late-Binding Trap in Loops',
    prompt: 'What does [f() for f in [lambda: i for i in range(3)]] print, and how do you fix it?',
    edgeCases: 'Lambdas capture the variable i by reference, not its value at creation time.',
    solution: `# Buggy: prints [2, 2, 2] because i == 2 when lambdas are called!
# Fix: bind i as a default argument
funcs = [lambda i=i: i for i in range(3)]
print([f() for f in funcs])  # [0, 1, 2]`,
    explanation: 'Default argument i=i is evaluated at each iteration, capturing the current value.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 30,
    category: 'Functions & Gotchas',
    title: 'Shallow Copy vs Deep Copy',
    prompt: 'Explain the difference between assignment (=), list.copy() / copy.copy(), and copy.deepcopy().',
    edgeCases: 'Nested mutable objects (e.g. list of lists) still share inner references in a shallow copy.',
    solution: `import copy

orig = [[1, 2], [3, 4]]
shallow = orig.copy()       # new outer list, SAME inner lists
deep = copy.deepcopy(orig)  # new outer list AND new inner lists

shallow[0].append(99)  # mutates orig[0] too!
deep[1].append(88)     # does NOT mutate orig[1]`,
    explanation: 'Shallow copy duplicates only the top-level container; deepcopy recursively copies nested objects.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 31,
    category: 'Functions & Gotchas',
    title: 'is vs == Operator',
    prompt: 'When should you use `is` vs `==` in Python, and why does `a = 256; b = 256; a is b` behave differently from `257`?',
    edgeCases: 'CPython caches small ints [-5, 256] and some interned strings, making `is` unreliable for values.',
    solution: `# == checks value equality (__eq__)
# is checks object identity (id(a) == id(b))

x = 1000
y = 1000
print(x == y)  # True
print(x is y)  # False (different objects)

# Always use 'is' for singletons like None, True, False:
if result is None:
    pass`,
    explanation: 'Use `is` only for None/singletons; always use `==` for numbers, strings, and collections.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 32,
    category: 'Functions & Gotchas',
    title: '*args and **kwargs Forwarding',
    prompt: 'Write a wrapper function log_and_call(fn, *args, **kwargs) that logs arguments and forwards them.',
    edgeCases: 'Positional args before keyword args; unpacking *args and **kwargs.',
    solution: `def log_and_call(fn, *args, **kwargs):
    print(f"Calling {fn.__name__} with args={args}, kwargs={kwargs}")
    return fn(*args, **kwargs)`,
    explanation: '*args packs extra positional arguments into a tuple; **kwargs packs keyword arguments into a dict.',
    status: 'Not Started',
    notes: '',
  },
];

export const initialPythonBasicsData: PythonBasicQuestion[] = [
  ...corePythonBasicsData,
  ...extraListsArraysQuestions,
  ...extraLoopsLogicQuestions,
  ...extraStringsQuestions,
  ...extraDictsSetsQuestions,
  ...extraFunctionsGotchasQuestions,
];
