import { PythonBasicQuestion } from '../../types';

// 44 additional Strings questions (IDs 119..162) -> total 50 with IDs 15..20
export const extraStringsQuestions: PythonBasicQuestion[] = [
  {
    id: 119,
    category: 'Strings',
    title: 'Count Vowels and Consonants',
    prompt: 'Return (vowel_count, consonant_count) for a string, ignoring spaces and punctuation.',
    edgeCases: 'Uppercase letters, digits, empty string.',
    solution: `def count_vowels_consonants(s: str) -> tuple[int, int]:
    vowels = set("aeiou")
    v = c = 0
    for ch in s.lower():
        if ch.isalpha():
            if ch in vowels:
                v += 1
            else:
                c += 1
    return v, c`,
    explanation: 'Check ch.isalpha() first so digits and spaces are not counted as consonants.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 120,
    category: 'Strings',
    title: 'Longest Common Prefix',
    prompt: 'Find the longest common prefix string among a list of strings.',
    edgeCases: 'Empty list -> "", single string, no common prefix.',
    solution: `def longest_common_prefix(strs: list[str]) -> str:
    if not strs:
        return ""
    prefix = []
    for chars in zip(*strs):
        if len(set(chars)) == 1:
            prefix.append(chars[0])
        else:
            break
    return "".join(prefix)`,
    explanation: 'zip(*strs) stops at the shortest string and compares column by column.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 121,
    category: 'Strings',
    title: 'Valid Parentheses (Single & Multi-Type)',
    prompt: 'Check if a string of (), {}, [] brackets is balanced and properly nested.',
    edgeCases: 'Odd length, closing bracket first, unclosed opening brackets.',
    solution: `def is_valid_brackets(s: str) -> bool:
    pairs = {')': '(', '}': '{', ']': '['}
    stack = []
    for ch in s:
        if ch in pairs:
            if not stack or stack.pop() != pairs[ch]:
                return False
        else:
            stack.append(ch)
    return not stack`,
    explanation: 'O(N) time and space using a stack.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 122,
    category: 'Strings',
    title: 'Check Isomorphic Strings',
    prompt: 'Return True if characters in s can be replaced one-to-one (bijection) to get t.',
    edgeCases: 'Two chars in s mapping to same char in t ("ab" vs "aa" -> False).',
    solution: `def is_isomorphic(s: str, t: str) -> bool:
    if len(s) != len(t):
        return False
    return len(set(zip(s, t))) == len(set(s)) == len(set(t))`,
    explanation: 'A bijection exists iff unique pair count equals unique char counts of both strings.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 123,
    category: 'Strings',
    title: 'Word Pattern Matching',
    prompt: 'Check if pattern "abba" matches string "dog cat cat dog" with a 1-to-1 bijection.',
    edgeCases: 'Different word count vs pattern length.',
    solution: `def word_pattern(pattern: str, s: str) -> bool:
    words = s.split()
    if len(pattern) != len(words):
        return False
    return len(set(zip(pattern, words))) == len(set(pattern)) == len(set(words))`,
    explanation: 'Same bijection invariant as isomorphic strings.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 124,
    category: 'Strings',
    title: 'Check String Rotation',
    prompt: 'Check if string goal can be obtained by rotating string s.',
    edgeCases: 'Different lengths, empty strings.',
    solution: `def rotate_string(s: str, goal: str) -> bool:
    return len(s) == len(goal) and goal in (s + s)`,
    explanation: 'Every rotation of s is a substring of s + s.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 125,
    category: 'Strings',
    title: 'Find All Permutations of a Short String',
    prompt: 'Return all unique permutations of a string.',
    edgeCases: 'Duplicate characters ("aab" -> 3 unique permutations, not 6).',
    solution: `from itertools import permutations

def unique_permutations(s: str) -> list[str]:
    return sorted({"".join(p) for p in permutations(s)})`,
    explanation: 'Using a set deduplicates permutations when input has repeated chars.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 126,
    category: 'Strings',
    title: 'Title Case Without str.title() Apostrophe Bug',
    prompt: 'Capitalize the first letter of each word without breaking "don\'t" into "Don\'T".',
    edgeCases: 'Multiple spaces, contractions.',
    solution: `def smart_title(s: str) -> str:
    return " ".join(w[0].upper() + w[1:].lower() if w else "" for w in s.split(" "))`,
    explanation: 'Built-in str.title() capitalizes after apostrophes ("Don\'T"); splitting words avoids that.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 127,
    category: 'Strings',
    title: 'CamelCase to snake_case',
    prompt: 'Convert "getUserById" or "HTTPServerError" to snake_case.',
    edgeCases: 'Consecutive uppercase acronyms.',
    solution: `import re

def to_snake_case(name: str) -> str:
    s1 = re.sub(r"(.)([A-Z][a-z]+)", r"\\1_\\2", name)
    return re.sub(r"([a-z0-9])([A-Z])", r"\\1_\\2", s1).lower()`,
    explanation: 'Two-pass regex handles both camelCase and acronyms like HTTPServer.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 128,
    category: 'Strings',
    title: 'snake_case to camelCase',
    prompt: 'Convert "user_first_name" to "userFirstName".',
    edgeCases: 'Leading/trailing underscores, empty string.',
    solution: `def to_camel_case(s: str) -> str:
    parts = [p for p in s.split("_") if p]
    if not parts:
        return ""
    return parts[0].lower() + "".join(p.capitalize() for p in parts[1:])`,
    explanation: 'Split on "_", lowercase first part, capitalize remaining parts.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 129,
    category: 'Strings',
    title: 'Check if String Is a Valid Pangram',
    prompt: 'Return True if sentence contains every letter a-z at least once.',
    edgeCases: 'Mixed case, spaces, punctuation.',
    solution: `import string

def is_pangram(s: str) -> bool:
    return set(string.ascii_lowercase).issubset(s.lower())`,
    explanation: 'Set subset check in O(N) time.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 130,
    category: 'Strings',
    title: 'Check Subsequence (Is s a Subsequence of t?)',
    prompt: 'Return True if s can be formed by deleting 0 or more chars from t without reordering.',
    edgeCases: 'Empty s -> True, s longer than t -> False.',
    solution: `def is_subsequence(s: str, t: str) -> bool:
    it = iter(t)
    return all(ch in it for ch in s)`,
    explanation: 'Elegant O(N) Python idiom: `ch in it` advances the iterator forward without backtracking.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 131,
    category: 'Strings',
    title: 'Length of Last Word',
    prompt: 'Return the length of the last word in a string separated by spaces.',
    edgeCases: 'Trailing spaces ("Hello World   " -> 5).',
    solution: `def length_of_last_word(s: str) -> int:
    s = s.rstrip()
    return len(s) - 1 - s.rfind(" ")`,
    explanation: 'O(N) without allocating a list of all words via split().',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 132,
    category: 'Strings',
    title: 'Ransom Note Check',
    prompt: 'Return True if ransomNote can be constructed from characters in magazine (each used once).',
    edgeCases: 'Duplicate letters.',
    solution: `from collections import Counter

def can_construct(ransom_note: str, magazine: str) -> bool:
    return not (Counter(ransom_note) - Counter(magazine))`,
    explanation: 'Counter subtraction keeps only positive remaining deficits.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 133,
    category: 'Strings',
    title: 'Reverse Only Letters in a String',
    prompt: 'Reverse only alphabetic characters while keeping digits/punctuation in their original positions.',
    edgeCases: 'No letters, all letters.',
    solution: `def reverse_only_letters(s: str) -> str:
    arr = list(s)
    l, r = 0, len(arr) - 1
    while l < r:
        if not arr[l].isalpha():
            l += 1
        elif not arr[r].isalpha():
            r -= 1
        else:
            arr[l], arr[r] = arr[r], arr[l]
            l += 1; r -= 1
    return "".join(arr)`,
    explanation: 'Two pointers skipping non-alpha characters.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 134,
    category: 'Strings',
    title: 'Remove Adjacent Duplicates in String',
    prompt: 'Repeatedly remove adjacent duplicate pairs (e.g., "abbaca" -> "ca").',
    edgeCases: 'Chain reactions after removal.',
    solution: `def remove_adjacent_dups(s: str) -> str:
    stack = []
    for ch in s:
        if stack and stack[-1] == ch:
            stack.pop()
        else:
            stack.append(ch)
    return "".join(stack)`,
    explanation: 'Stack handles cascading removals in O(N) time.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 135,
    category: 'Strings',
    title: 'Add Binary Strings',
    prompt: 'Given two binary strings a and b, return their sum as a binary string without int(a, 2).',
    edgeCases: 'Different lengths, final carry ("1" + "1" -> "10").',
    solution: `def add_binary(a: str, b: str) -> str:
    i, j, carry = len(a) - 1, len(b) - 1, 0
    res = []
    while i >= 0 or j >= 0 or carry:
        total = carry
        if i >= 0: total += int(a[i]); i -= 1
        if j >= 0: total += int(b[j]); j -= 1
        carry, bit = divmod(total, 2)
        res.append(str(bit))
    return "".join(reversed(res))`,
    explanation: 'Right-to-left addition with carry.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 136,
    category: 'Strings',
    title: 'Mask Sensitive String (Credit Card / Email)',
    prompt: 'Mask all characters of a card number except the last 4 digits.',
    edgeCases: 'String shorter than 4 chars.',
    solution: `def mask_card(num: str) -> str:
    clean = num.replace(" ", "")
    if len(clean) <= 4:
        return clean
    return "*" * (len(clean) - 4) + clean[-4:]`,
    explanation: 'Simple string slicing and repetition.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 137,
    category: 'Strings',
    title: 'Count Substring Occurrences (Overlapping)',
    prompt: 'Count how many times sub appears in s, INCLUDING overlapping matches ("aaa", "aa" -> 2).',
    edgeCases: 'str.count() is non-overlapping ("aaa".count("aa") == 1!).',
    solution: `def count_overlapping(s: str, sub: str) -> int:
    if not sub:
        return 0
    count = start = 0
    while (idx := s.find(sub, start)) != -1:
        count += 1
        start = idx + 1
    return count`,
    explanation: 'Advance start to idx + 1 (instead of idx + len(sub)) to catch overlaps.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 138,
    category: 'Strings',
    title: 'Longest Palindrome Buildable from Letters',
    prompt: 'Given characters in s, return the length of the longest palindrome that can be built.',
    edgeCases: 'All even counts vs one odd center.',
    solution: `from collections import Counter

def longest_palindrome_len(s: str) -> int:
    counts = Counter(s).values()
    length = sum((c // 2) * 2 for c in counts)
    return length + 1 if any(c % 2 == 1 for c in counts) else length`,
    explanation: 'Use all even pairs plus at most one odd character in the middle.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 139,
    category: 'Strings',
    title: 'Valid Palindrome II (At Most One Deletion)',
    prompt: 'Return True if s can become a palindrome after deleting at most one character.',
    edgeCases: 'Mismatch at both sides.',
    solution: `def valid_palindrome_ii(s: str) -> bool:
    def is_pal(l: int, r: int) -> bool:
        while l < r:
            if s[l] != s[r]:
                return False
            l += 1; r -= 1
        return True

    l, r = 0, len(s) - 1
    while l < r:
        if s[l] != s[r]:
            return is_pal(l + 1, r) or is_pal(l, r - 1)
        l += 1; r -= 1
    return True`,
    explanation: 'On first mismatch, try skipping either left or right character.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 140,
    category: 'Strings',
    title: 'Implement strStr() / Find Needle in Haystack',
    prompt: 'Return the first index of needle in haystack without str.find().',
    edgeCases: 'Empty needle -> 0.',
    solution: `def str_str(haystack: str, needle: str) -> int:
    if not needle:
        return 0
    n, m = len(haystack), len(needle)
    for i in range(n - m + 1):
        if haystack[i:i + m] == needle:
            return i
    return -1`,
    explanation: 'Sliding slice comparison in O(N * M).',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 141,
    category: 'Strings',
    title: 'Remove All Punctuation from String',
    prompt: 'Strip all ASCII punctuation efficiently using str.translate().',
    edgeCases: 'Unicode vs ASCII punctuation.',
    solution: `import string

def strip_punctuation(s: str) -> str:
    return s.translate(str.maketrans("", "", string.punctuation))`,
    explanation: 'str.translate() runs in C and is much faster than regex or loops.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 142,
    category: 'Strings',
    title: 'Check if String Is Valid IPv4 Address',
    prompt: 'Validate whether a string is a valid IPv4 address (4 octets 0..255, no leading zeros).',
    edgeCases: '"01.1.1.1" -> False, "256.1.1.1" -> False, "0.0.0.0" -> True.',
    solution: `def is_valid_ipv4(ip: str) -> bool:
    parts = ip.split(".")
    if len(parts) != 4:
        return False
    for p in parts:
        if not p.isdigit() or not (0 <= int(p) <= 255):
            return False
        if len(p) > 1 and p[0] == "0":
            return False
    return True`,
    explanation: 'Check digit-only, range 0..255, and no leading zero.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 143,
    category: 'Strings',
    title: 'URL Slug Generator',
    prompt: 'Convert a blog title like "  Hello, World! 2026  " into "hello-world-2026".',
    edgeCases: 'Consecutive hyphens, leading/trailing punctuation.',
    solution: `import re

def slugify(text: str) -> str:
    s = re.sub(r"[^a-z0-9]+", "-", text.lower())
    return s.strip("-")`,
    explanation: 'Replace non-alphanumeric runs with single "-" and strip edges.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 144,
    category: 'Strings',
    title: 'Find Shortest Word in a Sentence',
    prompt: 'Return the shortest word in a sentence (first one on tie).',
    edgeCases: 'Empty string -> "".',
    solution: `def shortest_word(s: str) -> str:
    words = s.split()
    return min(words, key=len) if words else ""`,
    explanation: 'min() with key=len returns the first minimum on ties.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 145,
    category: 'Strings',
    title: 'Backspace String Compare',
    prompt: 'Given strings s and t where "#" means backspace, check if both produce the same final string.',
    edgeCases: 'Multiple "#" on empty string.',
    solution: `def backspace_compare(s: str, t: str) -> bool:
    def build(text: str) -> list[str]:
        st = []
        for ch in text:
            if ch == "#":
                if st: st.pop()
            else:
                st.append(ch)
        return st
    return build(s) == build(t)`,
    explanation: 'Stack simulation in O(N + M) time.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 146,
    category: 'Strings',
    title: 'Caesar Cipher Encryption',
    prompt: 'Shift all lowercase letters in s by k positions (wrapping z -> a).',
    edgeCases: 'k > 26, spaces/punctuation preserved.',
    solution: `def caesar_encrypt(s: str, k: int) -> str:
    k %= 26
    out = []
    for ch in s:
        if 'a' <= ch <= 'z':
            out.append(chr((ord(ch) - ord('a') + k) % 26 + ord('a')))
        else:
            out.append(ch)
    return "".join(out)`,
    explanation: 'Modular arithmetic on ord(ch) - ord("a").',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 147,
    category: 'Strings',
    title: 'Find Difference Between Two Strings',
    prompt: 't is formed by shuffling s and adding one extra character. Find the extra character.',
    edgeCases: 'Extra char is a duplicate of an existing char.',
    solution: `def find_the_difference(s: str, t: str) -> str:
    code = 0
    for ch in s + t:
        code ^= ord(ch)
    return chr(code)`,
    explanation: 'XOR of all character codes isolates the single added character in O(1) space.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 148,
    category: 'Strings',
    title: 'Convert String to Integer (atoi Basics)',
    prompt: 'Parse leading whitespace, optional +/- sign, and digits from a string.',
    edgeCases: 'Empty string, non-digit start ("abc" -> 0), trailing letters ("42abc" -> 42).',
    solution: `def simple_atoi(s: str) -> int:
    s = s.lstrip()
    if not s:
        return 0
    sign = 1
    i = 0
    if s[0] in ("+", "-"):
        sign = -1 if s[0] == "-" else 1
        i = 1
    num = 0
    while i < len(s) and s[i].isdigit():
        num = num * 10 + int(s[i])
        i += 1
    return sign * num`,
    explanation: 'Sequential state parsing without exceptions.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 149,
    category: 'Strings',
    title: 'Most Common Character (Tie-Break Alphabetical)',
    prompt: 'Return the most frequent character in s; break ties alphabetically.',
    edgeCases: 'Empty string -> "".',
    solution: `from collections import Counter

def most_common_char(s: str) -> str:
    if not s:
        return ""
    counts = Counter(s)
    return min(counts, key=lambda ch: (-counts[ch], ch))`,
    explanation: 'min() with (-count, ch) picks highest count, lowest char on ties.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 150,
    category: 'Strings',
    title: 'Check if String Has All Unique Characters',
    prompt: 'Return True if no character repeats in s.',
    edgeCases: 'Empty string -> True.',
    solution: `def has_unique_chars(s: str) -> bool:
    return len(set(s)) == len(s)`,
    explanation: 'O(N) time and space.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 151,
    category: 'Strings',
    title: 'Split String by Multiple Delimiters',
    prompt: 'Split "a,b;c|d" on comma, semicolon, or pipe.',
    edgeCases: 'Consecutive delimiters.',
    solution: `import re

def multi_split(s: str) -> list[str]:
    return [p for p in re.split(r"[,;|]+", s) if p]`,
    explanation: 're.split() handles arbitrary delimiter patterns.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 152,
    category: 'Strings',
    title: 'Format Number with Thousands Separators',
    prompt: 'Format 1234567 as "1,234,567" using Python f-strings.',
    edgeCases: 'Floats with 2 decimals.',
    solution: `n = 1234567.89
formatted_int = f"{1234567:,}"   # "1,234,567"
formatted_flt = f"{n:,.2f}"      # "1,234,567.89"`,
    explanation: 'Built-in format specifiers handle comma grouping cleanly.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 153,
    category: 'Strings',
    title: 'Why "".join() Beats += in Loops',
    prompt: 'Explain the time complexity difference between building a string with += vs "".join().',
    edgeCases: 'Strings are immutable in Python.',
    solution: `# O(N^2) worst-case (creates new string each iteration):
# s = ""
# for w in words: s += w

# O(N) total time:
s = "".join(words)`,
    explanation: '"".join() pre-calculates total length in C and copies once.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 154,
    category: 'Strings',
    title: 'Encode and Decode Strings (Length-Prefix)',
    prompt: 'Serialize a list of strings (which may contain any char like "#") into one string and decode it back.',
    edgeCases: 'Empty strings inside list, "#" inside strings.',
    solution: `def encode(strs: list[str]) -> str:
    return "".join(f"{len(s)}#{s}" for s in strs)

def decode(s: str) -> list[str]:
    res, i = [], 0
    while i < len(s):
        j = s.index("#", i)
        length = int(s[i:j])
        res.append(s[j + 1 : j + 1 + length])
        i = j + 1 + length
    return res`,
    explanation: 'Length-prefix framing avoids delimiter escaping issues.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 155,
    category: 'Strings',
    title: 'Balanced String Split (R and L)',
    prompt: 'Count max number of balanced substrings with equal R and L counts.',
    edgeCases: 'Greedy split whenever balance hits 0.',
    solution: `def balanced_string_split(s: str) -> int:
    bal = count = 0
    for ch in s:
        bal += 1 if ch == "R" else -1
        if bal == 0:
            count += 1
    return count`,
    explanation: 'O(N) greedy counter.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 156,
    category: 'Strings',
    title: 'Compare Version Numbers',
    prompt: 'Compare two version strings "1.01" and "1.001" -> 0, "1.2" vs "1.10" -> -1.',
    edgeCases: 'Trailing ".0.0", unequal segment counts.',
    solution: `from itertools import zip_longest

def compare_versions(v1: str, v2: str) -> int:
    for a, b in zip_longest(v1.split("."), v2.split("."), fillvalue="0"):
        ia, ib = int(a), int(b)
        if ia != ib:
            return 1 if ia > ib else -1
    return 0`,
    explanation: 'zip_longest(..., fillvalue="0") pads shorter version strings cleanly.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 157,
    category: 'Strings',
    title: 'Remove Prefix / Suffix Safely (Python 3.9+)',
    prompt: 'Why is s.removeprefix("pre_") safer than s.lstrip("pre_")?',
    edgeCases: 'lstrip() strips ANY character in the set, not the exact substring!',
    solution: `s = "pre_prepare"
print(s.lstrip("pre_"))        # "are" (BUG: stripped 'p','r','e'!)
print(s.removeprefix("pre_"))  # "prepare" (exact substring)`,
    explanation: 'Very common Python interview gotcha: strip/lstrip/rstrip take a character set, not a substring.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 158,
    category: 'Strings',
    title: 'Check Repeated Substring Pattern',
    prompt: 'Return True if s can be constructed by repeating a substring multiple times ("abab" -> True).',
    edgeCases: 'Single char -> False.',
    solution: `def repeated_substring_pattern(s: str) -> bool:
    return s in (s + s)[1:-1]`,
    explanation: 'If s is periodic, s appears inside (s + s) excluding the trivial first/last alignments.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 159,
    category: 'Strings',
    title: 'Count Words in String (Without Empty Splits)',
    prompt: 'Explain the difference between s.split() and s.split(" ").',
    edgeCases: 'Multiple spaces, leading/trailing spaces, empty string "".',
    solution: `"".split()     # []   (0 words)
"".split(" ")  # [""] (1 empty string!)
"a  b".split()     # ["a", "b"]
"a  b".split(" ")  # ["a", "", "b"]`,
    explanation: 'Use s.split() with no args for word tokenization.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 160,
    category: 'Strings',
    title: 'Reverse Vowels of a String',
    prompt: 'Reverse only the vowels (a, e, i, o, u, case-insensitive) in a string.',
    edgeCases: 'Uppercase vowels.',
    solution: `def reverse_vowels(s: str) -> str:
    vowels = set("aeiouAEIOU")
    arr = list(s)
    l, r = 0, len(arr) - 1
    while l < r:
        if arr[l] not in vowels: l += 1
        elif arr[r] not in vowels: r -= 1
        else:
            arr[l], arr[r] = arr[r], arr[l]
            l += 1; r -= 1
    return "".join(arr)`,
    explanation: 'Two pointers in O(N) time.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 161,
    category: 'Strings',
    title: 'str vs bytes (UTF-8 Encoding/Decoding)',
    prompt: 'Convert between Python str and UTF-8 bytes, and explain why len(bytes) != len(str) for emojis/Unicode.',
    edgeCases: 'Multi-byte UTF-8 characters.',
    solution: `text = "café 🚀"
raw = text.encode("utf-8")   # bytes (multi-byte per non-ASCII char)
decoded = raw.decode("utf-8")`,
    explanation: 'str is a sequence of Unicode code points; bytes is raw 8-bit octets.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 162,
    category: 'Strings',
    title: 'Extract All Numbers from a Mixed String',
    prompt: 'Extract all integers (including multi-digit) from "ord12_item345_x9" -> [12, 345, 9].',
    edgeCases: 'No digits -> [].',
    solution: `import re

def extract_ints(s: str) -> list[int]:
    return [int(x) for x in re.findall(r"\\d+", s)]`,
    explanation: 're.findall(r"\\d+", s) groups contiguous digits.',
    status: 'Not Started',
    notes: '',
  },
];
