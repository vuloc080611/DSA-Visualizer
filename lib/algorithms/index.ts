import { snippetFor } from "./snippets";
import { Algorithm, AlgorithmCategory } from "../types";
import {
  generateBubbleSortSteps,
  generateSelectionSortSteps,
  generateInsertionSortSteps,
  generateMergeSortSteps,
  generateQuickSortSteps,
  generateHeapSortSteps,
  generateCountingSortSteps,
} from "./sorting";
import { generateLinearSearchSteps, generateBinarySearchSteps } from "./searching";
import {
  generateBFSSteps,
  generateDFSSteps,
  generateBellmanFordSteps,
  defaultGraphData,
  defaultBellmanFordGraph,
} from "./graph";
import { generateTwoSumSteps, generateSlidingWindowSteps, generateKadaneSteps } from "./array";
import { generateBSTSteps, generateAVLSteps, generateTreeTraversalSteps } from "./tree";
import {
  generateDijkstraSteps,
  generateAStarSteps,
  DEFAULT_GRID_ROWS,
  DEFAULT_GRID_COLS,
  DEFAULT_START,
  DEFAULT_END,
  DEFAULT_GRID_WALLS,
} from "./pathfinding";
import {
  generateReverseLinkedListSteps,
  generateFloydCycleSteps,
  DEFAULT_LINKED_LIST_VALUES,
} from "./linkedList";
import { generateValidParenthesesSteps } from "./stackQueue";
import { generateKnapsackSteps, generateDp1DSteps } from "./dp";
import { generateNQueensSteps } from "./backtracking";
import { generateTrieSteps } from "./trie";
import { generateKMPSteps } from "./kmp";
import { DEFAULT_KRUSKAL_GRAPH, generateKruskalSteps } from "./dsu";
import { generateSegmentTreeSteps } from "./segmentTree";
import { DEFAULT_DAG_GRAPH, generateTopologicalSortSteps } from "./topologicalSort";
import { generateLCSSteps } from "./lcs";
import { generateIntervalSchedulingSteps } from "./greedy";
import { generateHashTableSteps, generateHashOpenAddressingSteps } from "./hashTable";
import { generateMinHeapSteps } from "./heapOperations";
import { generateLinearOpsSteps } from "./linearOps";

