import type { MarkedCode } from "./markers";

export const OPTIMIZATION: Record<string, MarkedCode> = {
  "knapsack-01": {
    java: `int knapsack(int W, int[] wt, int[] val, int n) {
    int[][] dp = new int[n + 1][W + 1]; //@2
    for (int i = 1; i <= n; i++) { //@5
        for (int w = 1; w <= W; w++) {
            if (wt[i - 1] <= w) {
                dp[i][w] = Math.max(dp[i - 1][w], dp[i - 1][w - wt[i - 1]] + val[i - 1]); //@8
            } else {
                dp[i][w] = dp[i - 1][w]; //@6
            }
        }
    }
    return dp[n][W]; //@12,20
}`,
    cpp: `int knapsack(int W, vector<int>& wt, vector<int>& val, int n) {
    vector<vector<int>> dp(n + 1, vector<int>(W + 1, 0)); //@2
    for (int i = 1; i <= n; i++) { //@5
        for (int w = 1; w <= W; w++) {
            if (wt[i - 1] <= w) {
                dp[i][w] = max(dp[i - 1][w], dp[i - 1][w - wt[i - 1]] + val[i - 1]); //@8
            } else {
                dp[i][w] = dp[i - 1][w]; //@6
            }
        }
    }
    return dp[n][W]; //@12,20
}`,
    python: `def knapsack(W, wt, val, n):
    dp = [[0 for _ in range(W + 1)] for _ in range(n + 1)] #@2
    for i in range(1, n + 1): #@5
        for w in range(1, W + 1):
            if wt[i - 1] <= w:
                dp[i][w] = max(dp[i - 1][w], dp[i - 1][w - wt[i - 1]] + val[i - 1]) #@8
            else:
                dp[i][w] = dp[i - 1][w] #@6
    return dp[n][W] #@12,20`,
    typescript: `function knapsack(W: number, wt: number[], val: number[], n: number): number {
  const dp: number[][] = Array.from({ length: n + 1 }, () => Array(W + 1).fill(0)); //@2
  for (let i = 1; i <= n; i++) { //@5
    for (let w = 1; w <= W; w++) {
      if (wt[i - 1] <= w) {
        dp[i][w] = Math.max(dp[i - 1][w], dp[i - 1][w - wt[i - 1]] + val[i - 1]); //@8
      } else {
        dp[i][w] = dp[i - 1][w]; //@6
      }
    }
  }
  return dp[n][W]; //@12,20
}`,
  },
  "n-queens": {
    java: `boolean isSafe(int[] board, int row, int col) {
    for (int r = 0; r < row; r++) {
        if (board[r] == col || Math.abs(board[r] - col) == Math.abs(r - row))
            return false; //@6
    }
    return true;
}

boolean solveNQueens(int[] board, int row, int n) { //@1
    if (row == n) return true; //@15
    for (int col = 0; col < n; col++) {
        if (isSafe(board, row, col)) {
            board[row] = col; //@8
            if (solveNQueens(board, row + 1, n)) return true;
            board[row] = -1; // Backtrack //@12
        }
    }
    return false;
}`,
    cpp: `bool isSafe(vector<int>& board, int row, int col) {
    for (int r = 0; r < row; r++) {
        if (board[r] == col || abs(board[r] - col) == abs(r - row))
            return false; //@6
    }
    return true;
}

bool solveNQueens(vector<int>& board, int row, int n) { //@1
    if (row == n) return true; //@15
    for (int col = 0; col < n; col++) {
        if (isSafe(board, row, col)) {
            board[row] = col; //@8
            if (solveNQueens(board, row + 1, n)) return true;
            board[row] = -1; // Backtrack //@12
        }
    }
    return false;
}`,
    python: `def is_safe(board, row, col):
    for r in range(row):
        if board[r] == col or abs(board[r] - col) == abs(r - row):
            return False #@6
    return True

def solve_n_queens(board, row, n): #@1
    if row == n:
        return True #@15
    for col in range(n):
        if is_safe(board, row, col):
            board[row] = col #@8
            if solve_n_queens(board, row + 1, n):
                return True
            board[row] = -1  # Backtrack #@12
    return False`,
    typescript: `function isSafe(board: number[], row: number, col: number): boolean {
  for (let r = 0; r < row; r++) {
    if (board[r] === col || Math.abs(board[r] - col) === Math.abs(r - row)) {
      return false; //@6
    }
  }
  return true;
}

function solveNQueens(board: number[], row: number, n: number): boolean { //@1
  if (row === n) return true; //@15
  for (let col = 0; col < n; col++) {
    if (isSafe(board, row, col)) {
      board[row] = col; //@8
      if (solveNQueens(board, row + 1, n)) return true;
      board[row] = -1; // Backtrack //@12
    }
  }
  return false;
}`,
  },
  "lcs": {
    java: `int lcs(String s1, String s2) {
    int m = s1.length(), n = s2.length();
    int[][] dp = new int[m + 1][n + 1]; //@2
    for (int i = 1; i <= m; i++) {
        for (int j = 1; j <= n; j++) {
            if (s1.charAt(i - 1) == s2.charAt(j - 1))
                dp[i][j] = dp[i - 1][j - 1] + 1; //@6
            else
                dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]); //@8
        }
    }
    return dp[m][n]; //@12,22
}`,
    cpp: `int lcs(string s1, string s2) {
    int m = s1.size(), n = s2.size();
    vector<vector<int>> dp(m + 1, vector<int>(n + 1, 0)); //@2
    for (int i = 1; i <= m; i++) {
        for (int j = 1; j <= n; j++) {
            if (s1[i - 1] == s2[j - 1])
                dp[i][j] = dp[i - 1][j - 1] + 1; //@6
            else
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1]); //@8
        }
    }
    return dp[m][n]; //@12,22
}`,
    python: `def lcs(s1, s2):
    m, n = len(s1), len(s2)
    dp = [[0] * (n + 1) for _ in range(m + 1)] #@2
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if s1[i - 1] == s2[j - 1]:
                dp[i][j] = dp[i - 1][j - 1] + 1 #@6
            else:
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1]) #@8
    return dp[m][n] #@12,22`,
    typescript: `function lcs(s1: string, s2: string): number {
  const m = s1.length, n = s2.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0)); //@2
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (s1[i - 1] === s2[j - 1]) dp[i][j] = dp[i - 1][j - 1] + 1; //@6
      else dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]); //@8
    }
  }
  return dp[m][n]; //@12,22
}`,
  },
  "greedy-interval-scheduling": {
    java: `record Interval(int start, int finish) {}

List<Interval> intervalScheduling(List<Interval> intervals) { //@1
    intervals.sort(Comparator.comparingInt(Interval::finish)); //@2
    List<Interval> selected = new ArrayList<>();
    int lastFinish = Integer.MIN_VALUE;
    for (Interval item : intervals) {
        if (item.start() >= lastFinish) { //@4,6
            selected.add(item); //@3,5
            lastFinish = item.finish();
        }
    }
    return selected; //@7
}`,
    cpp: `struct Interval { int start, finish; };

vector<Interval> intervalScheduling(vector<Interval> arr) { //@1
    sort(arr.begin(), arr.end(), [](auto& a, auto& b) { return a.finish < b.finish; }); //@2
    vector<Interval> selected;
    int lastFinish = INT_MIN;
    for (auto& item : arr) {
        if (item.start >= lastFinish) { //@4,6
            selected.push_back(item); //@3,5
            lastFinish = item.finish;
        }
    }
    return selected; //@7
}`,
    python: `def interval_scheduling(intervals): #@1
    # Sắp xếp theo thời gian kết thúc tăng dần
    intervals.sort(key=lambda x: x[1]) #@2
    selected = []
    last_end = float('-inf')
    for start, end in intervals:
        if start >= last_end: #@4,6
            selected.append((start, end)) #@3,5
            last_end = end
    return selected #@7`,
    typescript: `function intervalScheduling(intervals: { start: number; finish: number }[]) { //@1
  intervals.sort((a, b) => a.finish - b.finish); //@2
  const selected: { start: number; finish: number }[] = [];
  let lastFinish = -Infinity;
  for (const item of intervals) {
    if (item.start >= lastFinish) { //@4,6
      selected.push(item); //@3,5
      lastFinish = item.finish;
    }
  }
  return selected; //@7
}`,
  },
  "dp-1d": {
    java: `int climbStairs(int n) {
    if (n <= 1) return 1;
    int[] dp = new int[n + 1];
    dp[0] = dp[1] = 1; //@1
    for (int i = 2; i <= n; i++)
        dp[i] = dp[i - 1] + dp[i - 2]; //@4,5
    return dp[n]; //@6
}`,
    cpp: `int climbStairs(int n) {
    if (n <= 1) return 1;
    vector<int> dp(n + 1, 0);
    dp[0] = dp[1] = 1; //@1
    for (int i = 2; i <= n; i++)
        dp[i] = dp[i - 1] + dp[i - 2]; //@4,5
    return dp[n]; //@6
}`,
    python: `def climb_stairs(n):
    if n <= 1: return 1
    dp = [0] * (n + 1)
    dp[0], dp[1] = 1, 1 #@1
    for i in range(2, n + 1):
        dp[i] = dp[i - 1] + dp[i - 2] #@4,5
    return dp[n] #@6`,
    typescript: `function climbStairs(n: number): number {
  if (n <= 1) return 1;
  const dp = new Array(n + 1).fill(0);
  dp[0] = 1; //@1
  dp[1] = 1;
  for (let i = 2; i <= n; i++) {
    dp[i] = dp[i - 1] + dp[i - 2]; //@4,5
  }
  return dp[n]; //@6
}`,
  },
};
