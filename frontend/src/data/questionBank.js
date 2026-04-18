// ─────────────────────────────────────────────────────────────────────────────
//  Adaptive Learning Engine — Question Bank
//  Each concept × 3 difficulty levels; supports general + entrepreneurship goals
// ─────────────────────────────────────────────────────────────────────────────

export const CONCEPTS = [
  "arrays",
  "strings",
  "recursion",
  "sorting",
  "hashmaps",
  "dynamic_programming",
  "graphs",
  "time_complexity",
];

export const GOALS = {
  general: "General Programming",
  entrepreneurship: "Entrepreneurship & Business",
  data_science: "Data Science & Analytics",
  web_dev: "Web Development",
};

// Goal-flavored question templates — the engine picks by active goal
export const QUESTION_BANK = {
  arrays: {
    easy: [
      {
        id: "arr_e1",
        question: "What is the index of the first element in an array?",
        options: ["0", "1", "-1", "Depends on language"],
        answer: "0",
        explanation:
          "Arrays use zero-based indexing in most languages. The first element is at index 0.",
        concept: "arrays",
        difficulty: "easy",
        goal: "general",
      },
      {
        id: "arr_e2",
        question:
          "A startup tracks daily revenue as an array [100, 200, 150, 300]. What is the maximum revenue day?",
        options: ["Day 1 (100)", "Day 2 (200)", "Day 3 (150)", "Day 4 (300)"],
        answer: "Day 4 (300)",
        explanation:
          "We scan the array once and track the maximum value. 300 at index 3 is the highest.",
        concept: "arrays",
        difficulty: "easy",
        goal: "entrepreneurship",
      },
      {
        id: "arr_e3",
        question: "Which operation gives O(1) access in an array?",
        options: [
          "Searching by value",
          "Accessing by index",
          "Inserting at beginning",
          "Deleting an element",
        ],
        answer: "Accessing by index",
        explanation:
          "Direct index access is O(1) because arrays store elements in contiguous memory.",
        concept: "arrays",
        difficulty: "easy",
        goal: "general",
      },
      {
        id: "arr_e4",
        question:
          "A website logs page visits in an array. How do you find the total visits?",
        options: [
          "Loop and sum all elements",
          "Return array length",
          "Access last element",
          "Sort the array",
        ],
        answer: "Loop and sum all elements",
        explanation:
          "Summing requires iterating through all elements once — O(n) time complexity.",
        concept: "arrays",
        difficulty: "easy",
        goal: "web_dev",
      },
    ],
    medium: [
      {
        id: "arr_m1",
        question:
          "Find the maximum profit from stock prices [7,1,5,3,6,4]. Buy once, sell once.",
        options: ["5", "6", "7", "4"],
        answer: "5",
        explanation:
          "Buy at price 1 (index 1) and sell at price 6 (index 4). Profit = 6 - 1 = 5. Track running minimum while scanning.",
        concept: "arrays",
        difficulty: "medium",
        goal: "entrepreneurship",
      },
      {
        id: "arr_m2",
        question:
          "You have array [2,7,11,15] and target=9. Which indices sum to target?",
        options: ["[0,1]", "[1,2]", "[0,2]", "[2,3]"],
        answer: "[0,1]",
        explanation:
          "2 + 7 = 9. Two-pointer or hashmap approach finds this in O(n).",
        concept: "arrays",
        difficulty: "medium",
        goal: "general",
      },
      {
        id: "arr_m3",
        question:
          "Rotate array [1,2,3,4,5] by k=2 positions to the right. Result?",
        options: [
          "[4,5,1,2,3]",
          "[3,4,5,1,2]",
          "[2,3,4,5,1]",
          "[5,1,2,3,4]",
        ],
        answer: "[4,5,1,2,3]",
        explanation:
          "Right-rotate by 2: last 2 elements [4,5] move to front. Reverse trick or modular indexing achieves this in O(n).",
        concept: "arrays",
        difficulty: "medium",
        goal: "general",
      },
    ],
    hard: [
      {
        id: "arr_h1",
        question:
          "Find the contiguous subarray with maximum sum in [-2,1,-3,4,-1,2,1,-5,4].",
        options: ["6", "5", "7", "4"],
        answer: "6",
        explanation:
          "Kadane's Algorithm: track current_sum and max_sum. Subarray [4,-1,2,1] gives sum 6.",
        concept: "arrays",
        difficulty: "hard",
        goal: "general",
      },
      {
        id: "arr_h2",
        question:
          "A product manager needs the 'product of all elements except self' for [1,2,3,4] without division. Result?",
        options: [
          "[24,12,8,6]",
          "[12,6,4,3]",
          "[2,3,4,1]",
          "[24,24,24,24]",
        ],
        answer: "[24,12,8,6]",
        explanation:
          "Use prefix and suffix passes. Left products × right products without using the element itself. O(n) time, O(1) extra space.",
        concept: "arrays",
        difficulty: "hard",
        goal: "entrepreneurship",
      },
    ],
  },

  strings: {
    easy: [
      {
        id: "str_e1",
        question: 'What is the length of string "Hello"?',
        options: ["4", "5", "6", "3"],
        answer: "5",
        explanation:
          "Count each character: H-e-l-l-o = 5 characters. str.length returns 5.",
        concept: "strings",
        difficulty: "easy",
        goal: "general",
      },
      {
        id: "str_e2",
        question:
          "A brand name 'racecar' is considered a palindrome. Why?",
        options: [
          "It has 7 letters",
          "It reads the same forwards and backwards",
          "All letters are unique",
          "It has repeated letters",
        ],
        answer: "It reads the same forwards and backwards",
        explanation:
          "A palindrome reads identically from left and right. r-a-c-e-c-a-r reversed is r-a-c-e-c-a-r.",
        concept: "strings",
        difficulty: "easy",
        goal: "entrepreneurship",
      },
      {
        id: "str_e3",
        question: "Which method reverses a string in JavaScript?",
        options: [
          ".reverse()",
          ".split('').reverse().join('')",
          ".backward()",
          ".flip()",
        ],
        answer: ".split('').reverse().join('')",
        explanation:
          "Strings are immutable. Split to array, reverse the array, join back to string.",
        concept: "strings",
        difficulty: "easy",
        goal: "web_dev",
      },
    ],
    medium: [
      {
        id: "str_m1",
        question:
          "Find the longest substring without repeating characters in 'abcabcbb'.",
        options: ["3", "4", "2", "5"],
        answer: "3",
        explanation:
          "Sliding window: 'abc' has length 3 with no repeats. When 'a' repeats, shrink window from left.",
        concept: "strings",
        difficulty: "medium",
        goal: "general",
      },
      {
        id: "str_m2",
        question:
          "Are 'listen' and 'silent' anagrams? What is the efficient way to check?",
        options: [
          "Compare sorted versions",
          "Check length only",
          "Compare first letters",
          "Count vowels",
        ],
        answer: "Compare sorted versions",
        explanation:
          "Sort both strings: 'eilnst' === 'eilnst'. Alternatively use a frequency hashmap for O(n).",
        concept: "strings",
        difficulty: "medium",
        goal: "general",
      },
      {
        id: "str_m3",
        question:
          "A product code 'A1B2C3' needs all digits extracted. Best approach?",
        options: [
          "Regex /\\d/g",
          "Split by letters",
          "Check ASCII values in loop",
          "Both regex and ASCII check work",
        ],
        answer: "Both regex and ASCII check work",
        explanation:
          "Regex /\\d+/g extracts digits efficiently. ASCII: char >= '0' && char <= '9'. Both are O(n).",
        concept: "strings",
        difficulty: "medium",
        goal: "entrepreneurship",
      },
    ],
    hard: [
      {
        id: "str_h1",
        question:
          "Find the minimum window substring of 'ADOBECODEBANC' that contains all chars of 'ABC'.",
        options: ["'BANC'", "'ADOBEC'", "'CODEBA'", "'ODEBAN'"],
        answer: "'BANC'",
        explanation:
          "Sliding window with two pointers. Expand right until all chars covered, shrink left. Minimum is 'BANC' (length 4).",
        concept: "strings",
        difficulty: "hard",
        goal: "general",
      },
    ],
  },

  recursion: {
    easy: [
      {
        id: "rec_e1",
        question: "What is the base case of a factorial recursive function?",
        options: [
          "n === 1 or n === 0",
          "n > 10",
          "n is even",
          "There is no base case",
        ],
        answer: "n === 1 or n === 0",
        explanation:
          "Base case prevents infinite recursion. factorial(0) = 1 and factorial(1) = 1 are the stopping conditions.",
        concept: "recursion",
        difficulty: "easy",
        goal: "general",
      },
      {
        id: "rec_e2",
        question: "What happens if a recursive function has no base case?",
        options: [
          "It returns undefined",
          "Stack overflow / infinite loop",
          "It runs once",
          "It skips execution",
        ],
        answer: "Stack overflow / infinite loop",
        explanation:
          "Without a base case, the function calls itself indefinitely until the call stack exhausts memory.",
        concept: "recursion",
        difficulty: "easy",
        goal: "general",
      },
    ],
    medium: [
      {
        id: "rec_m1",
        question: "What is fibonacci(5) using recursion?",
        options: ["5", "8", "3", "13"],
        answer: "5",
        explanation:
          "fib(5) = fib(4) + fib(3) = 3 + 2 = 5. Sequence: 0,1,1,2,3,5,...",
        concept: "recursion",
        difficulty: "medium",
        goal: "general",
      },
      {
        id: "rec_m2",
        question:
          "A company has N levels of management. To reach the CEO from an employee, which traversal is recursive?",
        options: [
          "Tree traversal upward",
          "Linear search",
          "Binary search",
          "Hash lookup",
        ],
        answer: "Tree traversal upward",
        explanation:
          "Each level calls the parent node recursively until reaching root (CEO). Classic recursive tree traversal.",
        concept: "recursion",
        difficulty: "medium",
        goal: "entrepreneurship",
      },
      {
        id: "rec_m3",
        question:
          "How many recursive calls does computing fib(6) naively make?",
        options: ["25", "15", "10", "6"],
        answer: "25",
        explanation:
          "Naive recursion has exponential overlap. fib(6) makes 25 calls total. Memoization reduces this to O(n).",
        concept: "recursion",
        difficulty: "medium",
        goal: "general",
      },
    ],
    hard: [
      {
        id: "rec_h1",
        question:
          "Solve Tower of Hanoi for n=3 disks. Minimum moves required?",
        options: ["7", "6", "8", "5"],
        answer: "7",
        explanation:
          "Formula: 2^n - 1. For n=3: 2^3 - 1 = 7 moves. Each sub-problem moves n-1 disks to peg B, moves largest to C, then n-1 from B to C.",
        concept: "recursion",
        difficulty: "hard",
        goal: "general",
      },
    ],
  },

  sorting: {
    easy: [
      {
        id: "sort_e1",
        question: "Which sorting algorithm has worst-case O(n²) time?",
        options: ["Merge Sort", "Bubble Sort", "Quick Sort (best)", "Heap Sort"],
        answer: "Bubble Sort",
        explanation:
          "Bubble Sort always makes O(n²) comparisons. Merge Sort is always O(n log n). Quick Sort is O(n²) worst case but O(n log n) average.",
        concept: "sorting",
        difficulty: "easy",
        goal: "general",
      },
      {
        id: "sort_e2",
        question:
          "Sales figures [5,3,8,1,9,2] need to be ranked. Which sorted order is correct (ascending)?",
        options: [
          "[1,2,3,5,8,9]",
          "[9,8,5,3,2,1]",
          "[1,3,2,5,8,9]",
          "[2,1,3,5,8,9]",
        ],
        answer: "[1,2,3,5,8,9]",
        explanation:
          "Ascending sort arranges elements from smallest to largest. JavaScript's .sort((a,b) => a-b) achieves this.",
        concept: "sorting",
        difficulty: "easy",
        goal: "entrepreneurship",
      },
    ],
    medium: [
      {
        id: "sort_m1",
        question:
          "Merge sort splits array in half recursively. What is its time complexity?",
        options: ["O(n²)", "O(n log n)", "O(n)", "O(log n)"],
        answer: "O(n log n)",
        explanation:
          "log n levels of splitting × O(n) merge at each level = O(n log n). It's optimal for comparison-based sorting.",
        concept: "sorting",
        difficulty: "medium",
        goal: "general",
      },
      {
        id: "sort_m2",
        question:
          "Quick sort's performance depends on pivot selection. Worst case is when pivot is always?",
        options: [
          "The median element",
          "The smallest or largest element",
          "A random element",
          "The middle element",
        ],
        answer: "The smallest or largest element",
        explanation:
          "When pivot is min/max, one partition is empty, resulting in n recursive calls — O(n²). Randomized pivot avoids this.",
        concept: "sorting",
        difficulty: "medium",
        goal: "general",
      },
    ],
    hard: [
      {
        id: "sort_h1",
        question:
          "You have 1 million customer records sorted by ID. A new record arrives. Best data structure + algorithm?",
        options: [
          "Binary Search Tree insertion O(log n)",
          "Re-run merge sort O(n log n)",
          "Linear scan + insert O(n)",
          "Bucket sort O(n)",
        ],
        answer: "Binary Search Tree insertion O(log n)",
        explanation:
          "For a sorted, frequently updated dataset, a BST or skip list provides O(log n) insert + retrieve. Re-sorting 1M records is impractical.",
        concept: "sorting",
        difficulty: "hard",
        goal: "entrepreneurship",
      },
    ],
  },

  hashmaps: {
    easy: [
      {
        id: "hash_e1",
        question: "What is the average time complexity for hashmap lookup?",
        options: ["O(n)", "O(log n)", "O(1)", "O(n²)"],
        answer: "O(1)",
        explanation:
          "Hash functions map keys to indices directly, enabling constant-time average lookups. Worst case O(n) with all collisions.",
        concept: "hashmaps",
        difficulty: "easy",
        goal: "general",
      },
      {
        id: "hash_e2",
        question:
          "An online store tracks inventory: {'apples': 50, 'bananas': 20}. How to check if 'mango' exists?",
        options: [
          "inventory.has('mango') or 'mango' in inventory",
          "inventory.length > 0",
          "inventory.sort()",
          "inventory.indexOf('mango')",
        ],
        answer: "inventory.has('mango') or 'mango' in inventory",
        explanation:
          "Use .has() for Map or 'key' in object for plain objects. Both are O(1) average.",
        concept: "hashmaps",
        difficulty: "easy",
        goal: "entrepreneurship",
      },
    ],
    medium: [
      {
        id: "hash_m1",
        question:
          "Find the first non-repeating character in 'leetcode'.",
        options: ["'l'", "'e'", "'t'", "'c'"],
        answer: "'l'",
        explanation:
          "Build frequency map: l:1,e:3,t:1,c:1,o:1,d:1. Scan original string — first char with count 1 is 'l'.",
        concept: "hashmaps",
        difficulty: "medium",
        goal: "general",
      },
      {
        id: "hash_m2",
        question:
          "Count word frequency in 'to be or not to be'. Which word appears most?",
        options: ["'to' and 'be' (2 each)", "'or'", "'not'", "'be' only"],
        answer: "'to' and 'be' (2 each)",
        explanation:
          "Frequency map: {to:2, be:2, or:1, not:1}. Both 'to' and 'be' appear twice.",
        concept: "hashmaps",
        difficulty: "medium",
        goal: "general",
      },
      {
        id: "hash_m3",
        question:
          "A startup's referral system tracks who referred whom. Best data structure?",
        options: [
          "HashMap<userId, referrerId>",
          "Sorted Array",
          "Stack",
          "Queue",
        ],
        answer: "HashMap<userId, referrerId>",
        explanation:
          "O(1) lookup for any user's referrer. Critical for computing referral chains and payouts at scale.",
        concept: "hashmaps",
        difficulty: "medium",
        goal: "entrepreneurship",
      },
    ],
    hard: [
      {
        id: "hash_h1",
        question:
          "Implement LRU Cache with O(1) get and put. Which combination of data structures?",
        options: [
          "HashMap + Doubly Linked List",
          "Array + HashSet",
          "Stack + Queue",
          "BST + HashMap",
        ],
        answer: "HashMap + Doubly Linked List",
        explanation:
          "HashMap for O(1) key lookup, Doubly Linked List for O(1) move-to-front and evict-last. JavaScript's Map maintains insertion order natively.",
        concept: "hashmaps",
        difficulty: "hard",
        goal: "general",
      },
    ],
  },

  dynamic_programming: {
    easy: [
      {
        id: "dp_e1",
        question: "What is the core idea behind dynamic programming?",
        options: [
          "Divide and conquer without overlap",
          "Store results of subproblems to avoid recomputation",
          "Sort then search",
          "Use recursion with no memo",
        ],
        answer: "Store results of subproblems to avoid recomputation",
        explanation:
          "DP uses memoization (top-down) or tabulation (bottom-up) to reuse previously computed results, reducing exponential to polynomial time.",
        concept: "dynamic_programming",
        difficulty: "easy",
        goal: "general",
      },
      {
        id: "dp_e2",
        question:
          "A delivery company has optimal routes cached. This is an example of?",
        options: [
          "Memoization / DP",
          "Greedy algorithm",
          "Backtracking",
          "Binary search",
        ],
        answer: "Memoization / DP",
        explanation:
          "Caching previously computed optimal routes and reusing them is the essence of memoization — a top-down DP technique.",
        concept: "dynamic_programming",
        difficulty: "easy",
        goal: "entrepreneurship",
      },
    ],
    medium: [
      {
        id: "dp_m1",
        question:
          "Climbing stairs: n=5 steps, can take 1 or 2 at a time. How many distinct ways?",
        options: ["8", "5", "13", "10"],
        answer: "8",
        explanation:
          "dp[i] = dp[i-1] + dp[i-2]. dp[1]=1, dp[2]=2, dp[3]=3, dp[4]=5, dp[5]=8. Same as Fibonacci offset by 1.",
        concept: "dynamic_programming",
        difficulty: "medium",
        goal: "general",
      },
      {
        id: "dp_m2",
        question:
          "0/1 Knapsack: items with weights [2,3,4] and values [3,4,5], capacity=5. Max value?",
        options: ["7", "5", "9", "4"],
        answer: "7",
        explanation:
          "Build dp[capacity]: Take item1(w=2,v=3) + item2(w=3,v=4) = total weight 5, value 7. Item3 alone = value 5. dp table gives max value = 7 at capacity 5.",
        concept: "dynamic_programming",
        difficulty: "medium",
        goal: "general",
      },
      {
        id: "dp_m3",
        question:
          "A sales team tracks best revenue streak. Which DP problem is this similar to?",
        options: [
          "Maximum Subarray (Kadane's)",
          "Longest Common Subsequence",
          "Coin Change",
          "Edit Distance",
        ],
        answer: "Maximum Subarray (Kadane's)",
        explanation:
          "Finding the best consecutive revenue streak maps directly to max subarray sum. dp[i] = max(revenue[i], dp[i-1] + revenue[i]).",
        concept: "dynamic_programming",
        difficulty: "medium",
        goal: "entrepreneurship",
      },
    ],
    hard: [
      {
        id: "dp_h1",
        question:
          "Longest Common Subsequence of 'ABCBDAB' and 'BDCAB'. LCS length?",
        options: ["4", "5", "3", "6"],
        answer: "4",
        explanation:
          "LCS is 'BCAB' or 'BDAB' (length 4). Build 2D dp table: dp[i][j] = dp[i-1][j-1]+1 if match, else max(dp[i-1][j], dp[i][j-1]).",
        concept: "dynamic_programming",
        difficulty: "hard",
        goal: "general",
      },
    ],
  },

  graphs: {
    easy: [
      {
        id: "grp_e1",
        question: "What does BFS stand for and what does it explore first?",
        options: [
          "Breadth First Search — explores nearest neighbors first",
          "Binary First Sort — sorts by level",
          "Back First Scan — backtracks first",
          "BFS is the same as DFS",
        ],
        answer: "Breadth First Search — explores nearest neighbors first",
        explanation:
          "BFS uses a queue, visiting all nodes at current depth before going deeper. Perfect for shortest-path in unweighted graphs.",
        concept: "graphs",
        difficulty: "easy",
        goal: "general",
      },
      {
        id: "grp_e2",
        question:
          "A social network like LinkedIn uses graphs. What do nodes and edges represent?",
        options: [
          "Nodes = Users, Edges = Connections",
          "Nodes = Posts, Edges = Likes",
          "Nodes = Pages, Edges = Comments",
          "Nodes = Ads, Edges = Revenue",
        ],
        answer: "Nodes = Users, Edges = Connections",
        explanation:
          "Graph theory maps perfectly to social networks. Users are vertices, relationships are edges. Finding mutual friends = graph traversal.",
        concept: "graphs",
        difficulty: "easy",
        goal: "entrepreneurship",
      },
    ],
    medium: [
      {
        id: "grp_m1",
        question:
          "Detect a cycle in a directed graph. Which algorithm is best?",
        options: [
          "DFS with coloring (white/gray/black)",
          "BFS level-order",
          "Dijkstra's algorithm",
          "Binary Search on adjacency list",
        ],
        answer: "DFS with coloring (white/gray/black)",
        explanation:
          "Three-color DFS: white=unvisited, gray=in stack, black=done. A gray-to-gray edge means cycle. O(V+E) time.",
        concept: "graphs",
        difficulty: "medium",
        goal: "general",
      },
      {
        id: "grp_m2",
        question:
          "Find shortest delivery route between 5 warehouses (unweighted). Best algorithm?",
        options: ["BFS", "DFS", "Bubble Sort", "Binary Search"],
        answer: "BFS",
        explanation:
          "BFS guarantees shortest path in unweighted graphs. For weighted routes use Dijkstra's or A*.",
        concept: "graphs",
        difficulty: "medium",
        goal: "entrepreneurship",
      },
    ],
    hard: [
      {
        id: "grp_h1",
        question:
          "Dijkstra's algorithm fails with negative weights. Which algorithm handles them?",
        options: [
          "Bellman-Ford",
          "BFS",
          "DFS",
          "Prim's algorithm",
        ],
        answer: "Bellman-Ford",
        explanation:
          "Bellman-Ford relaxes all edges V-1 times, handling negative weights in O(VE). It also detects negative cycles. Dijkstra assumes non-negative weights.",
        concept: "graphs",
        difficulty: "hard",
        goal: "general",
      },
    ],
  },

  time_complexity: {
    easy: [
      {
        id: "tc_e1",
        question: "A loop runs n times inside another loop of n. Time complexity?",
        options: ["O(n)", "O(n²)", "O(log n)", "O(2n)"],
        answer: "O(n²)",
        explanation:
          "Nested loops: outer × inner = n × n = n². Common in naive sorting algorithms like Bubble Sort.",
        concept: "time_complexity",
        difficulty: "easy",
        goal: "general",
      },
      {
        id: "tc_e2",
        question: "Binary search halves the array each step. Time complexity?",
        options: ["O(n)", "O(n log n)", "O(log n)", "O(1)"],
        answer: "O(log n)",
        explanation:
          "Each step eliminates half the elements. For n=1024, only 10 steps needed (log₂1024=10). This is O(log n).",
        concept: "time_complexity",
        difficulty: "easy",
        goal: "general",
      },
      {
        id: "tc_e3",
        question:
          "Your app searches 1 million users. O(n) vs O(log n) — at what scale does it matter?",
        options: [
          "Always matters",
          "O(n) = 1M ops, O(log n) = 20 ops — huge difference at scale",
          "Only matters for <100 users",
          "They are equivalent",
        ],
        answer: "O(n) = 1M ops, O(log n) = 20 ops — huge difference at scale",
        explanation:
          "log₂(1,000,000) ≈ 20. A linear scan of 1M users vs 20 comparison jumps — this is why efficient algorithms matter at scale.",
        concept: "time_complexity",
        difficulty: "easy",
        goal: "entrepreneurship",
      },
    ],
    medium: [
      {
        id: "tc_m1",
        question:
          "Recursive fibonacci fib(n) = fib(n-1) + fib(n-2). Time complexity?",
        options: ["O(n)", "O(2^n)", "O(n log n)", "O(log n)"],
        answer: "O(2^n)",
        explanation:
          "Each call spawns 2 more calls, creating a binary tree of depth n. With memoization, reduces to O(n).",
        concept: "time_complexity",
        difficulty: "medium",
        goal: "general",
      },
      {
        id: "tc_m2",
        question:
          "What is the space complexity of merge sort?",
        options: ["O(1)", "O(log n)", "O(n)", "O(n²)"],
        answer: "O(n)",
        explanation:
          "Merge sort creates temporary arrays at each merge step. Total auxiliary space across all levels is O(n).",
        concept: "time_complexity",
        difficulty: "medium",
        goal: "general",
      },
    ],
    hard: [
      {
        id: "tc_h1",
        question:
          "A function does O(log n) work at each of n nodes in a binary tree. Total complexity?",
        options: ["O(n log n)", "O(n²)", "O(log² n)", "O(n)"],
        answer: "O(n log n)",
        explanation:
          "n nodes × O(log n) work per node = O(n log n). This applies to algorithms like heap sort where heapify runs on each node.",
        concept: "time_complexity",
        difficulty: "hard",
        goal: "general",
      },
    ],
  },
};

// Flatten all questions for easy lookup
export function getAllQuestions() {
  const all = [];
  for (const concept of Object.keys(QUESTION_BANK)) {
    for (const diff of ["easy", "medium", "hard"]) {
      const qs = QUESTION_BANK[concept][diff] || [];
      all.push(...qs);
    }
  }
  return all;
}

export function getQuestionsByConceptAndDiff(concept, difficulty) {
  return QUESTION_BANK[concept]?.[difficulty] || [];
}
