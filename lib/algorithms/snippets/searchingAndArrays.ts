import type { MarkedCode } from "./markers";

export const SEARCHING_AND_ARRAYS: Record<string, MarkedCode> = {
  "linear-search": {
    java: `int linearSearch(int[] arr, int target) { //@1
    for (int i = 0; i < arr.length; i++) {
        if (arr[i] == target) { //@3
            return i; // Tìm thấy tại index i //@4
        }
    }
    return -1; // Không tìm thấy //@7
}`,
    cpp: `int linearSearch(const vector<int>& arr, int target) { //@1
    for (int i = 0; i < arr.size(); i++) {
        if (arr[i] == target) { //@3
            return i; // Tìm thấy tại index i //@4
        }
    }
    return -1; // Không tìm thấy //@7
}`,
    python: `def linear_search(arr, target): #@1
    for i, val in enumerate(arr):
        if val == target: #@3
            return i  # Tim thay #@4
    return -1 #@7`,
    typescript: `function linearSearch(arr: number[], target: number): number { //@1
  for (let i = 0; i < arr.length; i++) {
    if (arr[i] === target) return i; //@3,4
  }
  return -1; //@7
}`,
  },
  "binary-search": {
    java: `int binarySearch(int[] arr, int target) { //@1
    int left = 0, right = arr.length - 1;
    while (left <= right) {
        int mid = left + (right - left) / 2; //@4
        if (arr[mid] == target) return mid; //@6
        else if (arr[mid] < target) left = mid + 1; //@8
        else right = mid - 1; //@10
    }
    return -1; //@12
}`,
    cpp: `int binarySearch(const vector<int>& arr, int target) { //@1
    int left = 0, right = arr.size() - 1;
    while (left <= right) {
        int mid = left + (right - left) / 2; //@4
        if (arr[mid] == target) return mid; //@6
        else if (arr[mid] < target) left = mid + 1; //@8
        else right = mid - 1; //@10
    }
    return -1; //@12
}`,
    python: `def binary_search(arr, target): #@1
    left, right = 0, len(arr) - 1
    while left <= right:
        mid = (left + right) // 2 #@4
        if arr[mid] == target:
            return mid #@6
        elif arr[mid] < target:
            left = mid + 1 #@8
        else:
            right = mid - 1 #@10
    return -1 #@12`,
    typescript: `function binarySearch(arr: number[], target: number): number { //@1
  let left = 0, right = arr.length - 1;
  while (left <= right) {
    const mid = Math.floor((left + right) / 2); //@4
    if (arr[mid] === target) return mid; //@6
    if (arr[mid] < target) left = mid + 1; //@8
    else right = mid - 1; //@10
  }
  return -1; //@12
}`,
  },
  "two-sum": {
    java: `int[] twoSum(int[] nums, int target) {
    Map<Integer, Integer> map = new HashMap<>(); //@1
    for (int i = 0; i < nums.length; i++) {
        int complement = target - nums[i]; //@3
        if (map.containsKey(complement)) {
            return new int[] {map.get(complement), i}; //@5
        }
        map.put(nums[i], i); //@8
    }
    return new int[0]; //@10
}`,
    cpp: `vector<int> twoSum(vector<int>& nums, int target) {
    unordered_map<int, int> mp; //@1
    for (int i = 0; i < nums.size(); i++) {
        int complement = target - nums[i]; //@3
        if (mp.find(complement) != mp.end()) {
            return {mp[complement], i}; //@5
        }
        mp[nums[i]] = i; //@8
    }
    return {}; //@10
}`,
    python: `def two_sum(nums, target):
    seen = {} #@1
    for i, num in enumerate(nums):
        complement = target - num #@3
        if complement in seen:
            return [seen[complement], i] #@5
        seen[num] = i #@8
    return [] #@10`,
    typescript: `function twoSum(nums: number[], target: number): number[] {
  const map = new Map<number, number>(); //@1
  for (let i = 0; i < nums.length; i++) {
    const comp = target - nums[i]; //@3
    if (map.has(comp)) return [map.get(comp)!, i]; //@5
    map.set(nums[i], i); //@8
  }
  return []; //@10
}`,
  },
  "sliding-window": {
    java: `int[] maxSlidingWindow(int[] nums, int k) { //@1
    int[] result = new int[nums.length - k + 1];
    Deque<Integer> dq = new ArrayDeque<>(); // Lưu index, giá trị giảm dần
    for (int i = 0; i < nums.length; i++) {
        if (!dq.isEmpty() && dq.peekFirst() == i - k) dq.pollFirst();
        while (!dq.isEmpty() && nums[dq.peekLast()] < nums[i]) dq.pollLast(); //@3
        dq.offerLast(i);
        if (i >= k - 1) result[i - k + 1] = nums[dq.peekFirst()]; //@6
    }
    return result; //@8
}`,
    cpp: `vector<int> maxSlidingWindow(vector<int>& nums, int k) { //@1
    vector<int> result;
    deque<int> dq;
    for (int i = 0; i < nums.size(); i++) {
        if (!dq.empty() && dq.front() == i - k) dq.pop_front();
        while (!dq.empty() && nums[dq.back()] < nums[i]) dq.pop_back(); //@3
        dq.push_back(i);
        if (i >= k - 1) result.push_back(nums[dq.front()]); //@6
    }
    return result; //@8
}`,
    python: `from collections import deque

def max_sliding_window(nums, k): #@1
    dq = deque()
    res = []
    for i, num in enumerate(nums):
        if dq and dq[0] == i - k:
            dq.popleft()
        while dq and nums[dq[-1]] < num: #@3
            dq.pop()
        dq.append(i)
        if i >= k - 1:
            res.append(nums[dq[0]]) #@6
    return res #@8`,
    typescript: `function maxSlidingWindow(nums: number[], k: number): number[] { //@1
  const result: number[] = [];
  const dq: number[] = []; // Lưu index, giá trị giảm dần
  for (let i = 0; i < nums.length; i++) {
    if (dq.length && dq[0] === i - k) dq.shift();
    while (dq.length && nums[dq[dq.length - 1]] < nums[i]) dq.pop(); //@3
    dq.push(i);
    if (i >= k - 1) result.push(nums[dq[0]]); //@6
  }
  return result; //@8
}`,
  },
  "kadane": {
    java: `int maxSubArray(int[] nums) {
    int maxSoFar = nums[0], currentMax = nums[0]; //@1
    for (int i = 1; i < nums.length; i++) {
        currentMax = Math.max(nums[i], currentMax + nums[i]); //@4
        maxSoFar = Math.max(maxSoFar, currentMax); //@6
    }
    return maxSoFar; //@8
}`,
    cpp: `int maxSubArray(vector<int>& nums) {
    int maxSoFar = nums[0], currentMax = nums[0]; //@1
    for (size_t i = 1; i < nums.size(); i++) {
        currentMax = max(nums[i], currentMax + nums[i]); //@4
        maxSoFar = max(maxSoFar, currentMax); //@6
    }
    return maxSoFar; //@8
}`,
    python: `def max_sub_array(nums):
    max_so_far = current_max = nums[0] #@1
    for x in nums[1:]:
        current_max = max(x, current_max + x) #@4
        max_so_far = max(max_so_far, current_max) #@6
    return max_so_far #@8`,
    typescript: `function maxSubArray(nums: number[]): number {
  let maxSoFar = nums[0], currentMax = nums[0]; //@1
  for (let i = 1; i < nums.length; i++) {
    currentMax = Math.max(nums[i], currentMax + nums[i]); //@4
    maxSoFar = Math.max(maxSoFar, currentMax); //@6
  }
  return maxSoFar; //@8
}`,
  },
  "hash-table": {
    java: `class HashTable {
    record Entry(int key, String value) {}
    private final List<LinkedList<Entry>> table = new ArrayList<>();

    HashTable(int size) {
        for (int i = 0; i < size; i++) table.add(new LinkedList<>()); //@1
    }
    int hash(int key) { return Math.floorMod(key, table.size()); } //@2

    void insert(int key, String value) {
        LinkedList<Entry> bucket = table.get(hash(key));
        bucket.removeIf(e -> e.key() == key); // Khóa đã có thì ghi đè
        bucket.add(new Entry(key, value)); //@3,4
    }
    String get(int key) {
        for (Entry e : table.get(hash(key))) //@5
            if (e.key() == key) return e.value();
        return null;
    }
}`,
    cpp: `class HashTable {
    int size;
    vector<list<pair<int, string>>> table;
public:
    HashTable(int s = 7) : size(s), table(s) {} //@1
    int hashFunc(int key) { return key % size; } //@2
    void insert(int key, string val) {
        int idx = hashFunc(key);
        for (auto& p : table[idx]) {
            if (p.first == key) { p.second = val; return; }
        }
        table[idx].push_back({key, val}); //@3,4
    }
    string get(int key) {
        for (auto& p : table[hashFunc(key)]) //@5
            if (p.first == key) return p.second;
        return "";
    }
};`,
    python: `class HashTable:
    def __init__(self, size=7):
        self.size = size
        self.table = [[] for _ in range(size)] #@1

    def _hash(self, key):
        return key % self.size #@2

    def insert(self, key, value):
        idx = self._hash(key)
        for i, (k, v) in enumerate(self.table[idx]):
            if k == key:
                self.table[idx][i] = (key, value)
                return
        self.table[idx].append((key, value)) #@3,4

    def get(self, key):
        for k, v in self.table[self._hash(key)]: #@5
            if k == key:
                return v
        return None`,
    typescript: `class HashTable {
  private table: { key: number; value: string }[][];
  constructor(size = 7) {
    this.table = Array.from({ length: size }, () => []); //@1
  }
  private hash(key: number) { return Math.abs(key) % this.table.length; } //@2
  insert(key: number, value: string) {
    const bucket = this.table[this.hash(key)];
    const existing = bucket.find((item) => item.key === key);
    if (existing) existing.value = value;
    else bucket.push({ key, value }); //@3,4
  }
  get(key: number) {
    return this.table[this.hash(key)].find((item) => item.key === key)?.value; //@5
  }
}`,
  },
  "hash-open-addressing": {
    java: `class LinearProbingHashTable {
    private final Integer[] slots;

    LinearProbingHashTable(int size) { slots = new Integer[size]; } //@1

    void insert(int key) {
        int idx = key % slots.length; //@2
        while (slots[idx] != null && slots[idx] != key) //@6
            idx = (idx + 1) % slots.length; //@4
        slots[idx] = key; //@5
    }
}`,
    cpp: `class LinearProbingHashTable {
    int m;
    vector<int> slots;
public:
    LinearProbingHashTable(int size = 7) : m(size), slots(size, -1) {} //@1
    void insert(int key) {
        int idx = key % m; //@2
        while (slots[idx] != -1 && slots[idx] != key) //@6
            idx = (idx + 1) % m; //@4
        slots[idx] = key; //@5
    }
};`,
    python: `class LinearProbingHashTable:
    def __init__(self, m=7):
        self.m = m
        self.keys = [None] * m #@1

    def insert(self, key):
        idx = key % self.m #@2
        while self.keys[idx] is not None: #@6
            if self.keys[idx] == key: return
            idx = (idx + 1) % self.m #@4
        self.keys[idx] = key #@5`,
    typescript: `class LinearProbingHashTable {
  private slots: (number | null)[];
  constructor(private m = 7) {
    this.slots = Array(m).fill(null); //@1
  }
  insert(key: number) {
    let idx = key % this.m; //@2
    while (this.slots[idx] !== null && this.slots[idx] !== key) { //@6
      idx = (idx + 1) % this.m; //@4
    }
    this.slots[idx] = key; //@5
  }
}`,
  },
};
