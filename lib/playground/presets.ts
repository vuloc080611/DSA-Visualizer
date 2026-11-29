import { PlaygroundChallengeTask, PlaygroundInputConfig, PlaygroundPreset } from "./types";

export const DEFAULT_PLAYGROUND_INPUT: PlaygroundInputConfig = {
  array: [48, 15, 86, 32, 67, 24, 91, 10, 53, 38],
  target: 67,
  gridRows: 7,
  gridCols: 11,
  gridStart: [1, 1],
  gridEnd: [5, 9],
  gridWalls: [
    [0, 3],
    [1, 3],
    [2, 3],
    [3, 3],
    [4, 3],
    [5, 5],
    [4, 5],
    [3, 5],
    [2, 5],
    [1, 7],
    [2, 7],
    [3, 7],
    [4, 7],
  ],
  graph: {
    directed: false,
    startNode: "A",
    nodes: [
      { id: "A", label: "A", x: 90, y: 160 },
      { id: "B", label: "B", x: 220, y: 70 },
      { id: "C", label: "C", x: 220, y: 250 },
      { id: "D", label: "D", x: 370, y: 70 },
      { id: "E", label: "E", x: 370, y: 250 },
      { id: "F", label: "F", x: 520, y: 160 },
    ],
    edges: [
      { from: "A", to: "B", weight: 4 },
      { from: "A", to: "C", weight: 2 },
      { from: "B", to: "C", weight: 1 },
      { from: "B", to: "D", weight: 5 },
      { from: "C", to: "E", weight: 8 },
      { from: "D", to: "E", weight: 2 },
      { from: "D", to: "F", weight: 6 },
      { from: "E", to: "F", weight: 3 },
    ],
  },
  treeValues: [50, 30, 70, 20, 40, 60, 80],
  linearItems: ["(", "[", "{", "}", "]", ")"],
};

