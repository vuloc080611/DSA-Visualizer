import type { MarkedCode } from "./markers";

export const SORTING: Record<string, MarkedCode> = {
  "bubble-sort": {
    java: `void bubbleSort(int[] arr) { //@1
    int n = arr.length;
    for (int i = 0; i < n - 1; i++) {
        boolean swapped = false;
        for (int j = 0; j < n - i - 1; j++) {
            if (arr[j] > arr[j + 1]) { //@4
                int tmp = arr[j]; arr[j] = arr[j + 1]; arr[j + 1] = tmp; //@5
                swapped = true;
            }
        }
        if (!swapped) break; //@8,9
    }
}`,
    cpp: `void bubbleSort(vector<int>& arr) { //@1
    int n = arr.size();
    for (int i = 0; i < n - 1; i++) {
        bool swapped = false;
        for (int j = 0; j < n - i - 1; j++) {
            if (arr[j] > arr[j + 1]) { //@4
                swap(arr[j], arr[j + 1]); //@5
                swapped = true;
            }
        }
        if (!swapped) break; //@8,9
    }
}`,
    python: `def bubble_sort(arr): #@1
    n = len(arr)
    for i in range(n - 1):
        swapped = False
        for j in range(n - i - 1):
            if arr[j] > arr[j + 1]: #@4
                arr[j], arr[j + 1] = arr[j + 1], arr[j] #@5
                swapped = True
        if not swapped: #@8
            break #@9
    return arr #@10`,
    typescript: `function bubbleSort(arr: number[]): number[] { //@1
  const n = arr.length;
  for (let i = 0; i < n - 1; i++) {
    let swapped = false;
    for (let j = 0; j < n - i - 1; j++) {
      if (arr[j] > arr[j + 1]) { //@4
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]]; //@5
        swapped = true;
      }
    }
    if (!swapped) break; //@8,9
  }
  return arr; //@10
}`,
  },
  "selection-sort": {
    java: `void selectionSort(int[] arr) { //@1
    int n = arr.length;
    for (int i = 0; i < n - 1; i++) { //@9
        int minIdx = i; //@3
        for (int j = i + 1; j < n; j++) {
            if (arr[j] < arr[minIdx]) { //@5
                minIdx = j; //@6
            }
        }
        int tmp = arr[i]; arr[i] = arr[minIdx]; arr[minIdx] = tmp; //@8
    }
}`,
    cpp: `void selectionSort(vector<int>& arr) { //@1
    int n = arr.size();
    for (int i = 0; i < n - 1; i++) { //@9
        int minIdx = i; //@3
        for (int j = i + 1; j < n; j++) {
            if (arr[j] < arr[minIdx]) { //@5
                minIdx = j; //@6
            }
        }
        if (minIdx != i) swap(arr[i], arr[minIdx]); //@8
    }
}`,
    python: `def selection_sort(arr): #@1
    n = len(arr)
    for i in range(n - 1): #@9
        min_idx = i #@3
        for j in range(i + 1, n):
            if arr[j] < arr[min_idx]: #@5
                min_idx = j #@6
        if min_idx != i:
            arr[i], arr[min_idx] = arr[min_idx], arr[i] #@8
    return arr #@10`,
    typescript: `function selectionSort(arr: number[]): number[] { //@1
  const n = arr.length;
  for (let i = 0; i < n - 1; i++) { //@9
    let minIdx = i; //@3
    for (let j = i + 1; j < n; j++) {
      if (arr[j] < arr[minIdx]) minIdx = j; //@5,6
    }
    if (minIdx !== i) [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]]; //@8
  }
  return arr; //@10
}`,
  },
  "insertion-sort": {
    java: `void insertionSort(int[] arr) { //@1
    int n = arr.length;
    for (int i = 1; i < n; i++) {
        int key = arr[i]; //@3
        int j = i - 1;
        while (j >= 0 && arr[j] > key) { //@5
            arr[j + 1] = arr[j]; //@6
            j--;
        }
        arr[j + 1] = key; //@8
    }
}`,
    cpp: `void insertionSort(vector<int>& arr) { //@1
    int n = arr.size();
    for (int i = 1; i < n; i++) {
        int key = arr[i]; //@3
        int j = i - 1;
        while (j >= 0 && arr[j] > key) { //@5
            arr[j + 1] = arr[j]; //@6
            j--;
        }
        arr[j + 1] = key; //@8
    }
}`,
    python: `def insertion_sort(arr): #@1
    for i in range(1, len(arr)):
        key = arr[i] #@3
        j = i - 1
        while j >= 0 and arr[j] > key: #@5
            arr[j + 1] = arr[j] #@6
            j -= 1
        arr[j + 1] = key #@8
    return arr #@10`,
    typescript: `function insertionSort(arr: number[]): number[] { //@1
  for (let i = 1; i < arr.length; i++) {
    const key = arr[i]; //@3
    let j = i - 1;
    while (j >= 0 && arr[j] > key) { //@5
      arr[j + 1] = arr[j]; //@6
      j--;
    }
    arr[j + 1] = key; //@8
  }
  return arr; //@10
}`,
  },
  "merge-sort": {
    java: `void merge(int[] arr, int l, int m, int r) {
    int[] left = Arrays.copyOfRange(arr, l, m + 1);
    int[] right = Arrays.copyOfRange(arr, m + 1, r + 1);
    int i = 0, j = 0, k = l;
    while (i < left.length && j < right.length) {
        if (left[i] <= right[j]) arr[k++] = left[i++]; //@8,10
        else arr[k++] = right[j++];
    }
    while (i < left.length) arr[k++] = left[i++]; //@12
    while (j < right.length) arr[k++] = right[j++]; //@14
}

void mergeSort(int[] arr, int l, int r) { //@1
    if (l >= r) return;
    int m = l + (r - l) / 2; //@3
    mergeSort(arr, l, m);
    mergeSort(arr, m + 1, r);
    merge(arr, l, m, r); //@6,15
}`,
    cpp: `void merge(vector<int>& arr, int l, int m, int r) {
    vector<int> left(arr.begin() + l, arr.begin() + m + 1);
    vector<int> right(arr.begin() + m + 1, arr.begin() + r + 1);
    int i = 0, j = 0, k = l;
    while (i < left.size() && j < right.size()) {
        if (left[i] <= right[j]) arr[k++] = left[i++]; //@8,10
        else arr[k++] = right[j++];
    }
    while (i < left.size()) arr[k++] = left[i++]; //@12
    while (j < right.size()) arr[k++] = right[j++]; //@14
}

void mergeSort(vector<int>& arr, int l, int r) { //@1
    if (l >= r) return;
    int m = l + (r - l) / 2; //@3
    mergeSort(arr, l, m);
    mergeSort(arr, m + 1, r);
    merge(arr, l, m, r); //@6,15
}`,
    python: `def merge_sort(arr): #@1
    if len(arr) <= 1:
        return arr
    mid = len(arr) // 2 #@3
    left = merge_sort(arr[:mid])
    right = merge_sort(arr[mid:])
    return merge(left, right) #@6

def merge(left, right):
    res = []
    i = j = 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]: #@8,10
            res.append(left[i]); i += 1
        else:
            res.append(right[j]); j += 1
    res.extend(left[i:]) #@12
    res.extend(right[j:]) #@14
    return res #@15`,
    typescript: `function mergeSort(arr: number[]): number[] { //@1
  if (arr.length <= 1) return arr;
  const mid = Math.floor(arr.length / 2); //@3
  const left = mergeSort(arr.slice(0, mid));
  const right = mergeSort(arr.slice(mid));
  return merge(left, right); //@6
}

function merge(left: number[], right: number[]): number[] {
  const result: number[] = [];
  let i = 0, j = 0;
  while (i < left.length && j < right.length) {
    if (left[i] <= right[j]) result.push(left[i++]); //@8,10
    else result.push(right[j++]);
  }
  while (i < left.length) result.push(left[i++]); //@12
  while (j < right.length) result.push(right[j++]); //@14
  return result; //@15
}`,
  },
  "quick-sort": {
    java: `int partition(int[] arr, int low, int high) {
    int pivot = arr[high]; //@4
    int i = low - 1;
    for (int j = low; j < high; j++) {
        if (arr[j] < pivot) { //@6
            i++;
            swap(arr, i, j); //@8
        }
    }
    swap(arr, i + 1, high); //@10
    return i + 1;
}

void quickSort(int[] arr, int low, int high) { //@1
    if (low < high) {
        int pi = partition(arr, low, high);
        quickSort(arr, low, pi - 1);
        quickSort(arr, pi + 1, high);
    }
}

void swap(int[] arr, int i, int j) {
    int tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
}`,
    cpp: `int partition(vector<int>& arr, int low, int high) {
    int pivot = arr[high]; //@4
    int i = low - 1;
    for (int j = low; j < high; j++) {
        if (arr[j] < pivot) { //@6
            i++;
            swap(arr[i], arr[j]); //@8
        }
    }
    swap(arr[i + 1], arr[high]); //@10
    return i + 1;
}

void quickSort(vector<int>& arr, int low, int high) { //@1
    if (low < high) {
        int pi = partition(arr, low, high);
        quickSort(arr, low, pi - 1);
        quickSort(arr, pi + 1, high);
    }
}`,
    python: `def quick_sort(arr, low, high): #@1
    if low < high:
        pi = partition(arr, low, high)
        quick_sort(arr, low, pi - 1)
        quick_sort(arr, pi + 1, high)

def partition(arr, low, high):
    pivot = arr[high] #@4
    i = low - 1
    for j in range(low, high):
        if arr[j] < pivot: #@6
            i += 1
            arr[i], arr[j] = arr[j], arr[i] #@8
    arr[i + 1], arr[high] = arr[high], arr[i + 1] #@10
    return i + 1`,
    typescript: `function quickSort(arr: number[], low = 0, high = arr.length - 1) { //@1
  if (low < high) {
    const pi = partition(arr, low, high);
    quickSort(arr, low, pi - 1);
    quickSort(arr, pi + 1, high);
  }
  return arr;
}

function partition(arr: number[], low: number, high: number): number {
  const pivot = arr[high]; //@4
  let i = low - 1;
  for (let j = low; j < high; j++) {
    if (arr[j] < pivot) { //@6
      i++;
      [arr[i], arr[j]] = [arr[j], arr[i]]; //@8
    }
  }
  [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]]; //@10
  return i + 1;
}`,
  },
  "heap-sort": {
    java: `void heapify(int[] arr, int n, int i) {
    int largest = i;
    int l = 2 * i + 1, r = 2 * i + 2;
    if (l < n && arr[l] > arr[largest]) largest = l;
    if (r < n && arr[r] > arr[largest]) largest = r;
    if (largest != i) {
        swap(arr, i, largest); //@6
        heapify(arr, n, largest);
    }
}

void heapSort(int[] arr) { //@1
    int n = arr.length;
    for (int i = n / 2 - 1; i >= 0; i--) heapify(arr, n, i); //@3
    for (int i = n - 1; i > 0; i--) { //@8
        swap(arr, 0, i); //@10
        heapify(arr, i, 0); //@12
    }
}

void swap(int[] arr, int i, int j) {
    int tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
}`,
    cpp: `void heapify(vector<int>& arr, int n, int i) {
    int largest = i;
    int l = 2 * i + 1, r = 2 * i + 2;
    if (l < n && arr[l] > arr[largest]) largest = l;
    if (r < n && arr[r] > arr[largest]) largest = r;
    if (largest != i) {
        swap(arr[i], arr[largest]); //@6
        heapify(arr, n, largest);
    }
}

void heapSort(vector<int>& arr) { //@1
    int n = arr.size();
    for (int i = n / 2 - 1; i >= 0; i--) heapify(arr, n, i); //@3
    for (int i = n - 1; i > 0; i--) { //@8
        swap(arr[0], arr[i]); //@10
        heapify(arr, i, 0); //@12
    }
}`,
    python: `def heapify(arr, n, i):
    largest = i
    l = 2 * i + 1; r = 2 * i + 2
    if l < n and arr[l] > arr[largest]: largest = l
    if r < n and arr[r] > arr[largest]: largest = r
    if largest != i:
        arr[i], arr[largest] = arr[largest], arr[i] #@6
        heapify(arr, n, largest)

def heap_sort(arr): #@1
    n = len(arr)
    for i in range(n // 2 - 1, -1, -1):
        heapify(arr, n, i) #@3
    for i in range(n - 1, 0, -1): #@8
        arr[0], arr[i] = arr[i], arr[0] #@10
        heapify(arr, i, 0) #@12`,
    typescript: `function heapSort(arr: number[]): number[] { //@1
  const n = arr.length;
  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) heapify(arr, n, i); //@3
  for (let i = n - 1; i > 0; i--) { //@8
    [arr[0], arr[i]] = [arr[i], arr[0]]; //@10
    heapify(arr, i, 0); //@12
  }
  return arr; //@14
}

function heapify(arr: number[], n: number, i: number): void {
  let largest = i;
  const l = 2 * i + 1, r = 2 * i + 2;
  if (l < n && arr[l] > arr[largest]) largest = l;
  if (r < n && arr[r] > arr[largest]) largest = r;
  if (largest !== i) {
    [arr[i], arr[largest]] = [arr[largest], arr[i]]; //@6
    heapify(arr, n, largest);
  }
}`,
  },
  "counting-sort": {
    java: `int[] countingSort(int[] arr) {
    if (arr.length == 0) return arr;
    int k = Arrays.stream(arr).max().getAsInt();
    int[] count = new int[k + 1]; //@1
    for (int x : arr) count[x]++; //@4
    int[] result = new int[arr.length];
    int i = 0;
    for (int v = 0; v <= k; v++)
        while (count[v]-- > 0) result[i++] = v; //@8
    return result; //@11
}`,
    cpp: `vector<int> countingSort(vector<int>& arr) {
    if (arr.empty()) return {};
    int k = *max_element(arr.begin(), arr.end());
    vector<int> count(k + 1, 0); //@1
    for (int x : arr) count[x]++; //@4
    vector<int> res;
    for (int v = 0; v <= k; v++)
        while (count[v]--) res.push_back(v); //@8
    return res; //@11
}`,
    python: `def counting_sort(arr):
    if not arr: return []
    k = max(arr)
    count = [0] * (k + 1) #@1
    for x in arr:
        count[x] += 1 #@4
    res = []
    for val, c in enumerate(count):
        res.extend([val] * c) #@8
    return res #@11`,
    typescript: `function countingSort(arr: number[]): number[] {
  if (arr.length === 0) return [];
  const k = Math.max(...arr);
  const count = new Array(k + 1).fill(0); //@1
  for (const x of arr) count[x]++; //@4
  const res: number[] = [];
  for (let v = 0; v <= k; v++) {
    while (count[v]-- > 0) res.push(v); //@8
  }
  return res; //@11
}`,
  },
};
