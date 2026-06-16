const JOBS_DATA = [
  {
    id: "job-1",
    title: "Senior Angular Developer",
    company: "DevFlow Solutions",
    logoColor: "#dd0031",
    logoText: "DF",
    location: "Bangalore, India (Hybrid)",
    type: "Full-time",
    experience: "Senior (5+ years)",
    salary: "₹18 - ₹24 LPA",
    posted: "2 days ago",
    description: "We are looking for a Senior Angular Developer to lead our front-end architecture. You will be responsible for creating highly performant, accessible, and scalable web applications using Angular 16/17 (Signals, Standalone Components).",
    requirements: [
      "5+ years of software development experience with 3+ years specifically in Angular.",
      "Deep understanding of RxJS, NgRx, and State Management.",
      "Experience with Angular Signals and standalone component patterns.",
      "Strong command of HTML5, CSS3/SCSS, and modern responsive design layouts."
    ]
  },
  {
    id: "job-2",
    title: "JavaScript Specialist (Node.js/React)",
    company: "InnoSyst Tech",
    logoColor: "#f7df1e",
    logoText: "IS",
    location: "Remote (India)",
    type: "Full-time",
    experience: "Mid-level (3-5 years)",
    salary: "₹12 - ₹16 LPA",
    posted: "1 day ago",
    description: "InnoSyst is seeking an expert JavaScript Developer who lives and breathes asynchronous execution, closures, prototypes, and engines (V8). You'll build core microservices and microfrontends.",
    requirements: [
      "Excellent understanding of Vanilla JS (ES6+), Event Loop, and Scope.",
      "Proficient in Node.js (Express/NestJS) and/or React.js.",
      "Strong debugging skills and memory profiling experience.",
      "Familiarity with CI/CD pipelines and AWS deployment."
    ]
  },
  {
    id: "job-3",
    title: "SDE - 1 (DSA & Backend Focus)",
    company: "ScaleGrid Systems",
    logoColor: "#1e3a8a",
    logoText: "SG",
    location: "Hyderabad, India (In-office)",
    type: "Full-time",
    experience: "Entry-level (1-2 years)",
    salary: "₹10 - ₹14 LPA",
    posted: "3 days ago",
    description: "ScaleGrid builds distributed database infrastructure. We need an engineer with strong algorithmic foundation, understanding of OS internals, and clean coding practices in Java or C++.",
    requirements: [
      "Strong knowledge of Data Structures and Algorithms (Trees, Graphs, DP).",
      "Hands-on experience with Java, Go, or C++.",
      "Solid understanding of relational database schema design and SQL.",
      "Bachelor's degree in Computer Science or related engineering field."
    ]
  },
  {
    id: "job-4",
    title: "Frontend Engineering Intern (Angular/JS)",
    company: "WebSoft Inc",
    logoColor: "#4f46e5",
    logoText: "WS",
    location: "Pune, India (Remote)",
    type: "Internship",
    experience: "Fresher (0-1 year)",
    salary: "₹30,000 / month",
    posted: "Just now",
    description: "Kickstart your career with a hands-on internship. You will work alongside senior engineers building widgets, updating Angular templates, and writing unit tests.",
    requirements: [
      "Basic understanding of HTML, CSS, and JavaScript.",
      "Exposure to Angular or another framework in college projects.",
      "Good communication skills and eager to learn.",
      "Available for a full-time internship of 6 months."
    ]
  }
];

