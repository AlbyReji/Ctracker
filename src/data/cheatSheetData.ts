export interface CheatSheetSnippet {
  id: string;
  category: 'DSA Templates' | 'Python Backend';
  title: string;
  summary: string;
  code: string;
}

export const CHEAT_SHEET_SNIPPETS: CheatSheetSnippet[] = [
  {
    id: 'binary-search',
    category: 'DSA Templates',
    title: 'Binary Search (Standard & Solution Space)',
    summary: 'Avoids overflow/infinite loops; works for monotonic feasibility checks.',
    code: `def binary_search(nums: list[int], target: int) -> int:
    left, right = 0, len(nums) - 1
    while left <= right:
        mid = left + (right - left) // 2
        if nums[mid] == target:
            return mid
        elif nums[mid] < target:
            left = mid + 1
        else:
            right = mid - 1
    return -1`,
  },
  {
    id: 'monotonic-stack',
    category: 'DSA Templates',
    title: 'Monotonic Decreasing Stack (Next Greater)',
    summary: 'O(N) pattern for Daily Temperatures, Stock Span, and Histogram.',
    code: `def next_greater(nums: list[int]) -> list[int]:
    res = [-1] * len(nums)
    stack: list[int] = []  # stores indices
    for i, val in enumerate(nums):
        while stack and nums[stack[-1]] < val:
            idx = stack.pop()
            res[idx] = val
        stack.append(i)
    return res`,
  },
  {
    id: 'heapq-patterns',
    category: 'DSA Templates',
    title: 'heapq Min-Heap & Max-Heap (Top-K)',
    summary: 'Python heapq is min-only; negate numbers for max-heap.',
    code: `import heapq

# Min-heap of size K for Kth Largest -> O(N log K)
def top_k_largest(nums: list[int], k: int) -> list[int]:
    heap: list[int] = []
    for n in nums:
        heapq.heappush(heap, n)
        if len(heap) > k:
            heapq.heappop(heap)
    return heap`,
  },
  {
    id: 'kahns-topo',
    category: 'DSA Templates',
    title: "Kahn's Topological Sort (BFS)",
    summary: 'Detects cycles in directed graphs and returns valid ordering.',
    code: `from collections import defaultdict, deque

def topo_sort(n: int, edges: list[tuple[int, int]]) -> list[int]:
    adj = defaultdict(list)
    indeg = [0] * n
    for u, v in edges:
        adj[u].append(v)
        indeg[v] += 1

    q = deque([i for i in range(n) if indeg[i] == 0])
    order: list[int] = []
    while q:
        node = q.popleft()
        order.append(node)
        for nei in adj[node]:
            indeg[nei] -= 1
            if indeg[nei] == 0:
                q.append(nei)
    return order if len(order) == n else []`,
  },
  {
    id: 'union-find',
    category: 'DSA Templates',
    title: 'Union-Find (Path Compression + Rank)',
    summary: 'Near O(1) amortized connectivity & cycle detection.',
    code: `class UnionFind:
    def __init__(self, n: int):
        self.parent = list(range(n))
        self.rank = [1] * n

    def find(self, x: int) -> int:
        while self.parent[x] != x:
            self.parent[x] = self.parent[self.parent[x]]
            x = self.parent[x]
        return x

    def union(self, a: int, b: int) -> bool:
        ra, rb = self.find(a), self.find(b)
        if ra == rb:
            return False
        if self.rank[ra] < self.rank[rb]:
            ra, rb = rb, ra
        self.parent[rb] = ra
        self.rank[ra] += self.rank[rb]
        return True`,
  },
  {
    id: 'django-orm',
    category: 'Python Backend',
    title: 'Django ORM: N+1 Fix & Atomic Row Lock',
    summary: 'select_related (FK/1-1 JOIN) vs prefetch_related (M2M/reverse IN) + select_for_update.',
    code: `from django.db import transaction
from django.db.models import Prefetch

# Avoid N+1 queries
orders = (
    Order.objects
    .select_related("customer")  # SQL JOIN
    .prefetch_related(
        Prefetch("items", queryset=OrderItem.objects.select_related("product"))
    )
)

# Prevent race conditions on balance/inventory updates
with transaction.atomic():
    account = Account.objects.select_for_update().get(id=account_id)
    account.balance -= amount
    account.save(update_fields=["balance"])`,
  },
  {
    id: 'fastapi-di',
    category: 'Python Backend',
    title: 'FastAPI: Yield Dependency & Async Session',
    summary: 'Clean resource teardown per request with async SQLAlchemy.',
    code: `from collections.abc import AsyncGenerator
from fastapi import Depends
from sqlalchemy.ext.asyncio import AsyncSession

async def get_db() -> AsyncGenerator[AsyncSession, None]:
    async with async_session_maker() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise

@app.get("/users/{user_id}")
async def read_user(user_id: int, db: AsyncSession = Depends(get_db)):
    return await db.get(User, user_id)`,
  },
  {
    id: 'celery-idempotent',
    category: 'Python Backend',
    title: 'Celery: Idempotent Task with acks_late',
    summary: 'Safe retries on worker crash without duplicate side effects.',
    code: `@shared_task(
    bind=True,
    acks_late=True,
    autoretry_for=(TransientError,),
    retry_backoff=True,
    max_retries=5,
)
def process_payment(self, order_id: str, idempotency_key: str) -> None:
    if redis_client.get(f"processed:{idempotency_key}"):
        return
    # Perform idempotent external call / DB update
    redis_client.setex(f"processed:{idempotency_key}", 86400, "1")`,
  },
];
