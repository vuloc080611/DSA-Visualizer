import type { MarkedCode } from "./markers";

export const TREES_AND_HEAPS: Record<string, MarkedCode> = {
  "bst": {
    java: `class Node { //@1
    int val;
    Node left, right;
    Node(int val) { this.val = val; }
}

Node insert(Node root, int val) { //@2
    if (root == null) return new Node(val); //@3,9
    if (val < root.val) root.left = insert(root.left, val); //@5
    else if (val > root.val) root.right = insert(root.right, val); //@7
    return root;
}

Node search(Node root, int target) { //@11
    if (root == null || root.val == target) return root; //@13,19
    if (target < root.val) return search(root.left, target); //@15
    return search(root.right, target); //@17
}

Node deleteNode(Node root, int key) { //@21
    if (root == null) return null;
    if (key < root.val) root.left = deleteNode(root.left, key);
    else if (key > root.val) root.right = deleteNode(root.right, key);
    else {
        if (root.left == null) return root.right; //@23,25
        if (root.right == null) return root.left; //@27
        Node succ = root.right;
        while (succ.left != null) succ = succ.left; //@29
        root.val = succ.val; //@31
        root.right = deleteNode(root.right, succ.val);
    }
    return root; //@33
}`,
    cpp: `struct Node { //@1
    int val;
    Node *left, *right;
    Node(int v) : val(v), left(nullptr), right(nullptr) {}
};

Node* insert(Node* root, int val) { //@2
    if (!root) return new Node(val); //@3,9
    if (val < root->val) root->left = insert(root->left, val); //@5
    else if (val > root->val) root->right = insert(root->right, val); //@7
    return root;
}

Node* search(Node* root, int target) { //@11
    if (!root || root->val == target) return root; //@13,19
    if (target < root->val) return search(root->left, target); //@15
    return search(root->right, target); //@17
}

Node* deleteNode(Node* root, int key) { //@21
    if (!root) return root;
    if (key < root->val) root->left = deleteNode(root->left, key);
    else if (key > root->val) root->right = deleteNode(root->right, key);
    else {
        if (!root->left) { Node* temp = root->right; delete root; return temp; } //@23,25
        else if (!root->right) { Node* temp = root->left; delete root; return temp; } //@27
        Node* succ = root->right;
        while (succ->left) succ = succ->left; //@29
        root->val = succ->val; //@31
        root->right = deleteNode(root->right, succ->val);
    }
    return root; //@33
}`,
    python: `class TreeNode: #@1
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

def insert(root, val): #@2
    if not root:
        return TreeNode(val) #@3,9
    if val < root.val:
        root.left = insert(root.left, val) #@5
    elif val > root.val:
        root.right = insert(root.right, val) #@7
    return root

def search(root, target): #@11
    if not root or root.val == target:
        return root #@13,19
    if target < root.val:
        return search(root.left, target) #@15
    return search(root.right, target) #@17

def delete(root, key): #@21
    if not root:
        return None
    if key < root.val:
        root.left = delete(root.left, key)
    elif key > root.val:
        root.right = delete(root.right, key)
    else:
        if not root.left: return root.right #@23,25
        if not root.right: return root.left #@27
        succ = root.right
        while succ.left: succ = succ.left #@29
        root.val = succ.val #@31
        root.right = delete(root.right, succ.val)
    return root #@33`,
    typescript: `class TreeNode { //@1
  val: number;
  left: TreeNode | null = null;
  right: TreeNode | null = null;
  constructor(val: number) { this.val = val; }
}

function insertBST(root: TreeNode | null, val: number): TreeNode { //@2
  if (!root) return new TreeNode(val); //@3,9
  if (val < root.val) root.left = insertBST(root.left, val); //@5
  else if (val > root.val) root.right = insertBST(root.right, val); //@7
  return root;
}

function search(root: TreeNode | null, target: number): TreeNode | null { //@11
  if (!root || root.val === target) return root; //@13,19
  return target < root.val ? search(root.left, target) : search(root.right, target); //@15,17
}

function deleteNode(root: TreeNode | null, key: number): TreeNode | null { //@21
  if (!root) return null;
  if (key < root.val) root.left = deleteNode(root.left, key);
  else if (key > root.val) root.right = deleteNode(root.right, key);
  else {
    if (!root.left) return root.right; //@23,25
    if (!root.right) return root.left; //@27
    let succ = root.right;
    while (succ.left) succ = succ.left; //@29
    root.val = succ.val; //@31
    root.right = deleteNode(root.right, succ.val);
  }
  return root; //@33
}`,
  },
  "avl-tree": {
    java: `int height(Node n) { return n == null ? 0 : n.height; }
int getBalance(Node n) { return n == null ? 0 : height(n.left) - height(n.right); }

Node rightRotate(Node y) {
    Node x = y.left;
    Node T2 = x.right;
    x.right = y; //@14
    y.left = T2;
    y.height = 1 + Math.max(height(y.left), height(y.right));
    x.height = 1 + Math.max(height(x.left), height(x.right));
    return x;
}

Node leftRotate(Node x) {
    Node y = x.right;
    Node T2 = y.left;
    y.left = x; //@20
    x.right = T2;
    x.height = 1 + Math.max(height(x.left), height(x.right));
    y.height = 1 + Math.max(height(y.left), height(y.right));
    return y;
}

Node insertAVL(Node node, int val) { //@1
    if (node == null) return new Node(val); //@4
    if (val < node.val) node.left = insertAVL(node.left, val); //@6
    else if (val > node.val) node.right = insertAVL(node.right, val); //@8
    else return node;

    node.height = 1 + Math.max(height(node.left), height(node.right));
    int bf = getBalance(node); //@10

    // LL Case
    if (bf > 1 && val < node.left.val) return rightRotate(node); //@12
    // RR Case
    if (bf < -1 && val > node.right.val) return leftRotate(node); //@18
    // LR Case
    if (bf > 1 && val > node.left.val) {
        node.left = leftRotate(node.left); //@24
        return rightRotate(node); //@26
    }
    // RL Case
    if (bf < -1 && val < node.right.val) {
        node.right = rightRotate(node.right); //@28
        return leftRotate(node); //@30
    }
    return node; //@32
}`,
    cpp: `int height(Node* n) { return n ? n->height : 0; }
int getBalance(Node* n) { return n ? height(n->left) - height(n->right) : 0; }

Node* rightRotate(Node* y) {
    Node* x = y->left;
    Node* T2 = x->right;
    x->right = y; //@14
    y->left = T2;
    y->height = 1 + max(height(y->left), height(y->right));
    x->height = 1 + max(height(x->left), height(x->right));
    return x;
}

Node* leftRotate(Node* x) {
    Node* y = x->right;
    Node* T2 = y->left;
    y->left = x; //@20
    x->right = T2;
    x->height = 1 + max(height(x->left), height(x->right));
    y->height = 1 + max(height(y->left), height(y->right));
    return y;
}

Node* insertAVL(Node* node, int val) { //@1
    if (!node) return new Node(val); //@4
    if (val < node->val) node->left = insertAVL(node->left, val); //@6
    else if (val > node->val) node->right = insertAVL(node->right, val); //@8
    else return node;

    node->height = 1 + max(height(node->left), height(node->right));
    int bf = getBalance(node); //@10

    // LL Case
    if (bf > 1 && val < node->left->val) return rightRotate(node); //@12
    // RR Case
    if (bf < -1 && val > node->right->val) return leftRotate(node); //@18
    // LR Case
    if (bf > 1 && val > node->left->val) {
        node->left = leftRotate(node->left); //@24
        return rightRotate(node); //@26
    }
    // RL Case
    if (bf < -1 && val < node->right->val) {
        node->right = rightRotate(node->right); //@28
        return leftRotate(node); //@30
    }
    return node; //@32
}`,
    python: `def right_rotate(y):
    x = y.left
    T2 = x.right
    x.right = y #@14
    y.left = T2
    y.height = 1 + max(get_height(y.left), get_height(y.right))
    x.height = 1 + max(get_height(x.left), get_height(x.right))
    return x

def left_rotate(x):
    y = x.right
    T2 = y.left
    y.left = x #@20
    x.right = T2
    x.height = 1 + max(get_height(x.left), get_height(x.right))
    y.height = 1 + max(get_height(y.left), get_height(y.right))
    return y

def insert(node, val): #@1
    if not node:
        return TreeNode(val) #@4
    if val < node.val:
        node.left = insert(node.left, val) #@6
    elif val > node.val:
        node.right = insert(node.right, val) #@8
    else:
        return node

    node.height = 1 + max(get_height(node.left), get_height(node.right))
    bf = get_height(node.left) - get_height(node.right) #@10

    if bf > 1 and val < node.left.val:    # LL #@12
        return right_rotate(node)
    if bf < -1 and val > node.right.val:  # RR #@18
        return left_rotate(node)
    if bf > 1 and val > node.left.val:    # LR
        node.left = left_rotate(node.left) #@24
        return right_rotate(node) #@26
    if bf < -1 and val < node.right.val:  # RL
        node.right = right_rotate(node.right) #@28
        return left_rotate(node) #@30
    return node #@32

def get_height(node):
    return node.height if node else 0`,
    typescript: `function insertAVL(node: AVLNode | null, val: number): AVLNode { //@1
  if (!node) return new AVLNode(val); //@4
  if (val < node.val) node.left = insertAVL(node.left, val); //@6
  else if (val > node.val) node.right = insertAVL(node.right, val); //@8
  else return node;

  node.height = 1 + Math.max(height(node.left), height(node.right));
  const bf = height(node.left) - height(node.right); //@10
  if (bf > 1 && val < node.left!.val) return rightRotate(node); // LL //@12
  if (bf < -1 && val > node.right!.val) return leftRotate(node); // RR //@18
  if (bf > 1) { // LR
    node.left = leftRotate(node.left!); //@24
    return rightRotate(node); //@26
  }
  if (bf < -1) { // RL
    node.right = rightRotate(node.right!); //@28
    return leftRotate(node); //@30
  }
  return node; //@32
}

function rightRotate(y: AVLNode): AVLNode {
  const x = y.left!;
  y.left = x.right;
  x.right = y; //@14
  y.height = 1 + Math.max(height(y.left), height(y.right));
  x.height = 1 + Math.max(height(x.left), height(x.right));
  return x;
}

function leftRotate(x: AVLNode): AVLNode {
  const y = x.right!;
  x.right = y.left;
  y.left = x; //@20
  x.height = 1 + Math.max(height(x.left), height(x.right));
  y.height = 1 + Math.max(height(y.left), height(y.right));
  return y;
}

const height = (node: AVLNode | null) => node?.height ?? 0;`,
  },
  "segment-tree": {
    java: `void update(int[] tree, int node, int start, int end, int idx, int val) { //@2,15
    if (start == end) {
        tree[node] = val; //@18
        return;
    }
    int mid = (start + end) / 2;
    if (idx <= mid) update(tree, 2 * node, start, mid, idx, val);
    else update(tree, 2 * node + 1, mid + 1, end, idx, val);
    tree[node] = tree[2 * node] + tree[2 * node + 1]; //@20
}

int query(int[] tree, int node, int start, int end, int l, int r) { //@6
    if (r < start || end < l) return 0;            // Ngoài khoảng
    if (l <= start && end <= r) return tree[node]; // Nằm trọn trong khoảng //@9
    int mid = (start + end) / 2;
    return query(tree, 2 * node, start, mid, l, r) //@11,13
         + query(tree, 2 * node + 1, mid + 1, end, l, r);
}`,
    cpp: `void update(int node, int start, int end, int idx, int val, vector<int>& tree) { //@2,15
    if (start == end) {
        tree[node] = val; //@18
        return;
    }
    int mid = (start + end) / 2;
    if (idx <= mid) update(2 * node, start, mid, idx, val, tree);
    else update(2 * node + 1, mid + 1, end, idx, val, tree);
    tree[node] = tree[2 * node] + tree[2 * node + 1]; //@20
}

int query(int node, int start, int end, int l, int r, vector<int>& tree) { //@6
    if (r < start || end < l) return 0;            // Ngoài khoảng
    if (l <= start && end <= r) return tree[node]; // Nằm trọn trong khoảng //@9
    int mid = (start + end) / 2;
    return query(2 * node, start, mid, l, r, tree) //@11,13
         + query(2 * node + 1, mid + 1, end, l, r, tree);
}`,
    python: `def update(node, start, end, idx, val, tree): #@2,15
    if start == end:
        tree[node] = val #@18
        return
    mid = (start + end) // 2
    if idx <= mid:
        update(2 * node, start, mid, idx, val, tree)
    else:
        update(2 * node + 1, mid + 1, end, idx, val, tree)
    tree[node] = tree[2 * node] + tree[2 * node + 1] #@20

def query(node, start, end, l, r, tree): #@6
    if r < start or end < l:
        return 0           # Ngoài khoảng
    if l <= start and end <= r:
        return tree[node]  # Nằm trọn trong khoảng #@9
    mid = (start + end) // 2
    return (query(2 * node, start, mid, l, r, tree) #@11,13
            + query(2 * node + 1, mid + 1, end, l, r, tree))`,
    typescript: `function update(node: number, start: number, end: number, idx: number, val: number, tree: number[]): void { //@2,15
  if (start === end) {
    tree[node] = val; //@18
    return;
  }
  const mid = Math.floor((start + end) / 2);
  if (idx <= mid) update(2 * node, start, mid, idx, val, tree);
  else update(2 * node + 1, mid + 1, end, idx, val, tree);
  tree[node] = tree[2 * node] + tree[2 * node + 1]; //@20
}

function query(node: number, start: number, end: number, l: number, r: number, tree: number[]): number { //@6
  if (r < start || end < l) return 0;            // Ngoài khoảng
  if (l <= start && end <= r) return tree[node]; // Nằm trọn trong khoảng //@9
  const mid = Math.floor((start + end) / 2);
  return query(2 * node, start, mid, l, r, tree) //@11,13
       + query(2 * node + 1, mid + 1, end, l, r, tree);
}`,
  },
  "min-heap": {
    java: `class MinHeap {
    private final List<Integer> heap = new ArrayList<>(); //@1

    void push(int val) {
        heap.add(val); //@2
        int i = heap.size() - 1;
        while (i > 0 && heap.get(i) < heap.get((i - 1) / 2)) { // con < cha //@3,5
            Collections.swap(heap, i, (i - 1) / 2); //@4
            i = (i - 1) / 2;
        }
    }

    int extractMin() {
        int min = heap.get(0);
        int last = heap.remove(heap.size() - 1);
        if (!heap.isEmpty()) {
            heap.set(0, last); //@7
            siftDown(0);
        }
        return min; //@11
    }

    private void siftDown(int i) {
        while (2 * i + 1 < heap.size()) {
            int child = 2 * i + 1;
            if (child + 1 < heap.size() && heap.get(child + 1) < heap.get(child)) child++; //@8
            if (heap.get(i) <= heap.get(child)) break; //@10
            Collections.swap(heap, i, child); //@9
            i = child;
        }
    }
}`,
    cpp: `class MinHeap {
    vector<int> heap; //@1
public:
    void push(int val) {
        heap.push_back(val); //@2
        int i = heap.size() - 1;
        while (i > 0 && heap[i] < heap[(i - 1) / 2]) { // con < cha //@3,5
            swap(heap[i], heap[(i - 1) / 2]); //@4
            i = (i - 1) / 2;
        }
    }

    int extractMin() {
        int min = heap[0];
        heap[0] = heap.back(); //@7
        heap.pop_back();
        siftDown(0);
        return min; //@11
    }

    void siftDown(int i) {
        int n = heap.size();
        while (2 * i + 1 < n) {
            int child = 2 * i + 1;
            if (child + 1 < n && heap[child + 1] < heap[child]) child++; //@8
            if (heap[i] <= heap[child]) break; //@10
            swap(heap[i], heap[child]); //@9
            i = child;
        }
    }
};`,
    python: `class MinHeap:
    def __init__(self):
        self.heap = [] #@1

    def push(self, val):
        self.heap.append(val) #@2
        i = len(self.heap) - 1
        while i > 0 and self.heap[i] < self.heap[(i - 1) // 2]:  # con < cha #@3,5
            parent = (i - 1) // 2
            self.heap[i], self.heap[parent] = self.heap[parent], self.heap[i] #@4
            i = parent

    def extract_min(self):
        smallest = self.heap[0]
        last = self.heap.pop()
        if self.heap:
            self.heap[0] = last #@7
            self._sift_down(0)
        return smallest #@11

    def _sift_down(self, i):
        n = len(self.heap)
        while 2 * i + 1 < n:
            child = 2 * i + 1
            if child + 1 < n and self.heap[child + 1] < self.heap[child]: #@8
                child += 1
            if self.heap[i] <= self.heap[child]:
                break #@10
            self.heap[i], self.heap[child] = self.heap[child], self.heap[i] #@9
            i = child`,
    typescript: `class MinHeap {
  private heap: number[] = []; //@1

  push(val: number) {
    this.heap.push(val); //@2
    let i = this.heap.length - 1;
    while (i > 0 && this.heap[i] < this.heap[(i - 1) >> 1]) { // con < cha //@3,5
      this.swap(i, (i - 1) >> 1); //@4
      i = (i - 1) >> 1;
    }
  }

  extractMin(): number | undefined {
    const min = this.heap[0];
    const last = this.heap.pop();
    if (this.heap.length > 0) {
      this.heap[0] = last!; //@7
      this.siftDown(0);
    }
    return min; //@11
  }

  private siftDown(i: number) {
    while (2 * i + 1 < this.heap.length) {
      let child = 2 * i + 1;
      if (child + 1 < this.heap.length && this.heap[child + 1] < this.heap[child]) child++; //@8
      if (this.heap[i] <= this.heap[child]) break; //@10
      this.swap(i, child); //@9
      i = child;
    }
  }

  private swap(a: number, b: number) {
    [this.heap[a], this.heap[b]] = [this.heap[b], this.heap[a]];
  }
}`,
  },
  "tree-traversals": {
    java: `void inorder(TreeNode root, List<Integer> res) { //@1
    if (root == null) return;
    inorder(root.left, res); //@3
    res.add(root.val); //@4
    inorder(root.right, res);
}

List<Integer> levelOrder(TreeNode root) {
    List<Integer> res = new ArrayList<>();
    Queue<TreeNode> q = new ArrayDeque<>();
    if (root != null) q.offer(root);
    while (!q.isEmpty()) {
        TreeNode curr = q.poll();
        res.add(curr.val); //@9
        if (curr.left != null) q.offer(curr.left);
        if (curr.right != null) q.offer(curr.right);
    }
    return res;
}`,
    cpp: `void inorder(TreeNode* root, vector<int>& res) { //@1
    if (!root) return;
    inorder(root->left, res); //@3
    res.push_back(root->val); //@4
    inorder(root->right, res);
}

vector<int> levelOrder(TreeNode* root) {
    vector<int> res;
    queue<TreeNode*> q;
    if (root) q.push(root);
    while (!q.empty()) {
        TreeNode* curr = q.front(); q.pop();
        res.push_back(curr->val); //@9
        if (curr->left) q.push(curr->left);
        if (curr->right) q.push(curr->right);
    }
    return res;
}`,
    python: `def inorder(node, res): #@1
    if not node: return
    inorder(node.left, res) #@3
    res.append(node.val) #@4
    inorder(node.right, res)

from collections import deque
def level_order(root):
    if not root: return []
    q, res = deque([root]), []
    while q:
        curr = q.popleft()
        res.append(curr.val) #@9
        if curr.left: q.append(curr.left)
        if curr.right: q.append(curr.right)
    return res`,
    typescript: `function inorder(node: TreeNode | null, res: number[] = []): number[] { //@1
  if (!node) return res;
  inorder(node.left, res); //@3
  res.push(node.val); //@4
  inorder(node.right, res);
  return res;
}

function levelOrder(root: TreeNode | null): number[] {
  const res: number[] = [];
  const queue = root ? [root] : [];
  while (queue.length > 0) {
    const curr = queue.shift()!;
    res.push(curr.val); //@9
    if (curr.left) queue.push(curr.left);
    if (curr.right) queue.push(curr.right);
  }
  return res;
}`,
  },
};