const PREPARATION_DATA = {
  angular: {
    title: "Angular Preparation",
    color: "#dd0031",
    notes: [
      {
        title: "Angular Signals",
        content: `Angular Signals introduce a reactive model that tracks where and how state is used in your application, optimizing change detection.
        
### Key Concepts:
- **Writable Signals**: Created using \`signal(initialValue)\`. Updated using \`.set(newValue)\` or \`.update(val => val + 1)\`.
- **Computed Signals**: Read-only signals derived from other signals using \`computed(() => ...)\`. Automatically re-evaluate when dependencies change.
- **Effects**: Side-effects triggered automatically when dependencies change using \`effect(() => ...)\`.

\`\`\`typescript
import { signal, computed } from '@angular/core';

// Writable Signal
const count = signal(0);

// Computed Signal
const doubleCount = computed(() => count() * 2);

// Update
count.update(value => value + 1);
\`\`\``
      },
      {
        title: "Standalone Components",
        content: `Angular modules (\`NgModule\`) are now optional. Standalone components, directives, and pipes specify their dependencies directly.

### Benefits:
- Easier imports and declarations.
- Direct path to lazy loading routes.
- Cleaner project structure.

\`\`\`typescript
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-user',
  standalone: true,
  imports: [CommonModule],
  template: \`<div>{{ name }}</div>\`
})
export class UserComponent {
  name = 'Alex';
}
\`\`\``
      }
    ],
    problems: [
      {
        id: "ang-p1",
        title: "Implement Signals Evaluator",
        difficulty: "Easy",
        description: "Write a function `calculateTotal` that takes a `priceSignal` (object with `.get()` and `.set()`) and a `quantitySignal` (object with `.get()` and `.set()`), and returns an object representing a computed signal. This computed signal object must have a `value()` method that returns price * quantity.",
        initialCode: `// Complete the function
function calculateTotal(priceSignal, quantitySignal) {
  return {
    value: () => {
      // Your code here
      
    }
  };
}`,
        testCases: [
          {
            input: "price=10, qty=5 -> update price to 15",
            run: `
              const p = { val: 10, get() { return this.val; }, set(v) { this.val = v; } };
              const q = { val: 5, get() { return this.val; }, set(v) { this.val = v; } };
              const total = calculateTotal(p, q);
              let val1 = total.value();
              p.set(15);
              let val2 = total.value();
              return val1 === 50 && val2 === 75;
            `
          }
        ]
      }
    ]
  },
  javascript: {
    title: "JavaScript Engine & Concepts",
    color: "#f7df1e",
    notes: [
      {
        title: "Understanding Closures",
        content: `A **closure** is the combination of a function bundled together (enclosed) with references to its surrounding state (the **lexical environment**). 
In other words, a closure gives an inner function access to the outer function's scope even after the outer function has returned.

### Key Use Cases:
- Data Privacy / Encapsulation.
- Function factories (functions creating specialized functions).
- Maintaining state in asynchronous callbacks.

\`\`\`javascript
function outer() {
  let counter = 0;
  return function inner() {
    counter++;
    return counter;
  }
}
const increment = outer();
console.log(increment()); // 1
console.log(increment()); // 2
\`\`\``
      },
      {
        title: "The Event Loop",
        content: `JavaScript is single-threaded, meaning it can only execute one command at a time. The event loop is what allows JS to perform non-blocking I/O operations despite this limitation.

### Execution Order:
1. **Call Stack**: Synchronous code executes here.
2. **Microtask Queue**: Promises, MutationObservers. (Executed *immediately* after the current script finishes, before the next event loop tick).
3. **Macrotask Queue**: setTimeout, setInterval, I/O, UI rendering.

> [!NOTE]
> Microtasks always have priority over macrotasks. If a microtask schedules another microtask, it will run before the next macrotask.`
      }
    ],
    problems: [
      {
        id: "js-p1",
        title: "Create a Debounce Function",
        difficulty: "Medium",
        description: "Implement a basic `debounce` function that delays the execution of a callback until after `delay` milliseconds have elapsed since the last time the debounced function was invoked.",
        initialCode: `function debounce(func, delay) {
  // Implement debounce
  let timer;
  return function(...args) {
    clearTimeout(timer);
    timer = setTimeout(() => func(...args), delay);
  };
}`,
        testCases: [
          {
            input: "trigger multiple times rapidly",
            run: `
              let count = 0;
              const increment = () => { count++; };
              const debounced = debounce(increment, 10);
              debounced();
              debounced();
              debounced();
              return new Promise((resolve) => {
                setTimeout(() => {
                  resolve(count === 1);
                }, 25);
              });
            `
          }
        ]
      },
      {
        id: "js-p2",
        title: "Flatten a Nested Array",
        difficulty: "Easy",
        description: "Write a function `flatten(arr)` that flattens a nested array of arbitrary depth without using JS's built-in `Array.prototype.flat()`.",
        initialCode: `function flatten(arr) {
  // Your code here
  
}`,
        testCases: [
          {
            input: "[1, [2, [3, 4], 5]]",
            run: `
              const res = flatten([1, [2, [3, 4], 5]]);
              return JSON.stringify(res) === "[1,2,3,4,5]";
            `
          }
        ]
      }
    ]
  },
  dsa: {
    title: "Data Structures & Algorithms",
    color: "#3b82f6",
    notes: [
      {
        title: "Asymptotic Analysis (Big O)",
        content: `Big O notation is used to describe the efficiency of an algorithm in terms of how its execution time or memory space scales with input size.

### Complexity Classes:
- **O(1)**: Constant (e.g., Array index lookup).
- **O(log n)**: Logarithmic (e.g., Binary Search).
- **O(n)**: Linear (e.g., Single traversal of an array).
- **O(n log n)**: Linearithmic (e.g., Merge Sort, Quick Sort).
- **O(n²)**: Quadratic (e.g., Nested loops, Bubble Sort).`
      },
      {
        title: "Dynamic Programming Strategy",
        content: `Dynamic Programming (DP) is an algorithmic paradigm that solves a complex problem by breaking it down into subproblems, solving each subproblem once, and storing their solutions (often using memoization or tabulating).

### Properties required for DP:
1. **Overlapping Subproblems**: Subproblems are reused multiple times.
2. **Optimal Substructure**: The optimal solution to the problem can be constructed from optimal solutions to its subproblems.`
      }
    ],
    problems: [
      {
        id: "dsa-p1",
        title: "Two Sum",
        difficulty: "Easy",
        description: "Given an array of integers `nums` and an integer `target`, return indices of the two numbers such that they add up to `target`. You may assume each input would have exactly one solution, and you may not use the same element twice.",
        initialCode: `function twoSum(nums, target) {
  // Your code here
  
}`,
        testCases: [
          {
            input: "[2, 7, 11, 15], target = 9",
            run: `
              const res = twoSum([2, 7, 11, 15], 9);
              return JSON.stringify(res.sort()) === "[0,1]";
            `
          }
        ]
      }
    ]
  },
  technical: {
    title: "Technical Core (OS, DBMS, CN)",
    color: "#8b5cf6",
    notes: [
      {
        title: "DBMS: ACID Properties",
        content: `To maintain integrity, relational databases execute transactions adhering to the **ACID** model:
        
- **Atomicity**: The entire transaction completes, or nothing changes. All or nothing.
- **Consistency**: A transaction moves the database from one valid state to another, upholding constraints.
- **Isolation**: Concurrent transactions execute as if they were running sequentially.
- **Durability**: Once committed, changes survive database crashes.`
      },
      {
        title: "Computer Networks: TCP vs UDP",
        content: `| Feature | TCP (Transmission Control Protocol) | UDP (User Datagram Protocol) |
|---|---|---|
| **Connection** | Connection-oriented | Connectionless |
| **Reliability** | Guaranteed delivery, ordering | No guarantee, packet loss possible |
| **Speed** | Slower (overhead of handshake/flow control) | Faster (minimal overhead) |
| **Use Case** | Web browsing, Email, File transfer | Video streaming, Gaming, DNS |`
      }
    ],
    problems: [
      {
        id: "tech-p1",
        title: "Write SQL for Nth Highest Salary",
        difficulty: "Medium",
        description: "Given a table \`Employee\` with columns \`id\` and \`salary\`, write a conceptual SQL query string to find the 2nd highest salary. (Return it as a string from the JavaScript function).",
        initialCode: `function getSQLQuery() {
  // Return the query string
  return "";
}`,
        testCases: [
          {
            input: "Checks query for standard LIMIT/OFFSET or subquery syntax",
            run: `
              const q = getSQLQuery().toLowerCase();
              return q.includes("select") && q.includes("salary") && (q.includes("limit") || q.includes("offset") || q.includes("max"));
            `
          }
        ]
      }
    ]
  },
  hr: {
    title: "HR & Behavioral Prep",
    color: "#ec4899",
    notes: [
      {
        title: "The STAR Interview Method",
        content: `When answering behavioral questions (e.g., "Tell me about a time you failed"), structure your answer using **STAR**:

- **Situation**: Set the scene and give necessary context.
- **Task**: Describe what your responsibility was.
- **Action**: Explain the *exact* steps you took to address the problem.
- **Result**: Highlight the outcome, quantifying achievements where possible.`
      },
      {
        title: "Common Questions & Outlines",
        content: `### 1. "Tell me about yourself."
Keep it to 2 minutes. Focus on:
- Present: Your current role/education & recent wins.
- Past: Relevant experience & skills gained.
- Future: Why this role at this company is the perfect next step.

### 2. "Why do you want to join our company?"
Show that you researched them:
- Highlight their culture or recent achievements.
- Align their tech stack or product direction with your personal learning goals.`
      }
    ],
    problems: [
      {
        id: "hr-p1",
        title: "Practice: Handling Project Conflict",
        difficulty: "Medium",
        description: "Draft a 150-word response using the STAR method answering: 'Describe a situation where you had a conflict with a team member during a project and how you resolved it.' We will evaluate the structure of your response.",
        initialCode: `function getSTARAnswer() {
  // Return your response string
  return \`Situation:
Task:
Action:
Result:\`;
}`,
        testCases: [
          {
            input: "Evaluating STAR headings and word count",
            run: `
              const ans = getSTARAnswer();
              const words = ans.split(/\\s+/).length;
              return ans.includes("Situation:") && ans.includes("Task:") && ans.includes("Action:") && ans.includes("Result:") && words > 20;
            `
          }
        ]
      }
    ]
  }
};