export const ALGORITHMS: Algorithm[] = [
  // =================== SORTING ===================
  {
    id: "bubble-sort",
    name: "Bubble Sort",
    category: "sorting",
    shortDescription: "Sắp xếp nổi bọt bằng cách liên tục so sánh và hoán đổi các cặp phần tử liền kề nếu chúng sai thứ tự.",
    fullDescription:
      "Bubble Sort là thuật toán sắp xếp đơn giản nhất. Trong mỗi lượt duyệt qua mảng, các phần tử liền kề được so sánh với nhau, nếu phần tử trước lớn hơn phần tử sau thì hoán đổi vị trí. Sau mỗi lượt duyệt, phần tử lớn nhất sẽ 'nổi bọt' về cuối mảng.",
    complexity: {
      best: "O(N)",
      average: "O(N²)",
      worst: "O(N²)",
      space: "O(1)",
    },
    properties: {
      stable: true,
      inPlace: true,
      dataStructure: "Array",
    },
    defaultArray: [45, 12, 85, 32, 89, 39, 69, 22, 58, 10],
    ...snippetFor("bubble-sort"),
    generateSteps: (cfg) => generateBubbleSortSteps(cfg?.array || [45, 12, 85, 32, 89, 39, 69, 22, 58, 10]),
  },

  {
    id: "selection-sort",
    name: "Selection Sort",
    category: "sorting",
    shortDescription: "Sắp xếp chọn bằng cách liên tục tìm phần tử nhỏ nhất trong đoạn chưa sắp xếp và đưa về đầu đoạn.",
    fullDescription:
      "Selection Sort chia mảng thành hai phần: phần đã sắp xếp ở bên trái và phần chưa sắp xếp ở bên phải. Mỗi bước, thuật toán tìm phần tử nhỏ nhất trong phần chưa sắp xếp và hoán đổi nó với phần tử đầu tiên của phần đó.",
    complexity: {
      best: "O(N²)",
      average: "O(N²)",
      worst: "O(N²)",
      space: "O(1)",
    },
    properties: {
      stable: false,
      inPlace: true,
      dataStructure: "Array",
    },
    defaultArray: [64, 25, 12, 22, 11, 90, 43, 38],
    ...snippetFor("selection-sort"),
    generateSteps: (cfg) => generateSelectionSortSteps(cfg?.array || [64, 25, 12, 22, 11, 90, 43, 38]),
  },

  {
    id: "insertion-sort",
    name: "Insertion Sort",
    category: "sorting",
    shortDescription: "Sắp xếp chèn bằng cách lấy từng phần tử và chèn vào đúng vị trí trong đoạn con đã được sắp xếp trước đó.",
    fullDescription:
      "Insertion Sort hoạt động tương tự như cách chúng ta xếp các quân bài trên tay. Bắt đầu từ phần tử thứ hai, thuật toán so sánh phần tử hiện tại với các phần tử trước đó và dời các phần tử lớn hơn sang phải để tạo chỗ chèn.",
    complexity: {
      best: "O(N)",
      average: "O(N²)",
      worst: "O(N²)",
      space: "O(1)",
    },
    properties: {
      stable: true,
      inPlace: true,
      dataStructure: "Array",
    },
    defaultArray: [12, 11, 13, 5, 6, 42, 28, 19],
    ...snippetFor("insertion-sort"),
    generateSteps: (cfg) => generateInsertionSortSteps(cfg?.array || [12, 11, 13, 5, 6, 42, 28, 19]),
  },

  {
    id: "merge-sort",
    name: "Merge Sort",
    category: "sorting",
    shortDescription: "Thuật toán Chia để Trị chia đôi mảng đệ quy rồi gộp hai nửa đã sắp xếp lại với nhau.",
    fullDescription:
      "Merge Sort liên tục chia đôi mảng cho đến khi các đoạn con chỉ còn 1 phần tử (đã được coi là sắp xếp), sau đó gộp (merge) từng cặp đoạn con lại theo thứ tự tăng dần. Thuật toán luôn đảm bảo thời gian O(N log N) trong mọi trường hợp.",
    complexity: {
      best: "O(N log N)",
      average: "O(N log N)",
      worst: "O(N log N)",
      space: "O(N)",
    },
    properties: {
      stable: true,
      inPlace: false,
      dataStructure: "Array",
    },
    defaultArray: [38, 27, 43, 3, 9, 82, 10, 56],
    ...snippetFor("merge-sort"),
    generateSteps: (cfg) => generateMergeSortSteps(cfg?.array || [38, 27, 43, 3, 9, 82, 10, 56]),
  },

  {
    id: "quick-sort",
    name: "Quick Sort",
    category: "sorting",
    shortDescription: "Sắp xếp nhanh bằng cách phân hoạch mảng quanh một phần tử chốt (Pivot) đã chọn.",
    fullDescription:
      "Quick Sort chọn một phần tử làm Pivot (ở đây chọn phần tử cuối). Sau đó phân hoạch mảng sao cho tất cả phần tử nhỏ hơn Pivot nằm bên trái, lớn hơn Pivot nằm bên phải. Tiếp tục đệ quy sắp xếp hai nửa đó.",
    complexity: {
      best: "O(N log N)",
      average: "O(N log N)",
      worst: "O(N²)",
      space: "O(log N)",
    },
    properties: {
      stable: false,
      inPlace: true,
      dataStructure: "Array",
    },
    defaultArray: [40, 20, 60, 10, 50, 30, 80, 70],
    ...snippetFor("quick-sort"),
    generateSteps: (cfg) => generateQuickSortSteps(cfg?.array || [40, 20, 60, 10, 50, 30, 80, 70]),
  },

  {
    id: "heap-sort",
    name: "Heap Sort",
    category: "sorting",
    shortDescription: "Sắp xếp vun đống dựa trên cấu trúc Max-Heap để liên tục trích xuất phần tử cực đại.",
    fullDescription:
      "Heap Sort chuyển đổi mảng thành cấu trúc cây nhị phân Max-Heap. Phần tử lớn nhất luôn nằm ở gốc (arr[0]). Thuật toán hoán đổi gốc với phần tử cuối mảng, giảm kích thước heap và vun lại đống (Heapify) cho đến khi hoàn thành.",
    complexity: {
      best: "O(N log N)",
      average: "O(N log N)",
      worst: "O(N log N)",
      space: "O(1)",
    },
    properties: {
      stable: false,
      inPlace: true,
      dataStructure: "Heap / Binary Tree",
    },
    defaultArray: [25, 45, 15, 65, 35, 75, 5, 55],
    ...snippetFor("heap-sort"),
    generateSteps: (cfg) => generateHeapSortSteps(cfg?.array || [25, 45, 15, 65, 35, 75, 5, 55]),
  },

  // =================== SEARCHING ===================
  {
    id: "linear-search",
    name: "Linear Search",
    category: "searching",
    shortDescription: "Tìm kiếm tuần tự duyệt qua từng phần tử từ đầu đến cuối mảng cho đến khi gặp giá trị cần tìm.",
    fullDescription:
      "Linear Search (tìm kiếm tuyến tính) là giải thuật tìm kiếm trực quan nhất. Thuật toán kiểm tra tuần tự từng phần tử trong danh sách từ trái sang phải cho đến khi tìm thấy phần tử khớp với mục tiêu hoặc hết danh sách.",
    complexity: {
      best: "O(1)",
      average: "O(N)",
      worst: "O(N)",
      space: "O(1)",
    },
    properties: {
      stable: true,
      inPlace: true,
      dataStructure: "Array",
    },
    defaultArray: [18, 42, 7, 33, 91, 56, 24, 68, 12, 80],
    defaultTarget: 56,
    ...snippetFor("linear-search"),
    generateSteps: (cfg) =>
      generateLinearSearchSteps(cfg?.array || [18, 42, 7, 33, 91, 56, 24, 68, 12, 80], cfg?.target ?? 56),
  },

  {
    id: "binary-search",
    name: "Binary Search",
    category: "searching",
    shortDescription: "Tìm kiếm nhị phân trên mảng đã sắp xếp bằng cách chia đôi không gian tìm kiếm ở mỗi bước.",
    fullDescription:
      "Binary Search yêu cầu mảng đầu vào phải được sắp xếp trước. Mỗi bước so sánh phần tử giữa (mid) với target: nếu bằng thì dừng, nếu nhỏ hơn thì tìm tiếp ở nửa phải, nếu lớn hơn thì tìm tiếp ở nửa trái. Giảm một nửa số lượng phần tử sau mỗi phép so sánh.",
    complexity: {
      best: "O(1)",
      average: "O(log N)",
      worst: "O(log N)",
      space: "O(1)",
    },
    properties: {
      stable: true,
      inPlace: true,
      dataStructure: "Sorted Array",
    },
    defaultArray: [11, 23, 34, 45, 56, 67, 78, 89, 92, 99],
    defaultTarget: 67,
    ...snippetFor("binary-search"),
    generateSteps: (cfg) =>
      generateBinarySearchSteps(cfg?.array || [11, 23, 34, 45, 56, 67, 78, 89, 92, 99], cfg?.target ?? 67),
  },

  // =================== GRAPH ===================
  {
    id: "bfs",
    name: "Breadth-First Search (BFS)",
    category: "graph",
    shortDescription: "Thuật toán tìm kiếm theo chiều rộng duyệt đồ thị theo từng tầng sử dụng hàng đợi (Queue).",
    fullDescription:
      "BFS khám phá các đỉnh của đồ thị theo mức khoảng cách (level-order): bắt đầu từ một đỉnh nguồn, thăm tất cả các đỉnh kề trực tiếp trước khi chuyển sang các đỉnh cách xa hơn. Rất hiệu quả để tìm đường đi ngắn nhất trên đồ thị không trọng số.",
    complexity: {
      best: "O(V + E)",
      average: "O(V + E)",
      worst: "O(V + E)",
      space: "O(V)",
    },
    properties: {
      stable: true,
      inPlace: false,
      dataStructure: "Queue + Graph",
    },
    defaultGraph: defaultGraphData,
    ...snippetFor("bfs"),
    generateSteps: (cfg) => generateBFSSteps(cfg?.graph, cfg?.startNode),
  },

  {
    id: "dfs",
    name: "Depth-First Search (DFS)",
    category: "graph",
    shortDescription: "Thuật toán tìm kiếm theo chiều sâu đi sâu vào từng nhánh của đồ thị trước khi quay lui (Backtrack).",
    fullDescription:
      "DFS duyệt đồ thị bằng cách đi theo một nhánh sâu nhất có thể cho đến khi gặp ngõ cụt (hoặc đỉnh đã thăm), sau đó quay lui (backtracking) lại nút cha để tiếp tục khám phá các nhánh chưa khám phá. DFS thường được thực thi bằng đệ quy hoặc ngăn xếp (Call Stack).",
    complexity: {
      best: "O(V + E)",
      average: "O(V + E)",
      worst: "O(V + E)",
      space: "O(V)",
    },
    properties: {
      stable: true,
      inPlace: false,
      dataStructure: "Stack / Recursion + Graph",
    },
    defaultGraph: defaultGraphData,
    ...snippetFor("dfs"),
    generateSteps: (cfg) => generateDFSSteps(cfg?.graph, cfg?.startNode),
  },

  // =================== ARRAY / OTHERS ===================
  {
    id: "two-sum",
    name: "Two Sum",
    category: "array",
    shortDescription: "Bài toán kinh điển: Tìm hai phần tử trong mảng có tổng bằng một giá trị Target cho trước.",
    fullDescription:
      "Thuật toán Two Sum sử dụng Bảng Băm (Hash Map) để lưu trữ các giá trị đã duyệt qua và chỉ số tương ứng của chúng. Với mỗi phần tử x, ta chỉ cần kiểm tra xem (Target - x) đã có trong Hash Map hay chưa trong thời gian O(1).",
    complexity: {
      best: "O(1)",
      average: "O(N)",
      worst: "O(N)",
      space: "O(N)",
    },
    properties: {
      stable: true,
      inPlace: false,
      dataStructure: "Hash Map / Hash Table",
    },
    defaultArray: [2, 7, 11, 15, 3, 9, 14, 8],
    defaultTarget: 26,
    ...snippetFor("two-sum"),
    generateSteps: (cfg) => generateTwoSumSteps(cfg?.array || [2, 7, 11, 15, 3, 9, 14, 8], cfg?.target ?? 26),
  },

  {
    id: "sliding-window",
    name: "Sliding Window Maximum",
    category: "array",
    shortDescription: "Kỹ thuật cửa sổ trượt: Tìm giá trị lớn nhất trong mỗi cửa sổ con kích thước k trượt từ trái sang phải.",
    fullDescription:
      "Kỹ thuật Sliding Window duy trì một cửa sổ có kích thước cố định k và dịch chuyển dần sang phải. Trong mỗi lần dịch chuyển, ta cập nhật trạng thái của cửa sổ mà không cần phải duyệt lại từ đầu toàn bộ các phần tử, tối ưu hóa thời gian tính toán.",
    complexity: {
      best: "O(N)",
      average: "O(N)",
      worst: "O(N)",
      space: "O(k)",
    },
    properties: {
      stable: true,
      inPlace: false,
      dataStructure: "Sliding Window / Deque",
    },
    defaultArray: [12, 45, 23, 67, 34, 89, 21, 56, 78, 30],
    ...snippetFor("sliding-window"),
    generateSteps: (cfg) => generateSlidingWindowSteps(cfg?.array || [12, 45, 23, 67, 34, 89, 21, 56, 78, 30], 3),
  },

  {
    id: "kadane",
    name: "Kadane's Algorithm",
    category: "array",
    shortDescription: "Thuật toán quy hoạch động kinh điển tìm dãy con liên tiếp có tổng lớn nhất trong O(N).",
    fullDescription:
      "Thuật toán Kadane giải quyết bài toán Maximum Subarray Problem trong thời gian tuyến tính O(N). Thuật toán liên tục tính toán xem nên bắt đầu một dãy con mới tại phần tử hiện tại hay tiếp tục kéo dài dãy con từ các phần tử trước đó.",
    complexity: {
      best: "O(N)",
      average: "O(N)",
      worst: "O(N)",
      space: "O(1)",
    },
    properties: {
      stable: true,
      inPlace: true,
      dataStructure: "Dynamic Programming / Array",
    },
    defaultArray: [-2, 1, -3, 4, -1, 2, 1, -5, 4],
    ...snippetFor("kadane"),
    generateSteps: (cfg) => generateKadaneSteps(cfg?.array || [-2, 1, -3, 4, -1, 2, 1, -5, 4]),
  },

  // =================== TREE (CÂY NHỊ PHÂN) ===================
  {
    id: "bst",
    name: "Binary Search Tree (BST)",
    category: "tree",
    shortDescription: "Cây nhị phân tìm kiếm hỗ trợ thao tác Chèn (Insert), Tìm kiếm (Search) và Xóa (Delete) trong O(log N).",
    fullDescription:
      "Binary Search Tree (BST) là cấu trúc dữ liệu cây nhị phân có tính chất: với mọi nút X, tất cả các nút ở cây con trái đều nhỏ hơn X, và tất cả các nút ở cây con phải đều lớn hơn X. Nhờ tính chất này, việc tìm kiếm, chèn và xóa có thể thực hiện trung bình trong O(log N). Khi xóa nút có 2 con, ta thay thế bằng phần tử nhỏ nhất cây con phải (Inorder Successor).",
    complexity: {
      best: "O(1)",
      average: "O(log N)",
      worst: "O(N)",
      space: "O(N)",
    },
    properties: {
      stable: true,
      inPlace: false,
      dataStructure: "Binary Tree / Pointer Node",
    },
    defaultTreeValues: [50, 30, 70, 20, 40, 60, 80],
    ...snippetFor("bst"),
    generateSteps: (cfg) => generateBSTSteps(cfg?.treeValues || [50, 30, 70, 20, 40, 60, 80], cfg),
  },

  {
    id: "avl-tree",
    name: "AVL Tree (Self-Balancing)",
    category: "tree",
    shortDescription: "Cây nhị phân tự cân bằng duy trì hệ số Balance Factor ∈ {-1, 0, 1} bằng 4 phép xoay cây (Rotations).",
    fullDescription:
      "AVL Tree là cây tìm kiếm nhị phân tự cân bằng đầu tiên trên thế giới. Sau mỗi thao tác chèn hoặc xóa, cây tính toán hệ số cân bằng Balance Factor = Height(Left) - Height(Right). Nếu mất cân bằng (|BF| > 1), cây tự động kích hoạt một trong 4 kỹ thuật xoay: Xoay Phải (LL), Xoay Trái (RR), Xoay Kép Trái-Phải (LR), hoặc Xoay Kép Phải-Trái (RL) để đảm bảo chiều cao luôn là O(log N) cho mọi tình huống.",
    complexity: {
      best: "O(1)",
      average: "O(log N)",
      worst: "O(log N)",
      space: "O(N)",
    },
    properties: {
      stable: true,
      inPlace: false,
      dataStructure: "Self-Balancing Binary Tree",
    },
    defaultTreeValues: [10, 20, 30, 40, 50, 25],
    ...snippetFor("avl-tree"),
    generateSteps: (cfg) => generateAVLSteps(cfg?.treeValues || [10, 20, 30, 40, 50, 25], cfg),
  },

  // =================== PATHFINDING (2D GRID) ===================
  {
    id: "dijkstra",
    name: "Dijkstra's Algorithm (Lưới 2D)",
    category: "pathfinding",
    shortDescription: "Tìm đường đi ngắn nhất kinh điển trong mê cung lưới 2D bằng hàng đợi ưu tiên.",
    fullDescription:
      "Thuật toán Dijkstra tìm đường đi ngắn nhất từ một điểm xuất phát duy nhất (Single-source shortest path). Trên mê cung lưới 2D, Dijkstra lan tỏa đồng đều theo mọi hướng (dạng sóng tròn) qua các ô kề cạnh (4 hướng) để luồn lách qua các bức tường chướng ngại vật và luôn đảm bảo tìm được đường đi ngắn nhất đến đích.",
    complexity: {
      best: "O(V + E log V)",
      average: "O(E + V log V)",
      worst: "O(E + V log V)",
      space: "O(V)",
    },
    properties: {
      inPlace: false,
      dataStructure: "Priority Queue (Min-Heap), 2D Grid",
    },
    defaultGrid: {
      rows: DEFAULT_GRID_ROWS,
      cols: DEFAULT_GRID_COLS,
      start: DEFAULT_START,
      end: DEFAULT_END,
      walls: DEFAULT_GRID_WALLS,
    },
    ...snippetFor("dijkstra"),
    generateSteps: (cfg) => generateDijkstraSteps(cfg),
  },

  {
    id: "a-star",
    name: "A* Search Algorithm (Lưới 2D)",
    category: "pathfinding",
    shortDescription: "Thuật toán tìm đường đi tối ưu sử dụng hàm heuristic hướng đích f(n) = g(n) + h(n).",
    fullDescription:
      "A* (A-Star) là phiên bản nâng cấp có định hướng (Informed Search) của Dijkstra. Bằng cách sử dụng hàm ước lượng Heuristic (khoảng cách Manhattan h = |Δr| + |Δc| trên lưới 2D), A* 'kéo' quá trình duyệt trực diện về phía điểm kết thúc End, giúp tiết kiệm số ô cần duyệt vượt trội so với Dijkstra.",
    complexity: {
      best: "O(V)",
      average: "O(E)",
      worst: "O(b^d)",
      space: "O(V)",
    },
    properties: {
      inPlace: false,
      dataStructure: "Priority Queue, Manhattan Heuristic",
    },
    defaultGrid: {
      rows: DEFAULT_GRID_ROWS,
      cols: DEFAULT_GRID_COLS,
      start: DEFAULT_START,
      end: DEFAULT_END,
      walls: DEFAULT_GRID_WALLS,
    },
    ...snippetFor("a-star"),
    generateSteps: (cfg) => generateAStarSteps(cfg),
  },

  // =================== LINKED LIST ===================
  {
    id: "reverse-linked-list",
    name: "Reverse Linked List (Đảo ngược DSLK)",
    category: "linked-list",
    shortDescription: "Thuật toán đảo ngược danh sách liên kết đơn bằng cách đổi chiều con trỏ trong O(N).",
    fullDescription:
      "Đảo ngược danh sách liên kết (LeetCode #206) là bài toán kinh điển kiểm tra khả năng thao tác con trỏ. Thuật toán duy trì 3 con trỏ: prev (node phía trước), curr (node hiện tại), next (node phía sau). Ở mỗi bước, con trỏ next của curr được trỏ ngược về prev, sau đó tịnh tiến về phía trước.",
    complexity: {
      best: "O(N)",
      average: "O(N)",
      worst: "O(N)",
      space: "O(1)",
    },
    properties: {
      inPlace: true,
      dataStructure: "Singly Linked List",
    },
    defaultArray: DEFAULT_LINKED_LIST_VALUES,
    ...snippetFor("reverse-linked-list"),
    generateSteps: (cfg) => generateReverseLinkedListSteps(cfg?.array || DEFAULT_LINKED_LIST_VALUES),
  },

  {
    id: "floyd-cycle",
    name: "Floyd's Cycle Detection (Rùa & Thỏ)",
    category: "linked-list",
    shortDescription: "Thuật toán phát hiện chu trình trong danh sách liên kết với 2 con trỏ Fast & Slow.",
    fullDescription:
      "Thuật toán phát hiện chu trình của Floyd (Tortoise and Hare - LeetCode #141) sử dụng 2 con trỏ chạy với tốc độ khác nhau: Slow (Rùa) bước 1 node mỗi lần, Fast (Thỏ) nhảy 2 node mỗi lần. Nếu danh sách có chu trình kín, Thỏ chắc chắn sẽ đuổi kịp Rùa từ phía sau trong O(N) với bộ nhớ O(1).",
    complexity: {
      best: "O(1)",
      average: "O(N)",
      worst: "O(N)",
      space: "O(1)",
    },
    properties: {
      inPlace: true,
      dataStructure: "Cyclic Linked List",
    },
    ...snippetFor("floyd-cycle"),
    generateSteps: () => generateFloydCycleSteps(),
  },

  // =================== STACK & QUEUE ===================
  {
    id: "valid-parentheses",
    name: "Valid Parentheses (Ngoặc hợp lệ - Stack)",
    category: "stack-queue",
    shortDescription: "Kiểm tra tính hợp lệ của chuỗi các dấu ngoặc đóng mở bằng cấu trúc Ngăn xếp LIFO.",
    fullDescription:
      "Bài toán kiểm tra ngoặc hợp lệ (LeetCode #20) là ứng dụng tiêu biểu nhất của Ngăn xếp (Stack). Duyệt qua từng ký tự: nếu là ngoặc mở ('(', '[', '{') thì ĐẨY (PUSH) vào Stack; nếu là ngoặc đóng (')', ']', '}') thì LẤY (POP) phần tử ở đỉnh Stack ra để so khớp cặp. Nếu rỗng hoặc không khớp -> Không hợp lệ.",
    complexity: {
      best: "O(1)",
      average: "O(N)",
      worst: "O(N)",
      space: "O(N)",
    },
    properties: {
      inPlace: false,
      dataStructure: "Stack (LIFO)",
    },
    ...snippetFor("valid-parentheses"),
    generateSteps: () => generateValidParenthesesSteps(),
  },

  // =================== DYNAMIC PROGRAMMING ===================
  {
    id: "knapsack-01",
    name: "0/1 Knapsack (Balo 0/1)",
    category: "dp",
    shortDescription: "Bài toán cái túi 0/1: Chọn các đồ vật sao cho tổng giá trị lớn nhất mà không vượt quá sức chứa W của Balo bằng Quy hoạch động ma trận 2D.",
    fullDescription:
      "0/1 Knapsack là bài toán kinh điển của Quy hoạch động. Cho N đồ vật, mỗi đồ có trọng lượng w_i và giá trị v_i. Ta cần chọn một tập con các đồ vật để tổng giá trị là lớn nhất và tổng khối lượng không vượt quá W. Bảng dp[i][w] lưu giá trị tối ưu khi chỉ xét i đồ vật đầu tiên với sức chứa balo là w. Công thức: dp[i][w] = max(dp[i-1][w], dp[i-1][w - w_i] + v_i). Cuối cùng thuật toán truy vết ngược để tìm chính xác các đồ vật đã chọn.",
    complexity: {
      best: "O(N × W)",
      average: "O(N × W)",
      worst: "O(N × W)",
      space: "O(N × W)",
    },
    properties: {
      stable: false,
      inPlace: false,
      dataStructure: "2D DP Table / Matrix",
    },
    ...snippetFor("knapsack-01"),
    generateSteps: () => generateKnapsackSteps(),
  },

  // =================== BACKTRACKING ===================
  {
    id: "n-queens",
    name: "N-Queens (Xếp N quân Hậu)",
    category: "backtracking",
    shortDescription: "Bài toán xếp N quân Hậu trên bàn cờ N×N sao cho không có 2 quân Hậu nào khống chế nhau bằng thuật toán Quay lui (Backtracking).",
    fullDescription:
      "N-Queens là bài toán kinh điển mô tả kỹ thuật Quay lui (Backtracking) và vét cạn có tỉa nhánh. Mục tiêu là xếp N quân Hậu lên bàn cờ N×N sao cho không có hai quân Hậu nào cùng hàng, cùng cột hoặc cùng đường chéo. Thuật toán thử đặt quân Hậu lần lượt từ hàng 0 đến hàng N-1. Nếu tại một hàng không tìm thấy ô an toàn (bị chiếu), thuật toán sẽ QUAY LUI (Backtrack) về hàng trước đó để rút quân và thử vị trí tiếp theo.",
    complexity: {
      best: "O(N)",
      average: "O(N!)",
      worst: "O(N!)",
      space: "O(N)",
    },
    properties: {
      stable: false,
      inPlace: true,
      dataStructure: "Chessboard / Array",
    },
    ...snippetFor("n-queens"),
    generateSteps: () => generateNQueensSteps(),
  },

  // =================== STRING & TRIE ===================
  {
    id: "trie",
    name: "Trie (Prefix Tree & Autocomplete)",
    category: "string",
    shortDescription: "Cây tiền tố (Trie) hỗ trợ chèn từ, tra cứu và tự động gợi ý tìm kiếm (Autocomplete) siêu tốc trong thời gian O(L).",
    fullDescription:
      "Trie (còn gọi là Prefix Tree) là cấu trúc dữ liệu cây chuyên dùng để lưu trữ tập hợp các chuỗi ký tự. Mỗi cạnh hoặc node biểu diễn một ký tự. Các từ có cùng tiền tố sẽ dùng chung một nhánh từ gốc, giúp tiết kiệm bộ nhớ và tìm kiếm nhanh chóng trong O(L) với L là độ dài từ. Ứng dụng phổ biến trong tính năng Autocomplete của Google và bộ kiểm tra chính tả.",
    complexity: {
      best: "O(L)",
      average: "O(L)",
      worst: "O(L)",
      space: "O(N × L)",
    },
    properties: {
      stable: false,
      inPlace: false,
      dataStructure: "Prefix Tree",
    },
    ...snippetFor("trie"),
    generateSteps: () => generateTrieSteps(),
  },

  {
    id: "kmp",
    name: "KMP (Knuth-Morris-Pratt)",
    category: "string",
    shortDescription: "Thuật toán tìm kiếm xâu mẫu (Pattern Matching) tuyến tính O(N + M) sử dụng mảng tiền tố LPS để nhảy cóc bỏ qua các ký tự đã so khớp.",
    fullDescription:
      "KMP là một trong những giải thuật xử lý chuỗi kinh điển nhất trong khoa học máy tính. Bằng cách tính toán trước mảng LPS (Longest Prefix Suffix), khi gặp một vị trí không khớp (mismatch), KMP không bao giờ lùi con trỏ của văn bản mà dùng mảng LPS để trượt mẫu tìm kiếm sang vị trí thích hợp tiếp theo.",
    complexity: {
      best: "O(N)",
      average: "O(N + M)",
      worst: "O(N + M)",
      space: "O(M)",
    },
    properties: {
      stable: true,
      inPlace: true,
      dataStructure: "Array / String",
    },
    ...snippetFor("kmp"),
    generateSteps: () => generateKMPSteps(),
  },

  // =================== GRAPH ADVANCED ===================
  {
    id: "kruskal-dsu",
    name: "Kruskal's MST (Cây khung DSU)",
    category: "graph",
    shortDescription: "Tìm Cây Khung Nhỏ Nhất (MST) kết nối toàn bộ đồ thị với chi phí tối thiểu bằng giải thuật Kruskal và cấu trúc dữ liệu Disjoint Set Union (DSU).",
    fullDescription:
      "Thuật toán Kruskal sắp xếp toàn bộ cạnh theo trọng số tăng dần, sau đó lần lượt xét từng cạnh và dùng cấu trúc tập hợp rời rạc (DSU) với phép Find và Union để kiểm tra xem cạnh đó có tạo chu trình kín hay không. Nếu an toàn, cạnh được nạp vào MST cho đến khi đủ V-1 cạnh.",
    complexity: {
      best: "O(E log E)",
      average: "O(E log E)",
      worst: "O(E log E)",
      space: "O(V + E)",
    },
    properties: {
      stable: false,
      inPlace: false,
      dataStructure: "Graph & Disjoint Set",
    },
    ...snippetFor("kruskal-dsu"),
    defaultGraph: DEFAULT_KRUSKAL_GRAPH,
    generateSteps: (cfg) => generateKruskalSteps(cfg?.graph),
  },

  {
    id: "topological-sort",
    name: "Topological Sort (Thuật toán Kahn)",
    category: "graph",
    shortDescription: "Sắp xếp các đỉnh của đồ thị có hướng không chu trình (DAG) theo thứ tự tuyến tính hợp lệ (bài toán Course Schedule / Build Dependencies).",
    fullDescription:
      "Topological Sort dùng thuật toán Kahn dựa trên Bán bậc vào (In-Degree). Hàng đợi lưu các đỉnh có bán bậc vào bằng 0 (không phụ thuộc vào môn nào). Mỗi lượt lấy một đỉnh ra khỏi hàng đợi và giảm bán bậc vào của các đỉnh kề. Nếu tất cả đỉnh được xếp, đồ thị là DAG hợp lệ; nếu còn sót, phát hiện có chu trình phụ thuộc lẫn nhau.",
    complexity: {
      best: "O(V + E)",
      average: "O(V + E)",
      worst: "O(V + E)",
      space: "O(V)",
    },
    properties: {
      stable: true,
      inPlace: false,
      dataStructure: "Directed Acyclic Graph (DAG)",
    },
    ...snippetFor("topological-sort"),
    defaultGraph: DEFAULT_DAG_GRAPH,
    generateSteps: (cfg) => generateTopologicalSortSteps(cfg?.graph),
  },

  // =================== TREE ADVANCED ===================
  {
    id: "segment-tree",
    name: "Segment Tree (Cây Phân Đoạn)",
    category: "tree",
    shortDescription: "Cấu trúc cây nhị phân lưu trữ thông tin đoạn [L, R], hỗ trợ truy vấn tổng đoạn (Range Sum) và cập nhật điểm (Point Update) đều trong O(log N).",
    fullDescription:
      "Segment Tree là cấu trúc dữ liệu nâng cao quan trọng bậc nhất trong lập trình thi đấu CP. Mỗi node quản lý một khoảng chỉ số [L, R] và tổng của nó. Mọi truy vấn đoạn bất kỳ đều chỉ cần duyệt qua tối đa 4 node ở mỗi tầng, mang lại độ phức tạp O(log N) cho cả thao tác truy vấn và cập nhật giá trị.",
    complexity: {
      best: "O(log N)",
      average: "O(log N)",
      worst: "O(log N)",
      space: "O(4N)",
    },
    properties: {
      stable: false,
      inPlace: false,
      dataStructure: "Binary Segment Tree",
    },
    ...snippetFor("segment-tree"),
    generateSteps: () => generateSegmentTreeSteps(),
  },

  // =================== DYNAMIC PROGRAMMING ADVANCED ===================
  {
    id: "lcs",
    name: "Longest Common Subsequence (LCS)",
    category: "dp",
    shortDescription: "Tìm độ dài và chuỗi con chung dài nhất giữa hai xâu bằng Quy hoạch động ma trận 2D và truy vết ngược (thuật toán cốt lõi của Git Diff).",
    fullDescription:
      "LCS là bài toán quy hoạch động cổ điển: dp[i][j] lưu độ dài chuỗi con chung dài nhất của tiền tố xâu 1 độ dài i và tiền tố xâu 2 độ dài j. Nếu hai ký tự trùng nhau, giá trị tăng lên 1 từ đường chéo dp[i-1][j-1]; nếu khác nhau, lấy giá trị max giữa ô trên và ô trái. Sau đó, thuật toán truy vết ngược từ ô cuối để xuất chuỗi con chung.",
    complexity: {
      best: "O(M × N)",
      average: "O(M × N)",
      worst: "O(M × N)",
      space: "O(M × N)",
    },
    properties: {
      stable: true,
      inPlace: false,
      dataStructure: "2D DP Table",
    },
    ...snippetFor("lcs"),
    generateSteps: () => generateLCSSteps(),
  },

  // =================== GREEDY ===================
  {
    id: "greedy-interval-scheduling",
    name: "Interval Scheduling (Tham lam)",
    category: "greedy",
    shortDescription: "Thuật toán chọn tập khoảng thời gian không giao nhau lớn nhất bằng chiến lược tham lam (Earliest Deadline First).",
    fullDescription:
      "Bài toán lập lịch khoảng thời gian (Interval Scheduling / Activity Selection) tìm tập hợp lớn nhất các công việc không trùng nhau. Chiến lược tối ưu là sắp xếp các công việc tăng dần theo thời điểm kết thúc (Finish Time) và luôn tham lam chọn công việc kết thúc sớm nhất còn khả dụng.",
    complexity: {
      best: "O(N log N)",
      average: "O(N log N)",
      worst: "O(N log N)",
      space: "O(N)",
    },
    properties: {
      dataStructure: "Interval Array",
    },
    ...snippetFor("greedy-interval-scheduling"),
    generateSteps: () => generateIntervalSchedulingSteps(),
  },

  // =================== HASH TABLE ===================
  {
    id: "hash-table",
    name: "Bảng Băm (Hash Table Chaining)",
    category: "hash-table",
    shortDescription: "Cấu trúc dữ liệu ánh xạ khoá tới vị trí bucket bằng hàm băm và giải quyết xung đột bằng danh sách liên kết.",
    fullDescription:
      "Bảng băm (Hash Table) sử dụng hàm băm (h(k) = k mod M) để tính chỉ số bucket cho mỗi khoá. Khi xảy ra xung đột (collision) — hai khoá khác nhau ra cùng một bucket index — phương pháp Separate Chaining giải quyết bằng cách liên kết các phần tử thành một danh sách liên kết tại bucket đó.",
    complexity: {
      best: "O(1)",
      average: "O(1)",
      worst: "O(N)",
      space: "O(N)",
    },
    properties: {
      dataStructure: "Hash Table / Linked List",
    },
    ...snippetFor("hash-table"),
    generateSteps: () => generateHashTableSteps(),
  },

  // =================== HEAP ===================
  {
    id: "min-heap",
    name: "Thao Tác Min Heap (Sift Up / Down)",
    category: "heap",
    shortDescription: "Cây nhị phân hoàn chỉnh duy trì tính chất min-heap: nút cha luôn nhỏ hơn hoặc bằng các nút con.",
    fullDescription:
      "Min Heap là cây nhị phân hoàn chỉnh được biểu diễn gọn gàng dưới dạng mảng 1D (với nút cha tại i có con trái tại 2i+1, con phải tại 2i+2). Thao tác chèn (Push) thêm phần tử vào cuối và đẩy ngược lên (Sift Up). Thao tác lấy phần tử nhỏ nhất (Extract Min) đưa phần tử cuối lên gốc và sàng xuống (Sift Down).",
    complexity: {
      best: "O(1)",
      average: "O(log N)",
      worst: "O(log N)",
      space: "O(N)",
    },
    properties: {
      dataStructure: "Binary Heap (1D Array)",
    },
    ...snippetFor("min-heap"),
    generateSteps: () => generateMinHeapSteps(),
  },

  // =================== NEW CORE CURRICULUM ALGORITHMS ===================
  {
    id: "linear-ops",
    name: "Thao tác Stack & Queue (LIFO / FIFO)",
    category: "stack-queue",
    shortDescription: "Minh họa trực tiếp sự khác biệt giữa Ngăn xếp LIFO (Push/Pop) và Hàng đợi FIFO (Enqueue/Dequeue) với độ phức tạp O(1).",
    fullDescription:
      "Stack (Ngăn xếp) tuân theo quy tắc Vào sau Ra trước (LIFO) và Queue (Hàng đợi) tuân theo quy tắc Vào trước Ra trước (FIFO). Đây là hai kiểu dữ liệu trừu tượng nền tảng đứng sau lời gọi hàm (Call Stack), duyệt đồ thị (DFS/BFS) và hàng đợi tác vụ.",
    complexity: {
      best: "O(1)",
      average: "O(1)",
      worst: "O(1)",
      space: "O(N)",
    },
    properties: {
      dataStructure: "Stack & Queue",
    },
    ...snippetFor("linear-ops"),
    generateSteps: () => generateLinearOpsSteps(),
  },
  {
    id: "counting-sort",
    name: "Counting Sort",
    category: "sorting",
    shortDescription: "Thuật toán sắp xếp không dùng phép so sánh, đếm tần suất xuất hiện để đạt độ phức tạp tuyến tính O(N + K).",
    fullDescription:
      "Khác với Merge Sort hay Quick Sort bị chặn bởi giới hạn dưới O(N log N) của sắp xếp so sánh, Counting Sort đếm số lần xuất hiện của mỗi giá trị nguyên trong miền [0..K] rồi điền trực tiếp kết quả về mảng trong O(N + K).",
    complexity: {
      best: "O(N + K)",
      average: "O(N + K)",
      worst: "O(N + K)",
      space: "O(N + K)",
    },
    properties: {
      stable: true,
      inPlace: false,
      dataStructure: "Array + Count Array",
    },
    defaultArray: [4, 2, 2, 8, 3, 3, 1, 7],
    ...snippetFor("counting-sort"),
    generateSteps: (config) => generateCountingSortSteps(config?.array || [4, 2, 2, 8, 3, 3, 1, 7]),
  },
  {
    id: "hash-open-addressing",
    name: "Bảng Băm — Open Addressing (Linear Probing)",
    category: "hash-table",
    shortDescription: "Giải quyết xung đột ngay bên trong mảng bảng băm bằng cách dò tuyến tính sang các ô trống kế tiếp.",
    fullDescription:
      "Thay vì tạo danh sách liên kết ở mỗi bucket như Separate Chaining, phương pháp Open Addressing (Linear Probing) lưu mọi phần tử trực tiếp trong mảng kích thước M. Khi xảy ra xung đột tại h(k), thuật toán dò lần lượt (h(k) + 1) mod M, (h(k) + 2) mod M cho đến khi gặp ô trống.",
    complexity: {
      best: "O(1)",
      average: "O(1)",
      worst: "O(N)",
      space: "O(M)",
    },
    properties: {
      dataStructure: "Flat Array Hash Table",
    },
    ...snippetFor("hash-open-addressing"),
    generateSteps: () => generateHashOpenAddressingSteps(),
  },
  {
    id: "tree-traversals",
    name: "Duyệt Cây Nhị Phân (Tree Traversals)",
    category: "tree",
    shortDescription: "4 phép duyệt kinh điển trên cây nhị phân: In-Order, Pre-Order, Post-Order (DFS) và Level-Order (BFS).",
    fullDescription:
      "Duyệt cây nhị phân là nền tảng để xử lý mọi bài toán trên cây. Duyệt theo chiều sâu gồm Pre-order (Nút-Trái-Phải), In-order (Trái-Nút-Phải — cho dãy tăng dần trên BST), Post-order (Trái-Phải-Nút); còn duyệt theo chiều rộng Level-order sử dụng Queue để đi từng tầng.",
    complexity: {
      best: "O(N)",
      average: "O(N)",
      worst: "O(N)",
      space: "O(H)",
    },
    properties: {
      dataStructure: "Binary Tree",
    },
    defaultTreeValues: [50, 30, 70, 20, 40, 60, 80],
    ...snippetFor("tree-traversals"),
    generateSteps: (config) => generateTreeTraversalSteps(config?.treeValues || [50, 30, 70, 20, 40, 60, 80]),
  },
  {
    id: "bellman-ford",
    name: "Bellman-Ford Shortest Path",
    category: "graph",
    shortDescription: "Tìm đường đi ngắn nhất từ 1 đỉnh trên đồ thị có cả cạnh trọng số ÂM và phát hiện chu trình âm.",
    fullDescription:
      "Không giống Dijkstra vốn thất bại khi gặp cạnh âm, Bellman-Ford thực hiện V - 1 lượt nới lỏng (Relaxation) qua tất cả E cạnh. Nhờ đó thuật toán xử lý chính xác trọng số âm và dùng thêm lượt thứ V để phát hiện chu trình âm (Negative Cycle).",
    complexity: {
      best: "O(E)",
      average: "O(V · E)",
      worst: "O(V · E)",
      space: "O(V)",
    },
    properties: {
      dataStructure: "Weighted Directed Graph",
    },
    defaultGraph: defaultBellmanFordGraph,
    ...snippetFor("bellman-ford"),
    generateSteps: (config) => generateBellmanFordSteps(config?.graph, config?.startNode),
  },
  {
    id: "dp-1d",
    name: "Quy hoạch động 1D (Climbing Stairs)",
    category: "dp",
    shortDescription: "Bài học nhập môn Quy hoạch động: tối ưu từ đệ quy mũ O(2^N) xuống tuyến tính O(N) bằng bảng 1 chiều.",
    fullDescription:
      "Climbing Stairs (Leo cầu thang) là bài toán kinh điển nhất để hiểu bản chất Quy hoạch động (Dynamic Programming): chia nhỏ bài toán thành các bài toán con gối nhau (dp[i] = dp[i-1] + dp[i-2]) và lưu lại kết quả thay vì tính lặp đi lặp lại.",
    complexity: {
      best: "O(N)",
      average: "O(N)",
      worst: "O(N)",
      space: "O(N) → O(1)",
    },
    properties: {
      dataStructure: "1D DP Array",
    },
    ...snippetFor("dp-1d"),
    generateSteps: () => generateDp1DSteps(8),
  },
];

