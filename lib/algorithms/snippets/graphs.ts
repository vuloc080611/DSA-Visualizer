import type { MarkedCode } from "./markers";

export const GRAPHS: Record<string, MarkedCode> = {
  "bfs": {
    java: `void bfs(int start, List<List<Integer>> adj) {
    boolean[] visited = new boolean[adj.size()];
    Queue<Integer> q = new ArrayDeque<>();
    visited[start] = true;
    q.offer(start); //@2
    while (!q.isEmpty()) {
        int u = q.poll(); //@4
        for (int v : adj.get(u)) {
            if (!visited[v]) {
                visited[v] = true;
                q.offer(v); //@7
            }
        }
    }
}`,
    cpp: `void bfs(int start, const vector<vector<int>>& adj) {
    vector<bool> visited(adj.size(), false);
    queue<int> q;
    visited[start] = true;
    q.push(start); //@2
    while (!q.empty()) {
        int u = q.front(); q.pop(); //@4
        for (int v : adj[u]) {
            if (!visited[v]) {
                visited[v] = true;
                q.push(v); //@7
            }
        }
    }
}`,
    python: `from collections import deque

def bfs(graph, start):
    visited = set([start])
    queue = deque([start]) #@2
    while queue:
        u = queue.popleft() #@4
        for v in graph[u]:
            if v not in visited:
                visited.add(v)
                queue.append(v) #@7`,
    typescript: `function bfs(graph: Map<string, string[]>, start: string) {
  const visited = new Set<string>([start]);
  const queue: string[] = [start]; //@2
  while (queue.length > 0) {
    const u = queue.shift()!; //@4
    for (const v of graph.get(u) || []) {
      if (!visited.has(v)) {
        visited.add(v);
        queue.push(v); //@7
      }
    }
  }
}`,
  },
  "dfs": {
    java: `void dfs(int u, List<List<Integer>> adj, boolean[] visited) { //@1
    visited[u] = true; //@3
    for (int v : adj.get(u)) { //@8
        if (!visited[v]) {
            dfs(v, adj, visited); //@5
        }
    }
}`,
    cpp: `void dfs(int u, const vector<vector<int>>& adj, vector<bool>& visited) { //@1
    visited[u] = true; //@3
    for (int v : adj[u]) { //@8
        if (!visited[v]) {
            dfs(v, adj, visited); //@5
        }
    }
}`,
    python: `def dfs(graph, u, visited=None): #@1
    if visited is None:
        visited = set()
    visited.add(u) #@3
    for v in graph[u]: #@8
        if v not in visited:
            dfs(graph, v, visited) #@5`,
    typescript: `function dfs(graph: Map<string, string[]>, u: string, visited = new Set<string>()) { //@1
  visited.add(u); //@3
  for (const v of graph.get(u) || []) { //@8
    if (!visited.has(v)) {
      dfs(graph, v, visited); //@5
    }
  }
}`,
  },
  "dijkstra": {
    java: `// Dijkstra trên lưới 2D có chướng ngại vật
List<int[]> dijkstra(int[][] grid, int[] start, int[] end) {
    int R = grid.length, C = grid[0].length;
    int[][] dist = new int[R][C];
    for (int[] row : dist) Arrays.fill(row, Integer.MAX_VALUE);
    int[][][] parent = new int[R][C][];
    PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> a[0] - b[0]);
    dist[start[0]][start[1]] = 0; //@1
    pq.offer(new int[] {0, start[0], start[1]});
    int[] dr = {-1, 0, 1, 0}, dc = {0, 1, 0, -1};

    while (!pq.isEmpty()) { //@24
        int[] top = pq.poll(); //@9
        int d = top[0], r = top[1], c = top[2];
        if (r == end[0] && c == end[1]) break; // Tìm thấy đích!
        if (d > dist[r][c]) continue;
        for (int i = 0; i < 4; i++) {
            int nr = r + dr[i], nc = c + dc[i];
            if (nr < 0 || nr >= R || nc < 0 || nc >= C || grid[nr][nc] == 1) continue;
            if (d + 1 < dist[nr][nc]) {
                dist[nr][nc] = d + 1;
                parent[nr][nc] = new int[] {r, c};
                pq.offer(new int[] {d + 1, nr, nc});
            }
        }
    }
    return reconstructPath(parent, end); //@20
}

List<int[]> reconstructPath(int[][][] parent, int[] end) {
    LinkedList<int[]> path = new LinkedList<>();
    for (int[] at = end; at != null; at = parent[at[0]][at[1]]) path.addFirst(at);
    return path;
}`,
    cpp: `// Dijkstra trên lưới 2D có chướng ngại vật
vector<Point> dijkstra2D(Point start, Point end, vector<vector<int>>& grid) {
    int R = grid.size(), C = grid[0].size();
    vector<vector<int>> dist(R, vector<int>(C, 1e9));
    vector<vector<Point>> parent(R, vector<Point>(C, {-1, -1}));
    priority_queue<tuple<int, int, int>, vector<tuple<int, int, int>>, greater<>> pq;

    dist[start.r][start.c] = 0; //@1
    pq.push({0, start.r, start.c});
    int dr[] = {-1, 0, 1, 0}, dc[] = {0, 1, 0, -1};

    while (!pq.empty()) { //@24
        auto [d, r, c] = pq.top(); pq.pop(); //@9
        if (r == end.r && c == end.c) break; // Tìm thấy đích!
        if (d > dist[r][c]) continue;

        for (int i = 0; i < 4; i++) {
            int nr = r + dr[i], nc = c + dc[i];
            if (nr >= 0 && nr < R && nc >= 0 && nc < C && grid[nr][nc] == 0) {
                if (dist[r][c] + 1 < dist[nr][nc]) {
                    dist[nr][nc] = dist[r][c] + 1;
                    parent[nr][nc] = {r, c};
                    pq.push({dist[nr][nc], nr, nc});
                }
            }
        }
    }
    return reconstructPath(parent, start, end); //@20
}`,
    python: `import heapq

def dijkstra_grid(grid, start, end):
    R, C = len(grid), len(grid[0])
    dist = {start: 0} #@1
    parent = {}
    pq = [(0, start[0], start[1])]
    visited = set()

    while pq: #@24
        d, r, c = heapq.heappop(pq) #@9
        if (r, c) == end:
            break
        if (r, c) in visited:
            continue
        visited.add((r, c))

        for dr, dc in [(-1, 0), (0, 1), (1, 0), (0, -1)]:
            nr, nc = r + dr, c + dc
            if 0 <= nr < R and 0 <= nc < C and grid[nr][nc] == 0:
                new_dist = d + 1
                if new_dist < dist.get((nr, nc), float('inf')):
                    dist[(nr, nc)] = new_dist
                    parent[(nr, nc)] = (r, c)
                    heapq.heappush(pq, (new_dist, nr, nc))
    return reconstruct_path(parent, start, end) #@20`,
    typescript: `function dijkstraGrid(grid: number[][], start: [number, number], end: [number, number]) {
  const rows = grid.length, cols = grid[0].length;
  const dist: number[][] = Array.from({ length: rows }, () => Array(cols).fill(Infinity));
  const parent: Map<string, [number, number]> = new Map();
  const pq: { r: number; c: number; d: number }[] = [{ r: start[0], c: start[1], d: 0 }];
  dist[start[0]][start[1]] = 0; //@1

  while (pq.length > 0) { //@24
    pq.sort((a, b) => a.d - b.d);
    const { r, c, d } = pq.shift()!; //@9
    if (r === end[0] && c === end[1]) break; // Found end!

    for (const [dr, dc] of [[-1, 0], [0, 1], [1, 0], [0, -1]]) {
      const nr = r + dr, nc = c + dc;
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc] === 0) {
        if (d + 1 < dist[nr][nc]) {
          dist[nr][nc] = d + 1;
          parent.set(\`\${nr},\${nc}\`, [r, c]);
          pq.push({ r: nr, c: nc, d: d + 1 });
        }
      }
    }
  }
  return reconstructPath(parent, start, end); //@20
}`,
  },
  "a-star": {
    java: `// A* trên lưới 2D với heuristic Manhattan
int manhattan(int r, int c, int[] end) {
    return Math.abs(r - end[0]) + Math.abs(c - end[1]);
}

List<int[]> aStar(int[][] grid, int[] start, int[] end) {
    int R = grid.length, C = grid[0].length;
    int[][] g = new int[R][C];
    for (int[] row : g) Arrays.fill(row, Integer.MAX_VALUE);
    int[][][] parent = new int[R][C][];
    PriorityQueue<int[]> open = new PriorityQueue<>((a, b) -> a[0] - b[0]);
    g[start[0]][start[1]] = 0; //@1
    open.offer(new int[] {manhattan(start[0], start[1], end), start[0], start[1]}); // f = g + h
    int[] dr = {-1, 0, 1, 0}, dc = {0, 1, 0, -1};

    while (!open.isEmpty()) { //@28
        int[] top = open.poll(); //@12
        int r = top[1], c = top[2];
        if (r == end[0] && c == end[1]) break; // Đã tới đích!
        for (int i = 0; i < 4; i++) {
            int nr = r + dr[i], nc = c + dc[i];
            if (nr < 0 || nr >= R || nc < 0 || nc >= C || grid[nr][nc] == 1) continue;
            int tentative = g[r][c] + 1;
            if (tentative < g[nr][nc]) {
                g[nr][nc] = tentative;
                parent[nr][nc] = new int[] {r, c};
                open.offer(new int[] {tentative + manhattan(nr, nc, end), nr, nc});
            }
        }
    }
    return reconstructPath(parent, end); //@24
}

List<int[]> reconstructPath(int[][][] parent, int[] end) {
    LinkedList<int[]> path = new LinkedList<>();
    for (int[] at = end; at != null; at = parent[at[0]][at[1]]) path.addFirst(at);
    return path;
}`,
    cpp: `// A* Search trên lưới 2D với Manhattan Heuristic
int manhattan(Point a, Point b) {
    return abs(a.r - b.r) + abs(a.c - b.c);
}

vector<Point> aStarSearch(Point start, Point end, vector<vector<int>>& grid) {
    int R = grid.size(), C = grid[0].size();
    vector<vector<int>> gScore(R, vector<int>(C, 1e9));
    priority_queue<tuple<int, int, int>, vector<tuple<int, int, int>>, greater<>> openSet;

    gScore[start.r][start.c] = 0; //@1
    openSet.push({manhattan(start, end), start.r, start.c}); // f = g + h
    vector<vector<Point>> parent(R, vector<Point>(C, {-1, -1}));
    while (!openSet.empty()) { //@28
        auto [f, r, c] = openSet.top(); openSet.pop(); //@12
        if (r == end.r && c == end.c) break; // Đã tới đích!

        for (auto [dr, dc] : vector<pair<int, int>>{{-1, 0}, {0, 1}, {1, 0}, {0, -1}}) {
            int nr = r + dr, nc = c + dc;
            if (nr >= 0 && nr < R && nc >= 0 && nc < C && grid[nr][nc] == 0) {
                int tentativeG = gScore[r][c] + 1;
                if (tentativeG < gScore[nr][nc]) {
                    gScore[nr][nc] = tentativeG; parent[nr][nc] = {r, c};
                    int fScore = tentativeG + manhattan({nr, nc}, end);
                    openSet.push({fScore, nr, nc});
                }
            }
        }
    }
    return reconstructPath(parent, start, end); //@24
}`,
    python: `import heapq

def a_star_grid(grid, start, end):
    def heuristic(a, b):
        return abs(a[0] - b[0]) + abs(a[1] - b[1]) # Manhattan

    open_set = [(heuristic(start, end), 0, start)] # (f, g, node)
    g_score = {start: 0} #@1
    parent = {}

    while open_set: #@28
        f, g, (r, c) = heapq.heappop(open_set) #@12
        if (r, c) == end:
            break

        for dr, dc in [(-1, 0), (0, 1), (1, 0), (0, -1)]:
            nr, nc = r + dr, c + dc
            if 0 <= nr < len(grid) and 0 <= nc < len(grid[0]) and grid[nr][nc] == 0:
                tentative_g = g + 1
                if tentative_g < g_score.get((nr, nc), float('inf')):
                    g_score[(nr, nc)] = tentative_g
                    f_score = tentative_g + heuristic((nr, nc), end)
                    parent[(nr, nc)] = (r, c)
                    heapq.heappush(open_set, (f_score, tentative_g, (nr, nc)))
    return reconstruct_path(parent, start, end) #@24`,
    typescript: `function aStarGrid(grid: number[][], start: [number, number], end: [number, number]) {
  const h = (r: number, c: number) => Math.abs(r - end[0]) + Math.abs(c - end[1]);
  const rows = grid.length, cols = grid[0].length;
  const gScore: number[][] = Array.from({ length: rows }, () => Array(cols).fill(Infinity));
  const parent: Map<string, [number, number]> = new Map();
  
  gScore[start[0]][start[1]] = 0; //@1
  const openSet = [{ r: start[0], c: start[1], g: 0, f: h(start[0], start[1]) }];

  while (openSet.length > 0) { //@28
    openSet.sort((a, b) => a.f - b.f);
    const curr = openSet.shift()!; //@12
    if (curr.r === end[0] && curr.c === end[1]) break; // Found end!

    for (const [dr, dc] of [[-1, 0], [0, 1], [1, 0], [0, -1]]) {
      const nr = curr.r + dr, nc = curr.c + dc;
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc] === 0) {
        const tentativeG = curr.g + 1;
        if (tentativeG < gScore[nr][nc]) {
          gScore[nr][nc] = tentativeG;
          parent.set(\`\${nr},\${nc}\`, [curr.r, curr.c]);
          openSet.push({ r: nr, c: nc, g: tentativeG, f: tentativeG + h(nr, nc) });
        }
      }
    }
  }
  return reconstructPath(parent, start, end); //@24
}`,
  },
  "kruskal-dsu": {
    java: `int find(int[] parent, int i) {
    if (parent[i] == i) return i;
    return parent[i] = find(parent, parent[i]); // Path compression
}

List<int[]> kruskal(int V, int[][] edges) {
    int[] parent = new int[V];
    for (int i = 0; i < V; i++) parent[i] = i;
    Arrays.sort(edges, (a, b) -> a[2] - b[2]); // {u, v, trọng số} //@2
    List<int[]> mst = new ArrayList<>();
    for (int[] e : edges) {
        int rootU = find(parent, e[0]), rootV = find(parent, e[1]); //@6
        if (rootU == rootV) continue; // Tạo chu trình //@10
        parent[rootU] = rootV; //@8
        mst.add(e);
        if (mst.size() == V - 1) break; //@12
    }
    return mst; //@14
}`,
    cpp: `int find(vector<int>& parent, int i) {
    if (parent[i] == i) return i;
    return parent[i] = find(parent, parent[i]); // Path compression
}

vector<array<int, 3>> kruskal(int V, vector<array<int, 3>> edges) {
    vector<int> parent(V);
    iota(parent.begin(), parent.end(), 0);
    sort(edges.begin(), edges.end(), [](auto& a, auto& b) { return a[2] < b[2]; }); //@2
    vector<array<int, 3>> mst;
    for (auto& e : edges) { // {u, v, trọng số}
        int rootU = find(parent, e[0]), rootV = find(parent, e[1]); //@6
        if (rootU == rootV) continue; // Tạo chu trình //@10
        parent[rootU] = rootV; //@8
        mst.push_back(e);
        if ((int)mst.size() == V - 1) break; //@12
    }
    return mst; //@14
}`,
    python: `def find(parent, i):
    if parent[i] != i:
        parent[i] = find(parent, parent[i])  # Path compression
    return parent[i]

def kruskal(V, edges):
    parent = list(range(V))
    mst = []
    for u, v, w in sorted(edges, key=lambda e: e[2]): #@2
        root_u, root_v = find(parent, u), find(parent, v) #@6
        if root_u == root_v:
            continue  # Tạo chu trình #@10
        parent[root_u] = root_v #@8
        mst.append((u, v, w))
        if len(mst) == V - 1:
            break #@12
    return mst #@14`,
    typescript: `function find(parent: number[], i: number): number {
  if (parent[i] !== i) parent[i] = find(parent, parent[i]); // Path compression
  return parent[i];
}

function kruskal(V: number, edges: [number, number, number][]) {
  const parent = Array.from({ length: V }, (_, i) => i);
  const sorted = [...edges].sort((a, b) => a[2] - b[2]); // [u, v, trọng số] //@2
  const mst: typeof edges = [];
  for (const [u, v, w] of sorted) {
    const rootU = find(parent, u), rootV = find(parent, v); //@6
    if (rootU === rootV) continue; // Tạo chu trình //@10
    parent[rootU] = rootV; //@8
    mst.push([u, v, w]);
    if (mst.length === V - 1) break; //@12
  }
  return mst; //@14
}`,
  },
  "topological-sort": {
    java: `List<Integer> topologicalSort(int V, List<List<Integer>> adj) {
    int[] inDegree = new int[V];
    for (int u = 0; u < V; u++)
        for (int v : adj.get(u)) inDegree[v]++; //@2
    Queue<Integer> q = new ArrayDeque<>();
    for (int i = 0; i < V; i++)
        if (inDegree[i] == 0) q.offer(i); //@6
    List<Integer> order = new ArrayList<>();
    while (!q.isEmpty()) {
        int u = q.poll();
        order.add(u); //@10
        for (int v : adj.get(u))
            if (--inDegree[v] == 0) q.offer(v); //@14,16
    }
    return order; // Thiếu đỉnh nghĩa là đồ thị có chu trình //@20
}`,
    cpp: `vector<int> topologicalSort(int V, vector<vector<int>>& adj) {
    vector<int> inDegree(V, 0), order;
    for (int u = 0; u < V; u++)
        for (int v : adj[u]) inDegree[v]++; //@2
    queue<int> q;
    for (int i = 0; i < V; i++)
        if (inDegree[i] == 0) q.push(i); //@6
    while (!q.empty()) {
        int u = q.front(); q.pop();
        order.push_back(u); //@10
        for (int v : adj[u])
            if (--inDegree[v] == 0) q.push(v); //@14,16
    }
    return order; //@20
}`,
    python: `def topological_sort(V, adj):
    in_degree = [0] * V
    for u in range(V):
        for v in adj[u]:
            in_degree[v] += 1 #@2
    queue = [i for i in range(V) if in_degree[i] == 0] #@6
    order = []
    while queue:
        u = queue.pop(0)
        order.append(u) #@10
        for v in adj[u]:
            in_degree[v] -= 1 #@16
            if in_degree[v] == 0:
                queue.append(v) #@14
    return order #@20`,
    typescript: `function topologicalSort(adj: Record<string, string[]>): string[] {
  const inDegree: Record<string, number> = {};
  for (const u in adj) inDegree[u] ??= 0;
  for (const u in adj) for (const v of adj[u]) inDegree[v] = (inDegree[v] ?? 0) + 1; //@2
  const queue = Object.keys(inDegree).filter((v) => inDegree[v] === 0); //@6
  const order: string[] = [];
  while (queue.length > 0) {
    const u = queue.shift()!;
    order.push(u); //@10
    for (const v of adj[u] ?? []) {
      inDegree[v]--; //@16
      if (inDegree[v] === 0) queue.push(v); //@14
    }
  }
  return order; //@20
}`,
  },
  "bellman-ford": {
    java: `int[] bellmanFord(int V, int[][] edges, int src) {
    int[] dist = new int[V];
    Arrays.fill(dist, Integer.MAX_VALUE);
    dist[src] = 0; //@1
    for (int i = 0; i < V - 1; i++) {
        boolean updated = false;
        for (int[] e : edges) { // {u, v, trọng số}
            if (dist[e[0]] != Integer.MAX_VALUE && dist[e[0]] + e[2] < dist[e[1]]) { //@4
                dist[e[1]] = dist[e[0]] + e[2]; //@6
                updated = true;
            }
        }
        if (!updated) break; //@8
    }
    for (int[] e : edges)
        if (dist[e[0]] != Integer.MAX_VALUE && dist[e[0]] + e[2] < dist[e[1]])
            return null; // Có chu trình âm //@12
    return dist; //@10
}`,
    cpp: `vector<int> bellmanFord(int V, vector<tuple<int, int, int>>& edges, int src) {
    const int INF = 1e9;
    vector<int> dist(V, INF);
    dist[src] = 0; //@1
    for (int i = 0; i < V - 1; i++) {
        bool updated = false;
        for (auto& [u, v, w] : edges) {
            if (dist[u] < INF && dist[u] + w < dist[v]) { //@4
                dist[v] = dist[u] + w; //@6
                updated = true;
            }
        }
        if (!updated) break; //@8
    }
    for (auto& [u, v, w] : edges)
        if (dist[u] < INF && dist[u] + w < dist[v])
            return {}; // Có chu trình âm //@12
    return dist; //@10
}`,
    python: `def bellman_ford(V, edges, src):
    dist = [float('inf')] * V
    dist[src] = 0 #@1
    for _ in range(V - 1):
        updated = False
        for u, v, w in edges:
            if dist[u] != float('inf') and dist[u] + w < dist[v]: #@4
                dist[v] = dist[u] + w #@6
                updated = True
        if not updated: break #@8
    for u, v, w in edges:
        if dist[u] != float('inf') and dist[u] + w < dist[v]:
            return None # Có chu trình âm #@12
    return dist #@10`,
    typescript: `function bellmanFord(V: number, edges: [number, number, number][], src: number): number[] | null {
  const dist = Array(V).fill(Infinity);
  dist[src] = 0; //@1
  for (let i = 0; i < V - 1; i++) {
    let updated = false;
    for (const [u, v, w] of edges) {
      if (dist[u] !== Infinity && dist[u] + w < dist[v]) { //@4
        dist[v] = dist[u] + w; //@6
        updated = true;
      }
    }
    if (!updated) break; //@8
  }
  for (const [u, v, w] of edges) {
    if (dist[u] !== Infinity && dist[u] + w < dist[v]) return null; //@12
  }
  return dist; //@10
}`,
  },
};
