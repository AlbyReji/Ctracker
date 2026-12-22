import { PythonBasicQuestion } from '../../types';

// 44 additional Functions & Gotchas questions (IDs 207..250) -> total 50 with IDs 27..32
export const extraFunctionsGotchasQuestions: PythonBasicQuestion[] = [
  {
    id: 207,
    category: 'Functions & Gotchas',
    title: 'Decorator with Arguments (3-Level Nesting)',
    prompt: 'Write a @repeat(times=3) decorator that calls the wrapped function `times` times.',
    edgeCases: 'Outer factory returns decorator, decorator returns wrapper.',
    solution: `import functools

def repeat(times: int = 2):
    def decorator(func):
        @functools.wraps(func)
        def wrapper(*args, **kwargs):
            res = None
            for _ in range(times):
                res = func(*args, **kwargs)
            return res
        return wrapper
    return decorator`,
    explanation: 'Parameterized decorators require 3 nested functions.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 208,
    category: 'Functions & Gotchas',
    title: 'Memoization Decorator (@lru_cache)',
    prompt: 'Use functools.lru_cache (or cache) to speed up recursive Fibonacci from O(2^N) to O(N).',
    edgeCases: 'Arguments must be hashable; watch memory growth with maxsize=None.',
    solution: `from functools import lru_cache

@lru_cache(maxsize=128)
def fib(n: int) -> int:
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)`,
    explanation: 'In Python 3.9+, @functools.cache is shorthand for @lru_cache(maxsize=None).',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 209,
    category: 'Functions & Gotchas',
    title: 'LEGB Scope Resolution & nonlocal / global',
    prompt: 'Explain Python’s LEGB lookup order and when `nonlocal` is needed.',
    edgeCases: 'Assigning `count += 1` inside an inner function raises UnboundLocalError without `nonlocal`.',
    solution: `def make_counter():
    count = 0
    def inc() -> int:
        nonlocal count
        count += 1
        return count
    return inc`,
    explanation: 'LEGB = Local, Enclosing, Global, Built-in. `nonlocal` modifies the enclosing function scope.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 210,
    category: 'Functions & Gotchas',
    title: 'Custom Context Manager (Class vs @contextmanager)',
    prompt: 'Write a context manager that times a code block using @contextmanager.',
    edgeCases: 'Always put cleanup/teardown inside `finally:` after `yield`.',
    solution: `from contextlib import contextmanager
import time

@contextmanager
def timed_block(label: str):
    start = time.perf_counter()
    try:
        yield
    finally:
        print(f"{label}: {time.perf_counter() - start:.4f}s")`,
    explanation: 'try/finally ensures cleanup runs even if an exception occurs inside the `with` block.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 211,
    category: 'Functions & Gotchas',
    title: 'Positional-Only (/) and Keyword-Only (*) Parameters',
    prompt: 'Explain what `/` and `*` mean in `def fn(a, /, b, *, c):`.',
    edgeCases: 'a cannot be passed by keyword; c must be passed by keyword.',
    solution: `def api_call(url: str, /, timeout: int = 5, *, retries: int = 3):
    return url, timeout, retries

# api_call("https://x.com", retries=2)       -> OK
# api_call(url="https://x.com")              -> TypeError`,
    explanation: 'Params before `/` are positional-only; params after `*` are keyword-only.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 212,
    category: 'Functions & Gotchas',
    title: 'Classmethod vs Staticmethod vs Instance Method',
    prompt: 'When do you use @classmethod vs @staticmethod?',
    edgeCases: '@classmethod receives `cls` (supports subclasses); @staticmethod receives nothing.',
    solution: `class User:
    def __init__(self, email: str):
        self.email = email

    @classmethod
    def from_dict(cls, data: dict):
        return cls(data["email"])  # works for subclasses too

    @staticmethod
    def is_valid_email(email: str) -> bool:
        return "@" in email`,
    explanation: 'Use @classmethod for alternative constructors; @staticmethod for pure utility helpers.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 213,
    category: 'Functions & Gotchas',
    title: '@property Getter & Setter Validation',
    prompt: 'Use @property to validate that `age` cannot be set to a negative number.',
    edgeCases: 'Store backing value in `_age` to avoid infinite recursion.',
    solution: `class Person:
    def __init__(self, age: int):
        self.age = age

    @property
    def age(self) -> int:
        return self._age

    @age.setter
    def age(self, value: int) -> None:
        if value < 0:
            raise ValueError("Age cannot be negative")
        self._age = value`,
    explanation: 'Properties let you add validation without changing attribute access syntax.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 214,
    category: 'Functions & Gotchas',
    title: 'Dataclass Mutable Default Trap (field(default_factory=...))',
    prompt: 'Why does `@dataclass class Team: members: list = []` fail, and how do you fix it?',
    edgeCases: 'Dataclass raises ValueError for mutable defaults.',
    solution: `from dataclasses import dataclass, field

@dataclass
class Team:
    name: str
    members: list[str] = field(default_factory=list)`,
    explanation: 'field(default_factory=list) creates a fresh list per instance.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 215,
    category: 'Functions & Gotchas',
    title: '__slots__ Memory Optimization',
    prompt: 'What does `__slots__` do on a Python class, and what trade-off does it have?',
    edgeCases: 'Disables per-instance `__dict__`; cannot dynamically add unlisted attributes.',
    solution: `class Point:
    __slots__ = ("x", "y")
    def __init__(self, x: float, y: float):
        self.x = x
        self.y = y`,
    explanation: 'Saves significant RAM when instantiating millions of small objects.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 216,
    category: 'Functions & Gotchas',
    title: '__str__ vs __repr__',
    prompt: 'Explain the difference between __str__ and __repr__.',
    edgeCases: 'If only one is implemented, implement __repr__ (used as fallback for str()).',
    solution: `class Order:
    def __init__(self, oid: int):
        self.oid = oid
    def __repr__(self) -> str:
        return f"Order(oid={self.oid!r})"
    def __str__(self) -> str:
        return f"Order #{self.oid}"`,
    explanation: '__repr__ is unambiguous for developers/logs; __str__ is human-readable.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 217,
    category: 'Functions & Gotchas',
    title: 'Multiple Inheritance & MRO (C3 Linearization)',
    prompt: 'How does Python resolve method calls in diamond inheritance, and how do you inspect it?',
    edgeCases: 'Always use super() cooperatively instead of BaseClass.method(self).',
    solution: `class A:
    def greet(self): return "A"
class B(A):
    def greet(self): return "B->" + super().greet()
class C(A):
    def greet(self): return "C->" + super().greet()
class D(B, C):
    pass

print(D.__mro__)      # D -> B -> C -> A -> object
print(D().greet())    # "B->C->A"`,
    explanation: 'super() follows the MRO chain, ensuring A is called only once.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 218,
    category: 'Functions & Gotchas',
    title: 'Abstract Base Class (abc.ABC)',
    prompt: 'Define a PaymentProcessor interface that forces subclasses to implement `charge()`.',
    edgeCases: 'Instantiating a subclass missing `charge()` raises TypeError.',
    solution: `from abc import ABC, abstractmethod

class PaymentProcessor(ABC):
    @abstractmethod
    def charge(self, amount: int) -> bool:
        pass`,
    explanation: 'Enforces interface contracts at instantiation time.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 219,
    category: 'Functions & Gotchas',
    title: 'Structural Subtyping with typing.Protocol',
    prompt: 'How does `Protocol` differ from `ABC` for type checking?',
    edgeCases: 'Classes do NOT need to inherit from Protocol—just implement the method.',
    solution: `from typing import Protocol

class Serializable(Protocol):
    def to_json(self) -> str: ...

def save(obj: Serializable) -> None:
    print(obj.to_json())`,
    explanation: 'Protocol brings static duck typing to mypy/pyright.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 220,
    category: 'Functions & Gotchas',
    title: 'Exception Chaining (raise ... from e)',
    prompt: 'Wrap a low-level KeyError into a custom DomainError while preserving the original traceback.',
    edgeCases: 'Using `raise NewErr() from None` suppresses the original context.',
    solution: `class ConfigError(Exception):
    pass

def get_port(cfg: dict) -> int:
    try:
        return int(cfg["PORT"])
    except KeyError as exc:
        raise ConfigError("Missing PORT") from exc`,
    explanation: '`from exc` links __cause__ so debugging logs keep the root cause.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 221,
    category: 'Functions & Gotchas',
    title: 'try / except / else / finally Execution Order',
    prompt: 'When does `else` run in a `try` block, and why put code in `else` instead of `try`?',
    edgeCases: '`finally` ALWAYS runs, even if `try` or `except` returns.',
    solution: `try:
    data = parse_json(raw)
except ValueError:
    log_error()
else:
    process(data)  # only runs if parse_json succeeded; won't mask ValueError in process()
finally:
    cleanup()`,
    explanation: 'Putting process() in `else` avoids accidentally catching exceptions raised by process().',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 222,
    category: 'Functions & Gotchas',
    title: 'First-Class Functions & Dispatch Table',
    prompt: 'Replace a long if/elif chain of commands with a dictionary dispatch table.',
    edgeCases: 'Missing command key.',
    solution: `OPS = {
    "add": lambda a, b: a + b,
    "sub": lambda a, b: a - b,
    "mul": lambda a, b: a * b,
}

def compute(op: str, a: int, b: int) -> int:
    if op not in OPS:
        raise ValueError(f"Unknown op: {op}")
    return OPS[op](a, b)`,
    explanation: 'O(1) lookup, cleaner and easier to extend than if/elif chains.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 223,
    category: 'Functions & Gotchas',
    title: 'functools.partial for Pre-Filling Arguments',
    prompt: 'Create a specialized `base2 = partial(int, base=2)` function using functools.partial.',
    edgeCases: 'Useful for callbacks and ThreadPoolExecutor.map.',
    solution: `from functools import partial

from_binary = partial(int, base=2)
print(from_binary("1010"))  # 10`,
    explanation: 'Freezes positional or keyword arguments into a new callable.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 224,
    category: 'Functions & Gotchas',
    title: 'List Multiplication Gotcha ([ [0]*3 ] * 3)',
    prompt: 'Why does `grid = [[0] * 3] * 3; grid[0][0] = 1` modify all 3 rows?',
    edgeCases: '`* 3` copies the reference to the SAME inner list 3 times.',
    solution: `# Buggy: [[0]*3]*3 shares 1 inner list
# Fix:
grid = [[0] * 3 for _ in range(3)]
grid[0][0] = 1  # only row 0 changes`,
    explanation: 'Always use a list comprehension for 2D mutable grids.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 225,
    category: 'Functions & Gotchas',
    title: 'Pass by Object Reference (Mutable vs Immutable Args)',
    prompt: 'Explain what happens when you mutate a list vs reassign a parameter inside a function.',
    edgeCases: 'In-place mutation affects caller; rebinding `x = ...` does not.',
    solution: `def modify(lst: list, num: int):
    lst.append(99)  # mutates caller's list
    num += 1        # rebinds local num only (int is immutable)

a, b = [1], 10
modify(a, b)
print(a, b)  # [1, 99], 10`,
    explanation: 'Python passes references to objects ("pass by assignment").',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 226,
    category: 'Functions & Gotchas',
    title: 'Tuple Unpacking with Starred Expressions',
    prompt: 'Unpack first, middle elements, and last from a list in one statement.',
    edgeCases: 'Middle variable is always a list (even if empty).',
    solution: `first, *middle, last = [10, 20, 30, 40, 50]
# first=10, middle=[20, 30, 40], last=50`,
    explanation: 'Extended iterable unpacking (PEP 3132).',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 227,
    category: 'Functions & Gotchas',
    title: 'Callable Objects (__call__)',
    prompt: 'Make an instance of a RateLimiter or Multiplier class callable like a function.',
    edgeCases: 'Useful for stateful decorators or strategies.',
    solution: `class Multiplier:
    def __init__(self, factor: int):
        self.factor = factor

    def __call__(self, x: int) -> int:
        return x * self.factor

double = Multiplier(2)
print(double(5))  # 10`,
    explanation: 'Implementing __call__ makes instances satisfy callable(obj) == True.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 228,
    category: 'Functions & Gotchas',
    title: 'Singleton Pattern in Python (Module vs __new__)',
    prompt: 'Show how to implement a Singleton via `__new__` (and explain why a module is usually better).',
    edgeCases: 'Thread safety during initialization.',
    solution: `class Config:
    _instance = None
    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
        return cls._instance`,
    explanation: 'Python modules are singletons by default and are usually cleaner than __new__.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 229,
    category: 'Functions & Gotchas',
    title: 'Garbage Collection & Circular References',
    prompt: 'How does Python reclaim memory, and why does reference counting alone fail on cycles?',
    edgeCases: 'Two objects referencing each other never hit refcount 0.',
    solution: `import gc, sys

a = []
b = [a]
a.append(b)       # cycle!
print(sys.getrefcount(a))
gc.collect()      # generational cyclic GC cleans unreachable cycles`,
    explanation: 'CPython uses immediate reference counting + a generational cyclic garbage collector.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 230,
    category: 'Functions & Gotchas',
    title: 'GIL Impact: Threading vs Multiprocessing',
    prompt: 'When should you use `threading` / `asyncio` vs `multiprocessing` in Python?',
    edgeCases: 'GIL prevents two Python threads from executing Python bytecode simultaneously on multiple cores.',
    solution: `from concurrent.futures import ThreadPoolExecutor, ProcessPoolExecutor

# I/O-bound (HTTP, DB): ThreadPoolExecutor or asyncio
# CPU-bound (image resize, ML math): ProcessPoolExecutor (bypasses GIL)`,
    explanation: 'Threads release the GIL during I/O; processes have separate interpreters & GILs.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 231,
    category: 'Functions & Gotchas',
    title: 'Asyncio Concurrent Tasks with asyncio.gather',
    prompt: 'Run 3 async HTTP/DB coroutines concurrently instead of sequentially.',
    edgeCases: 'Awaiting inside a loop one-by-one is sequential, not concurrent!',
    solution: `import asyncio

async def fetch_all(urls: list[str], fetch_fn):
    return await asyncio.gather(*(fetch_fn(u) for u in urls))`,
    explanation: 'asyncio.gather schedules all coroutines concurrently on the event loop.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 232,
    category: 'Functions & Gotchas',
    title: 'Avoid Blocking the Async Event Loop',
    prompt: 'How do you run a blocking sync function (like time.sleep or requests.get) inside an async def endpoint?',
    edgeCases: 'Calling time.sleep() freezes the entire FastAPI/asyncio server.',
    solution: `import asyncio

async def handle_request(sync_heavy_fn, arg):
    # Offloads blocking call to threadpool without freezing event loop:
    return await asyncio.to_thread(sync_heavy_fn, arg)`,
    explanation: 'asyncio.to_thread (Python 3.9+) runs blocking sync functions in a worker thread.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 233,
    category: 'Functions & Gotchas',
    title: 'Floating Point Precision Gotcha (0.1 + 0.2)',
    prompt: 'Why is `0.1 + 0.2 == 0.3` False in Python, and how do you handle money/finance?',
    edgeCases: 'Never use `float` for currency.',
    solution: `from decimal import Decimal
import math

print(math.isclose(0.1 + 0.2, 0.3))              # True
price = Decimal("0.10") + Decimal("0.20")        # Decimal("0.30")`,
    explanation: 'Use Decimal (or integer cents) for financial math; math.isclose for scientific floats.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 234,
    category: 'Functions & Gotchas',
    title: 'Operator Precedence: `not`, `and`, `or` & Chained Comparisons',
    prompt: 'What does `1 < 3 < 2` evaluate to, and what is the precedence of `not`, `and`, `or`?',
    edgeCases: 'Precedence: `not` > `and` > `or`.',
    solution: `print(1 < 3 < 2)         # False (equivalent to 1 < 3 and 3 < 2)
print(True or False and False)  # True (and binds tighter than or)`,
    explanation: 'Chained comparisons short-circuit and evaluate the middle expression only once.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 235,
    category: 'Functions & Gotchas',
    title: 'Truthiness & __bool__ / __len__',
    prompt: 'How does Python decide if a custom object is truthy or falsy in `if obj:`?',
    edgeCases: 'Checks __bool__ first, then __len__ (0 -> False), else True.',
    solution: `class Bag:
    def __init__(self, items: list):
        self.items = items
    def __len__(self) -> int:
        return len(self.items)

print(bool(Bag([])))   # False
print(bool(Bag([1])))  # True`,
    explanation: 'Implementing __len__ makes empty containers naturally falsy.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 236,
    category: 'Functions & Gotchas',
    title: 'TypeVar & Generic Function Typing',
    prompt: 'Write a type-safe `first_or_none(items: list[T]) -> T | None` generic function.',
    edgeCases: 'Preserves element type for mypy/pyright.',
    solution: `from typing import TypeVar

T = TypeVar("T")

def first_or_none(items: list[T]) -> T | None:
    return items[0] if items else None`,
    explanation: 'In Python 3.12+, `def first_or_none[T](items: list[T]) -> T | None:` is also supported.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 237,
    category: 'Functions & Gotchas',
    title: 'Enum for Safe Constants',
    prompt: 'Replace magic string statuses with a Python `StrEnum` / `Enum`.',
    edgeCases: 'StrEnum compares directly with strings while preventing typos.',
    solution: `from enum import Enum

class OrderStatus(str, Enum):
    PENDING = "pending"
    PAID = "paid"
    FAILED = "failed"`,
    explanation: 'Inheriting `(str, Enum)` makes JSON serialization seamless in FastAPI/Django.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 238,
    category: 'Functions & Gotchas',
    title: 'Tuple with Single Element Trailing Comma',
    prompt: 'Why is `(5)` an int instead of a tuple, and how do you create a 1-element tuple?',
    edgeCases: 'Common bug when passing args=(x) to threading.Thread.',
    solution: `not_a_tuple = (5)    # int
one_tuple = (5,)     # tuple of length 1`,
    explanation: 'The comma creates the tuple, not the parentheses.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 239,
    category: 'Functions & Gotchas',
    title: 'In-Place += on List vs Tuple',
    prompt: 'What happens with `t = ([1, 2],); t[0] += [3]`?',
    edgeCases: 'It mutates the list AND raises TypeError: tuple object does not support item assignment!',
    solution: `t = ([1, 2],)
# t[0] += [3]  -> raises TypeError, YET t[0] becomes [1, 2, 3]!
# Use t[0].extend([3]) instead.`,
    explanation: 'Famous Python quiz question: += calls __iadd__ (mutating list) then tries __setitem__ on the tuple.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 240,
    category: 'Functions & Gotchas',
    title: 'if __name__ == "__main__": Guard',
    prompt: 'Why do Python scripts use `if __name__ == "__main__":`?',
    edgeCases: 'Prevents top-level code from running when the file is imported by tests or multiprocessing workers.',
    solution: `def main():
    print("Running directly")

if __name__ == "__main__":
    main()`,
    explanation: 'Critical when using `multiprocessing` on Windows/macOS (spawn) to avoid infinite process spawning.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 241,
    category: 'Functions & Gotchas',
    title: 'Circular Imports & How to Fix Them',
    prompt: 'What causes circular ImportError in Python, and what are 3 clean fixes?',
    edgeCases: 'Type-only imports can use `if TYPE_CHECKING:`.',
    solution: `from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from models import User  # only evaluated by mypy/pyright, skipped at runtime`,
    explanation: 'Fix via: (1) extract shared module, (2) local import inside function, or (3) TYPE_CHECKING.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 242,
    category: 'Functions & Gotchas',
    title: 'map() and filter() vs List Comprehensions',
    prompt: 'Compare `list(map(fn, items))` vs `[fn(x) for x in items]`.',
    edgeCases: 'map/filter return lazy iterators in Python 3, not lists.',
    solution: `nums = [1, 2, 3, 4]
doubled = [n * 2 for n in nums if n % 2 == 0]  # preferred when no existing fn`,
    explanation: 'Comprehensions are usually more readable unless passing an existing function like `map(int, strs)`.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 243,
    category: 'Functions & Gotchas',
    title: 'Generator Pipeline for Streaming Large Files',
    prompt: 'Read a 10GB log file and count ERROR lines using O(1) memory.',
    edgeCases: 'Never call f.readlines() or f.read() on huge files.',
    solution: `def count_errors(filepath: str) -> int:
    with open(filepath, "r", encoding="utf-8") as f:
        return sum(1 for line in f if "ERROR" in line)`,
    explanation: 'Iterating over a file object yields one line at a time lazily.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 244,
    category: 'Functions & Gotchas',
    title: 'inspect.signature & Runtime Introspection',
    prompt: 'How do frameworks like FastAPI inspect function parameter names and type annotations?',
    edgeCases: 'inspect.signature(fn) + typing.get_type_hints(fn).',
    solution: `import inspect

def greet(name: str, age: int = 20) -> str:
    return f"{name} ({age})"

sig = inspect.signature(greet)
print(list(sig.parameters.keys()))  # ["name", "age"]`,
    explanation: 'FastAPI and pytest use inspect.signature for dependency injection and fixtures.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 245,
    category: 'Functions & Gotchas',
    title: 'Suppressing Specific Exceptions with contextlib.suppress',
    prompt: 'Ignore FileNotFoundError cleanly without an empty `except: pass` block.',
    edgeCases: 'Never use bare `except:`.',
    solution: `from contextlib import suppress
import os

with suppress(FileNotFoundError):
    os.remove("temp_cache.json")`,
    explanation: 'Explicitly documents which exception is intentionally ignored.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 246,
    category: 'Functions & Gotchas',
    title: 'Rate-Limiting / Debounce Decorator',
    prompt: 'Write a simple stateful decorator that counts how many times a function has been called.',
    edgeCases: 'Attach counter attribute or use nonlocal.',
    solution: `import functools

def count_calls(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        wrapper.calls += 1
        return func(*args, **kwargs)
    wrapper.calls = 0
    return wrapper`,
    explanation: 'Functions are objects in Python and can carry attributes like `wrapper.calls`.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 247,
    category: 'Functions & Gotchas',
    title: 'match / case Structural Pattern Matching (3.10+)',
    prompt: 'Use `match / case` to dispatch on dict/tuple shapes cleanly.',
    edgeCases: '`_` acts as the wildcard default case.',
    solution: `def handle_event(event: dict) -> str:
    match event:
        case {"type": "click", "x": x, "y": y}:
            return f"Clicked at ({x}, {y})"
        case {"type": "quit"}:
            return "Exiting"
        case _:
            return "Unknown event"`,
    explanation: 'Structural pattern matching destructures dicts, sequences, and dataclasses.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 248,
    category: 'Functions & Gotchas',
    title: 'weakref for Caches Without Memory Leaks',
    prompt: 'Why can a global cache dict leak memory, and how does `weakref.WeakValueDictionary` help?',
    edgeCases: 'Primitives like int/str cannot be weakly referenced.',
    solution: `import weakref

cache: weakref.WeakValueDictionary = weakref.WeakValueDictionary()`,
    explanation: 'Entries are automatically removed when no strong references remain elsewhere.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 249,
    category: 'Functions & Gotchas',
    title: 'sys.getsizeof Shallow Size Pitfall',
    prompt: 'Does `sys.getsizeof([1, 2, 3])` include the memory of the elements inside the list?',
    edgeCases: 'No! getsizeof() only measures the container itself, not referenced objects.',
    solution: `import sys

lst = ["a" * 10000]
print(sys.getsizeof(lst))     # ~64 bytes (just the pointer array)
print(sys.getsizeof(lst[0]))  # ~10049 bytes`,
    explanation: 'Important when profiling Python memory usage.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 250,
    category: 'Functions & Gotchas',
    title: 'Pathlib vs os.path for File Paths',
    prompt: 'Write cross-platform path joining and reading using `pathlib.Path`.',
    edgeCases: 'Works identically on Windows and Linux.',
    solution: `from pathlib import Path

cfg_path = Path(__file__).resolve().parent / "config" / "settings.json"
if cfg_path.exists():
    content = cfg_path.read_text(encoding="utf-8")`,
    explanation: 'pathlib.Path is object-oriented, readable, and cross-platform.',
    status: 'Not Started',
    notes: '',
  },
];
