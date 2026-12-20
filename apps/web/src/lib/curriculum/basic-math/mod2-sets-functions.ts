import type { TopicLesson } from "../types";

export const BM_MOD2_TOPICS: TopicLesson[] = [
  {
    slug: "sets-algebra-counting",
    number: "2.1",
    title: "Set Theory, Algebra of Sets & Counting Principles",
    shortTitle: "Sets & Counting",
    chapterId: "bm-mod2",
    stewartRef: "Part I · Ch 2a · Week 3",
    lectureRef: "Dr. Chng Slides 2a · Devlin Ch 1",
    tutorialRef: "Part I Tutorial 3 (Q1–Q3)",
    estimatedMinutes: 24,
    summary:
      "Master set-builder notation, subsets vs. elements, power sets ($|\\mathcal{P}(A)| = 2^n$), algebra of sets, element-chasing proofs, Inclusion–Exclusion counting, and Cartesian products.",
    prerequisites: ["1.1 Symbolic Logic & De Morgan's Laws"],
    hook: {
      question: "Why does the empty set $\\emptyset$ have size $0$, while $\\{\\emptyset\\}$ has size $1$ — and how many subsets does a 10-element set have?",
      story:
        "Think of a set as a labeled box. The empty set $\\emptyset = \\{\\}$ is an empty box — zero items inside. The set $\\{\\emptyset\\}$ is a box *containing* an empty box — that's ONE item! Now imagine choosing a subset of $n$ items: for each item you flip a single Yes/No light switch. Two choices per item across $n$ items gives $2 \\times 2 \\times \\cdots \\times 2 = 2^n$ subsets — so a 10-element set already has $1024$ subsets!",
    },
    visuals: [
      {
        kind: "bm-sets-relations-functions",
        title: "Interactive Venn Algebra, Relations & Functions Lab",
        caption:
          "Use the 'Set Algebra' tab to inspect A ∪ B, A ∩ B, A \\ B, symmetric difference, and De Morgan's Law (A ∪ B)' = A' ∩ B' with live Inclusion–Exclusion counts.",
        tryPrompts: [
          "Click (A ∪ B)' and compare its highlighted region with A' ∩ B' — notice they are identical!",
          "Adjust |A|, |B|, and |A ∩ B| sliders and check that |A ∪ B| = |A| + |B| - |A ∩ B| prevents double counting.",
        ],
      },
    ],
    blocks: [
      {
        type: "definition",
        title: "Element ($\\in$), Subset ($\\subseteq$), Power Set & Cartesian Product",
        source: "SIM1001 Part I Ch 2a",
        body:
          "$A \\subseteq B$ means $\\forall x,\\; (x \\in A \\to x \\in B)$. Two sets are **equal** ($A = B$) iff $A \\subseteq B$ AND $B \\subseteq A$ (the **double-inclusion proof method**). The **power set** $\\mathcal{P}(A)$ is the set of ALL subsets of $A$, with $|\\mathcal{P}(A)| = 2^{|A|}$. The **Cartesian product** $A \\times B = \\{(a, b) \\mid a \\in A,\\; b \\in B\\}$ consists of ordered pairs, with $|A \\times B| = |A| \\cdot |B|$.",
        formula:
          "A = B \\iff (A \\subseteq B \\land B \\subseteq A), \\qquad |\\mathcal{P}(A)| = 2^{|A|}, \\qquad |A \\times B| = |A|\\,|B|",
      },
      {
        type: "formula-grid",
        heading: "Algebra of Sets & Principle of Inclusion–Exclusion (PIE)",
        items: [
          {
            name: "Set De Morgan's Laws",
            formula: "(A \\cup B)' = A' \\cap B', \\quad (A \\cap B)' = A' \\cup B'",
            meaning: "Complement flips union to intersection and vice versa — exact mirror of logical De Morgan!",
          },
          {
            name: "Set Difference Identity",
            formula: "A - B = A \\cap B'",
            meaning: "Rewrites subtraction into intersection so Distributive & De Morgan laws apply cleanly.",
          },
          {
            name: "2-Set Inclusion–Exclusion",
            formula: "|A \\cup B| = |A| + |B| - |A \\cap B|",
            meaning: "Subtract the overlap once because $|A| + |B|$ counted it twice.",
          },
          {
            name: "3-Set Inclusion–Exclusion",
            formula: "|A \\cup B \\cup C| = \\sum |A| - \\sum |A \\cap B| + |A \\cap B \\cap C|",
            meaning: "Alternating $+, -, +$ restores exact counts for triple overlaps.",
          },
        ],
      },
      {
        type: "callout",
        tone: "exam",
        title: "Exam Gold: How to Prove Set Equality $A = B$",
        body:
          "Never rely on a Venn diagram alone as a formal proof in SIM1001! Use either **(1) Element-chasing**: take arbitrary $x \\in A$, prove $x \\in B$ (showing $A \\subseteq B$), then reverse ($B \\subseteq A$); OR **(2) Algebraic Set Laws**: start from the LHS and rewrite using $A - B = A \\cap B'$, Distributive, De Morgan, and Complement laws.",
      },
    ],
    misconceptions: [
      {
        trap: "Confusing $\\in$ (is an element of) with $\\subseteq$ (is a subset of).",
        whyItHappens: "Both symbols express a 'belongs inside' relationship.",
        correction:
          "If $A = \\{1, 2\\}$, then $1 \\in A$ (True), $\\{1\\} \\subseteq A$ (True), $\\{1\\} \\in \\mathcal{P}(A)$ (True), while $1 \\subseteq A$ is **FALSE** (1 is a number, not a set!). Always note $\\emptyset \\subseteq A$ is ALWAYS True for every set $A$.",
      },
      {
        trap: "Assuming $A \\times B = B \\times A$.",
        whyItHappens: "Multiplication of numbers is commutative, so students expect Cartesian products to commute.",
        correction:
          "Ordered pairs care about order: $(1, 3) \\neq (3, 1)$! Thus $A \\times B = B \\times A$ ONLY when $A = B$ or one of $A, B$ is empty.",
      },
    ],
    workedExamples: [
      {
        title: "Proving Set Equality with Set-Builder Definitions",
        source: "SIM1001 Part I Tutorial 3, Q2(b)–(d)",
        difficulty: "Standard",
        problem:
          "Determine whether $A = B$: (i) $A = \\{x \\mid x = 2n + 1,\\; n \\in \\mathbb{Z}\\}$ and $B = \\{x \\mid x = 2n - 9,\\; n \\in \\mathbb{Z}\\}$. (ii) $A = \\{x \\in \\mathbb{R} \\mid x^2 + 2 = 0\\}$ and $B = \\{x \\in \\mathbb{Q} \\mid x^2 - 2 = 0\\}$.",
        strategy: "Use double inclusion ($A \\subseteq B$ and $B \\subseteq A$) for (i), and check whether any elements satisfy the domain conditions for (ii).",
        steps: [
          {
            label: "Show $A \\subseteq B$ for (i)",
            math: "x = 2n + 1 = 2(n + 5) - 9 \\quad (k = n + 5 \\in \\mathbb{Z}) \\implies x \\in B",
            why: "Shifting the integer index by $+5$ writes every element of $A$ in $B$'s exact form.",
          },
          {
            label: "Show $B \\subseteq A$ for (i)",
            math: "x = 2m - 9 = 2(m - 5) + 1 \\quad (n = m - 5 \\in \\mathbb{Z}) \\implies x \\in A",
            why: "Both sets are simply the set of all odd integers, so $A = B$!",
          },
          {
            label: "Evaluate both sets in (ii)",
            math: "x^2 = -2 \\text{ has no } x \\in \\mathbb{R} \\implies A = \\emptyset; \\qquad x = \\pm\\sqrt{2} \\notin \\mathbb{Q} \\implies B = \\emptyset",
            why: "Two empty sets have the exact same elements (none), so $A = B = \\emptyset$!",
          },
        ],
        finalAnswer: "Both (i) and (ii) have **$A = B$**!",
      },
      {
        title: "Cartesian Product Intersection Identity",
        source: "SIM1001 Part I Tutorial 3, Q3 Style",
        difficulty: "Exam-Level",
        problem:
          "Let $A = \\{1, 2, 3, 4\\}$ and $B = \\{1, 3, 5\\}$. Compare $(A \\times B) \\cap (B \\times A)$ with $(A \\cap B) \\times (A \\cap B)$.",
        strategy: "Test membership of an arbitrary ordered pair $(x, y)$ in both sets!",
        steps: [
          {
            label: "Compute $A \\cap B$",
            math: "A \\cap B = \\{1, 3\\} \\implies (A \\cap B) \\times (A \\cap B) = \\{(1,1),(1,3),(3,1),(3,3)\\}",
            why: "There are $2 \\times 2 = 4$ ordered pairs.",
          },
          {
            label: "Element-chasing proof for ANY sets $A, B$",
            math: "(x, y) \\in (A \\times B) \\cap (B \\times A) \\iff (x \\in A \\land y \\in B) \\land (x \\in B \\land y \\in A) \\iff (x \\in A \\cap B) \\land (y \\in A \\cap B)",
            why: "This holds universally — $(A \\times B) \\cap (B \\times A) = (A \\cap B)^2$ ALWAYS!",
          },
        ],
        finalAnswer:
          "They are **equal**: both equal $\\{(1,1), (1,3), (3,1), (3,3)\\}$.",
      },
    ],
    quickChecks: [
      {
        id: "bm-2-1-q1",
        prompt: "If $|A| = 3$, how many elements are in the power set $\\mathcal{P}(\\mathcal{P}(A))$?",
        options: ["$8$", "$16$", "$64$", "$256$"],
        correctIndex: 3,
        hint: "First find $|\\mathcal{P}(A)| = 2^3$, then apply $2^{|\\mathcal{P}(A)|}$.",
        explanation: "$|\\mathcal{P}(A)| = 2^3 = 8$, so $|\\mathcal{P}(\\mathcal{P}(A))| = 2^8 = 256$.",
      },
      {
        id: "bm-2-1-q2",
        prompt: "In a class of 50 students, 32 take Calculus, 28 take Statistics, and 15 take both. How many take NEITHER?",
        options: ["$5$", "$10$", "$15$", "$20$"],
        correctIndex: 0,
        hint: "Use $|C \\cup S| = |C| + |S| - |C \\cap S|$, then subtract from 50.",
        explanation: "$|C \\cup S| = 32 + 28 - 15 = 45$, so $50 - 45 = 5$ take neither.",
      },
    ],
    keyTakeaways: [
      "Always prove set equality via double inclusion ($x \\in A \\iff x \\in B$) or algebraic set laws.",
      "Every $n$-element set has $2^n$ subsets (including $\\emptyset$ and itself).",
      "Inclusion–Exclusion corrects for double-counted overlaps: $|A \\cup B| = |A| + |B| - |A \\cap B|$.",
    ],
  },

  {
    slug: "relations-equivalence-partitions",
    number: "2.2",
    title: "Relations, Equivalence Classes & Partitions",
    shortTitle: "Relations & Partitions",
    chapterId: "bm-mod2",
    stewartRef: "Part I · Ch 2b · Week 3",
    lectureRef: "Dr. Chng Slides 2b · Extra Notes on Partitions",
    tutorialRef: "Part I Tutorial 3 (Q4–Q6)",
    estimatedMinutes: 26,
    summary:
      "Represent binary relations as sets of pairs, digraphs, and zero-one matrices; check Reflexive, Symmetric, Antisymmetric, and Transitive properties; and connect Equivalence Relations directly to Partitions.",
    prerequisites: ["2.1 Sets & Cartesian Products"],
    hook: {
      question: "What do 'same remainder modulo 3', 'parallel lines', and 'same birthday month' all have in common?",
      story:
        "Each one slices a giant universe into clean, non-overlapping buckets (a **partition**) with zero leftovers and zero overlaps! Every time you define a 'sameness' rule that is **Reflexive** (you match yourself), **Symmetric** (if A matches B, B matches A), and **Transitive** (if A matches B and B matches C, A matches C), mathematics guarantees your set shatters cleanly into disjoint **equivalence classes**.",
    },
    visuals: [
      {
        kind: "bm-sets-relations-functions",
        title: "Relation Digraph & Equivalence Partition Visualizer",
        caption:
          "Switch to the 'Relations' tab to compare an Equivalence Relation (mod 3 clusters), a Partial Order (divisibility), and a Non-Transitive relation — with live R/S/T property badges!",
        tryPrompts: [
          "Inspect the Equivalence (mod 3) preset: notice every node has a self-loop (Reflexive), every edge is two-way (Symmetric), and every cluster is a completely connected island!",
          "Switch to 'Divisibility (≤)' to see a relation that is Reflexive, Antisymmetric, and Transitive (a Partial Order, NOT symmetric).",
        ],
      },
    ],
    blocks: [
      {
        type: "definition",
        title: "Binary Relation & Its Four Key Properties on $A$",
        source: "SIM1001 Part I Ch 2b",
        body:
          "A **relation** $R$ on a set $A$ is any subset $R \\subseteq A \\times A$. We write $a R b$ for $(a, b) \\in R$. Its inverse is $R^{-1} = \\{(b,a) \\mid (a,b) \\in R\\}$.",
        formula:
          "\\begin{aligned} \\text{Reflexive:} &\\; \\forall a \\in A,\\; (a,a) \\in R \\\\ \\text{Symmetric:} &\\; \\forall a,b,\\; (a,b) \\in R \\to (b,a) \\in R \\\\ \\text{Antisymmetric:} &\\; \\forall a,b,\\; [(a,b) \\in R \\land (b,a) \\in R] \\to a = b \\\\ \\text{Transitive:} &\\; \\forall a,b,c,\\; [(a,b) \\in R \\land (b,c) \\in R] \\to (a,c) \\in R \\end{aligned}",
      },
      {
        type: "theorem",
        title: "Equivalence Relations & The Partition Theorem",
        source: "SIM1001 Extra Notes on Partitions & Equivalence Classes",
        statement:
          "A relation $R$ on $A$ is an **equivalence relation** iff it is **Reflexive, Symmetric, and Transitive**. For each $a \\in A$, its **equivalence class** is $[a] = \\{x \\in A \\mid x R a\\}$. The distinct equivalence classes form a **partition** of $A$: (1) every $[a]$ is non-empty, (2) any two classes are either identical ($[a] = [b]$) or disjoint ($[a] \\cap [b] = \\emptyset$), and (3) their union equals all of $A$.",
        formula:
          "a R b \\iff [a] = [b], \\qquad \\text{and } \\bigcup_{a \\in A} [a] = A",
      },
      {
        type: "callout",
        tone: "warning",
        title: "Antisymmetric Does NOT Mean 'Not Symmetric'!",
        body:
          "The identity relation $R = \\{(a,a),(b,b),(c,c)\\}$ is BOTH symmetric AND antisymmetric! Meanwhile, $R = \\{(a,b),(b,a),(a,c)\\}$ is NEITHER symmetric NOR antisymmetric. Always check the formal definitions independently.",
      },
    ],
    misconceptions: [
      {
        trap: "Thinking $R_2 = \\{(a, c)\\}$ on $A = \\{a,b,c,d\\}$ fails transitivity.",
        whyItHappens: "There's no chain $(a,c),(c,d)$ so students feel unsure.",
        correction:
          "Transitivity is an IMPLICATION: $(x,y)\\in R \\land (y,z)\\in R \\to (x,z)\\in R$. Because no two pairs link up head-to-tail in $\\{(a,c)\\}$, the hypothesis is ALWAYS False — making $R_2$ **vacuously transitive**! (From SIM1001 Part I Tutorial 3 Q5!)",
      },
      {
        trap: "Forgetting to check reflexivity for EVERY element of $A$ (not just elements appearing in $R$).",
        whyItHappens: "Look at $R_3 = \\{(b,b),(b,c),(c,b),(c,c)\\}$ on $A = \\{a,b,c,d\\}$: all elements in $R_3$ have loops!",
        correction:
          "Because $(a,a) \\notin R_3$ and $(d,d) \\notin R_3$, $R_3$ is **NOT reflexive** on $A$! Reflexive requires ALL $x \\in A$ to have $(x,x) \\in R$.",
      },
    ],
    workedExamples: [
      {
        title: "Proving Congruence Modulo 3 Is an Equivalence Relation & Finding Its Partition",
        source: "SIM1001 Ch 2b & Extra Notes on Partitions",
        difficulty: "Exam-Level",
        problem:
          "Define $R$ on $\\mathbb{Z}$ by $x R y \\iff 3 \\mid (x - y)$. Prove $R$ is an equivalence relation and describe the resulting partition of $\\mathbb{Z}$.",
        strategy: "Check Reflexive, Symmetric, and Transitive explicitly using $3 \\mid d \\iff d = 3k$ for some $k \\in \\mathbb{Z}$.",
        steps: [
          {
            label: "Reflexive",
            math: "\\forall x \\in \\mathbb{Z},\\; x - x = 0 = 3(0) \\implies 3 \\mid (x - x) \\implies x R x",
            why: "Zero is divisible by 3.",
          },
          {
            label: "Symmetric",
            math: "x R y \\implies x - y = 3k \\implies y - x = 3(-k) \\implies y R x",
            why: "Since $k \\in \\mathbb{Z}$, $-k \\in \\mathbb{Z}$.",
          },
          {
            label: "Transitive",
            math: "x - y = 3k \\text{ and } y - z = 3m \\implies x - z = (x - y) + (y - z) = 3(k + m) \\implies x R z",
            why: "Adding the two equations cancels $y$ and preserves divisibility by 3.",
          },
          {
            label: "Describe the Partition",
            math: "[0] = \\{\\dots,-3,0,3,6,\\dots\\},\\quad [1] = \\{\\dots,-2,1,4,7,\\dots\\},\\quad [2] = \\{\\dots,-1,2,5,8,\\dots\\}",
            why: "Every integer has remainder $0, 1,$ or $2$ upon division by $3$, slicing $\\mathbb{Z}$ into 3 disjoint classes.",
          },
        ],
        finalAnswer:
          "$R$ is an equivalence relation whose equivalence classes partition $\\mathbb{Z}$ into $\\{[0], [1], [2]\\}$.",
      },
      {
        title: "Testing Divisibility on $\\mathbb{N}$",
        source: "SIM1001 Part I Tutorial 3, Q6(c)",
        difficulty: "Standard",
        problem: "On $\\mathbb{N}$, define $x R y \\iff y$ is a multiple of $x$. Is $R$ an equivalence relation?",
        strategy: "Test R, S, T — look for a quick counterexample to Symmetry.",
        steps: [
          {
            label: "Check Reflexive & Transitive",
            math: "x = 1 \\cdot x \\;(\\checkmark\\text{ R}); \\qquad y = k x,\\; z = m y \\implies z = (mk)x \\;(\\checkmark\\text{ T})",
            why: "Every positive integer is a multiple of itself, and multiples of multiples stay multiples.",
          },
          {
            label: "Disprove Symmetry with a counterexample",
            math: "2 R 6 \\text{ (since } 6 = 3 \\cdot 2\\text{)}, \\quad \\text{but } 6 \\not\\!R\\, 2 \\text{ (2 is not a multiple of 6)}",
            why: "One counterexample destroys symmetry!",
          },
        ],
        finalAnswer: "**No** — $R$ is reflexive, antisymmetric, and transitive (a partial order), NOT symmetric.",
      },
    ],
    quickChecks: [
      {
        id: "bm-2-2-q1",
        prompt: "On $A = \\{a,b,c,d\\}$, which properties does $R = \\{(a,a),(b,b),(c,c),(d,d)\\}$ satisfy?",
        options: [
          "Reflexive and Symmetric only",
          "Reflexive, Symmetric, Antisymmetric, AND Transitive",
          "Reflexive and Antisymmetric only",
          "Transitive only",
        ],
        correctIndex: 1,
        hint: "Check if there are any distinct $x \\neq y$ with $(x,y) \\in R$.",
        explanation:
          "The identity relation is an equivalence relation AND a partial order simultaneously — it satisfies all four properties!",
      },
      {
        id: "bm-2-2-q2",
        prompt: "If $R$ is an equivalence relation on $A$ and $b \\in [a]$, what is true about $[a]$ and $[b]$?",
        options: [
          "$[a] \\cap [b] = \\emptyset$",
          "$[a] = [b]$",
          "$[b]$ is strictly smaller than $[a]$",
          "Nothing can be concluded",
        ],
        correctIndex: 1,
        hint: "Equivalence classes partition $A$ — they can NEVER partially overlap!",
        explanation: "Any two equivalence classes that share even a single element must be completely identical: $[a] = [b]$.",
      },
    ],
    keyTakeaways: [
      "Equivalence relation = Reflexive + Symmetric + Transitive $\\iff$ induces a clean Partition into equivalence classes.",
      "Always verify vacuous truth carefully (e.g., $\\{(a,c)\\}$ IS transitive!).",
      "Antisymmetric and Symmetric are NOT opposites — the identity relation is both.",
    ],
  },

  {
    slug: "functions-bijections-inverses",
    number: "2.3",
    title: "Functions: Injective, Surjective, Bijective & Inverses",
    shortTitle: "Functions & Bijections",
    chapterId: "bm-mod2",
    stewartRef: "Part I · Ch 2c · Week 4",
    lectureRef: "Dr. Chng Slides 2c",
    tutorialRef: "Part I Tutorial 3 (Q7–Q10)",
    estimatedMinutes: 25,
    summary:
      "Distinguish codomain from range, compose functions $g \\circ f$, prove injectivity (1-to-1) and surjectivity (onto) rigorously, and characterize invertible functions via bijections.",
    prerequisites: ["2.2 Relations"],
    hook: {
      question: "Why does $f(x) = x^2$ change from 'neither 1-to-1 nor onto' into a 'bijection' simply by changing its domain and codomain?",
      story:
        "A function is NOT just a formula! It is a triple $(f, A, B)$: a rule PLUS a **domain** $A$ PLUS a **codomain** $B$. As $f: \\mathbb{R} \\to \\mathbb{R}$, $f(x)=x^2$ fails 1-to-1 ($f(-2)=f(2)=4$) and fails onto (no real $x$ gives $-1$). Restrict BOTH to $[0,\\infty) \\to [0,\\infty)$, and suddenly every input has a unique output AND every output is hit — unlocking the inverse $f^{-1}(y) = \\sqrt{y}$!",
    },
    visuals: [
      {
        kind: "bm-sets-relations-functions",
        title: "Arrow Diagram: Injective, Surjective & Bijective Explorer",
        caption:
          "Switch to the 'Functions' tab to compare Bijective, Injective-only, Surjective-only, and Neither arrow diagrams — and toggle 'Reverse Arrows' to see why ONLY a bijection has a valid inverse function!",
        tryPrompts: [
          "Select 'Bijective (1-1 & Onto)' and toggle Reverse Arrows — every reversed node sends out exactly ONE arrow!",
          "Select 'Surjective Only' and reverse the arrows — watch a target split into TWO arrows (violating the function rule!).",
        ],
      },
    ],
    blocks: [
      {
        type: "definition",
        title: "Injective (1-to-1), Surjective (Onto) & Bijective",
        source: "SIM1001 Part I Ch 2c",
        body:
          "Let $f: A \\to B$ be a function (every $a \\in A$ maps to a unique $f(a) \\in B$).",
        formula:
          "\\begin{aligned} \\text{Injective (1-1):} &\\; \\forall x_1, x_2 \\in A,\\; f(x_1) = f(x_2) \\implies x_1 = x_2 \\\\ \\text{Surjective (Onto):} &\\; \\forall y \\in B,\\; \\exists x \\in A \\text{ such that } f(x) = y \\;\\;(\\text{Range} = B) \\\\ \\text{Bijective:} &\\; f \\text{ is BOTH injective AND surjective.} \\end{aligned}",
      },
      {
        type: "theorem",
        title: "Invertibility & Composition Theorems",
        source: "SIM1001 Part I Ch 2c",
        statement:
          "A function $f: A \\to B$ has an inverse function $f^{-1}: B \\to A$ (satisfying $f^{-1} \\circ f = \\text{id}_A$ and $f \\circ f^{-1} = \\text{id}_B$) **if and only if $f$ is bijective**. Moreover, for composable functions $f: A \\to B$ and $g: B \\to C$:",
        formula:
          "(g \\circ f)(x) = g(f(x)), \\qquad (g \\circ f)^{-1} = f^{-1} \\circ g^{-1} \\text{ (socks-and-shoes order!)}",
        note:
          "If $f$ and $g$ are both injective, $g \\circ f$ is injective. If $f$ and $g$ are both surjective, $g \\circ f$ is surjective. If $g \\circ f$ is injective, $f$ MUST be injective (though $g$ might not be!).",
      },
    ],
    misconceptions: [
      {
        trap: "Thinking $(g \\circ f)(x)$ means $f(g(x))$.",
        whyItHappens: "Reading left to right makes people apply $g$ first.",
        correction:
          "Composition acts **right-to-left**: $(g \\circ f)(x) = g(f(x))$ — $f$ touches $x$ FIRST, then $g$ acts on the output $f(x)$.",
      },
      {
        trap: "Proving surjectivity by plugging in $x$ instead of starting with an arbitrary $y \\in B$.",
        whyItHappens: "We're used to evaluating $f(x)$ forward.",
        correction:
          "To prove $f: A \\to B$ is onto, ALWAYS start: 'Let $y \\in B$ be arbitrary.' Solve $f(x) = y$ for $x$, check that your formula for $x$ ACTUALLY lies inside the domain $A$, and verify $f(x) = y$!",
      },
    ],
    workedExamples: [
      {
        title: "Proving a Linear Function on $\\mathbb{R}$ Is Bijective & Finding $f^{-1}$",
        source: "SIM1001 Part I Ch 2c / Tutorial 3 Style",
        difficulty: "Standard",
        problem: "Prove that $f: \\mathbb{R} \\to \\mathbb{R}$ given by $f(x) = 3 - 5x$ is a bijection, and find $f^{-1}(y)$.",
        strategy: "Prove 1-to-1 directly from $f(x_1) = f(x_2)$, then prove onto by solving $3 - 5x = y$ for $x \\in \\mathbb{R}$.",
        steps: [
          {
            label: "Prove Injective (1-to-1)",
            math: "f(x_1) = f(x_2) \\implies 3 - 5x_1 = 3 - 5x_2 \\implies -5x_1 = -5x_2 \\implies x_1 = x_2",
            why: "Equal outputs force equal inputs, so $f$ is injective.",
          },
          {
            label: "Prove Surjective (Onto)",
            math: "\\text{For any } y \\in \\mathbb{R},\\; \\text{let } x = \\frac{3 - y}{5} \\in \\mathbb{R}.\\; \\text{Then } f(x) = 3 - 5\\left(\\frac{3-y}{5}\\right) = y",
            why: "Every target $y \\in \\mathbb{R}$ has a real pre-image $x = \\frac{3-y}{5}$.",
          },
          {
            label: "State the Inverse",
            math: "f^{-1}(y) = \\frac{3 - y}{5}",
            why: "Because $f$ is bijective, $f^{-1}: \\mathbb{R} \\to \\mathbb{R}$ exists and is unique.",
          },
        ],
        finalAnswer: "$f$ is bijective with inverse $f^{-1}(x) = \\frac{3 - x}{5}$.",
      },
      {
        title: "Counterexample: Same Formula on $\\mathbb{Z} \\to \\mathbb{Z}$ Fails Onto!",
        source: "SIM1001 Exam Trap",
        difficulty: "Exam-Level",
        problem: "Is $g: \\mathbb{Z} \\to \\mathbb{Z}$ defined by $g(n) = 3 - 5n$ bijective?",
        strategy: "Check whether $n = \\frac{3-y}{5}$ is always an INTEGER.",
        steps: [
          {
            label: "Test a target $y \\in \\mathbb{Z}$",
            math: "g(n) = 0 \\implies 3 - 5n = 0 \\implies n = \\frac{3}{5} \\notin \\mathbb{Z}",
            why: "No integer $n$ maps to $0$, so $g$ is NOT surjective (though it is still injective!).",
          },
        ],
        finalAnswer: "**No** — $g$ is injective but NOT surjective on $\\mathbb{Z} \\to \\mathbb{Z}$, hence not invertible.",
      },
    ],
    quickChecks: [
      {
        id: "bm-2-3-q1",
        prompt: "For finite sets $A$ and $B$ with $|A| = 5$ and $|B| = 4$, can a function $f: A \\to B$ be injective?",
        options: [
          "Yes, always",
          "No — by the Pigeonhole Principle, at least two elements of $A$ must share an image in $B$",
          "Yes, if it is also surjective",
          "Only if $f$ is linear",
        ],
        correctIndex: 1,
        hint: "Try placing 5 pigeons into 4 pigeonholes!",
        explanation: "With $|A| > |B|$, no function $A \\to B$ can be 1-to-1; at least one element of $B$ gets hit twice.",
      },
      {
        id: "bm-2-3-q2",
        prompt: "If $f(x) = x^2$ and $g(x) = x + 1$, what is $(f \\circ g)(3)$?",
        options: ["$10$", "$16$", "$7$", "$9$"],
        correctIndex: 1,
        hint: "Evaluate the INNER function $g(3)$ first!",
        explanation: "$(f \\circ g)(3) = f(g(3)) = f(4) = 4^2 = 16$.",
      },
    ],
    keyTakeaways: [
      "Always check domain AND codomain — the exact same algebraic formula can be bijective on $\\mathbb{R}$ and non-surjective on $\\mathbb{Z}$.",
      "A function has an inverse iff it is both 1-to-1 (injective) and onto (surjective).",
      "Composition evaluates right-to-left: $(g \\circ f)(x) = g(f(x))$ and $(g \\circ f)^{-1} = f^{-1} \\circ g^{-1}$.",
    ],
  },
];
