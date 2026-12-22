import { SqlQuestion, SqlCategory } from '../types';

export const SQL_CATEGORIES: SqlCategory[] = [
  'Joins & Aggregations',
  'Window Functions',
  'CTEs & Subqueries',
  'Indexing & Optimization',
  'Transactions & Locking',
];

export const initialSqlData: SqlQuestion[] = [
  // Joins & Aggregations (6)
  {
    id: 1,
    category: 'Joins & Aggregations',
    title: 'Second Highest Salary',
    prompt: 'Write a SQL query to return the second highest distinct salary from the Employee table (return NULL if none exists).',
    edgeCases: 'Only 1 row, all employees have the same salary, ties for highest salary.',
    solution: `SELECT MAX(salary) AS SecondHighestSalary
FROM Employee
WHERE salary < (SELECT MAX(salary) FROM Employee);

-- Alternative with DENSE_RANK():
-- SELECT MAX(salary) AS SecondHighestSalary
-- FROM (SELECT salary, DENSE_RANK() OVER (ORDER BY salary DESC) AS rnk FROM Employee) t
-- WHERE rnk = 2;`,
    explanation: 'Wrapping in MAX() ensures NULL is returned when no second highest salary exists.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 2,
    category: 'Joins & Aggregations',
    title: 'Customers Who Never Ordered',
    prompt: 'Given Customers(id, name) and Orders(id, customer_id), find all customers who have never placed an order.',
    edgeCases: 'NULL customer_id in Orders (watch out for NOT IN returning empty!).',
    solution: `SELECT c.id, c.name
FROM Customers c
LEFT JOIN Orders o ON c.id = o.customer_id
WHERE o.id IS NULL;

-- Or using NOT EXISTS (safe with NULLs):
-- SELECT c.id, c.name FROM Customers c
-- WHERE NOT EXISTS (SELECT 1 FROM Orders o WHERE o.customer_id = c.id);`,
    explanation: 'Never use NOT IN (SELECT customer_id FROM Orders) if customer_id can be NULL, as x NOT IN (..., NULL) evaluates to UNKNOWN.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 3,
    category: 'Joins & Aggregations',
    title: 'Employees Earning More Than Their Manager',
    prompt: 'Given Employee(id, name, salary, manager_id), find employees whose salary is strictly greater than their manager’s.',
    edgeCases: 'Top-level CEO with manager_id IS NULL.',
    solution: `SELECT e.name AS Employee
FROM Employee e
JOIN Employee m ON e.manager_id = m.id
WHERE e.salary > m.salary;`,
    explanation: 'Classic self-join; INNER JOIN naturally excludes employees with NULL manager_id.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 4,
    category: 'Joins & Aggregations',
    title: 'Find Duplicate Emails / Records',
    prompt: 'Find all duplicate email addresses in Users(id, email), and show how to delete duplicates keeping the lowest id.',
    edgeCases: 'Case sensitivity (LOWER(email) or CITEXT in Postgres).',
    solution: `-- Find duplicates:
SELECT email, COUNT(*) AS cnt
FROM Users
GROUP BY email
HAVING COUNT(*) > 1;

-- Delete duplicates keeping lowest id (PostgreSQL):
DELETE FROM Users u1
USING Users u2
WHERE u1.email = u2.email AND u1.id > u2.id;`,
    explanation: 'HAVING filters after GROUP BY aggregation; WHERE filters rows before grouping.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 5,
    category: 'Joins & Aggregations',
    title: 'Total Revenue Per User (Including Zero-Order Users)',
    prompt: 'Return every user and their total spend, showing 0 for users with no completed orders.',
    edgeCases: 'Filter order status in ON clause, NOT WHERE, to preserve LEFT JOIN rows.',
    solution: `SELECT
    u.id,
    u.name,
    COALESCE(SUM(o.amount), 0) AS total_spent
FROM Users u
LEFT JOIN Orders o
    ON u.id = o.user_id AND o.status = 'completed'
GROUP BY u.id, u.name;`,
    explanation: 'Putting o.status = "completed" in WHERE turns the LEFT JOIN into an INNER JOIN and drops users with 0 completed orders.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 6,
    category: 'Joins & Aggregations',
    title: 'UNION vs UNION ALL',
    prompt: 'Explain the performance and correctness difference between UNION and UNION ALL.',
    edgeCases: 'Column count and compatible types must match; ORDER BY goes at the very end.',
    solution: `-- UNION removes duplicates (requires sort/hash -> slower)
SELECT email FROM Customers
UNION
SELECT email FROM Leads;

-- UNION ALL keeps all rows (no deduplication -> fast O(N))
SELECT id, 'order' AS src FROM Orders
UNION ALL
SELECT id, 'refund' AS src FROM Refunds;`,
    explanation: 'Default to UNION ALL unless you explicitly need deduplication.',
    status: 'Not Started',
    notes: '',
  },

  // Window Functions (6)
  {
    id: 7,
    category: 'Window Functions',
    title: 'Top 3 Salaries Per Department',
    prompt: 'Find employees who earn one of the top 3 unique salaries in each department.',
    edgeCases: 'Ties in salary (use DENSE_RANK, not ROW_NUMBER or RANK), departments with < 3 employees.',
    solution: `WITH ranked AS (
    SELECT
        d.name AS department,
        e.name AS employee,
        e.salary,
        DENSE_RANK() OVER (PARTITION BY e.department_id ORDER BY e.salary DESC) AS rnk
    FROM Employee e
    JOIN Department d ON e.department_id = d.id
)
SELECT department, employee, salary
FROM ranked
WHERE rnk <= 3;`,
    explanation: 'ROW_NUMBER gives 1,2,3; RANK gives 1,1,3; DENSE_RANK gives 1,1,2 (top 3 unique values).',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 8,
    category: 'Window Functions',
    title: 'Running Total (Cumulative Revenue)',
    prompt: 'Given daily_sales(sale_date, revenue), compute the cumulative revenue up to each date.',
    edgeCases: 'Duplicate dates (ROWS vs RANGE frame).',
    solution: `SELECT
    sale_date,
    revenue,
    SUM(revenue) OVER (
        ORDER BY sale_date
        ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
    ) AS cumulative_revenue
FROM daily_sales;`,
    explanation: 'Explicitly specifying ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW avoids unexpected tie-grouping from the default RANGE frame.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 9,
    category: 'Window Functions',
    title: 'Month-over-Month Revenue Growth (LAG)',
    prompt: 'Given monthly_revenue(month, revenue), calculate the percentage growth compared to the previous month.',
    edgeCases: 'First month has NULL prev_revenue; division by zero when prev_revenue = 0.',
    solution: `WITH m AS (
    SELECT
        month,
        revenue,
        LAG(revenue) OVER (ORDER BY month) AS prev_revenue
    FROM monthly_revenue
)
SELECT
    month,
    revenue,
    ROUND(
        (revenue - prev_revenue) * 100.0 / NULLIF(prev_revenue, 0),
        2
    ) AS mom_pct_change
FROM m;`,
    explanation: 'NULLIF(prev_revenue, 0) prevents division-by-zero errors cleanly.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 10,
    category: 'Window Functions',
    title: '7-Day Moving Average',
    prompt: 'Compute a 7-day rolling average of daily active users (current day + 6 preceding days).',
    edgeCases: 'Missing dates in table (calendar spine LEFT JOIN if days can be skipped).',
    solution: `SELECT
    day,
    dau,
    ROUND(
        AVG(dau) OVER (
            ORDER BY day
            ROWS BETWEEN 6 PRECEDING AND CURRENT ROW
        ),
        2
    ) AS rolling_7d_avg
FROM daily_metrics;`,
    explanation: 'If dates have gaps, use RANGE BETWEEN INTERVAL "6 days" PRECEDING AND CURRENT ROW in PostgreSQL.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 11,
    category: 'Window Functions',
    title: 'Latest Order Per Customer',
    prompt: 'Return the single most recent order for each customer without using GROUP BY.',
    edgeCases: 'Tie-break on id DESC if two orders share the exact same created_at.',
    solution: `WITH numbered AS (
    SELECT
        *,
        ROW_NUMBER() OVER (
            PARTITION BY customer_id
            ORDER BY created_at DESC, id DESC
        ) AS rn
    FROM Orders
)
SELECT *
FROM numbered
WHERE rn = 1;`,
    explanation: 'In PostgreSQL, SELECT DISTINCT ON (customer_id) ... ORDER BY customer_id, created_at DESC, id DESC is an even faster idiomatic alternative.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 12,
    category: 'Window Functions',
    title: 'Consecutive Active Days Streak (Islands & Gaps)',
    prompt: 'Find users who logged in for at least 3 consecutive days.',
    edgeCases: 'Multiple logins on the same day (deduplicate user_id + login_date first!).',
    solution: `WITH distinct_logins AS (
    SELECT DISTINCT user_id, login_date::date AS dt
    FROM UserLogins
),
grouped AS (
    SELECT
        user_id,
        dt,
        dt - (ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY dt))::int AS grp
    FROM distinct_logins
)
SELECT user_id, MIN(dt) AS streak_start, MAX(dt) AS streak_end, COUNT(*) AS streak_len
FROM grouped
GROUP BY user_id, grp
HAVING COUNT(*) >= 3;`,
    explanation: 'Subtracting ROW_NUMBER() from consecutive dates yields a constant group key (islands-and-gaps pattern).',
    status: 'Not Started',
    notes: '',
  },

  // CTEs & Subqueries (5)
  {
    id: 13,
    category: 'CTEs & Subqueries',
    title: 'Recursive CTE: Org Chart / Category Tree',
    prompt: 'Given Employees(id, name, manager_id), return all subordinates of manager_id = 1 along with their depth level.',
    edgeCases: 'Cycles in data (guard with depth < 50 or path array check).',
    solution: `WITH RECURSIVE org_tree AS (
    SELECT id, name, manager_id, 0 AS depth
    FROM Employees
    WHERE id = 1
    UNION ALL
    SELECT e.id, e.name, e.manager_id, t.depth + 1
    FROM Employees e
    JOIN org_tree t ON e.manager_id = t.id
    WHERE t.depth < 20
)
SELECT * FROM org_tree;`,
    explanation: 'Recursive CTEs have an anchor member, UNION ALL, and a recursive member referencing the CTE itself.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 14,
    category: 'CTEs & Subqueries',
    title: 'Day-1 User Retention Rate',
    prompt: 'Calculate the fraction of users who logged in again on the day immediately following their first login.',
    edgeCases: 'Users with multiple logins on day 0, division by zero if table is empty.',
    solution: `WITH first_login AS (
    SELECT user_id, MIN(event_date) AS signup_date
    FROM Activity
    GROUP BY user_id
)
SELECT
    ROUND(
        COUNT(DISTINCT a.user_id) * 1.0 / NULLIF(COUNT(DISTINCT f.user_id), 0),
        4
    ) AS day1_retention
FROM first_login f
LEFT JOIN Activity a
    ON f.user_id = a.user_id
    AND a.event_date = f.signup_date + INTERVAL '1 day';`,
    explanation: 'Compute each user’s cohort date first, then LEFT JOIN back on signup_date + 1 day.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 15,
    category: 'CTEs & Subqueries',
    title: 'Conditional Aggregation (Pivot Rows to Columns)',
    prompt: 'Show monthly order counts broken down by status (pending, completed, cancelled) in a single row per month.',
    edgeCases: 'Months with 0 for one status.',
    solution: `SELECT
    DATE_TRUNC('month', created_at) AS month,
    COUNT(*) FILTER (WHERE status = 'pending') AS pending_cnt,
    COUNT(*) FILTER (WHERE status = 'completed') AS completed_cnt,
    COUNT(*) FILTER (WHERE status = 'cancelled') AS cancelled_cnt
FROM Orders
GROUP BY 1
ORDER BY 1;

-- Portable ANSI SQL alternative: SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END)`,
    explanation: 'PostgreSQL FILTER (WHERE ...) is cleaner than CASE WHEN inside SUM/COUNT.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 16,
    category: 'CTEs & Subqueries',
    title: 'Find Missing Sequential IDs',
    prompt: 'Given Invoices(id) with gaps, find all missing IDs between 1 and MAX(id).',
    edgeCases: 'Empty table.',
    solution: `WITH RECURSIVE seq AS (
    SELECT 1 AS n
    UNION ALL
    SELECT n + 1 FROM seq WHERE n < (SELECT COALESCE(MAX(id), 0) FROM Invoices)
)
SELECT s.n AS missing_id
FROM seq s
LEFT JOIN Invoices i ON s.n = i.id
WHERE i.id IS NULL;

-- PostgreSQL shortcut: generate_series(1, (SELECT MAX(id) FROM Invoices))`,
    explanation: 'generate_series() in Postgres or a recursive CTE generates the full sequence to LEFT JOIN against.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 17,
    category: 'CTEs & Subqueries',
    title: 'Median Value Without Built-In MEDIAN()',
    prompt: 'Compute the median salary from Employee(salary) using standard SQL.',
    edgeCases: 'Even vs odd number of rows.',
    solution: `WITH ordered AS (
    SELECT
        salary,
        ROW_NUMBER() OVER (ORDER BY salary) AS rn,
        COUNT(*) OVER () AS total_cnt
    FROM Employee
)
SELECT AVG(salary) AS median_salary
FROM ordered
WHERE rn IN ((total_cnt + 1) / 2, (total_cnt + 2) / 2);

-- PostgreSQL built-in: SELECT PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY salary) FROM Employee;`,
    explanation: 'For odd N, (N+1)/2 and (N+2)/2 both point to the middle row; for even N, they point to the two middle rows.',
    status: 'Not Started',
    notes: '',
  },

  // Indexing & Optimization (5)
  {
    id: 18,
    category: 'Indexing & Optimization',
    title: 'Composite Index Column Order',
    prompt: 'You frequently run: WHERE tenant_id = ? AND status = ? AND created_at >= ?. What is the optimal B-Tree index?',
    edgeCases: 'Putting range column (created_at) first prevents index seek on status.',
    solution: `CREATE INDEX idx_orders_tenant_status_created
ON Orders (tenant_id, status, created_at DESC);`,
    explanation: 'Equality columns (tenant_id, status) go first (highest selectivity first), followed by range/sort columns (created_at).',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 19,
    category: 'Indexing & Optimization',
    title: 'Covering Index (Index-Only Scan)',
    prompt: 'Optimize SELECT email FROM Users WHERE org_id = 42 AND is_active = true so Postgres avoids heap fetches.',
    edgeCases: 'Table vacuumed/visibility map updated for Index-Only Scan.',
    solution: `CREATE INDEX idx_users_org_active_cover
ON Users (org_id)
INCLUDE (email)
WHERE is_active = true;`,
    explanation: 'Combining a partial index (WHERE is_active = true) with INCLUDE (email) keeps the index tiny and enables Index-Only Scans.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 20,
    category: 'Indexing & Optimization',
    title: 'SARGable Predicates (Avoid Index Invalidation)',
    prompt: 'Rewrite WHERE EXTRACT(YEAR FROM created_at) = 2026 AND LOWER(email) = "a@b.com" to use indexes.',
    edgeCases: 'Wrapping indexed columns in functions forces a Sequential Scan.',
    solution: `-- Bad: prevents B-Tree index usage on created_at
-- WHERE EXTRACT(YEAR FROM created_at) = 2026

-- Good (SARGable range):
SELECT * FROM Orders
WHERE created_at >= '2026-01-01'
  AND created_at < '2027-01-01';

-- For LOWER(email), create an expression index:
CREATE INDEX idx_users_lower_email ON Users (LOWER(email));`,
    explanation: 'Keep indexed columns bare on one side of comparisons, or create a matching functional/expression index.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 21,
    category: 'Indexing & Optimization',
    title: 'Keyset (Cursor) Pagination vs OFFSET',
    prompt: 'Why does OFFSET 100000 LIMIT 20 get slow, and how do you rewrite it with keyset pagination?',
    edgeCases: 'Non-unique created_at requires tie-breaker (created_at, id).',
    solution: `-- Slow: scans and discards 100,000 rows
-- SELECT * FROM Orders ORDER BY created_at DESC, id DESC LIMIT 20 OFFSET 100000;

-- Fast O(log N) Keyset Pagination:
SELECT * FROM Orders
WHERE (created_at, id) < ('2026-12-01T10:00:00Z', 98421)
ORDER BY created_at DESC, id DESC
LIMIT 20;`,
    explanation: 'Tuple comparison (created_at, id) < (...) uses a composite index on (created_at DESC, id DESC) directly.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 22,
    category: 'Indexing & Optimization',
    title: 'Reading EXPLAIN ANALYZE Output',
    prompt: 'What key metrics do you inspect in EXPLAIN (ANALYZE, BUFFERS) when debugging a slow query?',
    edgeCases: 'EXPLAIN ANALYZE actually executes the query (wrap writes in BEGIN; ... ROLLBACK;).',
    solution: `EXPLAIN (ANALYZE, BUFFERS)
SELECT * FROM Orders WHERE customer_id = 42;

-- Check:
-- 1. Seq Scan vs Index Scan / Index Only Scan
-- 2. Estimated rows vs Actual rows (stale stats -> run ANALYZE)
-- 3. Buffers: shared hit (cache) vs read (disk)
-- 4. Execution Time & Sort/Hash spill to disk`,
    explanation: 'Large mismatches between planned and actual rows usually mean stale statistics or missing composite indexes.',
    status: 'Not Started',
    notes: '',
  },

  // Transactions & Locking (4)
  {
    id: 23,
    category: 'Transactions & Locking',
    title: 'Pessimistic Row Locking (SELECT FOR UPDATE)',
    prompt: 'Safely deduct $50 from an account balance under concurrent requests without lost updates.',
    edgeCases: 'Insufficient balance check inside the transaction; SKIP LOCKED for job queues.',
    solution: `BEGIN;

SELECT balance FROM Accounts WHERE id = 101 FOR UPDATE;
-- App checks balance >= 50, then:
UPDATE Accounts SET balance = balance - 50 WHERE id = 101 AND balance >= 50;

COMMIT;

-- For worker queues (avoid waiting on locked jobs):
-- SELECT * FROM Jobs WHERE status = 'queued' ORDER BY id LIMIT 1 FOR UPDATE SKIP LOCKED;`,
    explanation: 'FOR UPDATE locks selected rows until COMMIT/ROLLBACK; SKIP LOCKED is ideal for SQL-backed worker queues.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 24,
    category: 'Transactions & Locking',
    title: 'Optimistic Concurrency Control (Version Column)',
    prompt: 'Implement an atomic update without holding row locks across user think-time.',
    edgeCases: '0 rows affected means a concurrent update happened -> retry or return 409 Conflict.',
    solution: `UPDATE Inventory
SET stock = stock - 1, version = version + 1
WHERE product_id = 55
  AND version = 7
  AND stock >= 1;`,
    explanation: 'Check affected row count in application code; if 0, reload or fail fast with HTTP 409.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 25,
    category: 'Transactions & Locking',
    title: 'Isolation Levels & Read Phenomena',
    prompt: 'Compare Read Committed, Repeatable Read (Snapshot), and Serializable isolation levels in PostgreSQL.',
    edgeCases: 'Write Skew can still occur in Repeatable Read (MVCC) and requires Serializable (SSI) or FOR UPDATE.',
    solution: `-- Read Committed (Postgres default):
--   Each statement sees data committed before that statement began (no dirty reads).
-- Repeatable Read (Snapshot Isolation):
--   Entire transaction sees snapshot from start; prevents non-repeatable & phantom reads.
-- Serializable:
--   Prevents write skew; may raise serialization_failure (SQLSTATE 40001) -> retry!
SET TRANSACTION ISOLATION LEVEL SERIALIZABLE;`,
    explanation: 'When using Serializable, application code must implement a retry loop on SQLSTATE 40001.',
    status: 'Not Started',
    notes: '',
  },
  {
    id: 26,
    category: 'Transactions & Locking',
    title: 'Deadlock Prevention & Atomic Upsert',
    prompt: 'How do you prevent deadlocks when transferring money between two accounts, and how do you write an atomic Upsert?',
    edgeCases: 'Inconsistent lock order (A->B vs B->A) causes deadlocks.',
    solution: `-- Deadlock prevention: always lock rows in deterministic order (smaller id first)
BEGIN;
SELECT * FROM Accounts WHERE id IN (10, 25) ORDER BY id FOR UPDATE;
-- perform debit/credit
COMMIT;

-- Atomic Upsert (PostgreSQL):
INSERT INTO UserSettings (user_id, theme)
VALUES (42, 'dark')
ON CONFLICT (user_id)
DO UPDATE SET theme = EXCLUDED.theme;`,
    explanation: 'Ordering locks consistently eliminates circular wait; ON CONFLICT DO UPDATE avoids race conditions of check-then-insert.',
    status: 'Not Started',
    notes: '',
  },
];