export const CATEGORIES: { id: AlgorithmCategory | "all"; name: string; count: number }[] = [
  { id: "all", name: "Tất cả", count: ALGORITHMS.length },
  { id: "sorting", name: "Sorting (Sắp xếp)", count: ALGORITHMS.filter((a) => a.category === "sorting").length },
  { id: "searching", name: "Searching (Tìm kiếm)", count: ALGORITHMS.filter((a) => a.category === "searching").length },
  { id: "graph", name: "Graph (Đồ thị)", count: ALGORITHMS.filter((a) => a.category === "graph").length },
  { id: "array", name: "Array & Window", count: ALGORITHMS.filter((a) => a.category === "array").length },
  { id: "tree", name: "Tree (Cây BST, AVL, Segment)", count: ALGORITHMS.filter((a) => a.category === "tree").length },
  { id: "string", name: "String & Trie (Chuỗi)", count: ALGORITHMS.filter((a) => a.category === "string").length },
  { id: "pathfinding", name: "Pathfinding (Mê cung 2D)", count: ALGORITHMS.filter((a) => a.category === "pathfinding").length },
  { id: "linked-list", name: "Linked List (DS Liên kết)", count: ALGORITHMS.filter((a) => a.category === "linked-list").length },
  { id: "stack-queue", name: "Stack & Queue", count: ALGORITHMS.filter((a) => a.category === "stack-queue").length },
  { id: "hash-table", name: "Hash Table (Bảng băm)", count: ALGORITHMS.filter((a) => a.category === "hash-table").length },
  { id: "heap", name: "Heap (Đống nhị phân)", count: ALGORITHMS.filter((a) => a.category === "heap").length },
  { id: "greedy", name: "Greedy (Thuật toán tham lam)", count: ALGORITHMS.filter((a) => a.category === "greedy").length },
  { id: "dp", name: "Quy hoạch động (DP)", count: ALGORITHMS.filter((a) => a.category === "dp").length },
  { id: "backtracking", name: "Quay lui (Backtracking)", count: ALGORITHMS.filter((a) => a.category === "backtracking").length },
];

export function getAlgorithmById(id: string): Algorithm | undefined {
  return ALGORITHMS.find((alg) => alg.id === id);
}

export function getAlgorithmsByCategory(category: AlgorithmCategory | "all"): Algorithm[] {
  if (category === "all") return ALGORITHMS;
  return ALGORITHMS.filter((alg) => alg.category === category);
}