const COMPANIES_DATA = [
  {
    name: "Google",
    tagline: "Organize the world's information",
    logoColor: "#4285f4",
    logoText: "G",
    eligibility: {
      degree: "B.Tech/M.Tech in CS/IT/ECE or equivalent",
      cgpa: "6.5+ CGPA or 65% in graduation",
      backlogs: "No active backlogs at the time of recruitment"
    },
    pattern: [
      { section: "Online Coding Assessment", duration: "90 Mins", questions: "2 Coding Questions (Medium-Hard)" },
      { section: "Technical Interview Rounds (x3)", duration: "45 Mins each", questions: "DSA, System Design, Graph Algorithms" },
      { section: "Googleyness (HR/Behavioral)", duration: "45 Mins", questions: "Conflict resolution, leadership scenarios" }
    ],
    syllabus: [
      "Advanced DSA (Graphs, Dynamic Programming, Segment Trees, Trie)",
      "System Design (Scale, Sharding, Microservices)",
      "Core CS fundamentals (OS Memory Management, Networking protocols)"
    ],
    strategy: "Focus heavily on thinking out loud. Speed is important, but showing clean code structure and analyzing time complexity (Big O) is paramount. Practice LeetCode medium/hard, particularly Graph & DP topics."
  },
  {
    name: "Amazon",
    tagline: "Earth's most customer-centric company",
    logoColor: "#ff9900",
    logoText: "A",
    eligibility: {
      degree: "B.E / B.Tech / M.E / M.Tech / MCA",
      cgpa: "6.0+ CGPA or 60%",
      backlogs: "Max 1 active backlog permitted in registration"
    },
    pattern: [
      { section: "Online Assessment (OA)", duration: "120 Mins", questions: "2 Coding Questions + Work Style Assessment" },
      { section: "Technical Rounds (x2)", duration: "60 Mins each", questions: "DSA, Coding optimization, OOP Design" },
      { section: "Bar Raiser Interview", duration: "60 Mins", questions: "System Design + Heavy focus on Amazon Leadership Principles" }
    ],
    syllabus: [
      "Data Structures: Trees, HashMaps, Heap/Priority Queues",
      "Algorithms: BFS/DFS, Greedy, Dynamic Programming",
      "Amazon's 16 Leadership Principles (Customer Obsession, Deliver Results, etc.)"
    ],
    strategy: "Always weave Amazon's Leadership Principles into your answers during all rounds, especially the Bar Raiser. Master heap-based problems and tree traversals."
  },
  {
    name: "TCS (NQT - Ninja & Digital)",
    tagline: "Building on belief",
    logoColor: "#1f2937",
    logoText: "TCS",
    eligibility: {
      degree: "B.E / B.Tech / M.E / M.Tech / MCA / M.Sc",
      cgpa: "6.0 CGPA or 60% throughout academics (10th, 12th, Degree)",
      backlogs: "Up to 1 active backlog allowed at the time of test"
    },
    pattern: [
      { section: "Part A: Foundation Section", duration: "75 Mins", questions: "Numerical Ability, Verbal, Reasoning Ability" },
      { section: "Part B: Advanced Section", duration: "90 Mins", questions: "Advanced Quantitative, Advanced Reasoning, Coding (2 questions)" }
    ],
    syllabus: [
      "Aptitude: Time & Work, Percentages, Profit/Loss, Geometry",
      "Coding: Arrays, Strings, Basic Math algorithms (Prime, GCD, Matrix)"
    ],
    strategy: "Perfect your speed in aptitude. Part A is qualifying. For TCS Digital, you must solve both coding questions cleanly within the allotted time."
  }
];