export const PLAYGROUND_PRESETS: PlaygroundPreset[] = [
  // ==================== ARRAY & POINTERS ====================
  {
    id: "bubble-sort",
    title: "Bubble Sort",
    mode: "array",
    difficulty: "Cơ bản",
    badge: "O(N²)",
    description: "Sắp xếp nổi bọt kèm Pointer i/j và Variable Watch.",
    relatedAlgorithmIds: ["bubble-sort"],
    tags: ["sorting", "array"],
    defaultInput: {
      array: [48, 15, 86, 32, 67, 24, 91, 10, 53, 38],
    },
    code: `// Bubble Sort với Con trỏ trực quan & Variable Watch
// Bạn có thể dùng run(arr, viz) hoặc kiểu cũ sort(arr, step)
function run(arr, viz) {
  const n = arr.length;
  const sorted = [];
  viz.array(arr, { description: "Khởi tạo mảng ban đầu", vars: { n, i: 0, j: 0 } });

  for (let i = 0; i < n - 1; i++) {
    let swapped = false;
    for (let j = 0; j < n - i - 1; j++) {
      viz.array(arr, {
        highlights: [j, j + 1],
        sorted,
        pointers: { j, "j+1": j + 1 },
        vars: { i, j, swapped, a: arr[j], b: arr[j + 1] },
        description: \`So sánh arr[\${j}] = \${arr[j]} và arr[\${j + 1}] = \${arr[j + 1]}\`
      });

      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        swapped = true;
        viz.array(arr, {
          swapping: [j, j + 1],
          sorted,
          pointers: { j, "j+1": j + 1 },
          vars: { i, j, swapped },
          description: \`Hoán đổi \${arr[j + 1]} ↔ \${arr[j]}\`
        });
      }
    }
    sorted.unshift(n - 1 - i);
    viz.array(arr, {
      sorted,
      vars: { i, swapped },
      description: \`Phần tử \${arr[n - 1 - i]} đã đứng đúng vị trí cuối lượt\`
    });
    if (!swapped) break;
  }

  const all = Array.from({ length: n }, (_, k) => k);
  viz.array(arr, { sorted: all, description: "Hoàn tất Bubble Sort!" });
}`,
  },
  {
    id: "quick-sort",
    title: "Quick Sort",
    mode: "array",
    difficulty: "Trung bình",
    badge: "O(N log N)",
    description: "Chia để trị Lomuto Partition với Pivot & Window phạm vi.",
    relatedAlgorithmIds: ["quick-sort"],
    tags: ["sorting", "divide-conquer"],
    defaultInput: {
      array: [54, 26, 93, 17, 77, 31, 44, 55, 20, 62],
    },
    code: `// Quick Sort (Lomuto Partition) với Pivot & Cửa sổ phân hoạch
function run(arr, viz) {
  const fixed = new Set();

  function partition(low, high) {
    const pivotVal = arr[high];
    let i = low - 1;

    viz.array(arr, {
      pivot: high,
      window: [low, high],
      sorted: [...fixed],
      pointers: { L: low, P: high },
      vars: { low, high, pivotVal, i },
      description: \`Phân hoạch đoạn [\${low}..\${high}] với Pivot = \${pivotVal}\`
    });

    for (let j = low; j < high; j++) {
      viz.array(arr, {
        highlights: [j],
        pivot: high,
        window: [low, high],
        sorted: [...fixed],
        pointers: i >= low ? { i, j, P: high } : { j, P: high },
        vars: { low, high, pivotVal, i, j, curr: arr[j] },
        description: \`Kiểm tra arr[\${j}] = \${arr[j]} <= Pivot (\${pivotVal})?\`
      });

      if (arr[j] <= pivotVal) {
        i++;
        if (i !== j) {
          [arr[i], arr[j]] = [arr[j], arr[i]];
          viz.array(arr, {
            swapping: [i, j],
            pivot: high,
            window: [low, high],
            sorted: [...fixed],
            pointers: { i, j, P: high },
            vars: { low, high, i, j },
            description: \`Đưa \${arr[i]} sang vùng <= Pivot (hoán đổi [\${i}] ↔ [\${j}])\`
          });
        }
      }
    }

    [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
    const pIdx = i + 1;
    fixed.add(pIdx);
    viz.array(arr, {
      swapping: [pIdx, high],
      sorted: [...fixed],
      pointers: { pivot: pIdx },
      vars: { pIdx, pivotVal },
      description: \`Đặt Pivot \${pivotVal} về vị trí cố định [\${pIdx}]\`
    });
    return pIdx;
  }

  function qs(l, r) {
    if (l < r) {
      const pi = partition(l, r);
      qs(l, pi - 1);
      qs(pi + 1, r);
    } else if (l === r) {
      fixed.add(l);
    }
  }

  qs(0, arr.length - 1);
  viz.array(arr, {
    sorted: Array.from({ length: arr.length }, (_, k) => k),
    description: "Hoàn tất Quick Sort!"
  });
}`,
  },
  {
    id: "merge-sort",
    title: "Merge Sort",
    mode: "array",
    difficulty: "Trung bình",
    badge: "O(N log N)",
    description: "Trộn hai nửa đã sắp xếp và quan sát cập nhật từng ô trên mảng.",
    relatedAlgorithmIds: ["merge-sort"],
    tags: ["sorting", "divide-conquer"],
    defaultInput: {
      array: [64, 21, 89, 12, 47, 73, 35, 90, 18, 52],
    },
    code: `// Merge Sort trực quan từng đoạn trộn
function run(arr, viz) {
  viz.array(arr, { description: "Bắt đầu Merge Sort" });

  function merge(l, mid, r) {
    const left = arr.slice(l, mid + 1);
    const right = arr.slice(mid + 1, r + 1);
    let i = 0, j = 0, k = l;

    while (i < left.length && j < right.length) {
      viz.array(arr, {
        window: [l, r],
        highlights: [k],
        pointers: { k, mid },
        vars: { l, mid, r, leftVal: left[i], rightVal: right[j] },
        description: \`Trộn đoạn [\${l}..\${r}]: so sánh \${left[i]} và \${right[j]}\`
      });
      if (left[i] <= right[j]) {
        arr[k] = left[i++];
      } else {
        arr[k] = right[j++];
      }
      viz.array(arr, {
        window: [l, r],
        swapping: [k],
        pointers: { k },
        vars: { placed: arr[k], k },
        description: \`Ghi \${arr[k]} vào vị trí [\${k}]\`
      });
      k++;
    }

    while (i < left.length) {
      arr[k] = left[i++];
      viz.array(arr, { window: [l, r], swapping: [k], description: \`Chép phần dư trái \${arr[k]} vào [\${k}]\` });
      k++;
    }
    while (j < right.length) {
      arr[k] = right[j++];
      viz.array(arr, { window: [l, r], swapping: [k], description: \`Chép phần dư phải \${arr[k]} vào [\${k}]\` });
      k++;
    }
  }

  function ms(l, r) {
    if (l >= r) return;
    const mid = Math.floor((l + r) / 2);
    ms(l, mid);
    ms(mid + 1, r);
    merge(l, mid, r);
  }

  ms(0, arr.length - 1);
  viz.array(arr, {
    sorted: Array.from({ length: arr.length }, (_, idx) => idx),
    description: "Hoàn tất Merge Sort!"
  });
}`,
  },
  {
    id: "selection-sort",
    title: "Selection Sort",
    mode: "array",
    difficulty: "Cơ bản",
    badge: "O(N²)",
    description: "Tìm phần tử nhỏ nhất ở mỗi lượt và đưa về đầu dãy chưa xếp.",
    relatedAlgorithmIds: ["selection-sort"],
    tags: ["sorting"],
    defaultInput: {
      array: [45, 29, 78, 13, 62, 34, 90, 18, 51, 24],
    },
    code: `function run(arr, viz) {
  const n = arr.length;
  const sorted = [];

  for (let i = 0; i < n - 1; i++) {
    let minIdx = i;
    viz.array(arr, {
      highlights: [minIdx],
      sorted,
      pointers: { i, min: minIdx },
      vars: { i, minIdx, minVal: arr[minIdx] },
      description: \`Bắt đầu lượt \${i}: tạm chọn min = \${arr[minIdx]} tại [\${minIdx}]\`
    });

    for (let j = i + 1; j < n; j++) {
      viz.array(arr, {
        highlights: [minIdx, j],
        sorted,
        pointers: { min: minIdx, j },
        vars: { i, j, minIdx, curr: arr[j], minVal: arr[minIdx] },
        description: \`Kiểm tra arr[\${j}] = \${arr[j]} < min (\${arr[minIdx]})?\`
      });
      if (arr[j] < arr[minIdx]) {
        minIdx = j;
        viz.watch({ minIdx, minVal: arr[minIdx] });
      }
    }

    if (minIdx !== i) {
      [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
      viz.array(arr, {
        swapping: [i, minIdx],
        sorted,
        pointers: { i, min: minIdx },
        vars: { i, minIdx },
        description: \`Đưa giá trị nhỏ nhất \${arr[i]} về vị trí [\${i}]\`
      });
    }
    sorted.push(i);
  }

  viz.array(arr, {
    sorted: Array.from({ length: n }, (_, k) => k),
    description: "Hoàn tất Selection Sort!"
  });
}`,
  },
  {
    id: "binary-search",
    title: "Binary Search",
    mode: "array",
    difficulty: "Cơ bản",
    badge: "O(log N)",
    description: "Tìm kiếm nhị phân với 3 con trỏ L, mid, R ở chế độ Ô mảng.",
    relatedAlgorithmIds: ["binary-search"],
    tags: ["searching", "two-pointers"],
    defaultArrayView: "boxes",
    defaultInput: {
      array: [8, 14, 21, 29, 36, 44, 53, 67, 75, 88, 94],
      target: 67,
    },
    code: `// Tìm kiếm nhị phân (Chế độ Ô mảng & Con trỏ L / mid / R)
function run(arr, viz, ctx) {
  const target = ctx?.target ?? 67;
  let left = 0;
  let right = arr.length - 1;

  viz.array(arr, {
    target,
    window: [left, right],
    pointers: { L: left, R: right },
    vars: { target, left, right },
    description: \`Tìm target = \${target} trên đoạn [\${left}..\${right}]\`
  });

  while (left <= right) {
    const mid = Math.floor((left + right) / 2);
    viz.array(arr, {
      target,
      pivot: mid,
      highlights: [mid],
      window: [left, right],
      pointers: { L: left, mid, R: right },
      vars: { target, left, mid, right, midVal: arr[mid] },
      description: \`Kiểm tra giữa mid = \${mid} (giá trị \${arr[mid]})\`
    });

    if (arr[mid] === target) {
      console.log("Tìm thấy target", target, "tại index", mid);
      viz.array(arr, {
        target,
        sorted: [mid],
        pointers: { FOUND: mid },
        vars: { left, mid, right, answer: mid },
        description: \`Tìm thấy \${target} tại vị trí [\${mid}]!\`
      });
      return mid;
    }

    if (arr[mid] < target) {
      left = mid + 1;
    } else {
      right = mid - 1;
    }
  }

  viz.array(arr, {
    target,
    vars: { left, right, answer: -1 },
    description: \`Không tìm thấy \${target} trong mảng!\`
  });
  return -1;
}`,
  },
  {
    id: "kadane-subarray",
    title: "Kadane (Hỗ trợ số âm)",
    mode: "array",
    difficulty: "Trung bình",
    badge: "O(N)",
    description: "Tìm mảng con liên tiếp có tổng lớn nhất — trực quan hóa cả giá trị âm.",
    relatedAlgorithmIds: ["kadane-algorithm"],
    tags: ["array", "dp"],
    defaultArrayView: "boxes",
    defaultInput: {
      array: [-2, 5, -1, 4, -6, 3, 6, -2, 4, -5],
    },
    code: `// Kadane's Algorithm: Dãy con liên tiếp tổng lớn nhất (kể cả số âm!)
function run(arr, viz) {
  let currSum = arr[0];
  let maxSum = arr[0];
  let start = 0;
  let bestL = 0, bestR = 0;

  for (let i = 1; i < arr.length; i++) {
    if (currSum + arr[i] < arr[i]) {
      currSum = arr[i];
      start = i;
    } else {
      currSum += arr[i];
    }

    if (currSum > maxSum) {
      maxSum = currSum;
      bestL = start;
      bestR = i;
    }

    viz.array(arr, {
      highlights: [i],
      window: [bestL, bestR],
      pointers: { start, i },
      vars: { i, val: arr[i], currSum, maxSum, bestRange: \`[\${bestL}..\${bestR}]\` },
      description: \`i=\${i}: currSum=\${currSum}, maxSum tốt nhất = \${maxSum}\`
    });
  }

  const winIndices = [];
  for (let k = bestL; k <= bestR; k++) winIndices.push(k);
  viz.array(arr, {
    sorted: winIndices,
    window: [bestL, bestR],
    vars: { maxSum, bestL, bestR },
    description: \`Hoàn tất! Đoạn [\${bestL}..\${bestR}] có tổng lớn nhất = \${maxSum}\`
  });
  return maxSum;
}`,
  },
  {
    id: "sliding-window",
    title: "Sliding Window (k=3)",
    mode: "array",
    difficulty: "Cơ bản",
    badge: "O(N)",
    description: "Cửa sổ trượt kích thước k=3 tìm tổng đoạn liên tiếp lớn nhất.",
    relatedAlgorithmIds: ["sliding-window"],
    tags: ["array", "window"],
    defaultArrayView: "boxes",
    defaultInput: {
      array: [12, 34, 19, 45, 28, 60, 15, 42, 51, 20],
    },
    code: `// Sliding Window: Tổng k=3 phần tử liên tiếp lớn nhất
function run(arr, viz) {
  const k = 3;
  let sum = 0;
  for (let i = 0; i < k && i < arr.length; i++) sum += arr[i];

  let maxSum = sum;
  let bestStart = 0;
  viz.array(arr, {
    window: [0, Math.min(k - 1, arr.length - 1)],
    pointers: { L: 0, R: Math.min(k - 1, arr.length - 1) },
    vars: { k, sum, maxSum },
    description: \`Cửa sổ đầu tiên [0..\${k - 1}] có tổng = \${sum}\`
  });

  for (let r = k; r < arr.length; r++) {
    const outIdx = r - k;
    sum = sum + arr[r] - arr[outIdx];
    const l = r - k + 1;

    if (sum > maxSum) {
      maxSum = sum;
      bestStart = l;
    }

    viz.array(arr, {
      window: [l, r],
      highlights: [r],
      swapping: [outIdx],
      pointers: { L: l, R: r },
      vars: { add: arr[r], remove: arr[outIdx], sum, maxSum },
      description: \`Trượt sang [\${l}..\${r}]: +\${arr[r]} -\${arr[outIdx]} => sum = \${sum}\`
    });
  }

  const bestIndices = Array.from({ length: k }, (_, idx) => bestStart + idx);
  viz.array(arr, {
    sorted: bestIndices,
    window: [bestStart, bestStart + k - 1],
    vars: { maxSum, bestStart },
    description: \`Cửa sổ tối ưu [\${bestStart}..\${bestStart + k - 1}] đạt tổng = \${maxSum}\`
  });
}`,
  },
  {
    id: "two-pointers-reverse",
    title: "Đảo mảng 2 con trỏ",
    mode: "array",
    difficulty: "Cơ bản",
    badge: "O(N)",
    description: "Hai con trỏ L và R tiến từ hai đầu vào giữa hoán đổi từng cặp.",
    tags: ["array", "two-pointers"],
    defaultArrayView: "boxes",
    defaultInput: {
      array: [10, 22, 35, 48, 53, 67, 79, 85, 92],
    },
    code: `function run(arr, viz) {
  let L = 0;
  let R = arr.length - 1;
  const done = [];

  while (L < R) {
    viz.array(arr, {
      highlights: [L, R],
      sorted: done,
      pointers: { L, R },
      vars: { L, R, leftVal: arr[L], rightVal: arr[R] },
      description: \`Soi hai đầu L=\${L} (\${arr[L]}) và R=\${R} (\${arr[R]})\`
    });

    [arr[L], arr[R]] = [arr[R], arr[L]];
    viz.array(arr, {
      swapping: [L, R],
      sorted: done,
      pointers: { L, R },
      vars: { L, R },
      description: \`Hoán đổi vị trí [\${L}] ↔ [\${R}]\`
    });

    done.push(L, R);
    L++;
    R--;
  }

  viz.array(arr, {
    sorted: Array.from({ length: arr.length }, (_, k) => k),
    description: "Hoàn tất đảo ngược mảng tại chỗ!"
  });
}`,
  },

  // ==================== 2D GRID & DP MATRIX ====================
  {
    id: "grid-bfs-maze",
    title: "BFS Mê cung 2D",
    mode: "grid",
    difficulty: "Trung bình",
    badge: "O(R×C)",
    description: "Tìm đường ngắn nhất từ Start → End. Bạn có thể bấm chuột lên ô lưới để tự xây tường!",
    relatedAlgorithmIds: ["dijkstra", "a-star"],
    tags: ["grid", "bfs", "pathfinding"],
    defaultInput: {},
    code: `// BFS tìm đường ngắn nhất trên Mê cung 2D (tự bấm vẽ tường trên lưới!)
function run(input, viz) {
  const { rows, cols, start, end, grid } = input;
  const queue = [start];
  const visited = new Set([\`\${start[0]},\${start[1]}\`]);
  const parent = {};
  const visitedList = [start];
  const dirs = [[0, 1], [1, 0], [0, -1], [-1, 0]];

  viz.grid(grid, {
    frontier: [...queue],
    visited: [...visitedList],
    vars: { queueSize: queue.length, explored: visited.size },
    description: \`Bắt đầu BFS từ S(\${start[0]},\${start[1]}) tìm E(\${end[0]},\${end[1]})\`
  });

  while (queue.length > 0) {
    const [r, c] = queue.shift();

    if (r === end[0] && c === end[1]) {
      const path = [];
      let curKey = \`\${r},\${c}\`;
      while (curKey) {
        const [pr, pc] = curKey.split(",").map(Number);
        path.unshift([pr, pc]);
        curKey = parent[curKey];
      }
      console.log("Tìm thấy đường đi ngắn nhất dài", path.length - 1, "bước!");
      viz.grid(grid, {
        current: [r, c],
        visited: [...visitedList],
        path,
        vars: { found: true, pathLength: path.length - 1, explored: visited.size },
        description: \`Đã tới đích! Độ dài đường ngắn nhất: \${path.length - 1} bước\`
      });
      return path;
    }

    for (const [dr, dc] of dirs) {
      const nr = r + dr, nc = c + dc;
      const key = \`\${nr},\${nc}\`;
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc] !== "#" && !visited.has(key)) {
        visited.add(key);
        visitedList.push([nr, nc]);
        parent[key] = \`\${r},\${c}\`;
        queue.push([nr, nc]);
      }
    }

    viz.grid(grid, {
      current: [r, c],
      visited: [...visitedList],
      frontier: [...queue],
      vars: { r, c, queueSize: queue.length, explored: visited.size },
      description: \`Mở rộng ô (\${r}, \${c}) • Hàng đợi: \${queue.length}\`
    });
  }

  viz.grid(grid, {
    visited: [...visitedList],
    vars: { found: false, explored: visited.size },
    description: "Mê cung bị chặn kín — không có đường tới đích!"
  });
  return [];
}`,
  },
  {
    id: "dp-grid-paths",
    title: "DP Đếm Đường Đi Lưới 2D",
    mode: "grid",
    difficulty: "Trung bình",
    badge: "O(R×C)",
    description: "Quy hoạch động dp[r][c] = dp[r-1][c] + dp[r][c-1] điền số trực tiếp vào bảng 2D.",
    relatedAlgorithmIds: ["knapsack-dp", "dp-1d", "lcs"],
    tags: ["grid", "dp"],
    defaultInput: {
      gridRows: 5,
      gridCols: 7,
      gridStart: [0, 0],
      gridEnd: [4, 6],
      gridWalls: [
        [1, 2],
        [2, 4],
        [3, 1],
      ],
    },
    code: `// Quy hoạch động 2D: Đếm số cách đi từ (0,0) xuống góc phải dưới (né tường #)
function run(input, viz) {
  const { rows, cols, grid } = input;
  const dp = grid.map((row) => row.map((cell) => (cell === "#" ? "#" : 0)));

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (dp[r][c] === "#") continue;
      if (r === 0 && c === 0) {
        dp[r][c] = 1;
      } else {
        const up = r > 0 && dp[r - 1][c] !== "#" ? Number(dp[r - 1][c]) : 0;
        const left = c > 0 && dp[r][c - 1] !== "#" ? Number(dp[r][c - 1]) : 0;
        dp[r][c] = up + left;
      }

      viz.grid(dp, {
        current: [r, c],
        highlights: [
          ...(r > 0 ? [[r - 1, c]] : []),
          ...(c > 0 ? [[r, c - 1]] : []),
        ],
        vars: { r, c, waysHere: dp[r][c] },
        description: \`dp[\${r}][\${c}] = \${dp[r][c]} cách đi\`
      });
    }
  }

  console.log("Tổng số cách đi tới đích:", dp[rows - 1][cols - 1]);
  viz.grid(dp, {
    current: [rows - 1, cols - 1],
    vars: { totalWays: dp[rows - 1][cols - 1] },
    description: \`Hoàn tất DP 2D! Tổng số đường hợp lệ = \${dp[rows - 1][cols - 1]}\`
  });
}`,
  },
  {
    id: "grid-flood-fill",
    title: "Flood Fill (Loang vùng 2D)",
    mode: "grid",
    difficulty: "Cơ bản",
    badge: "O(R×C)",
    description: "DFS loang màu tô kín toàn bộ vùng liên thông quanh điểm Start.",
    tags: ["grid", "dfs"],
    defaultInput: {},
    code: `// Flood Fill DFS loang từ điểm Start
function run(input, viz) {
  const { rows, cols, start, grid } = input;
  const visited = [];
  const seen = new Set();

  function dfs(r, c, depth) {
    const key = \`\${r},\${c}\`;
    if (r < 0 || r >= rows || c < 0 || c >= cols) return;
    if (grid[r][c] === "#" || seen.has(key)) return;

    seen.add(key);
    visited.push([r, c]);
    grid[r][c] = depth;

    viz.grid(grid, {
      current: [r, c],
      visited: [...visited],
      vars: { r, c, depth, count: visited.length },
      description: \`Loang tới (\${r}, \${c}) ở độ sâu \${depth}\`
    });

    dfs(r, c + 1, depth + 1);
    dfs(r + 1, c, depth + 1);
    dfs(r, c - 1, depth + 1);
    dfs(r - 1, c, depth + 1);
  }

  dfs(start[0], start[1], 1);
  viz.grid(grid, {
    visited,
    vars: { totalFilled: visited.length },
    description: \`Đã tô kín \${visited.length} ô liên thông!\`
  });
}`,
  },

  // ==================== GRAPH NETWORK ====================
  {
    id: "graph-bfs",
    title: "BFS Đồ Thị",
    mode: "graph",
    difficulty: "Trung bình",
    badge: "O(V + E)",
    description: "Duyệt theo chiều rộng (Queue) và tính số cạnh ngắn nhất từ đỉnh nguồn.",
    relatedAlgorithmIds: ["bfs"],
    tags: ["graph", "bfs"],
    defaultInput: {},
    code: `// BFS trên đồ thị kèm bảng khoảng cách dist[] & Queue
function run(graph, viz) {
  const start = graph.startNode || "A";
  const adj = {};
  for (const n of graph.nodes) adj[n.id] = [];
  for (const e of graph.edges) {
    adj[e.from].push(e.to);
    if (!graph.directed) adj[e.to].push(e.from);
  }

  const queue = [start];
  const visited = [start];
  const visitedSet = new Set([start]);
  const dist = { [start]: 0 };
  const visitedEdges = [];

  viz.graph(graph, {
    current: start,
    visited: [...visited],
    queue: [...queue],
    distances: { ...dist },
    vars: { start, queue: queue.join(",") },
    description: \`Khởi tạo BFS từ đỉnh nguồn \${start}\`
  });

  while (queue.length > 0) {
    const u = queue.shift();
    for (const v of adj[u] || []) {
      viz.graph(graph, {
        current: u,
        visited: [...visited],
        queue: [...queue],
        activeEdge: [u, v],
        visitedEdges: [...visitedEdges],
        distances: { ...dist },
        vars: { u, v, queueSize: queue.length },
        description: \`Kiểm tra cạnh \${u} → \${v}\`
      });

      if (!visitedSet.has(v)) {
        visitedSet.add(v);
        visited.push(v);
        queue.push(v);
        dist[v] = dist[u] + 1;
        visitedEdges.push([u, v]);

        viz.graph(graph, {
          current: v,
          visited: [...visited],
          queue: [...queue],
          activeEdge: [u, v],
          visitedEdges: [...visitedEdges],
          distances: { ...dist },
          vars: { u, v, distV: dist[v], queue: queue.join(",") },
          description: \`Thăm \${v} (dist = \${dist[v]}), đẩy vào Queue\`
        });
      }
    }
  }

  viz.graph(graph, {
    visited,
    visitedEdges,
    distances: dist,
    description: \`Hoàn tất BFS! Thứ tự: \${visited.join(" → ")}\`
  });
}`,
  },
  {
    id: "graph-dfs",
    title: "DFS Đồ Thị",
    mode: "graph",
    difficulty: "Trung bình",
    badge: "O(V + E)",
    description: "Duyệt theo chiều sâu đệ quy trên đồ thị, tô sáng cạnh đang đi sâu.",
    relatedAlgorithmIds: ["dfs", "topological-sort"],
    tags: ["graph", "dfs"],
    defaultInput: {},
    code: `// DFS Duyệt Sâu Đồ Thị
function run(graph, viz) {
  const start = graph.startNode || "A";
  const adj = {};
  for (const n of graph.nodes) adj[n.id] = [];
  for (const e of graph.edges) {
    adj[e.from].push(e.to);
    if (!graph.directed) adj[e.to].push(e.from);
  }

  const visited = [];
  const seen = new Set();
  const visitedEdges = [];

  function dfs(u, depth) {
    seen.add(u);
    visited.push(u);

    viz.graph(graph, {
      current: u,
      visited: [...visited],
      visitedEdges: [...visitedEdges],
      vars: { current: u, depth, order: visited.join("→") },
      description: \`Đi sâu vào đỉnh \${u} (depth=\${depth})\`
    });

    for (const v of adj[u] || []) {
      if (!seen.has(v)) {
        visitedEdges.push([u, v]);
        viz.graph(graph, {
          current: u,
          visited: [...visited],
          activeEdge: [u, v],
          visitedEdges: [...visitedEdges],
          vars: { from: u, to: v, depth },
          description: \`Đi theo cạnh \${u} → \${v}\`
        });
        dfs(v, depth + 1);
      }
    }
  }

  dfs(start, 0);
  viz.graph(graph, {
    visited,
    visitedEdges,
    description: \`Hoàn tất DFS! Thứ tự duyệt: \${visited.join(" → ")}\`
  });
}`,
  },

  // ==================== TREE & HEAP ====================
  {
    id: "bst-search-trace",
    title: "Tìm kiếm BST",
    mode: "tree",
    difficulty: "Trung bình",
    badge: "O(h)",
    description: "Dò đường trên Cây Tìm Kiếm Nhị Phân để tìm giá trị target.",
    relatedAlgorithmIds: ["bst-operations", "avl-tree", "tree-traversal"],
    tags: ["tree", "bst"],
    defaultInput: {
      treeValues: [50, 30, 70, 20, 40, 60, 80],
      target: 40,
    },
    code: `// Tìm giá trị target trên Cây BST
function run(input, viz, ctx) {
  const root = input.root;
  const target = ctx?.target ?? 40;
  let curr = root;
  const path = [];

  while (curr) {
    path.push(curr.value);
    viz.tree(root, {
      active: [curr.value],
      visited: [...path],
      vars: { target, nodeVal: curr.value, path: path.join("→") },
      description: \`So sánh node \${curr.value} với target = \${target}\`
    });

    if (curr.value === target) {
      console.log("Tìm thấy node", target, "qua đường đi:", path);
      viz.tree(root, {
        found: curr.value,
        visited: [...path],
        vars: { target, found: true, steps: path.length },
        description: \`Tìm thấy giá trị \${target}!\`
      });
      return true;
    }

    curr = target < curr.value ? curr.left : curr.right;
  }

  viz.tree(root, {
    visited: [...path],
    vars: { target, found: false },
    description: \`Không tồn tại \${target} trong cây BST!\`
  });
  return false;
}`,
  },
  {
    id: "min-heap-build",
    title: "Min-Heap Vun Đống",
    mode: "tree",
    difficulty: "Trung bình",
    badge: "O(N log N)",
    description: "Chèn từng số vào Min-Heap và thực hiện Sift-Up nổi giá trị nhỏ nhất lên gốc.",
    relatedAlgorithmIds: ["heap-operations", "heap-sort"],
    tags: ["tree", "heap"],
    defaultInput: {
      treeValues: [42, 28, 65, 19, 33, 12, 50],
    },
    code: `// Xây dựng Min-Heap bằng Sift-Up
function run(input, viz) {
  const nums = input.values || [42, 28, 65, 19, 33, 12, 50];
  const heap = [];

  for (const val of nums) {
    heap.push(val);
    let idx = heap.length - 1;
    viz.heap(heap, {
      active: [idx],
      vars: { insert: val, heapSize: heap.length },
      description: \`Chèn \${val} vào cuối Heap (index \${idx})\`
    });

    while (idx > 0) {
      const parent = Math.floor((idx - 1) / 2);
      if (heap[idx] < heap[parent]) {
        [heap[idx], heap[parent]] = [heap[parent], heap[idx]];
        viz.heap(heap, {
          swapIndices: [idx, parent],
          vars: { siftUp: heap[parent], idx, parent },
          description: \`Sift-Up: hoán đổi \${heap[parent]} ↔ cha \${heap[idx]}\`
        });
        idx = parent;
      } else {
        break;
      }
    }
  }

  viz.heap(heap, {
    active: [0],
    vars: { minRoot: heap[0] },
    description: \`Hoàn tất Min-Heap! Đỉnh nhỏ nhất = \${heap[0]}\`
  });
}`,
  },

  // ==================== STACK / QUEUE / LINKED LIST ====================
  {
    id: "valid-parentheses-stack",
    title: "Stack Kiểm Tra Ngoặc",
    mode: "linear",
    difficulty: "Cơ bản",
    badge: "O(N)",
    description: "Mô phỏng Stack LIFO khi đẩy ngoặc mở và khớp ngoặc đóng.",
    relatedAlgorithmIds: ["valid-parentheses", "stack-queue-ops"],
    tags: ["stack", "linear"],
    defaultInput: {
      linearItems: ["(", "[", "{", "}", "]", ")"],
    },
    code: `// Kiểm tra dãy ngoặc hợp lệ bằng Stack (LIFO)
function run(input, viz) {
  const tokens = input.items || ["(", "[", "{", "}", "]", ")"];
  const stack = [];
  const pairs = { ")": "(", "]": "[", "}": "{" };

  viz.linear({
    kind: "stack",
    stack,
    action: "Khởi tạo Stack rỗng",
    vars: { input: tokens.join(" ") },
    description: \`Bắt đầu kiểm tra chuỗi: \${tokens.join("")}\`
  });

  for (let i = 0; i < tokens.length; i++) {
    const ch = String(tokens[i]);
    if (ch === "(" || ch === "[" || ch === "{") {
      stack.push(ch);
      viz.linear({
        kind: "stack",
        stack,
        action: \`PUSH '\${ch}'\`,
        vars: { i, char: ch, stackSize: stack.length },
        description: \`Ngoặc mở '\${ch}' → Push vào đỉnh Stack\`
      });
    } else {
      const top = stack[stack.length - 1];
      if (!stack.length || top !== pairs[ch]) {
        viz.linear({
          kind: "stack",
          stack,
          action: \`LỖI KHÔNG KHỚP '\${ch}'\`,
          vars: { i, char: ch, expected: pairs[ch], top: top || "rỗng" },
          description: \`Không khớp với '\${ch}' → Chuỗi KHÔNG hợp lệ!\`
        });
        return false;
      }
      stack.pop();
      viz.linear({
        kind: "stack",
        stack,
        action: \`POP '\${top}' (khớp '\${ch}')\`,
        vars: { i, matched: \`\${top}\${ch}\`, stackSize: stack.length },
        description: \`Khớp cặp '\${top}\${ch}' → Pop đỉnh Stack\`
      });
    }
  }

  const ok = stack.length === 0;
  viz.linear({
    kind: "stack",
    stack,
    action: ok ? "HỢP LỆ ✔" : "DƯ NGOẶC MỞ ✘",
    vars: { valid: ok },
    description: ok ? "Stack rỗng cuối vòng lặp → Hợp lệ!" : "Còn ngoặc mở chưa đóng!"
  });
  return ok;
}`,
  },
  {
    id: "reverse-linked-list",
    title: "Đảo Ngược Linked List",
    mode: "linear",
    difficulty: "Trung bình",
    badge: "O(N)",
    description: "Di chuyển 3 con trỏ prev / curr / next để bẻ chiều danh sách liên kết.",
    relatedAlgorithmIds: ["reverse-linked-list", "floyd-cycle"],
    tags: ["linked-list", "linear"],
    defaultInput: {
      linearItems: ["10", "25", "40", "55", "70"],
    },
    code: `// Đảo ngược Linked List tại chỗ với 3 con trỏ (prev, curr, next)
function run(input, viz) {
  const vals = input.items || ["10", "25", "40", "55", "70"];
  const nodes = vals.map((v, idx) => ({
    id: \`n\${idx}\`,
    value: v,
    next: idx < vals.length - 1 ? \`n\${idx + 1}\` : null,
  }));

  const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
  let prev = null;
  let curr = nodes.length ? nodes[0].id : null;
  let head = curr;

  viz.linear({
    kind: "linked-list",
    list: nodes,
    pointers: { head, prev, curr, next: null },
    action: "Khởi tạo con trỏ prev=null, curr=head",
    vars: { prev: null, curr, head },
    description: "Chuẩn bị bẻ chiều mũi tên từng node"
  });

  while (curr !== null) {
    const currNode = byId[curr];
    const next = currNode.next;

    viz.linear({
      kind: "linked-list",
      list: nodes,
      pointers: { head, prev, curr, next },
      action: \`Lưu next = \${next || "null"}\`,
      vars: { prev, curr, next, val: currNode.value },
      description: \`Node [\${currNode.value}]: lưu giữ next trước khi bẻ liên kết\`
    });

    currNode.next = prev;
    prev = curr;
    curr = next;
    head = prev;

    viz.linear({
      kind: "linked-list",
      list: nodes,
      pointers: { head, prev, curr, next },
      action: \`Bẻ con trỏ về \${byId[prev].next || "null"}\`,
      vars: { prev, curr, newHead: head },
      description: \`Đã đảo chiều node \${byId[prev].value}; tiến prev & curr\`
    });
  }

  viz.linear({
    kind: "linked-list",
    list: nodes,
    pointers: { head, prev, curr: null },
    action: "HOÀN TẤT ĐẢO NGƯỢC ✔",
    description: "Hoàn tất đảo ngược danh sách liên kết!"
  });
}`,
  },
];

