import { PythonBasicQuestion } from '../../types';

// 44 additional Dicts & Sets questions (IDs 163..206) -> total 50 with IDs 21..26
export const extraDictsSetsQuestions: PythonBasicQuestion[] = [
  {
    id: 163,
    category: 'Dicts & Sets',
    title: 'Merge Two Dicts with | Operator (Python 3.9+)',
    prompt: 'Merge two dictionaries where the second dict overrides keys from the first.',
    edgeCases: 'Original dicts must not be mutated.',
    solution: `d1 = {"a": 1, "b": 2}
d2 = {"b": 99, "c": 3}
merged = d1 | d2        # {"a": 1, "b": 99, "c": 3}
# Pre-3.9: {**d1, **d2}`,
    explanation: 'The | operator creates a new merged dict cleanly without mutating d1 or d2.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 164,
    category: 'Dicts & Sets',
    title: 'dict.get() vs dict.setdefault()',
    prompt: 'Explain the difference between dict.get(k, default) and dict.setdefault(k, default).',
    edgeCases: 'setdefault() inserts the key into the dict if missing; get() does not.',
    solution: `d = {}
val = d.get("x", [])         # d is still {}
val2 = d.setdefault("x", []) # d is now {"x": []}`,
    explanation: 'Also note setdefault() evaluates its default argument eagerly even when key exists; defaultdict is faster for lists.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 165,
    category: 'Dicts & Sets',
    title: 'Flatten a Nested Dictionary',
    prompt: 'Flatten {"a": {"b": 1, "c": {"d": 2}}} into {"a.b": 1, "a.c.d": 2}.',
    edgeCases: 'Empty nested dicts.',
    solution: `def flatten_dict(d: dict, prefix: str = "", sep: str = ".") -> dict:
    out = {}
    for k, v in d.items():
        key = f"{prefix}{sep}{k}" if prefix else str(k)
        if isinstance(v, dict) and v:
            out.update(flatten_dict(v, key, sep))
        else:
            out[key] = v
    return out`,
    explanation: 'Recursive DFS building dot-separated keys.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 166,
    category: 'Dicts & Sets',
    title: 'Symmetric Difference Between Two Lists',
    prompt: 'Find elements present in either list a or list b, but NOT in both.',
    edgeCases: 'Empty lists, duplicates.',
    solution: `def symmetric_diff(a: list, b: list) -> list:
    return list(set(a) ^ set(b))`,
    explanation: 'Set symmetric difference operator ^ runs in O(N + M).',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 167,
    category: 'Dicts & Sets',
    title: 'Diff Two Dictionaries (Added, Removed, Changed)',
    prompt: 'Given old and new dicts, return keys added, removed, and modified.',
    edgeCases: 'Values changed to None.',
    solution: `def diff_dicts(old: dict, new: dict) -> dict:
    old_k, new_k = set(old), set(new)
    return {
        "added": {k: new[k] for k in new_k - old_k},
        "removed": {k: old[k] for k in old_k - new_k},
        "changed": {k: (old[k], new[k]) for k in old_k & new_k if old[k] != new[k]},
    }`,
    explanation: 'Set operations on dict views (&, -) make dict diffing concise.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 168,
    category: 'Dicts & Sets',
    title: 'Why Lists Cannot Be Dict Keys (Hashability)',
    prompt: 'Explain why [1, 2] raises TypeError as a dict key, while (1, 2) works—unless it contains a list.',
    edgeCases: 'frozenset and tuples of hashables are hashable.',
    solution: `# TypeError: unhashable type: 'list'
# d[[1, 2]] = "bad"

# Works:
d = {(1, 2): "ok", frozenset({1, 2}): "also ok"}`,
    explanation: 'Dict keys must be hashable (immutable __hash__ and consistent __eq__).',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 169,
    category: 'Dicts & Sets',
    title: 'Custom Object as Dict Key (__hash__ & __eq__)',
    prompt: 'Make a Point(x, y) class usable as a dictionary key or set member.',
    edgeCases: 'Objects that compare equal MUST have the same hash.',
    solution: `from dataclasses import dataclass

@dataclass(frozen=True)
class Point:
    x: int
    y: int

seen = {Point(1, 2)}`,
    explanation: '@dataclass(frozen=True) automatically generates both __eq__ and __hash__.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 170,
    category: 'Dicts & Sets',
    title: 'Count Frequency Without Counter',
    prompt: 'Count character frequencies using a plain dict.',
    edgeCases: 'Empty input.',
    solution: `def char_freq(s: str) -> dict[str, int]:
    freq: dict[str, int] = {}
    for ch in s:
        freq[ch] = freq.get(ch, 0) + 1
    return freq`,
    explanation: 'dict.get(ch, 0) + 1 is the standard O(N) counting pattern.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 171,
    category: 'Dicts & Sets',
    title: 'Group Anagrams Using Dict',
    prompt: 'Group a list of words into lists of anagrams.',
    edgeCases: 'Empty strings, single word.',
    solution: `from collections import defaultdict

def group_anagrams(words: list[str]) -> list[list[str]]:
    groups = defaultdict(list)
    for w in words:
        groups[tuple(sorted(w))].append(w)
    return list(groups.values())`,
    explanation: 'Sorted char tuple serves as an immutable hash key.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 172,
    category: 'Dicts & Sets',
    title: 'LRU Cache Using OrderedDict',
    prompt: 'Implement a simple LRU Cache with capacity using collections.OrderedDict.',
    edgeCases: 'Updating existing key moves it to end; evicting oldest via popitem(last=False).',
    solution: `from collections import OrderedDict

class LRUCache:
    def __init__(self, cap: int):
        self.cap = cap
        self.cache: OrderedDict[int, int] = OrderedDict()

    def get(self, key: int) -> int:
        if key not in self.cache:
            return -1
        self.cache.move_to_end(key)
        return self.cache[key]

    def put(self, key: int, val: int) -> None:
        if key in self.cache:
            self.cache.move_to_end(key)
        self.cache[key] = val
        if len(self.cache) > self.cap:
            self.cache.popitem(last=False)`,
    explanation: 'OrderedDict.move_to_end and popitem(last=False) are both O(1).',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 173,
    category: 'Dicts & Sets',
    title: 'Remove Keys While Iterating a Dict Safely',
    prompt: 'Why does deleting keys during `for k in d:` raise RuntimeError, and how do you fix it?',
    edgeCases: 'Mutating dict size during iteration.',
    solution: `d = {"a": 1, "b": 0, "c": 2}
# Fix 1: iterate over list(d.keys())
for k in list(d):
    if d[k] == 0:
        del d[k]

# Fix 2: dict comprehension
d = {k: v for k, v in d.items() if v != 0}`,
    explanation: 'Snapshot keys with list(d) or rebuild with a dict comprehension.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 174,
    category: 'Dicts & Sets',
    title: 'Build Dict from Two Lists (Keys & Values)',
    prompt: 'Create a dict from keys=["a", "b"] and vals=[1, 2].',
    edgeCases: 'Duplicate keys (later value wins), unequal lengths.',
    solution: `keys = ["a", "b", "c"]
vals = [1, 2, 3]
mapping = dict(zip(keys, vals))`,
    explanation: 'dict(zip(keys, vals)) is O(N) and idiomatic.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 175,
    category: 'Dicts & Sets',
    title: 'Safe Nested Dict Lookup (deep_get)',
    prompt: 'Safely read d["a"]["b"]["c"] returning a default if any intermediate key is missing.',
    edgeCases: 'Intermediate value is None or not a dict.',
    solution: `def deep_get(d: dict, *keys, default=None):
    cur = d
    for k in keys:
        if not isinstance(cur, dict) or k not in cur:
            return default
        cur = cur[k]
    return cur`,
    explanation: 'Avoids chained try/except KeyError or TypeError.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 176,
    category: 'Dicts & Sets',
    title: 'Find Key with Maximum Value',
    prompt: 'Return the key associated with the highest value in a non-empty dict.',
    edgeCases: 'Empty dict (provide default or check).',
    solution: `scores = {"alice": 91, "bob": 97, "carol": 88}
top_student = max(scores, key=scores.get)  # "bob"`,
    explanation: 'Passing scores.get as key avoids lambda overhead.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 177,
    category: 'Dicts & Sets',
    title: 'Deduplicate List of Dicts by Key',
    prompt: 'Deduplicate [{"id": 1, "n": "a"}, {"id": 1, "n": "b"}, {"id": 2, "n": "c"}] by "id".',
    edgeCases: 'Keep first occurrence vs last occurrence.',
    solution: `def dedupe_by_id(rows: list[dict], key: str = "id") -> list[dict]:
    seen = set()
    out = []
    for r in rows:
        if r[key] not in seen:
            seen.add(r[key])
            out.append(r)
    return out`,
    explanation: 'O(N) order-preserving deduplication.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 178,
    category: 'Dicts & Sets',
    title: 'Check if Two Sets Are Disjoint',
    prompt: 'Efficiently check if two collections share zero elements.',
    edgeCases: 'set.isdisjoint() short-circuits on the first common element.',
    solution: `a = {1, 2, 3}
b = [4, 5, 6]
no_overlap = a.isdisjoint(b)  # True (accepts any iterable!)`,
    explanation: 'isdisjoint() short-circuits and accepts any iterable without building a second set.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 179,
    category: 'Dicts & Sets',
    title: 'Find All Unique Values Across Dict of Lists',
    prompt: 'Given {"a": [1, 2], "b": [2, 3]}, return the set of all unique values {1, 2, 3}.',
    edgeCases: 'Empty lists.',
    solution: `def unique_values(d: dict[str, list]) -> set:
    return {val for lst in d.values() for val in lst}`,
    explanation: 'Set comprehension flattens and deduplicates in O(total items).',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 180,
    category: 'Dicts & Sets',
    title: 'Subarray Sum Equals K (Prefix Sum + Dict)',
    prompt: 'Count contiguous subarrays whose sum equals k (handles negative numbers).',
    edgeCases: 'k == 0, negative numbers.',
    solution: `from collections import defaultdict

def subarray_sum(nums: list[int], k: int) -> int:
    counts = defaultdict(int, {0: 1})
    cur = ans = 0
    for n in nums:
        cur += n
        ans += counts[cur - k]
        counts[cur] += 1
    return ans`,
    explanation: 'Initialize {0: 1} to count subarrays starting at index 0.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 181,
    category: 'Dicts & Sets',
    title: 'Check if Dicts Have Equal Content Regardless of Order',
    prompt: 'In Python 3.7+, dicts preserve insertion order. Does d1 == d2 depend on key order?',
    edgeCases: '{"a": 1, "b": 2} == {"b": 2, "a": 1} is True.',
    solution: `d1 = {"a": 1, "b": 2}
d2 = {"b": 2, "a": 1}
print(d1 == d2)  # True (key order ignored for equality)`,
    explanation: 'Dict equality compares key-value pairs regardless of insertion order (unlike OrderedDict == OrderedDict!).',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 182,
    category: 'Dicts & Sets',
    title: 'Set vs List Membership Lookup Complexity',
    prompt: 'Why is `x in my_set` O(1) while `x in my_list` is O(N)?',
    edgeCases: 'Worst-case hash collision is O(N), average is O(1).',
    solution: `# Convert lookup targets to a set BEFORE looping:
banned = set(banned_list)  # O(M) once
allowed = [u for u in users if u not in banned]  # O(N) total instead of O(N*M)`,
    explanation: 'Converting a list to a set before repeated `in` checks turns O(N*M) into O(N+M).',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 183,
    category: 'Dicts & Sets',
    title: 'ChainMap for Layered Configs',
    prompt: 'Combine CLI args, env vars, and defaults without copying dicts using collections.ChainMap.',
    edgeCases: 'Writes go only to the first dict in ChainMap.',
    solution: `from collections import ChainMap

defaults = {"timeout": 30, "retries": 3}
env = {"timeout": 10}
config = ChainMap(env, defaults)
print(config["timeout"], config["retries"])  # 10, 3`,
    explanation: 'ChainMap searches mappings in order without allocating a merged dict.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 184,
    category: 'Dicts & Sets',
    title: 'Count Pairs with Absolute Difference K',
    prompt: 'Count pairs (i, j) with i < j and abs(nums[i] - nums[j]) == k.',
    edgeCases: 'k == 0 (count duplicates).',
    solution: `from collections import Counter

def count_k_diff(nums: list[int], k: int) -> int:
    c = Counter(nums)
    if k == 0:
        return sum(v * (v - 1) // 2 for v in c.values())
    return sum(c[x] * c[x + k] for x in c)`,
    explanation: 'O(N) using frequency map.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 185,
    category: 'Dicts & Sets',
    title: 'Jewels and Stones (Set Lookup)',
    prompt: 'Count how many characters in stones are also in jewels.',
    edgeCases: 'Case-sensitive.',
    solution: `def num_jewels(jewels: str, stones: str) -> int:
    j_set = set(jewels)
    return sum(ch in j_set for ch in stones)`,
    explanation: 'O(J + S) time using a set.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 186,
    category: 'Dicts & Sets',
    title: 'Find All Elements Appearing Twice (1..N)',
    prompt: 'Return duplicates from a list using a set in one pass.',
    edgeCases: 'Order of output.',
    solution: `def dups_one_pass(nums: list[int]) -> list[int]:
    seen = set()
    dups = []
    for n in nums:
        if n in seen:
            dups.append(n)
        else:
            seen.add(n)
    return dups`,
    explanation: 'O(N) time and space.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 187,
    category: 'Dicts & Sets',
    title: 'Filter Dict by Allowed Keys',
    prompt: 'Return a new dict containing only keys in allowed_keys.',
    edgeCases: 'Keys in allowed_keys that are missing from d.',
    solution: `def pick_keys(d: dict, allowed: set[str]) -> dict:
    return {k: d[k] for k in d.keys() & allowed}`,
    explanation: 'Set intersection on d.keys() & allowed avoids scanning disallowed keys.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 188,
    category: 'Dicts & Sets',
    title: 'Remove Keys from Dict Safely (pop)',
    prompt: 'Remove a key from a dict without raising KeyError if it does not exist.',
    edgeCases: 'Key missing.',
    solution: `d = {"a": 1}
val = d.pop("missing", None)  # returns None, no KeyError`,
    explanation: 'Always pass a default to dict.pop(k, default) when key presence is uncertain.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 189,
    category: 'Dicts & Sets',
    title: 'Build Inverted Index for Documents',
    prompt: 'Given {doc_id: text}, build {word: set_of_doc_ids}.',
    edgeCases: 'Case-insensitivity.',
    solution: `from collections import defaultdict

def build_index(docs: dict[int, str]) -> dict[str, set[int]]:
    idx = defaultdict(set)
    for doc_id, text in docs.items():
        for word in text.lower().split():
            idx[word].add(doc_id)
    return dict(idx)`,
    explanation: 'Core data structure behind full-text search engines.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 190,
    category: 'Dicts & Sets',
    title: 'Check if Subset / Superset',
    prompt: 'Check if all required permissions are present in user_perms.',
    edgeCases: 'Empty required set -> True.',
    solution: `required = {"read", "write"}
user_perms = {"read", "write", "admin"}
has_access = required <= user_perms  # True (issubset)`,
    explanation: 'Set <= checks issubset concisely.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 191,
    category: 'Dicts & Sets',
    title: 'Sort Dict by Key',
    prompt: 'Return a new dict with keys sorted alphabetically.',
    edgeCases: 'Mixed key types raise TypeError.',
    solution: `d = {"c": 3, "a": 1, "b": 2}
sorted_d = dict(sorted(d.items()))  # {"a": 1, "b": 2, "c": 3}`,
    explanation: 'Python 3.7+ dicts preserve the sorted insertion order.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 192,
    category: 'Dicts & Sets',
    title: 'Find Two Non-Overlapping Sets of Unique Chars',
    prompt: 'Given a list of words, find max(len(w1) * len(w2)) where w1 and w2 share no letters.',
    edgeCases: 'No valid pair -> 0.',
    solution: `def max_product_words(words: list[str]) -> int:
    sets = [(set(w), len(w)) for w in words]
    best = 0
    for i in range(len(sets)):
        for j in range(i + 1, len(sets)):
            if sets[i][0].isdisjoint(sets[j][0]):
                best = max(best, sets[i][1] * sets[j][1])
    return best`,
    explanation: 'Precompute char sets (or bitmasks for O(1) overlap check).',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 193,
    category: 'Dicts & Sets',
    title: 'Detect Duplicate File Content by Hash',
    prompt: 'Group file paths by their content hash to find duplicate files.',
    edgeCases: 'Unique files (filter len(paths) > 1).',
    solution: `from collections import defaultdict

def find_dup_groups(files: list[tuple[str, str]]) -> list[list[str]]:
    by_content = defaultdict(list)
    for path, content in files:
        by_content[hash(content)].append(path)
    return [paths for paths in by_content.values() if len(paths) > 1]`,
    explanation: 'Use hashlib.sha256 in production instead of built-in randomized hash().',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 194,
    category: 'Dicts & Sets',
    title: 'Convert List of Key-Value Pairs with Duplicate Keys',
    prompt: 'Convert [("a", 1), ("b", 2), ("a", 3)] into {"a": [1, 3], "b": [2]}.',
    edgeCases: 'dict(pairs) would overwrite "a": 1!',
    solution: `from collections import defaultdict

def pairs_to_multidict(pairs: list[tuple[str, int]]) -> dict[str, list[int]]:
    out = defaultdict(list)
    for k, v in pairs:
        out[k].append(v)
    return dict(out)`,
    explanation: 'Use defaultdict(list) whenever keys can repeat.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 195,
    category: 'Dicts & Sets',
    title: 'True & 1 Key Collision in Python Dicts',
    prompt: 'What does {True: "yes", 1: "no", 1.0: "maybe"} evaluate to, and why?',
    edgeCases: 'True == 1 == 1.0 and hash(True) == hash(1) == hash(1.0) == 1!',
    solution: `d = {True: "yes", 1: "no", 1.0: "maybe"}
print(d)  # {True: "maybe"}`,
    explanation: 'Dict keeps the first key (True) and overwrites the value because all three are equal and share the same hash.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 196,
    category: 'Dicts & Sets',
    title: 'Empty Set Literal Gotcha ({} vs set())',
    prompt: 'What is the type of `{}` in Python, and how do you create an empty set?',
    edgeCases: '{} is an empty dict, NOT an empty set.',
    solution: `a = {}       # dict!
b = set()    # empty set`,
    explanation: 'Classic beginner/screening question.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 197,
    category: 'Dicts & Sets',
    title: 'Read-Only Dict View (MappingProxyType)',
    prompt: 'Expose a dictionary as read-only without copying it.',
    edgeCases: 'Attempting to mutate raises TypeError.',
    solution: `from types import MappingProxyType

_internal = {"env": "prod"}
public_cfg = MappingProxyType(_internal)`,
    explanation: 'Zero-copy read-only wrapper around a dict.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 198,
    category: 'Dicts & Sets',
    title: 'Longest Harmonious Subsequence',
    prompt: 'Find max length of subsequence where max - min == 1.',
    edgeCases: 'All equal elements -> 0.',
    solution: `from collections import Counter

def find_lhs(nums: list[int]) -> int:
    c = Counter(nums)
    return max((c[x] + c[x + 1] for x in c if x + 1 in c), default=0)`,
    explanation: 'O(N) using frequency counts.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 199,
    category: 'Dicts & Sets',
    title: 'Unique Morse Code Representations',
    prompt: 'Transform each word to Morse code and return the number of distinct Morse representations.',
    edgeCases: 'Empty list -> 0.',
    solution: `def unique_morse(words: list[str]) -> int:
    morse = [".-","-...","-.-.","-..",".","..-.","--.","....","..",
             ".---","-.-",".-..","--","-.","---",".--.","--.-",".-.",
             "...","-","..-","...-",".--","-..-","-.--","--.."]
    return len({"".join(morse[ord(c) - ord('a')] for c in w) for w in words})`,
    explanation: 'Set comprehension deduplicates transformed strings.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 200,
    category: 'Dicts & Sets',
    title: 'Check Valid Sudoku Row/Col/Box Uniqueness',
    prompt: 'Validate a 9x9 Sudoku board using sets of seen (row, val), (col, val), and (box, val).',
    edgeCases: 'Ignore "." cells.',
    solution: `def is_valid_sudoku(board: list[list[str]]) -> bool:
    seen = set()
    for r in range(9):
        for c in range(9):
            v = board[r][c]
            if v == ".":
                continue
            keys = [(r, "r", v), (c, "c", v), (r // 3, c // 3, v)]
            if any(k in seen for k in keys):
                return False
            seen.update(keys)
    return True`,
    explanation: 'Single-pass validation with tagged tuples in one set.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 201,
    category: 'Dicts & Sets',
    title: 'Word Frequency Ignoring Stopwords',
    prompt: 'Count word frequencies in text while excluding a set of stopwords.',
    edgeCases: 'Case-insensitivity.',
    solution: `from collections import Counter

def clean_freq(text: str, stopwords: set[str]) -> Counter:
    return Counter(w for w in text.lower().split() if w not in stopwords)`,
    explanation: 'Combine generator filtering with Counter.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 202,
    category: 'Dicts & Sets',
    title: 'Find All Keys with Duplicate Values',
    prompt: 'Return a set of keys whose values appear more than once in the dict.',
    edgeCases: 'Unique values -> empty set.',
    solution: `from collections import Counter

def keys_with_dup_values(d: dict) -> set:
    val_counts = Counter(d.values())
    return {k for k, v in d.items() if val_counts[v] > 1}`,
    explanation: 'Two-pass O(N) using Counter on d.values().',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 203,
    category: 'Dicts & Sets',
    title: 'Dict Views Are Dynamic (keys(), values(), items())',
    prompt: 'What happens to `ks = d.keys()` if you add a new key to `d` afterward?',
    edgeCases: 'Dict views reflect live mutations; list(d.keys()) is a static snapshot.',
    solution: `d = {"a": 1}
ks = d.keys()
d["b"] = 2
print(list(ks))  # ["a", "b"] (live view!)`,
    explanation: 'Dict views are dynamic window objects, not copied lists.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 204,
    category: 'Dicts & Sets',
    title: 'Frozenset for Set of Sets',
    prompt: 'Why does `{ {1, 2}, {3, 4} }` raise TypeError, and how do you represent a set of sets?',
    edgeCases: 'Mutable sets are unhashable.',
    solution: `set_of_sets = {frozenset({1, 2}), frozenset({3, 4})}`,
    explanation: 'frozenset is immutable and hashable.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 205,
    category: 'Dicts & Sets',
    title: 'Two-Way Mapping (Bijection Dict)',
    prompt: 'Design a simple bidirectional dict supporting get_by_key and get_by_val in O(1).',
    edgeCases: 'Updating/deleting must keep both dicts in sync.',
    solution: `class BiDict:
    def __init__(self):
        self.k2v = {}
        self.v2k = {}

    def put(self, k, v):
        self.k2v[k] = v
        self.v2k[v] = k`,
    explanation: 'Maintain two synchronized dicts for O(1) lookup in either direction.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 206,
    category: 'Dicts & Sets',
    title: 'Find Itinerary / Linked Chain in Dict',
    prompt: 'Given {city: next_city} and start city, reconstruct the full route.',
    edgeCases: 'Cycle protection with visited set.',
    solution: `def trace_route(edges: dict[str, str], start: str) -> list[str]:
    route = [start]
    seen = {start}
    cur = start
    while cur in edges and edges[cur] not in seen:
        cur = edges[cur]
        seen.add(cur)
        route.append(cur)
    return route`,
    explanation: 'Simple graph traversal over a dict.',
    status: 'Not Started',
    notes: '',
  },
];