const DSA_SHEET_DATA = [
  {
    topic: "Arrays",
    problems: [
      { id: "arr-1", title: "Find the Maximum and Minimum in an Array", difficulty: "Easy", link: "https://www.geeksforgeeks.org/maximum-and-minimum-in-an-array/", leetcode: "" },
      { id: "arr-2", title: "Reverse the Array", difficulty: "Easy", link: "https://practice.geeksforgeeks.org/problems/reverse-an-array/0", leetcode: "" },
      { id: "arr-3", title: "Kth Smallest/Largest Element", difficulty: "Medium", link: "https://practice.geeksforgeeks.org/problems/kth-smallest-element5635/1", leetcode: "https://leetcode.com/problems/kth-largest-element-in-an-array/" },
      { id: "arr-4", title: "Kadane's Algorithm (Max Subarray Sum)", difficulty: "Medium", link: "https://practice.geeksforgeeks.org/problems/kadanes-algorithm-1587115620/1", leetcode: "https://leetcode.com/problems/maximum-subarray/" }
    ]
  },
  {
    topic: "Strings",
    problems: [
      { id: "str-1", title: "Reverse a String", difficulty: "Easy", link: "https://leetcode.com/problems/reverse-string/", leetcode: "https://leetcode.com/problems/reverse-string/" },
      { id: "str-2", title: "Palindrome String Check", difficulty: "Easy", link: "https://practice.geeksforgeeks.org/problems/is-palindrome0732/1", leetcode: "https://leetcode.com/problems/valid-palindrome/" },
      { id: "str-3", title: "Find Duplicate Characters in a String", difficulty: "Easy", link: "https://www.geeksforgeeks.org/print-all-the-duplicates-in-the-input-string/", leetcode: "" },
      { id: "str-4", title: "Longest Substring Without Repeating Characters", difficulty: "Medium", link: "https://practice.geeksforgeeks.org/problems/longest-distinct-characters-in-string5848/1", leetcode: "https://leetcode.com/problems/longest-substring-without-repeating-characters/" }
    ]
  },
  {
    topic: "Linked Lists",
    problems: [
      { id: "ll-1", title: "Reverse a Linked List", difficulty: "Easy", link: "https://practice.geeksforgeeks.org/problems/reverse-a-linked-list/1", leetcode: "https://leetcode.com/problems/reverse-linked-list/" },
      { id: "ll-2", title: "Detect Loop in Linked List", difficulty: "Medium", link: "https://practice.geeksforgeeks.org/problems/detect-loop-in-linked-list/1", leetcode: "https://leetcode.com/problems/linked-list-cycle/" },
      { id: "ll-3", title: "Merge Two Sorted Linked Lists", difficulty: "Easy", link: "https://practice.geeksforgeeks.org/problems/merge-two-sorted-linked-lists/1", leetcode: "https://leetcode.com/problems/merge-two-sorted-lists/" }
    ]
  },
  {
    topic: "Trees",
    problems: [
      { id: "tree-1", title: "Height of Binary Tree", difficulty: "Easy", link: "https://practice.geeksforgeeks.org/problems/height-of-binary-tree/1", leetcode: "https://leetcode.com/problems/maximum-depth-of-binary-tree/" },
      { id: "tree-2", title: "Level Order Traversal", difficulty: "Easy", link: "https://practice.geeksforgeeks.org/problems/level-order-traversal/1", leetcode: "https://leetcode.com/problems/binary-tree-level-order-traversal/" },
      { id: "tree-3", title: "Diameter of a Binary Tree", difficulty: "Medium", link: "https://practice.geeksforgeeks.org/problems/diameter-of-binary-tree/1", leetcode: "https://leetcode.com/problems/diameter-of-binary-tree/" }
    ]
  },
  {
    topic: "Dynamic Programming",
    problems: [
      { id: "dp-1", title: "0-1 Knapsack Problem", difficulty: "Hard", link: "https://practice.geeksforgeeks.org/problems/0-1-knapsack-problem0945/1", leetcode: "" },
      { id: "dp-2", title: "Longest Common Subsequence", difficulty: "Medium", link: "https://practice.geeksforgeeks.org/problems/longest-common-subsequence-1587115620/1", leetcode: "https://leetcode.com/problems/longest-common-subsequence/" },
      { id: "dp-3", title: "Coin Change Problem", difficulty: "Medium", link: "https://practice.geeksforgeeks.org/problems/coin-change2448/1", leetcode: "https://leetcode.com/problems/coin-change/" }
    ]
  }
];

window.JOBS_DATA = JOBS_DATA;
window.PREPARATION_DATA = PREPARATION_DATA;
window.COMPANIES_DATA = COMPANIES_DATA;
window.DSA_SHEET_DATA = DSA_SHEET_DATA;