export const PLAYGROUND_CHALLENGES: PlaygroundChallengeTask[] = [
  // ==================== VISUAL BUG HUNTS (6) ====================
  {
    id: "bh-binary-search-loop",
    kind: "bug-hunt",
    title: "Bug #1: Binary Search lặp vô tận",
    mode: "array",
    difficulty: "Dễ",
    summary:
      "Đoạn code Binary Search dưới đây bị treo vòng lặp vô hạn khi tìm số không tồn tại hoặc thu hẹp về 2 phần tử cuối. Hãy chạy mô phỏng để quan sát con trỏ L / mid / R bị kẹt rồi sửa 1 dòng!",
    bugClue: "Quan sát câu lệnh cập nhật biên left khi arr[mid] < target.",
    hint: "Trong `left = mid`, nếu `left + 1 === right` thì `mid === left`, vòng lặp không bao giờ thu hẹp thêm nữa! Cần `left = mid + 1` (và tương tự `right = mid - 1`).",
    functionName: "run",
    defaultInput: {
      array: [10, 22, 35, 48, 55, 67, 79],
      target: 50,
    },
    starterCode: `// Nhiệm vụ: Sửa bug khiến Binary Search lặp vô tận!
function run(arr, viz, ctx) {
  const target = ctx?.target ?? 50;
  let left = 0;
  let right = arr.length - 1;

  while (left <= right) {
    const mid = Math.floor((left + right) / 2);
    viz.array(arr, {
      target,
      pivot: mid,
      highlights: [mid],
      window: [left, right],
      pointers: { L: left, mid, R: right },
      vars: { left, mid, right, target },
      description: \`L=\${left}, mid=\${mid} (\${arr[mid]}), R=\${right}\`
    });

    if (arr[mid] === target) return mid;
    if (arr[mid] < target) {
      left = mid; // <--- BUG TẠI ĐÂY! Xem điều gì xảy ra khi L, R kẹt cạnh nhau
    } else {
      right = mid - 1;
    }
  }
  return -1;
}`,
    solutionCode: `function run(arr, viz, ctx) {
  const target = ctx?.target ?? 50;
  let left = 0;
  let right = arr.length - 1;

  while (left <= right) {
    const mid = Math.floor((left + right) / 2);
    viz.array(arr, {
      target,
      pivot: mid,
      highlights: [mid],
      window: [left, right],
      pointers: { L: left, mid, R: right },
      vars: { left, mid, right, target },
      description: \`L=\${left}, mid=\${mid} (\${arr[mid]}), R=\${right}\`
    });

    if (arr[mid] === target) return mid;
    if (arr[mid] < target) {
      left = mid + 1;
    } else {
      right = mid - 1;
    }
  }
  return -1;
}`,
    testCases: [
      { name: "Tìm thấy ở giữa", inputArgs: [[10, 22, 35, 48, 55, 67, 79]], target: 48, expected: 3 },
      { name: "Tìm thấy phần tử cuối", inputArgs: [[10, 22, 35, 48, 55, 67, 79]], target: 79, expected: 6 },
      { name: "Không tồn tại (dễ kẹt loop)", inputArgs: [[10, 22, 35, 48, 55, 67, 79]], target: 50, expected: -1, isEdgeCase: true },
      { name: "Mảng 1 phần tử không khớp", inputArgs: [[10]], target: 20, expected: -1, isEdgeCase: true },
    ],
  },
  {
    id: "bh-bubble-oob",
    kind: "bug-hunt",
    title: "Bug #2: Bubble Sort đọc quá biên (Off-by-one)",
    mode: "array",
    difficulty: "Dễ",
    summary:
      "Chạy thử Bubble Sort bên dưới: bạn sẽ thấy phần tử cuối bị so với `undefined` rồi đẩy thành cột `NaN!` làm hỏng toàn bộ mảng!",
    bugClue: "Kiểm tra điều kiện dừng của vòng lặp trong `j`.",
    hint: "Vì bên trong truy cập `arr[j + 1]`, nên `j` chỉ được chạy tới `n - i - 2`, tức điều kiện là `j < n - i - 1`.",
    functionName: "run",
    defaultInput: {
      array: [55, 22, 81, 14, 63, 39],
    },
    starterCode: `// Bug: Sai cận trên của j khiến arr[j + 1] vượt quá độ dài mảng -> chèn undefined!
function run(arr, viz) {
  const n = arr.length;
  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - i; j++) { // <--- Kiểm tra kỹ điều kiện j
      viz.array(arr, {
        highlights: [j, j + 1],
        pointers: { j, "j+1": j + 1 },
        vars: { i, j, rightVal: arr[j + 1] },
        description: \`So sánh arr[\${j}]=\${arr[j]} và arr[\${j + 1}]=\${arr[j + 1]}\`
      });
      if (!(arr[j] <= arr[j + 1])) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
      }
    }
  }
  return arr;
}`,
    solutionCode: `function run(arr, viz) {
  const n = arr.length;
  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - i - 1; j++) {
      viz.array(arr, {
        highlights: [j, j + 1],
        pointers: { j, "j+1": j + 1 },
        vars: { i, j, rightVal: arr[j + 1] },
        description: \`So sánh arr[\${j}]=\${arr[j]} và arr[\${j + 1}]=\${arr[j + 1]}\`
      });
      if (!(arr[j] <= arr[j + 1])) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
      }
    }
  }
  return arr;
}`,
    testCases: [
      { name: "Mảng ngẫu nhiên", inputArgs: [[55, 22, 81, 14, 63, 39]], expected: [14, 22, 39, 55, 63, 81] },
      { name: "Mảng nghịch đảo", inputArgs: [[9, 7, 5, 3, 1]], expected: [1, 3, 5, 7, 9], isEdgeCase: true },
      { name: "Mảng có số trùng", inputArgs: [[4, 2, 4, 1, 2]], expected: [1, 2, 2, 4, 4], isEdgeCase: true },
    ],
  },
  {
    id: "bh-kadane-negative",
    kind: "bug-hunt",
    title: "Bug #3: Kadane sai khi toàn bộ mảng là số âm",
    mode: "array",
    difficulty: "Vừa",
    summary:
      "Hàm tìm tổng mảng con lớn nhất (Kadane) chạy đúng với mảng có số dương, nhưng khi đầu vào là mảng toàn số âm thì trả về `0` sai!",
    bugClue: "Quan sát giá trị khởi tạo `currSum` và `maxSum` khi đặt `= 0` thay vì phần tử đầu tiên.",
    hint: "Không được lấy đoạn rỗng. Khởi tạo `currSum = arr[0]; maxSum = arr[0];` và duyệt từ `i = 1` (hoặc cập nhật `currSum = Math.max(arr[i], currSum + arr[i])`).",
    functionName: "run",
    defaultInput: {
      array: [-8, -3, -6, -2, -9],
    },
    starterCode: `// Bug: Với [-8, -3, -6, -2, -9], đáp án đúng là -2 nhưng code lại trả 0!
function run(arr, viz) {
  let currSum = 0;
  let maxSum = 0;

  for (let i = 0; i < arr.length; i++) {
    currSum = Math.max(0, currSum + arr[i]); // <--- Lỗi khởi tạo & reset về 0
    maxSum = Math.max(maxSum, currSum);
    viz.array(arr, {
      highlights: [i],
      pointers: { i },
      vars: { i, val: arr[i], currSum, maxSum },
      description: \`i=\${i}: currSum=\${currSum}, maxSum=\${maxSum}\`
    });
  }
  return maxSum;
}`,
    solutionCode: `function run(arr, viz) {
  let currSum = arr[0];
  let maxSum = arr[0];
  viz.array(arr, {
    highlights: [0],
    pointers: { i: 0 },
    vars: { currSum, maxSum },
    description: \`Khởi tạo currSum = maxSum = \${arr[0]}\`
  });

  for (let i = 1; i < arr.length; i++) {
    currSum = Math.max(arr[i], currSum + arr[i]);
    maxSum = Math.max(maxSum, currSum);
    viz.array(arr, {
      highlights: [i],
      pointers: { i },
      vars: { i, val: arr[i], currSum, maxSum },
      description: \`i=\${i}: currSum=\${currSum}, maxSum=\${maxSum}\`
    });
  }
  return maxSum;
}`,
    testCases: [
      { name: "Mảng hỗn hợp âm dương", inputArgs: [[-2, 1, -3, 4, -1, 2, 1, -5, 4]], expected: 6 },
      { name: "Mảng toàn số âm", inputArgs: [[-8, -3, -6, -2, -9]], expected: -2, isEdgeCase: true },
      { name: "Mảng 1 số âm", inputArgs: [[-5]], expected: -5, isEdgeCase: true },
    ],
  },
  {
    id: "bh-valid-parens-unclosed",
    kind: "bug-hunt",
    title: "Bug #4: Stack kiểm tra ngoặc bỏ sót ngoặc mở dư",
    mode: "linear",
    difficulty: "Dễ",
    summary:
      "Hàm kiểm tra ngoặc trả về `true` nhầm khi chuỗi chỉ có toàn ngoặc mở như `'((['`!",
    bugClue: "Nhìn giá trị `return` ở dòng cuối cùng sau khi duyệt hết vòng lặp.",
    hint: "Cuối cùng chỉ hợp lệ khi `stack.length === 0`!",
    functionName: "run",
    defaultInput: {
      linearItems: ["(", "(", "["],
    },
    starterCode: `function run(input, viz) {
  const tokens = input.items || input;
  const stack = [];
  const pairs = { ")": "(", "]": "[", "}": "{" };

  for (const ch of tokens) {
    if (ch === "(" || ch === "[" || ch === "{") {
      stack.push(ch);
      viz.linear({ kind: "stack", stack, action: \`PUSH \${ch}\`, vars: { stackSize: stack.length } });
    } else {
      if (!stack.length || stack.pop() !== pairs[ch]) {
        return false;
      }
      viz.linear({ kind: "stack", stack, action: \`POP khớp \${ch}\`, vars: { stackSize: stack.length } });
    }
  }
  return true; // <--- BUG: Nếu còn ngoặc mở thừa trong stack thì sao?
}`,
    solutionCode: `function run(input, viz) {
  const tokens = input.items || input;
  const stack = [];
  const pairs = { ")": "(", "]": "[", "}": "{" };

  for (const ch of tokens) {
    if (ch === "(" || ch === "[" || ch === "{") {
      stack.push(ch);
      viz.linear({ kind: "stack", stack, action: \`PUSH \${ch}\`, vars: { stackSize: stack.length } });
    } else {
      if (!stack.length || stack.pop() !== pairs[ch]) {
        return false;
      }
      viz.linear({ kind: "stack", stack, action: \`POP khớp \${ch}\`, vars: { stackSize: stack.length } });
    }
  }
  return stack.length === 0;
}`,
    testCases: [
      { name: "Hợp lệ lồng nhau", inputArgs: [{ items: ["(", "[", "]", ")"] }], expected: true },
      { name: "Dư ngoặc mở cuối chuỗi", inputArgs: [{ items: ["(", "(", "["] }], expected: false, isEdgeCase: true },
      { name: "Dư ngoặc đóng", inputArgs: [{ items: ["(", ")", ")"] }], expected: false, isEdgeCase: true },
    ],
  },
  {
    id: "bh-selection-wrong-swap",
    kind: "bug-hunt",
    title: "Bug #5: Selection Sort chọn nhầm điều kiện đảo",
    mode: "array",
    difficulty: "Dễ",
    summary:
      "Selection Sort bên dưới tìm phần tử lớn nhất thay vì nhỏ nhất hoặc hoán đổi nhầm ngay bên trong vòng lặp con!",
    bugClue: "Quan sát thời điểm thực hiện hoán đổi `[arr[i], arr[minIdx]]` — nó đang nằm trong vòng `j` hay ngoài vòng `j`?",
    hint: "Chỉ được hoán đổi `i` với `minIdx` SAU KHI vòng lặp `j` tìm xong giá trị nhỏ nhất, và kiểm tra `arr[j] < arr[minIdx]`.",
    functionName: "run",
    defaultInput: {
      array: [60, 25, 12, 22, 11],
    },
    starterCode: `function run(arr, viz) {
  const n = arr.length;
  for (let i = 0; i < n - 1; i++) {
    let minIdx = i;
    for (let j = i + 1; j < n; j++) {
      viz.array(arr, {
        highlights: [minIdx, j],
        pointers: { i, min: minIdx, j },
        vars: { i, j, minIdx },
        description: \`So sánh arr[\${j}] và arr[\${minIdx}]\`
      });
      if (arr[j] > arr[minIdx]) { // <--- BUG 1: Dấu so sánh sai!
        minIdx = j;
      }
      [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]]; // <--- BUG 2: Hoán đổi quá sớm trong vòng j!
    }
  }
  return arr;
}`,
    solutionCode: `function run(arr, viz) {
  const n = arr.length;
  for (let i = 0; i < n - 1; i++) {
    let minIdx = i;
    for (let j = i + 1; j < n; j++) {
      viz.array(arr, {
        highlights: [minIdx, j],
        pointers: { i, min: minIdx, j },
        vars: { i, j, minIdx },
        description: \`So sánh arr[\${j}] và arr[\${minIdx}]\`
      });
      if (arr[j] < arr[minIdx]) {
        minIdx = j;
      }
    }
    if (minIdx !== i) {
      [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
      viz.array(arr, { swapping: [i, minIdx], description: \`Đưa min về [\${i}]\` });
    }
  }
  return arr;
}`,
    testCases: [
      { name: "Mảng chuẩn", inputArgs: [[60, 25, 12, 22, 11]], expected: [11, 12, 22, 25, 60] },
      { name: "Mảng đã tăng sẵn", inputArgs: [[1, 2, 3, 4]], expected: [1, 2, 3, 4], isEdgeCase: true },
    ],
  },
  {
    id: "bh-grid-bfs-set-ref",
    kind: "bug-hunt",
    title: "Bug #6: BFS Lưới dùng mảng [r, c] làm key trong Set",
    mode: "grid",
    difficulty: "Vừa",
    summary:
      "Trong JavaScript, hai mảng [0, 1] và [0, 1] khác nhau về địa chỉ vùng nhớ nên `Set.has([r, c])` luôn trả `false`, làm BFS đi lặp đi lặp lại không thoát ra được!",
    bugClue: "Kiểm tra kiểu dữ liệu đưa vào `visited` (mảng `[r, c]` hay chuỗi `` `${r},${c}` ``?).",
    hint: "Chuyển tọa độ thành chuỗi khóa `` `${r},${c}` `` (ví dụ `visited.add(`${nr},${nc}`)`), thay vì bỏ trực tiếp mảng `[nr, nc]` vào `Set`.",
    functionName: "run",
    defaultInput: {
      gridRows: 6,
      gridCols: 9,
      gridStart: [0, 0],
      gridEnd: [5, 8],
      gridWalls: [[2, 4], [3, 4]],
    },
    starterCode: `// Bug kinh điển khi chuyển từ Python tuple sang JS: Set([r, c]) so sánh tham chiếu!
function run(input, viz) {
  const { rows, cols, start, end, grid } = input;
  const queue = [[start[0], start[1], 0]];
  const visited = new Set([[start[0], start[1]]]); // <--- BUG: Mảng trong Set không trùng nhau!
  const dirs = [[0, 1], [1, 0], [0, -1], [-1, 0]];

  while (queue.length > 0) {
    const [r, c, dist] = queue.shift();
    if (r === end[0] && c === end[1]) return dist;

    for (const [dr, dc] of dirs) {
      const nr = r + dr, nc = c + dc;
      // <--- BUG: !visited.has([nr, nc]) luôn luôn true!
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc] !== "#" && !visited.has([nr, nc])) {
        visited.add([nr, nc]);
        queue.push([nr, nc, dist + 1]);
      }
    }

    viz.grid(grid, {
      current: [r, c],
      frontier: queue.slice(0, 20).map(([qr, qc]) => [qr, qc]),
      vars: { r, c, queueSize: queue.length, visitedSize: visited.size },
      description: \`Đang kẹt lặp vô hạn tại (\${r},\${c}) • Queue: \${queue.length}\`
    });
  }
  return -1;
}`,
    solutionCode: `function run(input, viz) {
  const { rows, cols, start, end, grid } = input;
  const queue = [[start[0], start[1], 0]];
  const visited = new Set([\`\${start[0]},\${start[1]}\`]);
  const dirs = [[0, 1], [1, 0], [0, -1], [-1, 0]];

  while (queue.length > 0) {
    const [r, c, dist] = queue.shift();
    if (r === end[0] && c === end[1]) return dist;

    for (const [dr, dc] of dirs) {
      const nr = r + dr, nc = c + dc;
      const nKey = \`\${nr},\${nc}\`;
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc] !== "#" && !visited.has(nKey)) {
        visited.add(nKey);
        queue.push([nr, nc, dist + 1]);
      }
    }

    viz.grid(grid, {
      current: [r, c],
      frontier: queue.map(([qr, qc]) => [qr, qc]),
      vars: { r, c, queueSize: queue.length, explored: visited.size },
      description: \`Queue gọn nhẹ: \${queue.length} phần tử\`
    });
  }
  return -1;
}`,
    testCases: [
      {
        name: "Đường ngắn nhất lưới 4x5",
        inputArgs: [
          {
            rows: 4,
            cols: 5,
            start: [0, 0],
            end: [3, 4],
            grid: [
              [0, 0, "#", 0, 0],
              [0, 0, "#", 0, 0],
              [0, 0, 0, 0, 0],
              [0, "#", 0, 0, 0],
            ],
          },
        ],
        expected: 7,
      },
      {
        name: "Đích bị tường bao vây",
        inputArgs: [
          {
            rows: 3,
            cols: 3,
            start: [0, 0],
            end: [2, 2],
            grid: [
              [0, 0, 0],
              [0, "#", "#"],
              [0, "#", 0],
            ],
          },
        ],
        expected: -1,
        isEdgeCase: true,
      },
      {
        name: "Lưới trống 11x11 (nổ hàng đợi nếu đánh dấu muộn)",
        inputArgs: [
          {
            rows: 11,
            cols: 11,
            start: [0, 0],
            end: [10, 10],
            grid: Array.from({ length: 11 }, () => Array.from({ length: 11 }, () => 0)),
          },
        ],
        expected: 20,
        isEdgeCase: true,
      },
    ],
  },

  // ==================== SANDBOX QUESTS (4) ====================
  {
    id: "q-dutch-flag",
    kind: "quest",
    title: "Quest #1: Cờ Hà Lan 3 màu (0, 1, 2)",
    mode: "array",
    difficulty: "Vừa",
    summary:
      "Sắp xếp mảng chỉ gồm các giá trị 0, 1, 2 tại chỗ trong ĐÚNG 1 lượt duyệt O(N) bằng thuật toán 3 con trỏ (low, mid, high).",
    bugClue: "Không được dùng `arr.sort()`. Khi `arr[mid] === 2`, đổi với `high` nhưng CHƯA tăng `mid`!",
    hint: "Nếu `arr[mid] === 0`: đổi `[low, mid]`, tăng `low++`, `mid++`. Nếu `=== 1`: `mid++`. Nếu `=== 2`: đổi `[mid, high]`, giảm `high--`.",
    functionName: "run",
    defaultInput: {
      array: [2, 0, 2, 1, 1, 0, 2, 1, 0],
    },
    starterCode: `// Nhiệm vụ: Phân loại 0, 1, 2 bằng 3 con trỏ (low, mid, high)
function run(arr, viz) {
  let low = 0, mid = 0, high = arr.length - 1;
  // Viết code của bạn tại đây và gọi viz.array(...) để quan sát!
  viz.array(arr, {
    pointers: { low, mid, high },
    vars: { low, mid, high },
    description: "Cài đặt thuật toán 3 con trỏ..."
  });
  return arr;
}`,
    solutionCode: `function run(arr, viz) {
  let low = 0, mid = 0, high = arr.length - 1;
  while (mid <= high) {
    viz.array(arr, {
      highlights: [mid],
      pointers: { low, mid, high },
      vars: { low, mid, high, val: arr[mid] },
      description: \`Xét mid=\${mid} (giá trị \${arr[mid]})\`
    });
    if (arr[mid] === 0) {
      [arr[low], arr[mid]] = [arr[mid], arr[low]];
      viz.array(arr, { swapping: [low, mid], pointers: { low, mid, high }, description: "Đẩy 0 về vùng low" });
      low++;
      mid++;
    } else if (arr[mid] === 1) {
      mid++;
    } else {
      [arr[mid], arr[high]] = [arr[high], arr[mid]];
      viz.array(arr, { swapping: [mid, high], pointers: { low, mid, high }, description: "Đẩy 2 về vùng high" });
      high--;
    }
  }
  viz.array(arr, {
    sorted: Array.from({ length: arr.length }, (_, k) => k),
    description: "Hoàn tất phân loại 3 màu O(N)!"
  });
  return arr;
}`,
    testCases: [
      { name: "Mảng 9 phần tử hỗn hợp", inputArgs: [[2, 0, 2, 1, 1, 0, 2, 1, 0]], expected: [0, 0, 0, 1, 1, 1, 2, 2, 2] },
      { name: "Chỉ có 2 và 0", inputArgs: [[2, 0, 2, 0]], expected: [0, 0, 2, 2], isEdgeCase: true },
      { name: "Mảng 1 phần tử", inputArgs: [[1]], expected: [1], isEdgeCase: true },
    ],
  },
  {
    id: "q-move-zeroes",
    kind: "quest",
    title: "Quest #2: Đẩy toàn bộ số 0 về cuối mảng",
    mode: "array",
    difficulty: "Dễ",
    summary:
      "Dùng kỹ thuật Two Pointers để đẩy hết các số `0` ra sau cùng mà vẫn GIỮ NGUYÊN thứ tự tương đối của các số khác `0`.",
    bugClue: "Dùng con trỏ `slow` đánh dấu vị trí điền số khác 0 kế tiếp.",
    hint: "Duyệt `fast` từ 0..n-1; mỗi khi `arr[fast] !== 0`, hoán đổi `arr[slow]` với `arr[fast]` (nếu `slow !== fast`) rồi `slow++`.",
    functionName: "run",
    defaultInput: {
      array: [0, 14, 0, 32, 0, 8, 55, 0, 27],
    },
    starterCode: `function run(arr, viz) {
  let slow = 0;
  // Viết code Two Pointers để đẩy toàn bộ số 0 về cuối
  viz.array(arr, { pointers: { slow }, description: "Khởi tạo con trỏ slow = 0" });
  return arr;
}`,
    solutionCode: `function run(arr, viz) {
  let slow = 0;
  for (let fast = 0; fast < arr.length; fast++) {
    viz.array(arr, {
      highlights: [fast],
      pointers: { slow, fast },
      vars: { slow, fast, val: arr[fast] },
      description: \`Kiểm tra arr[\${fast}] = \${arr[fast]}\`
    });
    if (arr[fast] !== 0) {
      if (slow !== fast) {
        [arr[slow], arr[fast]] = [arr[fast], arr[slow]];
        viz.array(arr, {
          swapping: [slow, fast],
          pointers: { slow, fast },
          description: \`Đưa \${arr[slow]} lên vị trí slow=\${slow}\`
        });
      }
      slow++;
    }
  }
  viz.array(arr, {
    sorted: Array.from({ length: arr.length }, (_, k) => k),
    description: "Hoàn tất đẩy số 0 về cuối!"
  });
  return arr;
}`,
    testCases: [
      { name: "Mảng chuẩn xen kẽ 0", inputArgs: [[0, 14, 0, 32, 0, 8, 55, 0, 27]], expected: [14, 32, 8, 55, 27, 0, 0, 0, 0] },
      { name: "Toàn số 0", inputArgs: [[0, 0, 0]], expected: [0, 0, 0], isEdgeCase: true },
      { name: "Không có số 0", inputArgs: [[5, 3, 9]], expected: [5, 3, 9], isEdgeCase: true },
    ],
  },
  {
    id: "q-min-swaps-sort",
    kind: "quest",
    title: "Quest #3: Sắp xếp tiết kiệm Hoán đổi",
    mode: "array",
    difficulty: "Vừa",
    summary:
      "Sắp xếp mảng tăng dần nhưng chỉ được dùng TỐI ĐA `N` lần gọi hoán đổi (`viz.swap` / `swapping`). Nếu bạn dùng Bubble Sort sẽ bị rớt vì đổi quá nhiều!",
    bugClue: "Selection Sort chỉ hoán đổi tối đa N-1 lần (1 lần cho mỗi lượt)!",
    hint: "Tìm `minIdx` trong từng lượt rồi gọi `viz.swap(arr, i, minIdx)` đúng 1 lần khi `minIdx !== i`.",
    functionName: "run",
    defaultInput: {
      array: [85, 62, 49, 31, 18, 10],
    },
    starterCode: `// Giới hạn: số phép swapping/viz.swap phải <= N!
function run(arr, viz) {
  const n = arr.length;
  // Gợi ý: Selection Sort chỉ hoán đổi tối đa N - 1 lần
  viz.array(arr, { description: "Hãy viết thuật toán tiết kiệm swap" });
  return arr;
}`,
    solutionCode: `function run(arr, viz) {
  const n = arr.length;
  for (let i = 0; i < n - 1; i++) {
    let minIdx = i;
    for (let j = i + 1; j < n; j++) {
      viz.array(arr, { highlights: [minIdx, j], pointers: { min: minIdx, j } });
      if (arr[j] < arr[minIdx]) minIdx = j;
    }
    if (minIdx !== i) {
      viz.swap(arr, i, minIdx, \`Đưa \${arr[minIdx]} về vị trí \${i}\`);
    }
  }
  viz.array(arr, { sorted: Array.from({ length: n }, (_, k) => k), description: "Hoàn tất!" });
  return arr;
}`,
    testCases: [
      { name: "Mảng đảo ngược (max 6 swap)", inputArgs: [[85, 62, 49, 31, 18, 10]], expected: [10, 18, 31, 49, 62, 85], maxSwaps: 6 },
      { name: "Mảng 8 phần tử (max 8 swap)", inputArgs: [[70, 50, 30, 10, 80, 60, 40, 20]], expected: [10, 20, 30, 40, 50, 60, 70, 80], maxSwaps: 8, isEdgeCase: true },
    ],
  },
];

