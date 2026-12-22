import { LearningProject } from '../types';

function proj(
  id: string,
  title: string,
  level: LearningProject['level'],
  description: string,
  estimatedHours: number,
  requiredConcepts: string[],
  learningObjectives: string[],
  functionalRequirements: string[],
  acceptanceCriteria: string[],
  hints: string[],
  isLocalBackendAssignment = false
): LearningProject {
  return {
    id,
    title,
    level,
    description,
    estimatedHours,
    requiredConcepts,
    learningObjectives,
    functionalRequirements,
    milestones: [
      { id: `${id}-m1`, title: 'Design data model & CLI/API interface', description: 'Define inputs, outputs, and core data structures.' },
      { id: `${id}-m2`, title: 'Implement core business logic', description: 'Build all functional requirements cleanly.' },
      { id: `${id}-m3`, title: 'Add error handling & edge cases', description: 'Handle invalid inputs, empty states, and exceptions.' },
      { id: `${id}-m4`, title: 'Write unit tests & README', description: 'Verify behavior with pytest/unittest and document usage.' },
    ],
    acceptanceCriteria,
    hints,
    isLocalBackendAssignment,
  };
}

export const LEARNING_PROJECTS: LearningProject[] = [
  // Beginner (6)
  proj(
    'proj-beg-01', 'Calculator', 'Beginner',
    'Build an interactive CLI calculator supporting arithmetic operations, history log, and safe division-by-zero handling.',
    3,
    ['Functions', 'Conditionals', 'Loops', 'Exception Handling'],
    ['Practice clean function decomposition', 'Handle invalid numeric inputs and ZeroDivisionError'],
    ['Support +, -, *, /, //, %, **', 'Keep a session history list', 'Allow continuous calculations until user types quit'],
    ['Invalid operator or non-numeric input does not crash the program', 'Division by zero prints a clear error'],
    ['Map operator strings to functions in a dict `OPS = {"+": add, ...}` instead of a long if/elif chain.']
  ),
  proj(
    'proj-beg-02', 'Number guessing game', 'Beginner',
    'Create a number guessing game with difficulty levels, attempt limits, and high-score tracking.',
    2,
    ['random module', 'while loops', 'Conditionals', 'Input validation'],
    ['Master loop termination conditions', 'Practice state tracking across rounds'],
    ['Support Easy (10 tries), Medium (7), Hard (5)', 'Give Too High / Too Low feedback', 'Track best score in session'],
    ['Non-integer guesses prompt retry without consuming an attempt'],
    ['Use `random.randint(1, 100)` and validate input with `try/except ValueError`.']
  ),
  proj(
    'proj-beg-03', 'Quiz application', 'Beginner',
    'Build a timed CLI quiz engine loading questions from a structured list/JSON and reporting score & weak categories.',
    4,
    ['Dictionaries', 'Lists', 'Loops', 'JSON'],
    ['Work with nested dictionaries/lists', 'Compute summary analytics from user answers'],
    ['Load 10+ questions with options & explanations', 'Shuffle question order', 'Show final score and missed explanations'],
    ['Handles invalid option selections gracefully', 'Displays percentage and review list at end'],
    ['Represent each question as a `@dataclass` or dict with `prompt`, `options`, `answer_idx`, and `explanation`.']
  ),
  proj(
    'proj-beg-04', 'Contact book', 'Beginner',
    'Build a persistent CLI contact manager supporting CRUD operations and partial-name search.',
    4,
    ['Dictionaries', 'Functions', 'JSON file persistence', 'String methods'],
    ['Implement Create/Read/Update/Delete workflows', 'Persist state to a local JSON file'],
    ['Add, search (case-insensitive), update, delete contacts', 'Validate phone/email format', 'Auto-save to `contacts.json`'],
    ['Data survives program restart', 'Duplicate contact names handled cleanly'],
    ['Store contacts keyed by normalized lowercase name or unique ID in a JSON file.']
  ),
  proj(
    'proj-beg-05', 'Student Management System', 'Beginner',
    'Manage student records, course enrollments, grades, and GPA/topper reports using OOP.',
    5,
    ['Classes & Objects', 'Lists & Dicts', 'Sorting with key=', 'Properties'],
    ['Model entities with Python classes', 'Separate Student model from Registry service'],
    ['Add students & course marks', 'Compute average & letter grade', 'Rank top N students'],
    ['Rejects invalid marks (<0 or >100)', 'Clean `__repr__` and formatted table output'],
    ['Create `Student` and `StudentRegistry` classes; use `sorted(students, key=lambda s: s.gpa, reverse=True)`.']
  ),
  proj(
    'proj-beg-06', 'Bank Account Management System', 'Beginner',
    'Simulate bank accounts with encapsulation, custom exceptions, transaction history, and Savings/Checking subclasses.',
    6,
    ['OOP Inheritance', 'Encapsulation', 'Custom Exceptions', 'datetime'],
    ['Enforce invariants using properties and custom exceptions', 'Apply inheritance & method overriding'],
    ['Deposit, withdraw, transfer between accounts', 'Raise `InsufficientFundsError`', 'Log timestamped transactions'],
    ['Transfers are atomic (debit fails -> credit does not happen)', 'Overdraft rules differ between Savings and Checking'],
    ['Define `InsufficientFundsError(Exception)` and `super().__init__()` in `SavingsAccount(BankAccount)`.']
  ),

  // Intermediate (6)
  proj(
    'proj-int-01', 'Library Management System', 'Intermediate',
    'Design an OOP library system tracking books, members, borrow/return dates, overdue fines, and JSON persistence.',
    8,
    ['OOP & ABC', 'datetime/timedelta', 'Dataclasses', 'JSON'],
    ['Model multi-entity relationships in Python', 'Calculate date-based business rules'],
    ['Borrow/return with 14-day due date', 'Calculate overdue fines', 'Search catalog by title/author/ISBN'],
    ['Cannot borrow a book with 0 available copies', 'Unit tests cover overdue fine calculation'],
    ['Use `datetime.date.today() + timedelta(days=14)` and `@dataclass` for `Book` and `Loan`.']
  ),
  proj(
    'proj-int-02', 'Personal Expense Tracker', 'Intermediate',
    'Build a CLI expense tracker with CSV/JSON storage, category budgets, monthly summaries, and overspend alerts.',
    7,
    ['CSV / JSON', 'collections.defaultdict', 'datetime', 'argparse'],
    ['Aggregate financial records by category and month', 'Use `Decimal` for exact currency math'],
    ['Log expenses with date, category, amount, note', 'Monthly category breakdown', 'Export filtered CSV report'],
    ['Uses `Decimal` instead of `float` for totals', 'Handles malformed CSV rows gracefully'],
    ['Use `argparse` subcommands (`add`, `summary`, `export`) and `Decimal(str(amount))`.']
  ),
  proj(
    'proj-int-03', 'Inventory Management System', 'Intermediate',
    'Track warehouse SKUs, stock levels, reorder thresholds, and atomic stock adjustments with audit logs.',
    8,
    ['OOP', 'Custom Exceptions', 'Decorators', 'Logging'],
    ['Implement audit logging with decorators', 'Enforce stock invariants'],
    ['Add/restock/deduct SKU quantities', 'Low-stock alert report', 'Immutable audit log of every stock change'],
    ['Negative stock raises `OutOfStockError`', 'Every mutation writes a structured log entry'],
    ['Write an `@audit_action` decorator that logs method name, SKU, and delta.']
  ),
  proj(
    'proj-int-04', 'File Organizer', 'Intermediate',
    'Write a CLI utility using `pathlib` that organizes messy download folders into typed subdirectories safely (with `--dry-run`).',
    5,
    ['pathlib', 'shutil', 'argparse', 'Logging'],
    ['Master safe filesystem automation with `pathlib`', 'Implement dry-run and collision-safe renaming'],
    ['Group files by extension (Images, Docs, Archives, Code)', 'Support `--dry-run` preview', 'Avoid overwriting duplicate filenames'],
    ['Dry-run makes zero filesystem changes', 'Duplicate `report.pdf` becomes `report_1.pdf`'],
    ['Use `Path.iterdir()` and `shutil.move()`; check `dest.exists()` before moving.']
  ),
  proj(
    'proj-int-05', 'Task Management Application', 'Intermediate',
    'Build a priority-based task manager using `heapq` / sorting, tags, due dates, and JSON persistence.',
    6,
    ['Dataclasses', 'heapq / Sorting', 'Enums', 'pytest'],
    ['Combine dataclasses, Enums, and priority queues', 'Write comprehensive pytest unit tests'],
    ['Create/complete/reschedule tasks', 'Priority queue view (High > Medium > Low, earliest due date)', 'Filter by tag or status'],
    ['All core operations tested with `pytest`', 'JSON serialization handles dates & enums cleanly'],
    ['Use `IntEnum` for priority and `date.fromisoformat()` for serialization.']
  ),
  proj(
    'proj-int-06', 'API-based Weather Application', 'Intermediate',
    'Build a CLI weather client in your local Python environment fetching live data with `httpx`/`requests`, caching responses, and handling network errors.',
    6,
    ['HTTP clients', 'JSON parsing', 'Caching (TTL)', 'Exception handling'],
    ['Handle real HTTP timeouts, 4xx/5xx errors, and rate limits', 'Implement a simple file/in-memory TTL cache'],
    ['Fetch current weather & 3-day forecast by city', 'Cache responses for 10 minutes', 'Graceful offline/error fallback'],
    ['Mock HTTP calls in `pytest` using `unittest.mock`', 'Never crashes on network timeout'],
    ['Isolate the HTTP call behind a `WeatherClient` class so tests can inject a mock transport.'],
    true
  ),

  // Advanced (5)
  proj(
    'proj-adv-01', 'Asynchronous API Client', 'Advanced',
    'Local Python assignment: build an `asyncio` + `httpx.AsyncClient` batch fetcher with `Semaphore` concurrency limits, retries with exponential backoff, and timeouts.',
    10,
    ['asyncio', 'Semaphore', 'TaskGroup', 'Exponential Backoff'],
    ['Control concurrency with `asyncio.Semaphore`', 'Handle partial failures and timeouts cleanly'],
    ['Fetch 50+ URLs concurrently capped at max 5 in-flight', 'Retry transient 5xx/timeouts with jitter', 'Aggregate successes and failures'],
    ['Respects concurrency cap', 'Tested with `pytest-asyncio` and mocked responses'],
    ['Wrap `client.get()` inside `async with sem:` and `asyncio.wait_for(..., timeout=5.0)`.'],
    true
  ),
  proj(
    'proj-adv-02', 'Multithreaded File Downloader', 'Advanced',
    'Local Python assignment: build a concurrent downloader using `ThreadPoolExecutor`, chunked streaming, progress reporting, and `threading.Lock`.',
    8,
    ['ThreadPoolExecutor', 'as_completed', 'Locks', 'Streaming I/O'],
    ['Coordinate worker threads safely with `Future`s', 'Stream large files without loading into RAM'],
    ['Download multiple files in parallel via worker pool', 'Stream in 64KB chunks', 'Report thread-safe progress summary'],
    ['Uses bounded `max_workers`', 'Handles per-file failures without aborting other downloads'],
    ['Use `concurrent.futures.as_completed(futures)` and stream chunks with `resp.iter_bytes()`.'],
    true
  ),
  proj(
    'proj-adv-03', 'Task Scheduling System', 'Advanced',
    'Build a priority-heap job scheduler supporting delayed execution, recurring intervals, cancellation, and worker execution.',
    10,
    ['heapq', 'threading / asyncio', 'OOP', 'State Machines'],
    ['Design a min-heap scheduler keyed by `next_run_at`', 'Handle cancellation and recurring rescheduling'],
    ['Schedule one-shot and interval jobs', 'Cancel pending jobs by ID', 'Execute due jobs in priority order'],
    ['Zero busy-waiting (sleeps until next due timestamp)', 'Unit tests verify execution order'],
    ['Store `(run_at_timestamp, job_id, job)` in a `heapq` and track cancelled IDs in a `set`.']
  ),
  proj(
    'proj-adv-04', 'FastAPI Task Management API', 'Advanced',
    'Local Python backend assignment: build a production-structured FastAPI REST API with Pydantic v2, SQLAlchemy async, JWT auth, pagination, and pytest integration tests.',
    16,
    ['FastAPI', 'Pydantic v2', 'Dependency Injection', 'pytest TestClient'],
    ['Apply layered architecture (routers -> services -> repositories)', 'Implement JWT auth and RBAC dependencies'],
    ['CRUD endpoints for tasks + user registration/login', 'Cursor/offset pagination & filtering', 'OpenAPI docs + global error handlers'],
    ['All endpoints covered by integration tests', 'Passes `ruff` and `mypy` cleanly'],
    ['Use `Depends(get_current_user)` and keep DB queries inside repository classes, not route handlers.'],
    true
  ),
  proj(
    'proj-adv-05', 'Redis-based Caching System', 'Advanced',
    'Local Python backend assignment: implement a cache-aside wrapper & sliding-window rate limiter backed by Redis (`redis.asyncio`) with graceful fallback.',
    10,
    ['Redis', 'Decorators', 'Asyncio', 'TTL & Rate Limiting'],
    ['Implement cache-aside and stampede prevention', 'Build a sliding-window rate limiter with Redis sorted sets'],
    ['`@cached(ttl=60)` async decorator', 'Cache invalidation on write', 'Per-user sliding-window rate limiter'],
    ['Works with local Redis or `fakeredis` in tests', 'Fails open cleanly if Redis is unreachable'],
    ['Use `ZREMRANGEBYSCORE`, `ZADD`, `ZCARD`, `EXPIRE` in a Redis pipeline for atomic rate limiting.'],
    true
  ),
];
