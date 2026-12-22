import { PythonBasicQuestion } from '../../types';

// 42 additional Lists & Arrays questions (IDs 33..74) -> total 50 with IDs 1..8
export const extraListsArraysQuestions: PythonBasicQuestion[] = [
  {
    id: 33,
    category: 'Lists & Arrays',
    title: 'Find Intersection of Two Sorted Lists',
    prompt: 'Return the sorted intersection (unique elements) of two sorted integer lists in O(N + M) time.',
    edgeCases: 'Empty list, no common elements, duplicate elements in inputs.',
    solution: `def sorted_intersection(a: list[int], b: list[int]) -> list[int]:
    i = j = 0
    res = []
    while i < len(a) and j < len(b):
        if a[i] < b[j]:
            i += 1
        elif a[i] > b[j]:
            j += 1
        else:
            if not res or res[-1] != a[i]:
                res.append(a[i])
            i += 1
            j += 1
    return res`,
    explanation: 'Two pointers leverage sorted order in O(N + M) time and O(1) extra space.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 34,
    category: 'Lists & Arrays',
    title: 'Merge Two Sorted Lists',
    prompt: 'Merge two sorted lists into a single sorted list without calling sort().',
    edgeCases: 'One list empty, unequal lengths.',
    solution: `def merge_sorted(a: list[int], b: list[int]) -> list[int]:
    i = j = 0
    res = []
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            res.append(a[i]); i += 1
        else:
            res.append(b[j]); j += 1
    res.extend(a[i:])
    res.extend(b[j:])
    return res`,
    explanation: 'Standard merge step from merge sort in O(N + M) time.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 35,
    category: 'Lists & Arrays',
    title: 'Find All Duplicates in an Array',
    prompt: 'Given a list of integers, return all elements that appear more than once.',
    edgeCases: 'No duplicates, element appearing 3+ times (should appear once in output).',
    solution: `from collections import Counter

def find_duplicates(nums: list[int]) -> list[int]:
    return [k for k, v in Counter(nums).items() if v > 1]`,
    explanation: 'O(N) time and space using Counter.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 36,
    category: 'Lists & Arrays',
    title: 'Remove All Occurrences of Value In-Place',
    prompt: 'Remove all occurrences of val in-place and return the new length.',
    edgeCases: 'All elements equal to val, val not present.',
    solution: `def remove_element(nums: list[int], val: int) -> int:
    write = 0
    for n in nums:
        if n != val:
            nums[write] = n
            write += 1
    return write`,
    explanation: 'Two-pointer overwrite in O(N) time, O(1) space.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 37,
    category: 'Lists & Arrays',
    title: 'Check if Array Is Sorted and Monotonic',
    prompt: 'Return True if a list is either entirely non-decreasing or entirely non-increasing.',
    edgeCases: 'Empty, single element, all equal elements.',
    solution: `def is_monotonic(nums: list[int]) -> bool:
    inc = dec = True
    for i in range(1, len(nums)):
        if nums[i] < nums[i - 1]:
            inc = False
        if nums[i] > nums[i - 1]:
            dec = False
    return inc or dec`,
    explanation: 'Single O(N) pass tracking both directions.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 38,
    category: 'Lists & Arrays',
    title: 'Compute Prefix Sums Array',
    prompt: 'Build a prefix sum array so range sum(l, r) can be answered in O(1) time.',
    edgeCases: 'Empty list, l == 0.',
    solution: `def build_prefix(nums: list[int]) -> list[int]:
    prefix = [0]
    for n in nums:
        prefix.append(prefix[-1] + n)
    return prefix

# Range sum [l, r] inclusive = prefix[r + 1] - prefix[l]`,
    explanation: 'Leading 0 avoids special-casing l == 0.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 39,
    category: 'Lists & Arrays',
    title: 'Find Equilibrium / Pivot Index',
    prompt: 'Find the leftmost index where sum of elements to the left equals sum to the right.',
    edgeCases: 'Index 0 (left sum = 0), negative numbers, no pivot -> -1.',
    solution: `def pivot_index(nums: list[int]) -> int:
    total = sum(nums)
    left = 0
    for i, n in enumerate(nums):
        if left == total - left - n:
            return i
        left += n
    return -1`,
    explanation: 'O(N) time, O(1) space without building prefix arrays.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 40,
    category: 'Lists & Arrays',
    title: 'Transpose a 2D Matrix',
    prompt: 'Return the transpose of an M x N 2D list.',
    edgeCases: 'Non-square matrix, empty matrix.',
    solution: `def transpose(matrix: list[list[int]]) -> list[list[int]]:
    return [list(row) for row in zip(*matrix)]`,
    explanation: 'zip(*matrix) unpacks rows and groups columns cleanly.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 41,
    category: 'Lists & Arrays',
    title: 'Rotate 2D Matrix 90 Degrees Clockwise',
    prompt: 'Rotate an N x N matrix 90 degrees clockwise in-place.',
    edgeCases: '1x1 matrix.',
    solution: `def rotate_matrix(m: list[list[int]]) -> None:
    n = len(m)
    for i in range(n):
        for j in range(i + 1, n):
            m[i][j], m[j][i] = m[j][i], m[i][j]
    for row in m:
        row.reverse()`,
    explanation: 'Transpose across main diagonal, then reverse each row.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 42,
    category: 'Lists & Arrays',
    title: 'Flatten 2D List with List Comprehension',
    prompt: 'Flatten a 2D list [[1,2],[3,4]] into [1,2,3,4] using a single list comprehension.',
    edgeCases: 'Empty inner lists.',
    solution: `def flatten_2d(matrix: list[list]) -> list:
    return [item for row in matrix for item in row]`,
    explanation: 'Outer loop comes first, inner loop comes second in nested comprehensions.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 43,
    category: 'Lists & Arrays',
    title: 'Pairwise Differences of Adjacent Elements',
    prompt: 'Return a list of differences [nums[i+1] - nums[i]] for all adjacent pairs.',
    edgeCases: 'Fewer than 2 elements -> [].',
    solution: `def adjacent_diffs(nums: list[int]) -> list[int]:
    return [b - a for a, b in zip(nums, nums[1:])]`,
    explanation: 'zip(nums, nums[1:]) pairs consecutive elements cleanly (itertools.pairwise in 3.10+).',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 44,
    category: 'Lists & Arrays',
    title: 'Majority Element (> N/2 times)',
    prompt: 'Find the element that appears more than len(nums) // 2 times in O(1) space.',
    edgeCases: 'Single element.',
    solution: `def majority_element(nums: list[int]) -> int:
    cand = count = 0
    for n in nums:
        if count == 0:
            cand = n
        count += 1 if n == cand else -1
    return cand`,
    explanation: 'Boyer-Moore Voting Algorithm in O(N) time and O(1) space.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 45,
    category: 'Lists & Arrays',
    title: 'Separate Even and Odd Numbers',
    prompt: 'Partition a list so all even numbers appear before all odd numbers.',
    edgeCases: 'All even, all odd, negative numbers.',
    solution: `def sort_by_parity(nums: list[int]) -> list[int]:
    l, r = 0, len(nums) - 1
    res = nums[:]
    while l < r:
        if res[l] % 2 == 0:
            l += 1
        elif res[r] % 2 == 1:
            r -= 1
        else:
            res[l], res[r] = res[r], res[l]
            l += 1; r -= 1
    return res`,
    explanation: 'Two pointers from both ends in O(N) time.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 46,
    category: 'Lists & Arrays',
    title: 'Squares of a Sorted Array',
    prompt: 'Given a sorted array (possibly with negatives), return sorted squares in O(N) time.',
    edgeCases: 'All negatives, all positives.',
    solution: `def sorted_squares(nums: list[int]) -> list[int]:
    n = len(nums)
    res = [0] * n
    l, r, pos = 0, n - 1, n - 1
    while l <= r:
        if abs(nums[l]) > abs(nums[r]):
            res[pos] = nums[l] ** 2; l += 1
        else:
            res[pos] = nums[r] ** 2; r -= 1
        pos -= 1
    return res`,
    explanation: 'Largest squares are at the extremes; fill result from right to left.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 47,
    category: 'Lists & Arrays',
    title: 'Find Kth Largest Without Full Sort',
    prompt: 'Return the kth largest element in an unsorted list using heapq.',
    edgeCases: 'k == 1, duplicates.',
    solution: `import heapq

def kth_largest(nums: list[int], k: int) -> int:
    return heapq.nlargest(k, nums)[-1]`,
    explanation: 'heapq.nlargest runs in O(N log k) time.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 48,
    category: 'Lists & Arrays',
    title: 'Maximum Consecutive Ones',
    prompt: 'Given a binary list of 0s and 1s, find the maximum number of consecutive 1s.',
    edgeCases: 'All zeros, all ones.',
    solution: `def max_consecutive_ones(nums: list[int]) -> int:
    cur = best = 0
    for n in nums:
        cur = cur + 1 if n == 1 else 0
        best = max(best, cur)
    return best`,
    explanation: 'Single O(N) pass, O(1) space.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 49,
    category: 'Lists & Arrays',
    title: 'Sliding Window Sum of Size K',
    prompt: 'Return the maximum sum of any contiguous subarray of length k.',
    edgeCases: 'k > len(nums), negative numbers.',
    solution: `def max_window_sum(nums: list[int], k: int) -> int:
    if k <= 0 or k > len(nums):
        raise ValueError("Invalid window size")
    win = sum(nums[:k])
    best = win
    for i in range(k, len(nums)):
        win += nums[i] - nums[i - k]
        best = max(best, win)
    return best`,
    explanation: 'Fixed sliding window in O(N) time and O(1) space.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 50,
    category: 'Lists & Arrays',
    title: 'Leaders in an Array',
    prompt: 'Find all elements that are strictly greater than every element to their right.',
    edgeCases: 'Last element is always a leader; strictly decreasing array.',
    solution: `def leaders(nums: list[int]) -> list[int]:
    res = []
    max_right = float('-inf')
    for n in reversed(nums):
        if n > max_right:
            res.append(n)
            max_right = n
    return res[::-1]`,
    explanation: 'Scan from right to left tracking running maximum in O(N).',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 51,
    category: 'Lists & Arrays',
    title: 'Check if Two Lists Are Rotations of Each Other',
    prompt: 'Determine if list b is a circular rotation of list a.',
    edgeCases: 'Different lengths, empty lists, duplicates.',
    solution: `def are_rotations(a: list[int], b: list[int]) -> bool:
    if len(a) != len(b):
        return False
    if not a:
        return True
    doubled = a + a
    return any(doubled[i:i+len(b)] == b for i in range(len(a)))`,
    explanation: 'Every rotation of a appears as a contiguous slice in a + a.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 52,
    category: 'Lists & Arrays',
    title: 'Binary Search (First & Last Occurrence)',
    prompt: 'Find the leftmost index of target in a sorted list using bisect.',
    edgeCases: 'Target not found, duplicates.',
    solution: `import bisect

def first_index(nums: list[int], target: int) -> int:
    idx = bisect.bisect_left(nums, target)
    return idx if idx < len(nums) and nums[idx] == target else -1`,
    explanation: 'bisect_left runs in O(log N) time.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 53,
    category: 'Lists & Arrays',
    title: 'Sort List of Tuples by Multiple Keys',
    prompt: 'Sort [(name, age, score)] by score descending, then age ascending, then name.',
    edgeCases: 'Negative scores, ties.',
    solution: `def sort_students(rows: list[tuple[str, int, int]]) -> list[tuple[str, int, int]]:
    return sorted(rows, key=lambda r: (-r[2], r[1], r[0]))`,
    explanation: 'Python tuple comparison handles multi-key sorting naturally.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 54,
    category: 'Lists & Arrays',
    title: 'Find Peak Element in Array',
    prompt: 'Find an index i such that nums[i] > nums[i-1] and nums[i] > nums[i+1] in O(log N).',
    edgeCases: 'Peak at index 0 or len-1.',
    solution: `def find_peak(nums: list[int]) -> int:
    l, r = 0, len(nums) - 1
    while l < r:
        mid = (l + r) // 2
        if nums[mid] < nums[mid + 1]:
            l = mid + 1
        else:
            r = mid
    return l`,
    explanation: 'Binary search always moves toward the rising slope.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 55,
    category: 'Lists & Arrays',
    title: 'Product of All Elements Without math.prod',
    prompt: 'Compute the product of all elements in a list using a loop or functools.reduce.',
    edgeCases: 'Empty list -> 1, zeros in list.',
    solution: `from functools import reduce
import operator

def list_product(nums: list[int]) -> int:
    return reduce(operator.mul, nums, 1)`,
    explanation: 'Providing initial value 1 safely handles empty lists.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 56,
    category: 'Lists & Arrays',
    title: 'Deep Flatten Avoiding Circular References',
    prompt: 'Explain the difference between list.extend() and list.append() when building lists.',
    edgeCases: 'Appending a list vs extending with an iterable.',
    solution: `a = [1, 2]
a.append([3, 4])   # [1, 2, [3, 4]] (adds 1 element)
b = [1, 2]
b.extend([3, 4])   # [1, 2, 3, 4]   (adds each element)`,
    explanation: 'append() adds its argument as a single element; extend() iterates and adds each element.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 57,
    category: 'Lists & Arrays',
    title: 'Filter Falsy Values from a List',
    prompt: 'Remove None, empty strings, 0, and False from a list—vs removing ONLY None.',
    edgeCases: '0 and False are falsy, so filter(None, items) drops 0 too!',
    solution: `items = [0, 1, None, "", "hi", False]
truthy_only = [x for x in items if x]              # [1, "hi"]
not_none_only = [x for x in items if x is not None] # [0, 1, "", "hi", False]`,
    explanation: 'Always use `is not None` when 0 or empty string are valid values.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 58,
    category: 'Lists & Arrays',
    title: 'Find All Pairs Summing to Target',
    prompt: 'Return all unique value pairs (a, b) in nums that sum to target.',
    edgeCases: 'Duplicate numbers, negative numbers, half of target.',
    solution: `def two_sum_pairs(nums: list[int], target: int) -> list[tuple[int, int]]:
    seen = set()
    pairs = set()
    for n in nums:
        comp = target - n
        if comp in seen:
            pairs.add((min(n, comp), max(n, comp)))
        seen.add(n)
    return list(pairs)`,
    explanation: 'Canonicalizing each pair as (min, max) deduplicates symmetric pairs.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 59,
    category: 'Lists & Arrays',
    title: 'Dutch National Flag (Sort 0s, 1s, 2s)',
    prompt: 'Sort an array containing only 0, 1, and 2 in-place in a single pass.',
    edgeCases: 'Already sorted, all same value.',
    solution: `def sort_colors(nums: list[int]) -> None:
    low = mid = 0
    high = len(nums) - 1
    while mid <= high:
        if nums[mid] == 0:
            nums[low], nums[mid] = nums[mid], nums[low]
            low += 1; mid += 1
        elif nums[mid] == 1:
            mid += 1
        else:
            nums[mid], nums[high] = nums[high], nums[mid]
            high -= 1`,
    explanation: '3-way partitioning in O(N) time and O(1) space.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 60,
    category: 'Lists & Arrays',
    title: 'Running Minimum and Maximum',
    prompt: 'Return a list where element i is the minimum of nums[0..i].',
    edgeCases: 'Empty list.',
    solution: `from itertools import accumulate

def running_min(nums: list[int]) -> list[int]:
    return list(accumulate(nums, min))`,
    explanation: 'itertools.accumulate supports any binary function like min, max, or mul.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 61,
    category: 'Lists & Arrays',
    title: 'Check if Sublist Exists in List',
    prompt: 'Check whether small list appears as a contiguous slice inside large list.',
    edgeCases: 'Empty small list -> True, small longer than large -> False.',
    solution: `def is_sublist(large: list, small: list) -> bool:
    if not small:
        return True
    k = len(small)
    return any(large[i:i+k] == small for i in range(len(large) - k + 1))`,
    explanation: 'Clean O(N * K) check; use KMP for O(N + K) on huge inputs.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 62,
    category: 'Lists & Arrays',
    title: 'Diagonal Sum of Square Matrix',
    prompt: 'Compute the sum of primary and secondary diagonals without double-counting the center.',
    edgeCases: 'Odd vs even N.',
    solution: `def diagonal_sum(mat: list[list[int]]) -> int:
    n = len(mat)
    total = sum(mat[i][i] + mat[i][n - 1 - i] for i in range(n))
    if n % 2 == 1:
        total -= mat[n // 2][n // 2]
    return total`,
    explanation: 'O(N) time; subtract center element once when N is odd.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 63,
    category: 'Lists & Arrays',
    title: 'Spiral Matrix Traversal',
    prompt: 'Return all elements of an M x N matrix in clockwise spiral order.',
    edgeCases: '1-row or 1-column matrix.',
    solution: `def spiral_order(mat: list[list[int]]) -> list[int]:
    res = []
    top, bottom = 0, len(mat) - 1
    left, right = 0, len(mat[0]) - 1
    while top <= bottom and left <= right:
        res.extend(mat[top][left:right + 1]); top += 1
        for r in range(top, bottom + 1): res.append(mat[r][right])
        right -= 1
        if top <= bottom:
            res.extend(mat[bottom][left:right + 1][::-1]); bottom -= 1
        if left <= right:
            for r in range(bottom, top - 1, -1): res.append(mat[r][left])
            left += 1
    return res`,
    explanation: 'Maintain 4 shrinking boundaries with top <= bottom and left <= right guards.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 64,
    category: 'Lists & Arrays',
    title: 'Find Single Non-Duplicate Element',
    prompt: 'Every element appears twice except one. Find the single element in O(N) time and O(1) space.',
    edgeCases: 'Negative numbers, single element.',
    solution: `def single_number(nums: list[int]) -> int:
    ans = 0
    for n in nums:
        ans ^= n
    return ans`,
    explanation: 'XOR cancels out pairs (x ^ x = 0, x ^ 0 = x).',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 65,
    category: 'Lists & Arrays',
    title: 'Implement Queue Using collections.deque',
    prompt: 'Why is list.pop(0) bad for queues, and how do you fix it?',
    edgeCases: 'Empty queue check.',
    solution: `from collections import deque

q = deque([1, 2, 3])
q.append(4)       # O(1) enqueue
front = q.popleft() # O(1) dequeue (vs list.pop(0) which is O(N)!)`,
    explanation: 'Python list is a dynamic array; pop(0) shifts all elements O(N). deque is O(1).',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 66,
    category: 'Lists & Arrays',
    title: 'Shuffle a List (Fisher-Yates)',
    prompt: 'Uniformly shuffle a list in-place without using random.shuffle().',
    edgeCases: 'Empty or 1-element list.',
    solution: `import random

def shuffle_in_place(nums: list) -> None:
    for i in range(len(nums) - 1, 0, -1):
        j = random.randint(0, i)
        nums[i], nums[j] = nums[j], nums[i]`,
    explanation: 'Fisher-Yates produces every permutation with equal 1/N! probability in O(N).',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 67,
    category: 'Lists & Arrays',
    title: 'Max Product of Two Elements',
    prompt: 'Find the maximum product of any two elements in an array (may contain negatives).',
    edgeCases: 'Two large negative numbers -> positive product!',
    solution: `def max_pair_product(nums: list[int]) -> int:
    s = sorted(nums)
    return max(s[0] * s[1], s[-1] * s[-2])`,
    explanation: 'Check both the two smallest (negative) and two largest numbers.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 68,
    category: 'Lists & Arrays',
    title: 'Replace Each Element with Greatest on Right',
    prompt: 'Replace every element with the greatest element among elements to its right, and last with -1.',
    edgeCases: 'Single element -> [-1].',
    solution: `def replace_elements(arr: list[int]) -> list[int]:
    right_max = -1
    for i in range(len(arr) - 1, -1, -1):
        arr[i], right_max = right_max, max(right_max, arr[i])
    return arr`,
    explanation: 'Reverse scan in O(N) time and O(1) space.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 69,
    category: 'Lists & Arrays',
    title: 'Check if Array Has Duplicate Within Distance K',
    prompt: 'Return True if there are two distinct indices i, j with nums[i] == nums[j] and abs(i - j) <= k.',
    edgeCases: 'k == 0 -> False.',
    solution: `def contains_nearby_duplicate(nums: list[int], k: int) -> bool:
    window = set()
    for i, n in enumerate(nums):
        if n in window:
            return True
        window.add(n)
        if len(window) > k:
            window.remove(nums[i - k])
    return False`,
    explanation: 'Sliding window hash set of size at most k.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 70,
    category: 'Lists & Arrays',
    title: 'Find All Missing Numbers in 1..N',
    prompt: 'Given nums of length N with values in [1..N], find all numbers in [1..N] that do not appear.',
    edgeCases: 'Duplicates present.',
    solution: `def find_disappeared(nums: list[int]) -> list[int]:
    present = set(nums)
    return [i for i in range(1, len(nums) + 1) if i not in present]`,
    explanation: 'O(N) time using set lookup (or negative index marking for O(1) space).',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 71,
    category: 'Lists & Arrays',
    title: 'Interleave Two Lists',
    prompt: 'Interleave elements of two lists [1,2,3] and [a,b,c] -> [1,a,2,b,3,c].',
    edgeCases: 'Unequal lengths.',
    solution: `from itertools import zip_longest

def interleave(a: list, b: list) -> list:
    res = []
    for x, y in zip_longest(a, b):
        if x is not None: res.append(x)
        if y is not None: res.append(y)
    return res`,
    explanation: 'zip_longest handles unequal lengths gracefully.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 72,
    category: 'Lists & Arrays',
    title: 'Negative Indexing & Slice Step Pitfalls',
    prompt: 'What does nums[1:4:-1] return vs nums[4:1:-1], and why?',
    edgeCases: 'Negative step requires start > stop to be non-empty.',
    solution: `nums = [10, 20, 30, 40, 50]
print(nums[1:4:-1])  # [] (start < stop with negative step)
print(nums[4:1:-1])  # [50, 40, 30]`,
    explanation: 'Slice syntax is [start:stop:step]; with negative step, traversal moves leftward.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 73,
    category: 'Lists & Arrays',
    title: 'Memory-Efficient Typed Arrays (array vs list)',
    prompt: 'When would you use array.array or memoryview instead of a Python list?',
    edgeCases: 'Homogeneous numeric data only.',
    solution: `from array import array

# Stores raw C integers (~4 bytes each) instead of PyObject pointers (~28+ bytes)
nums = array('i', [1, 2, 3, 4])`,
    explanation: 'Python lists store pointers to heap-allocated objects; array.array packs raw C values.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 74,
    category: 'Lists & Arrays',
    title: 'Find Minimum Difference Between Any Two Elements',
    prompt: 'Return the minimum absolute difference between any two elements in a list.',
    edgeCases: 'Duplicates -> 0, negative numbers.',
    solution: `def min_abs_diff(nums: list[int]) -> int:
    s = sorted(nums)
    return min(b - a for a, b in zip(s, s[1:]))`,
    explanation: 'Closest pair must be adjacent after sorting in O(N log N).',
    status: 'Not Started',
    notes: '',
  },
];