export function getPresetById(id: string): PlaygroundPreset | undefined {
  return PLAYGROUND_PRESETS.find((p) => p.id === id);
}

export function getPresetForAlgorithmId(algId: string): PlaygroundPreset | undefined {
  return (
    PLAYGROUND_PRESETS.find((p) => p.relatedAlgorithmIds?.includes(algId)) ||
    PLAYGROUND_PRESETS[0]
  );
}

export function buildInputFromPreset(
  preset: { defaultInput: Partial<PlaygroundInputConfig> }
): PlaygroundInputConfig {
  return {
    array: preset.defaultInput.array ? [...preset.defaultInput.array] : [...DEFAULT_PLAYGROUND_INPUT.array],
    target: preset.defaultInput.target ?? DEFAULT_PLAYGROUND_INPUT.target,
    gridRows: preset.defaultInput.gridRows ?? DEFAULT_PLAYGROUND_INPUT.gridRows,
    gridCols: preset.defaultInput.gridCols ?? DEFAULT_PLAYGROUND_INPUT.gridCols,
    gridStart: preset.defaultInput.gridStart
      ? ([...preset.defaultInput.gridStart] as [number, number])
      : ([...DEFAULT_PLAYGROUND_INPUT.gridStart] as [number, number]),
    gridEnd: preset.defaultInput.gridEnd
      ? ([...preset.defaultInput.gridEnd] as [number, number])
      : ([...DEFAULT_PLAYGROUND_INPUT.gridEnd] as [number, number]),
    gridWalls: preset.defaultInput.gridWalls
      ? preset.defaultInput.gridWalls.map((w) => [...w] as [number, number])
      : DEFAULT_PLAYGROUND_INPUT.gridWalls.map((w) => [...w] as [number, number]),
    graph: preset.defaultInput.graph ? JSON.parse(JSON.stringify(preset.defaultInput.graph)) : JSON.parse(JSON.stringify(DEFAULT_PLAYGROUND_INPUT.graph)),
    treeValues: preset.defaultInput.treeValues ? [...preset.defaultInput.treeValues] : [...DEFAULT_PLAYGROUND_INPUT.treeValues],
    linearItems: preset.defaultInput.linearItems ? [...preset.defaultInput.linearItems] : [...DEFAULT_PLAYGROUND_INPUT.linearItems],
  };
}
