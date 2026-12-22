import { PythonBasicQuestion } from '../../types';

// 44 additional Loops & Logic questions (IDs 75..118) -> total 50 with IDs 9..14
export const extraLoopsLogicQuestions: PythonBasicQuestion[] = [
  {
    id: 75,
    category: 'Loops & Logic',
    title: 'Sieve of Eratosthenes (All Primes <= N)',
    prompt: 'Generate all prime numbers up to N using the Sieve of Eratosthenes.',
    edgeCases: 'N < 2 -> [].',
    solution: `def sieve(n: int) -> list[int]:
    if n < 2:
        return []
    is_p = [True] * (n + 1)
    is_p[0] = is_p[1] = False
    for p in range(2, int(n ** 0.5) + 1):
        if is_p[p]:
            for mult in range(p * p, n + 1, p):
                is_p[mult] = False
    return [i for i, ok in enumerate(is_p) if ok]`,
    explanation: 'O(N log log N) time; start inner loop at p * p.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 76,
    category: 'Loops & Logic',
    title: 'Greatest Common Divisor (Euclidean Algorithm)',
    prompt: 'Compute GCD(a, b) iteratively without math.gcd.',
    edgeCases: 'One number is 0, negative inputs.',
    solution: `def gcd(a: int, b: int) -> int:
    a, b = abs(a), abs(b)
    while b:
        a, b = b, a % b
    return a`,
    explanation: 'Euclidean algorithm runs in O(log(min(a, b))).',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 77,
    category: 'Loops & Logic',
    title: 'Least Common Multiple (LCM)',
    prompt: 'Compute LCM(a, b) using GCD.',
    edgeCases: 'a == 0 or b == 0 -> 0.',
    solution: `import math

def lcm(a: int, b: int) -> int:
    if a == 0 or b == 0:
        return 0
    return abs(a * b) // math.gcd(a, b)`,
    explanation: 'Divide before multiplying (a // gcd * b) in fixed-width languages; Python has arbitrary-precision ints.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 78,
    category: 'Loops & Logic',
    title: 'Reverse an Integer Without String Conversion',
    prompt: 'Reverse the digits of an integer (e.g., 1234 -> 4321, -120 -> -21).',
    edgeCases: 'Trailing zeros, negative numbers.',
    solution: `def reverse_int(n: int) -> int:
    sign = -1 if n < 0 else 1
    n = abs(n)
    rev = 0
    while n:
        rev = rev * 10 + n % 10
        n //= 10
    return sign * rev`,
    explanation: 'Extract digits with % 10 and //= 10.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 79,
    category: 'Loops & Logic',
    title: 'Check Armstrong (Narcissistic) Number',
    prompt: 'Check if a number equals the sum of its digits raised to the power of digit count (e.g., 153 = 1^3 + 5^3 + 3^3).',
    edgeCases: 'Single-digit numbers are all Armstrong numbers.',
    solution: `def is_armstrong(n: int) -> bool:
    if n < 0:
        return False
    digits = [int(d) for d in str(n)]
    p = len(digits)
    return sum(d ** p for d in digits) == n`,
    explanation: 'Clean Pythonic digit decomposition.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 80,
    category: 'Loops & Logic',
    title: 'Sum of Digits Until Single Digit (Digital Root)',
    prompt: 'Repeatedly sum digits of n until a single digit remains (e.g., 38 -> 11 -> 2).',
    edgeCases: 'n == 0 -> 0.',
    solution: `def add_digits(n: int) -> int:
    while n >= 10:
        s = 0
        while n:
            s += n % 10
            n //= 10
        n = s
    return n

# O(1) math formula: 0 if n == 0 else 1 + (n - 1) % 9`,
    explanation: 'Loop works cleanly; digital root formula does it in O(1).',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 81,
    category: 'Loops & Logic',
    title: 'Check Power of Two',
    prompt: 'Check if a positive integer n is a power of 2 in O(1) time.',
    edgeCases: 'n <= 0 -> False.',
    solution: `def is_power_of_two(n: int) -> bool:
    return n > 0 and (n & (n - 1)) == 0`,
    explanation: 'Powers of 2 have exactly one set bit; n & (n - 1) clears the lowest set bit.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 82,
    category: 'Loops & Logic',
    title: 'Count Set Bits (Hamming Weight)',
    prompt: 'Count the number of 1 bits in the binary representation of a non-negative integer.',
    edgeCases: 'n == 0.',
    solution: `def count_bits(n: int) -> int:
    count = 0
    while n:
        n &= n - 1
        count += 1
    return count`,
    explanation: 'Brian Kernighan algorithm loops only as many times as there are 1 bits (or n.bit_count() in Python 3.10+).',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 83,
    category: 'Loops & Logic',
    title: 'Fast Exponentiation (pow(x, n))',
    prompt: 'Implement integer power(x, n) in O(log n) time using binary exponentiation.',
    edgeCases: 'n == 0 -> 1, negative n -> 1 / pow(x, -n).',
    solution: `def fast_pow(x: float, n: int) -> float:
    if n < 0:
        x = 1 / x
        n = -n
    res = 1.0
    while n:
        if n & 1:
            res *= x
        x *= x
        n >>= 1
    return res`,
    explanation: 'Squaring the base halves the exponent each iteration.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 84,
    category: 'Loops & Logic',
    title: 'Integer Square Root (Binary Search)',
    prompt: 'Return floor(sqrt(x)) without using math.sqrt or ** 0.5.',
    edgeCases: 'x == 0, x == 1.',
    solution: `def int_sqrt(x: int) -> int:
    l, r = 0, x
    ans = 0
    while l <= r:
        mid = (l + r) // 2
        if mid * mid <= x:
            ans = mid
            l = mid + 1
        else:
            r = mid - 1
    return ans`,
    explanation: 'O(log x) binary search.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 85,
    category: 'Loops & Logic',
    title: 'Decimal to Binary String',
    prompt: 'Convert a non-negative integer to binary string without bin().',
    edgeCases: 'n == 0 -> "0".',
    solution: `def to_binary(n: int) -> str:
    if n == 0:
        return "0"
    bits = []
    while n:
        bits.append(str(n % 2))
        n //= 2
    return "".join(reversed(bits))`,
    explanation: 'Collect remainders mod 2 and reverse.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 86,
    category: 'Loops & Logic',
    title: 'Pascal’s Triangle (First N Rows)',
    prompt: 'Generate the first N rows of Pascal’s triangle.',
    edgeCases: 'N == 0 -> [].',
    solution: `def pascals_triangle(n: int) -> list[list[int]]:
    rows = []
    for i in range(n):
        row = [1] * (i + 1)
        for j in range(1, i):
            row[j] = rows[i - 1][j - 1] + rows[i - 1][j]
        rows.append(row)
    return rows`,
    explanation: 'Each interior cell is the sum of the two cells directly above it.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 87,
    category: 'Loops & Logic',
    title: 'Print Pyramid Star Pattern',
    prompt: 'Generate a centered pyramid of height N using spaces and "*".',
    edgeCases: 'N <= 0.',
    solution: `def pyramid(n: int) -> list[str]:
    return [" " * (n - i - 1) + "*" * (2 * i + 1) for i in range(n)]`,
    explanation: 'Row i has (n - i - 1) leading spaces and (2*i + 1) stars.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 88,
    category: 'Loops & Logic',
    title: 'Check Happy Number',
    prompt: 'Repeatedly replace n with sum of squares of digits; return True if it reaches 1.',
    edgeCases: 'Infinite cycle (detect with a seen set or Floyd cycle detection).',
    solution: `def is_happy(n: int) -> bool:
    seen = set()
    while n != 1 and n not in seen:
        seen.add(n)
        n = sum(int(d) ** 2 for d in str(n))
    return n == 1`,
    explanation: 'If n is not happy, it eventually enters a cycle caught by seen.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 89,
    category: 'Loops & Logic',
    title: 'Collatz Conjecture Steps',
    prompt: 'Count steps to reach 1: if even n //= 2, else n = 3*n + 1.',
    edgeCases: 'n == 1 -> 0 steps.',
    solution: `def collatz_steps(n: int) -> int:
    steps = 0
    while n > 1:
        n = n // 2 if n % 2 == 0 else 3 * n + 1
        steps += 1
    return steps`,
    explanation: 'Simple while-loop state simulation.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 90,
    category: 'Loops & Logic',
    title: 'Check Leap Year',
    prompt: 'Return True if a year is a leap year (divisible by 4, except centuries unless divisible by 400).',
    edgeCases: '1900 -> False, 2000 -> True, 2024 -> True.',
    solution: `def is_leap_year(year: int) -> bool:
    return (year % 4 == 0 and year % 100 != 0) or (year % 400 == 0)`,
    explanation: 'Classic boolean precedence test.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 91,
    category: 'Loops & Logic',
    title: 'All Factors / Divisors of N',
    prompt: 'Return all positive divisors of N sorted in O(sqrt(N)) time.',
    edgeCases: 'Perfect squares (do not duplicate sqrt(N)).',
    solution: `def get_divisors(n: int) -> list[int]:
    small, large = [], []
    for d in range(1, int(n ** 0.5) + 1):
        if n % d == 0:
            small.append(d)
            if d != n // d:
                large.append(n // d)
    return small + large[::-1]`,
    explanation: 'Collecting small and large divisors separately avoids sorting.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 92,
    category: 'Loops & Logic',
    title: 'Prime Factorization of N',
    prompt: 'Return the prime factors of N > 1 as a list.',
    edgeCases: 'N itself is prime, powers of 2.',
    solution: `def prime_factors(n: int) -> list[int]:
    factors = []
    d = 2
    while d * d <= n:
        while n % d == 0:
            factors.append(d)
            n //= d
        d += 1
    if n > 1:
        factors.append(n)
    return factors`,
    explanation: 'Trial division up to sqrt(n) in O(sqrt(N)).',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 93,
    category: 'Loops & Logic',
    title: 'Trailing Zeros in N Factorial',
    prompt: 'Count trailing zeros in N! without computing N!.',
    edgeCases: 'N < 5 -> 0.',
    solution: `def trailing_zeros(n: int) -> int:
    zeros = 0
    while n >= 5:
        n //= 5
        zeros += n
    return zeros`,
    explanation: 'Count factors of 5 (since factors of 2 are always abundant).',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 94,
    category: 'Loops & Logic',
    title: 'Count Primes Less Than N',
    prompt: 'Use any() / all() with generator expressions to check primality concisely.',
    edgeCases: 'n < 2.',
    solution: `def is_prime_all(n: int) -> bool:
    return n >= 2 and all(n % d != 0 for d in range(2, int(n ** 0.5) + 1))`,
    explanation: 'all() short-circuits on the first divisor found.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 95,
    category: 'Loops & Logic',
    title: 'break vs continue vs pass',
    prompt: 'Explain the difference between break, continue, and pass inside a Python loop.',
    edgeCases: 'pass does nothing (placeholder); continue skips to next iteration; break exits loop.',
    solution: `for i in range(5):
    if i == 1:
        pass      # no-op placeholder, prints 1
    if i == 2:
        continue  # skips print(2)
    if i == 4:
        break     # exits loop before printing 4
    print(i)      # outputs: 0, 1, 3`,
    explanation: 'Common Python fundamentals check.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 96,
    category: 'Loops & Logic',
    title: 'Custom Iterator Class (__iter__ & __next__)',
    prompt: 'Implement a Countdown(start) iterator class that counts down to 1.',
    edgeCases: 'Raising StopIteration when exhausted.',
    solution: `class Countdown:
    def __init__(self, start: int):
        self.cur = start

    def __iter__(self):
        return self

    def __next__(self) -> int:
        if self.cur <= 0:
            raise StopIteration
        val = self.cur
        self.cur -= 1
        return val`,
    explanation: 'Every iterator implements __iter__ returning self and __next__ raising StopIteration.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 97,
    category: 'Loops & Logic',
    title: 'Generator with yield from',
    prompt: 'Chain multiple iterables cleanly using `yield from`.',
    edgeCases: 'Empty iterables.',
    solution: `def chain_iterables(*iterables):
    for it in iterables:
        yield from it`,
    explanation: 'yield from delegates iteration directly to the sub-iterable.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 98,
    category: 'Loops & Logic',
    title: 'Sliding Window with itertools.islice',
    prompt: 'Take the first N items from an infinite generator safely.',
    edgeCases: 'Never call list() on an infinite generator.',
    solution: `from itertools import count, islice

first_five = list(islice(count(10, 2), 5))  # [10, 12, 14, 16, 18]`,
    explanation: 'itertools.islice slices any iterator lazily without materializing it.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 99,
    category: 'Loops & Logic',
    title: 'Multiplication Table Matrix',
    prompt: 'Generate an N x N multiplication table as a 2D list.',
    edgeCases: 'N == 0 -> [].',
    solution: `def mult_table(n: int) -> list[list[int]]:
    return [[i * j for j in range(1, n + 1)] for i in range(1, n + 1)]`,
    explanation: 'Nested list comprehension.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 100,
    category: 'Loops & Logic',
    title: 'Roman Numeral to Integer',
    prompt: 'Convert a Roman numeral string (e.g., "MCMXCIV") to an integer.',
    edgeCases: 'Subtractive pairs (IV=4, IX=9, XL=40, CM=900).',
    solution: `def roman_to_int(s: str) -> int:
    vals = {'I': 1, 'V': 5, 'X': 10, 'L': 50, 'C': 100, 'D': 500, 'M': 1000}
    total = 0
    for i, ch in enumerate(s):
        if i + 1 < len(s) and vals[ch] < vals[s[i + 1]]:
            total -= vals[ch]
        else:
            total += vals[ch]
    return total`,
    explanation: 'Subtract if smaller numeral precedes a larger one, else add.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 101,
    category: 'Loops & Logic',
    title: 'Integer to Roman Numeral',
    prompt: 'Convert an integer (1..3999) to a Roman numeral string.',
    edgeCases: '4, 9, 40, 90, 400, 900.',
    solution: `def int_to_roman(num: int) -> str:
    table = [
        (1000, 'M'), (900, 'CM'), (500, 'D'), (400, 'CD'),
        (100, 'C'), (90, 'XC'), (50, 'L'), (40, 'XL'),
        (10, 'X'), (9, 'IX'), (5, 'V'), (4, 'IV'), (1, 'I'),
    ]
    res = []
    for val, sym in table:
        cnt, num = divmod(num, val)
        res.append(sym * cnt)
    return "".join(res)`,
    explanation: 'Greedy subtraction with divmod from largest symbol to smallest.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 102,
    category: 'Loops & Logic',
    title: 'Check Perfect Number',
    prompt: 'A perfect number equals the sum of its proper positive divisors (e.g., 28 = 1+2+4+7+14).',
    edgeCases: 'n <= 1 -> False.',
    solution: `def is_perfect(n: int) -> bool:
    if n <= 1:
        return False
    total = 1
    for d in range(2, int(n ** 0.5) + 1):
        if n % d == 0:
            total += d
            if d != n // d:
                total += n // d
    return total == n`,
    explanation: 'O(sqrt(N)) divisor sum.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 103,
    category: 'Loops & Logic',
    title: 'Generate All Subsets Iteratively',
    prompt: 'Generate the power set of a list iteratively without recursion.',
    edgeCases: 'Empty list -> [[]].',
    solution: `def subsets_iter(nums: list[int]) -> list[list[int]]:
    res = [[]]
    for n in nums:
        res += [curr + [n] for curr in res]
    return res`,
    explanation: 'For each number, double existing subsets by appending it.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 104,
    category: 'Loops & Logic',
    title: 'Walrus Operator (:=) in While Loops',
    prompt: 'Use the walrus operator (Python 3.8+) to read chunks from a stream until empty.',
    edgeCases: 'Parentheses around (chunk := read_fn()) are required.',
    solution: `def process_stream(read_chunk):
    while chunk := read_chunk():
        print(f"Processing {len(chunk)} bytes")`,
    explanation: 'Assignment expressions eliminate duplicate read calls before and inside the loop.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 105,
    category: 'Loops & Logic',
    title: 'Retry Loop with Exponential Backoff',
    prompt: 'Write a loop that retries a flaky callable up to max_retries times with exponential backoff.',
    edgeCases: 'Re-raise the final exception if all retries fail.',
    solution: `import time

def retry_call(fn, max_retries: int = 3, base_delay: float = 0.5):
    for attempt in range(max_retries):
        try:
            return fn()
        except Exception:
            if attempt == max_retries - 1:
                raise
            time.sleep(base_delay * (2 ** attempt))`,
    explanation: 'Practical backend pattern for transient network/DB errors.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 106,
    category: 'Loops & Logic',
    title: 'All Pairs / Combinations via itertools',
    prompt: 'Generate all 2-element combinations vs permutations of a list.',
    edgeCases: 'Order matters for permutations, not for combinations.',
    solution: `from itertools import combinations, permutations

items = [1, 2, 3]
combs = list(combinations(items, 2))  # [(1,2), (1,3), (2,3)]
perms = list(permutations(items, 2))  # [(1,2), (1,3), (2,1), (2,3), (3,1), (3,2)]`,
    explanation: 'Know itertools.combinations, permutations, and product.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 107,
    category: 'Loops & Logic',
    title: 'Check if Number Is Palindrome (No Str)',
    prompt: 'Check if integer x is a palindrome without converting to string.',
    edgeCases: 'Negative numbers -> False, trailing 0 (except 0 itself) -> False.',
    solution: `def is_int_palindrome(x: int) -> bool:
    if x < 0 or (x % 10 == 0 and x != 0):
        return False
    rev = 0
    while x > rev:
        rev = rev * 10 + x % 10
        x //= 10
    return x == rev or x == rev // 10`,
    explanation: 'Reverse only half the digits to avoid overflow and save work.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 108,
    category: 'Loops & Logic',
    title: 'Find First Missing Positive Integer',
    prompt: 'Find the smallest positive integer (> 0) missing from an unsorted list.',
    edgeCases: 'Negatives, zeros, [1,2,3] -> 4.',
    solution: `def first_missing_positive(nums: list[int]) -> int:
    s = set(nums)
    i = 1
    while i in s:
        i += 1
    return i`,
    explanation: 'O(N) time and space with set (cyclic sort achieves O(1) space).',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 109,
    category: 'Loops & Logic',
    title: 'Excel Column Title to Number',
    prompt: 'Convert Excel column title ("A" -> 1, "Z" -> 26, "AA" -> 27) to integer.',
    edgeCases: 'Base-26 without a zero digit.',
    solution: `def title_to_number(col: str) -> int:
    res = 0
    for ch in col:
        res = res * 26 + (ord(ch) - ord('A') + 1)
    return res`,
    explanation: 'Base-26 accumulation using ord().',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 110,
    category: 'Loops & Logic',
    title: 'Excel Column Number to Title',
    prompt: 'Convert positive integer (1 -> "A", 28 -> "AB") to Excel column title.',
    edgeCases: 'Decrement n by 1 before divmod(n, 26).',
    solution: `def number_to_title(n: int) -> str:
    res = []
    while n > 0:
        n -= 1
        n, rem = divmod(n, 26)
        res.append(chr(ord('A') + rem))
    return "".join(reversed(res))`,
    explanation: '1-indexed base-26 requires n -= 1 each step.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 111,
    category: 'Loops & Logic',
    title: 'any() and all() Short-Circuiting',
    prompt: 'Check if any user is admin and all users are active in one pass each.',
    edgeCases: 'any([]) is False; all([]) is True (vacuous truth!).',
    solution: `has_admin = any(u["role"] == "admin" for u in users)
all_active = all(u["active"] for u in users)`,
    explanation: 'Both stop iterating as soon as the outcome is determined.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 112,
    category: 'Loops & Logic',
    title: 'Group Consecutive Equal Elements (itertools.groupby)',
    prompt: 'Group consecutive equal items in [1,1,2,2,2,1] -> [(1,2), (2,3), (1,1)].',
    edgeCases: 'groupby only groups ADJACENT equal elements (sort first if global grouping needed).',
    solution: `from itertools import groupby

def run_lengths(items: list) -> list[tuple]:
    return [(k, len(list(g))) for k, g in groupby(items)]`,
    explanation: 'Common gotcha: itertools.groupby does not group non-adjacent duplicates.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 113,
    category: 'Loops & Logic',
    title: 'Safe Division with ZeroDivisionError Handling',
    prompt: 'Write a helper safe_divide(a, b) returning None on division by zero.',
    edgeCases: 'b == 0, float vs int.',
    solution: `def safe_divide(a: float, b: float) -> float | None:
    try:
        return a / b
    except ZeroDivisionError:
        return None`,
    explanation: 'EAFP (Easier to Ask for Forgiveness than Permission) is idiomatic in Python.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 114,
    category: 'Loops & Logic',
    title: 'Count Occurrences of Digit D in 1..N',
    prompt: 'Count how many times digit d (0..9) appears in numbers 1..N.',
    edgeCases: 'N < 1.',
    solution: `def count_digit(n: int, d: int) -> int:
    target = str(d)
    return sum(str(i).count(target) for i in range(1, n + 1))`,
    explanation: 'Concise O(N log N) solution for basic interviews.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 115,
    category: 'Loops & Logic',
    title: 'Generate Range of Floats',
    prompt: 'Why does range(0, 1, 0.1) fail, and how do you iterate decimal steps?',
    edgeCases: 'Float precision drift (use Decimal or integer scaling).',
    solution: `def float_range(start: float, stop: float, step: float):
    cur = start
    while cur < stop:
        yield round(cur, 10)
        cur += step`,
    explanation: 'Built-in range() only accepts integers.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 116,
    category: 'Loops & Logic',
    title: 'Flatten & Sum Only Numeric Values',
    prompt: 'Sum all int/float values in a mixed list, ignoring strings and booleans.',
    edgeCases: 'In Python, isinstance(True, int) is True! Exclude bool explicitly.',
    solution: `def sum_numbers(items: list) -> float:
    return sum(
        x for x in items
        if isinstance(x, (int, float)) and not isinstance(x, bool)
    )`,
    explanation: 'Classic Python gotcha: bool is a subclass of int (True == 1, False == 0).',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 117,
    category: 'Loops & Logic',
    title: 'Check Ugly Number (Prime Factors Only 2, 3, 5)',
    prompt: 'Return True if positive integer n has no prime factors other than 2, 3, or 5.',
    edgeCases: 'n <= 0 -> False, n == 1 -> True.',
    solution: `def is_ugly(n: int) -> bool:
    if n <= 0:
        return False
    for p in (2, 3, 5):
        while n % p == 0:
            n //= p
    return n == 1`,
    explanation: 'Divide out 2, 3, and 5 completely and check if 1 remains.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 118,
    category: 'Loops & Logic',
    title: 'Round-Robin Iterator Over Multiple Lists',
    prompt: 'Yield elements in round-robin order from multiple lists of different lengths.',
    edgeCases: 'Empty lists inside input.',
    solution: `from collections import deque

def round_robin(*iterables):
    q = deque(iter(it) for it in iterables)
    while q:
        it = q.popleft()
        try:
            yield next(it)
            q.append(it)
        except StopIteration:
            pass`,
    explanation: 'Queue of iterators yields one item per turn until exhausted.',
    status: 'Not Started',
    notes: '',
  },
];
