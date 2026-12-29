import type { MarkedCode } from "./markers";

export const LINEAR_AND_STRINGS: Record<string, MarkedCode> = {
  "reverse-linked-list": {
    java: `ListNode reverseList(ListNode head) {
    ListNode prev = null; //@1
    ListNode curr = head;
    while (curr != null) {
        ListNode nextTemp = curr.next; // 1. Lưu con trỏ next //@5
        curr.next = prev;              // 2. Đảo chiều con trỏ //@6
        prev = curr;                   // 3. Tịnh tiến prev //@7
        curr = nextTemp;               // 4. Tịnh tiến curr
    }
    return prev; // Head mới của danh sách //@10
}`,
    cpp: `ListNode* reverseList(ListNode* head) {
    ListNode* prev = nullptr; //@1
    ListNode* curr = head;
    while (curr != nullptr) {
        ListNode* nextTemp = curr->next; // 1. Lưu con trỏ next //@5
        curr->next = prev;               // 2. Đảo chiều con trỏ //@6
        prev = curr;                     // 3. Tịnh tiến prev //@7
        curr = nextTemp;                 // 4. Tịnh tiến curr
    }
    return prev; // Head mới của danh sách //@10
}`,
    python: `def reverse_list(head):
    prev = None #@1
    curr = head
    while curr:
        next_temp = curr.next  # 1. Lưu con trỏ kế tiếp #@5
        curr.next = prev       # 2. Đảo ngược mũi tên #@6
        prev = curr            # 3. Tịnh tiến prev #@7
        curr = next_temp       # 4. Tịnh tiến curr
    return prev #@10`,
    typescript: `function reverseList(head: ListNode | null): ListNode | null {
  let prev: ListNode | null = null; //@1
  let curr = head;
  while (curr !== null) {
    const nextTemp = curr.next; // 1. Lưu node kế //@5
    curr.next = prev;           // 2. Đảo chiều trỏ ngược //@6
    prev = curr;                // 3. Tiến prev //@7
    curr = nextTemp;            // 4. Tiến curr
  }
  return prev; //@10
}`,
  },
  "floyd-cycle": {
    java: `boolean hasCycle(ListNode head) {
    if (head == null || head.next == null) return false;
    ListNode slow = head; //@1
    ListNode fast = head;
    while (fast != null && fast.next != null) {
        slow = slow.next;      // Rùa đi 1 bước //@4
        fast = fast.next.next; // Thỏ đi 2 bước
        if (slow == fast) {
            return true;       // Bắt kịp -> Có chu trình! //@8
        }
    }
    return false;
}`,
    cpp: `bool hasCycle(ListNode *head) {
    if (!head || !head->next) return false;
    ListNode *slow = head; //@1
    ListNode *fast = head;
    while (fast && fast->next) {
        slow = slow->next;          // Rùa đi 1 bước //@4
        fast = fast->next->next;    // Thỏ đi 2 bước
        if (slow == fast) {
            return true;            // Bắt kịp -> Có chu trình! //@8
        }
    }
    return false;
}`,
    python: `def has_cycle(head):
    slow = fast = head #@1
    while fast and fast.next:
        slow = slow.next           # Rùa đi 1 bước #@4
        fast = fast.next.next      # Thỏ đi 2 bước
        if slow == fast:
            return True            # Gặp nhau trong chu trình! #@8
    return False`,
    typescript: `function hasCycle(head: ListNode | null): boolean {
  let slow = head; //@1
  let fast = head;
  while (fast !== null && fast.next !== null) {
    slow = slow!.next;          // 1 bước //@4
    fast = fast.next.next;      // 2 bước
    if (slow === fast) {
      return true;              // Bắt kịp nhau! //@8
    }
  }
  return false;
}`,
  },
  "valid-parentheses": {
    java: `boolean isValid(String s) {
    Deque<Character> stack = new ArrayDeque<>(); //@1
    Map<Character, Character> map = Map.of(')', '(', ']', '[', '}', '{');
    for (char c : s.toCharArray()) {
        if (c == '(' || c == '[' || c == '{') {
            stack.push(c); // Đẩy ngoặc mở vào stack //@5
        } else {
            if (!map.get(c).equals(stack.peek())) return false; //@9,15
            stack.pop();   // Khớp cặp -> Lấy ra khỏi stack //@12
        }
    }
    return stack.isEmpty(); // Phải rỗng mới hợp lệ //@18,20
}`,
    cpp: `bool isValid(string s) {
    stack<char> st; //@1
    unordered_map<char, char> map = {{')', '('}, {']', '['}, {'}', '{'}};
    for (char c : s) {
        if (c == '(' || c == '[' || c == '{') {
            st.push(c); // Đẩy ngoặc mở vào stack //@5
        } else {
            if (st.empty() || st.top() != map[c]) return false; //@9,15
            st.pop();  // Khớp cặp -> Lấy ra khỏi stack //@12
        }
    }
    return st.empty(); // Phải rỗng mới hợp lệ //@18,20
}`,
    python: `def is_valid(s: str) -> bool:
    stack = [] #@1
    mapping = {")": "(", "]": "[", "}": "{"}
    for char in s:
        if char in mapping.values():
            stack.append(char) # Push mở ngoặc #@5
        elif char in mapping:
            if not stack or stack[-1] != mapping[char]:
                return False   # Mismatch #@9,15
            stack.pop()        # Pop khi khớp #@12
    return len(stack) == 0 #@18,20`,
    typescript: `function isValid(s: string): boolean {
  const stack: string[] = []; //@1
  const map: Record<string, string> = { ")": "(", "]": "[", "}": "{" };
  for (const char of s) {
    if (char === "(" || char === "[" || char === "{") {
      stack.push(char); // Push ngoặc mở //@5
    } else {
      if (stack.length === 0 || stack[stack.length - 1] !== map[char]) {
        return false;   // Sai thứ tự hoặc rỗng //@9,15
      }
      stack.pop();      // Pop khớp cặp //@12
    }
  }
  return stack.length === 0; //@18,20
}`,
  },
  "trie": {
    java: `class TrieNode { //@2
    Map<Character, TrieNode> children = new HashMap<>();
    boolean isEndOfWord = false;
}

void insert(TrieNode root, String word) {
    TrieNode curr = root; //@6
    for (char c : word.toCharArray()) {
        if (!curr.children.containsKey(c))
            curr.children.put(c, new TrieNode()); //@8
        curr = curr.children.get(c); //@9
    }
    curr.isEndOfWord = true; //@12
}

TrieNode findPrefix(TrieNode root, String prefix) {
    TrieNode curr = root; //@15
    for (char c : prefix.toCharArray()) {
        curr = curr.children.get(c); //@17
        if (curr == null) return null;
    }
    return curr; // Mọi từ dưới node này đều có tiền tố đó //@20
}`,
    cpp: `class TrieNode { //@2
public:
    unordered_map<char, TrieNode*> children;
    bool isEndOfWord = false;
};

void insert(TrieNode* root, string word) {
    TrieNode* curr = root; //@6
    for (char c : word) {
        if (!curr->children.count(c))
            curr->children[c] = new TrieNode(); //@8
        curr = curr->children[c]; //@9
    }
    curr->isEndOfWord = true; //@12
}

TrieNode* findPrefix(TrieNode* root, string prefix) {
    TrieNode* curr = root; //@15
    for (char c : prefix) {
        if (!curr->children.count(c)) return nullptr;
        curr = curr->children[c]; //@17
    }
    return curr; // Mọi từ dưới node này đều có tiền tố đó //@20
}`,
    python: `class TrieNode: #@2
    def __init__(self):
        self.children = {}
        self.is_end = False

def insert(root, word):
    curr = root #@6
    for char in word:
        if char not in curr.children:
            curr.children[char] = TrieNode() #@8
        curr = curr.children[char] #@9
    curr.is_end = True #@12

def find_prefix(root, prefix):
    curr = root #@15
    for char in prefix:
        if char not in curr.children:
            return None
        curr = curr.children[char] #@17
    return curr  # Mọi từ dưới node này đều có tiền tố đó #@20`,
    typescript: `class TrieNode { //@2
  children: Record<string, TrieNode> = {};
  isEndOfWord = false;
}

function insert(root: TrieNode, word: string): void {
  let curr = root; //@6
  for (const char of word) {
    if (!curr.children[char]) {
      curr.children[char] = new TrieNode(); //@8
    }
    curr = curr.children[char]; //@9
  }
  curr.isEndOfWord = true; //@12
}

function findPrefix(root: TrieNode, prefix: string): TrieNode | null {
  let curr = root; //@15
  for (const char of prefix) {
    if (!curr.children[char]) return null;
    curr = curr.children[char]; //@17
  }
  return curr; // Mọi từ dưới node này đều có tiền tố đó //@20
}`,
  },
  "kmp": {
    java: `int[] computeLPS(String pat) { //@2
    int m = pat.length(), len = 0, i = 1;
    int[] lps = new int[m];
    while (i < m) {
        if (pat.charAt(i) == pat.charAt(len)) {
            len++; lps[i] = len; i++; //@6
        } else if (len != 0) {
            len = lps[len - 1]; //@8
        } else {
            lps[i] = 0; i++; //@10
        }
    }
    return lps;
}

List<Integer> kmpSearch(String text, String pat) {
    int[] lps = computeLPS(pat); //@12
    List<Integer> found = new ArrayList<>();
    int i = 0, j = 0;
    while (i < text.length()) {
        if (text.charAt(i) == pat.charAt(j)) { //@20
            i++; j++; //@15
            if (j == pat.length()) {
                found.add(i - j); //@18
                j = lps[j - 1];
            }
        } else if (j != 0) {
            j = lps[j - 1]; // Trượt mẫu, không lùi i //@22
        } else {
            i++; //@24
        }
    }
    return found; //@26
}`,
    cpp: `vector<int> computeLPS(string pat) { //@2
    int m = pat.length(), len = 0, i = 1;
    vector<int> lps(m, 0);
    while (i < m) {
        if (pat[i] == pat[len]) {
            len++; lps[i] = len; i++; //@6
        } else if (len != 0) {
            len = lps[len - 1]; //@8
        } else {
            lps[i] = 0; i++; //@10
        }
    }
    return lps;
}

vector<int> kmpSearch(string text, string pat) {
    vector<int> lps = computeLPS(pat); //@12
    vector<int> found;
    size_t i = 0, j = 0;
    while (i < text.length()) {
        if (text[i] == pat[j]) { //@20
            i++; j++; //@15
            if (j == pat.length()) {
                found.push_back(i - j); //@18
                j = lps[j - 1];
            }
        } else if (j != 0) {
            j = lps[j - 1]; // Trượt mẫu, không lùi i //@22
        } else {
            i++; //@24
        }
    }
    return found; //@26
}`,
    python: `def compute_lps(pattern): #@2
    lps = [0] * len(pattern)
    length, i = 0, 1
    while i < len(pattern):
        if pattern[i] == pattern[length]:
            length += 1
            lps[i] = length #@6
            i += 1
        elif length != 0:
            length = lps[length - 1] #@8
        else:
            lps[i] = 0 #@10
            i += 1
    return lps

def kmp_search(text, pattern):
    lps = compute_lps(pattern) #@12
    found = []
    i = j = 0
    while i < len(text):
        if text[i] == pattern[j]: #@20
            i += 1 #@15
            j += 1
            if j == len(pattern):
                found.append(i - j) #@18
                j = lps[j - 1]
        elif j != 0:
            j = lps[j - 1]  # Trượt mẫu, không lùi i #@22
        else:
            i += 1 #@24
    return found #@26`,
    typescript: `function computeLPS(pattern: string): number[] { //@2
  const lps = Array(pattern.length).fill(0);
  let len = 0, i = 1;
  while (i < pattern.length) {
    if (pattern[i] === pattern[len]) {
      len++; lps[i] = len; i++; //@6
    } else if (len !== 0) {
      len = lps[len - 1]; //@8
    } else {
      lps[i] = 0; i++; //@10
    }
  }
  return lps;
}

function kmpSearch(text: string, pattern: string): number[] {
  const lps = computeLPS(pattern); //@12
  const found: number[] = [];
  let i = 0, j = 0;
  while (i < text.length) {
    if (text[i] === pattern[j]) { //@20
      i++; j++; //@15
      if (j === pattern.length) {
        found.push(i - j); //@18
        j = lps[j - 1];
      }
    } else if (j !== 0) {
      j = lps[j - 1]; // Trượt mẫu, không lùi i //@22
    } else {
      i++; //@24
    }
  }
  return found; //@26
}`,
  },
  "linear-ops": {
    java: `Deque<String> stack = new ArrayDeque<>(); //@1
stack.push("Task A");        // O(1) //@3,4
String top = stack.pop();    // Vào sau, ra trước //@6,7

Queue<String> queue = new ArrayDeque<>();
queue.offer("Task A");       // O(1)
String front = queue.poll(); // Vào trước, ra trước`,
    cpp: `stack<string> st; //@1
st.push("Task A");         // O(1) //@3,4
string top = st.top();
st.pop();                  // Vào sau, ra trước //@6,7

queue<string> q;
q.push("Task A");          // O(1)
string front = q.front();
q.pop();                   // Vào trước, ra trước`,
    python: `from collections import deque

# Stack (LIFO) dùng list
stack = [] #@1
stack.append("Task A")  # Push O(1) #@3,4
top = stack.pop()       # Pop O(1) #@6,7

# Queue (FIFO) dùng deque để popleft O(1)
queue = deque()
queue.append("Task A")  # Enqueue O(1)
front = queue.popleft() # Dequeue O(1)`,
    typescript: `const stack: string[] = []; //@1
stack.push("Task A"); // O(1) //@3,4
const popped = stack.pop(); // O(1) //@6,7

const queue: string[] = [];
queue.push("Task A"); // Enqueue
const front = queue.shift(); // Dequeue (nên dùng Circular Buffer / Deque để đạt O(1))`,
  },
};
