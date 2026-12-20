import type { TopicLesson } from "../types";

export const BM_MOD6_TOPICS: TopicLesson[] = [
  {
    slug: "linear-combinations-independence",
    number: "6.1",
    title: "Linear Combinations, Span & Linear Independence",
    shortTitle: "Linear Independence",
    chapterId: "bm-mod6",
    stewartRef: "Part II · Ch 4 · Week 12",
    lectureRef: "Part II Notes Ch 4 · Larson §4.4",
    tutorialRef: "Part II Tutorial 3 (Q8–Q10)",
    estimatedMinutes: 25,
    summary:
      "Master linear combinations $c_1\\mathbf{u}_1 + \\dots + c_k\\mathbf{u}_k$, visualize geometric span vs. dimensional collapse, and test linear independence in $\\mathbb{R}^n$ using homogeneous systems and the determinant shortcut.",
    prerequisites: ["4.1 Homogeneous Systems", "5.1 Determinants"],
    hook: {
      question: "Why can FOUR vectors in 3D space $\\mathbb{R}^3$ NEVER be linearly independent — no matter how cleverly you pick them?",
      story:
        "Think of linear independence as **zero redundancy**: each new vector must unlock a genuinely NEW dimension you couldn't already reach using the previous ones. In 3D space, vector 1 gives a 1D line, vector 2 opens a 2D plane, vector 3 fills all of 3D space — so vector 4 has NOWHERE new left to point! Algebraically, setting $c_1\\mathbf{u}_1 + c_2\\mathbf{u}_2 + c_3\\mathbf{u}_3 + c_4\\mathbf{u}_4 = \\mathbf{0}$ creates 3 equations in 4 unknowns, which ALWAYS has nontrivial solutions!",
    },
    visuals: [
      {
        kind: "bm-linear-independence",
        title: "Interactive Span, Linear Combination & Independence Lab",
        caption:
          "Slide scalars c₁ and c₂ to build w = c₁u₁ + c₂u₂ tip-to-tail! Toggle 'Dependent (Collinear)' to watch the entire 2D span collapse into a 1D line and see why nontrivial combinations hit the origin (0, 0).",
        tryPrompts: [
          "In Independent mode, move c₁ and c₂ to land w right onto any target point — notice EVERY point in 2D is reachable uniquely!",
          "Toggle 'Dependent Mode' (u₂ = 2u₁) and set c₁ = -2, c₂ = 1: watch c₁u₁ + c₂u₂ collapse right back to the origin (0, 0) with NONZERO weights!",
        ],
      },
    ],
    blocks: [
      {
        type: "definition",
        title: "Linear Combination & Linear Independence",
        source: "SIM1001 Part II Ch 4",
        body:
          "A vector $\\mathbf{w} \\in \\mathbb{R}^n$ is a **linear combination** of $\\mathbf{u}_1, \\dots, \\mathbf{u}_k$ if $\\mathbf{w} = c_1\\mathbf{u}_1 + \\dots + c_k\\mathbf{u}_k$ for some scalars $c_i \\in \\mathbb{R}$. The set $\\{\\mathbf{u}_1, \\dots, \\mathbf{u}_k\\}$ is **linearly independent** iff the vector equation $c_1\\mathbf{u}_1 + \\dots + c_k\\mathbf{u}_k = \\mathbf{0}$ has **ONLY the trivial solution** $c_1 = c_2 = \\dots = c_k = 0$. Otherwise (if any $c_i \\neq 0$ works), it is **linearly dependent**.",
        formula:
          "c_1\\mathbf{u}_1 + c_2\\mathbf{u}_2 + \\dots + c_k\\mathbf{u}_k = \\mathbf{0} \\implies c_1 = c_2 = \\dots = c_k = 0",
      },
      {
        type: "formula-grid",
        heading: "Fast Linear Independence Tests in $\\mathbb{R}^n$",
        items: [
          {
            name: "Too Many Vectors Rule ($k > n$)",
            formula: "k > n \\text{ vectors in } \\mathbb{R}^n \\implies \\text{ALWAYS Linearly Dependent!}",
            meaning: "Instant 1-second answer for Tutorial 3 Q8(b): 4 vectors in $\\mathbb{R}^3$ MUST be dependent!",
          },
          {
            name: "Square Determinant Test ($k = n$)",
            formula: "\\{\\mathbf{u}_1,\\dots,\\mathbf{u}_n\\} \\subset \\mathbb{R}^n \\text{ independent} \\iff \\det([\\mathbf{u}_1 \\;\\cdots\\; \\mathbf{u}_n]) \\neq 0",
            meaning: "For $n$ vectors in $\\mathbb{R}^n$, just compute the $n \\times n$ determinant!",
          },
          {
            name: "Contains Zero Vector",
            formula: "\\mathbf{0} \\in S \\implies S \\text{ is ALWAYS Linearly Dependent!}",
            meaning: "Because $1 \\cdot \\mathbf{0} + 0\\mathbf{u}_2 + \\dots = \\mathbf{0}$ has a nonzero coefficient $c_1 = 1$.",
          },
          {
            name: "Two Vectors Shortcut",
            formula: "\\{\\mathbf{u}_1, \\mathbf{u}_2\\} \\text{ dependent} \\iff \\mathbf{u}_2 = \\lambda\\mathbf{u}_1 \\text{ (scalar multiple)}",
            meaning: "Two nonzero vectors are independent iff they do not lie on the same line.",
          },
        ],
      },
    ],
    misconceptions: [
      {
        trap: "Testing pairwise non-parallelism for 3 vectors and concluding they are linearly independent!",
        whyItHappens: "Students check that no two vectors are multiples of each other.",
        correction:
          "Three vectors like $(1,0,0),\\; (0,1,0),\\; (1,1,0)$ have NO parallel pairs, yet $(1,0,0) + (0,1,0) - (1,1,0) = \\mathbf{0}$ — they lie in the same plane and are **linearly dependent**! Always test ALL $k$ vectors together!",
      },
    ],
    workedExamples: [
      {
        title: "Finding Parameter $a$ for Linear Independence in $\\mathbb{R}^3$",
        source: "SIM1001 Part II Tutorial 3, Q9",
        difficulty: "Exam-Level",
        problem:
          "Let $\\mathbf{u}_1 = (a, 1, -1)$, $\\mathbf{u}_2 = (-1, a, 1)$, and $\\mathbf{u}_3 = (1, -1, a)$ in $\\mathbb{R}^3$. Determine all real values of $a$ for which $\\{\\mathbf{u}_1, \\mathbf{u}_2, \\mathbf{u}_3\\}$ is linearly independent.",
        strategy: "Since we have 3 vectors in $\\mathbb{R}^3$, form the $3 \\times 3$ matrix $A$ and solve $\\det(A) \\neq 0$!",
        steps: [
          {
            label: "Compute $\\det(A)$",
            math: "\\det\\begin{pmatrix} a & -1 & 1 \\\\ 1 & a & -1 \\\\ -1 & 1 & a \\end{pmatrix} = a(a^2 + 1) - (-1)(a - 1) + 1(1 + a) = a^3 + 3a",
            why: "Expand along Row 1: $a(a^2 - (-1)) + 1(a - 1) + (1 + a) = a^3 + a + a - 1 + 1 + a = a^3 + 3a$!",
          },
          {
            label: "Factor $\\det(A) = a(a^2 + 3) \\neq 0$",
            math: "a(a^2 + 3) \\neq 0 \\iff a \\neq 0 \\quad (\\text{since } a^2 + 3 \\ge 3 > 0 \\text{ for all } a \\in \\mathbb{R})",
            why: "Over $\\mathbb{R}$, $a^2 + 3$ never vanishes — only $a = 0$ makes the vectors dependent!",
          },
        ],
        finalAnswer:
          "Linearly independent for all real **$a \\neq 0$** (at $a = 0$, notice $\\mathbf{u}_1 + \\mathbf{u}_2 + \\mathbf{u}_3 = \\mathbf{0}$!).",
      },
      {
        title: "Proving Independence Preservation Under Triangular Recombination",
        source: "SIM1001 Part II Tutorial 3, Q10(a)",
        difficulty: "Exam-Level",
        problem:
          "Show that $\\{\\mathbf{u}_1, \\mathbf{u}_2, \\mathbf{u}_3\\}$ is linearly independent iff $\\{\\mathbf{u}_1,\\; \\mathbf{u}_1 + \\mathbf{u}_2,\\; \\mathbf{u}_1 + \\mathbf{u}_2 + \\mathbf{u}_3\\}$ is linearly independent.",
        strategy: "Set $c_1\\mathbf{u}_1 + c_2(\\mathbf{u}_1+\\mathbf{u}_2) + c_3(\\mathbf{u}_1+\\mathbf{u}_2+\\mathbf{u}_3) = \\mathbf{0}$ and regroup coefficients of $\\mathbf{u}_1, \\mathbf{u}_2, \\mathbf{u}_3$.",
        steps: [
          {
            label: "Regroup by original basis vectors",
            math: "(c_1 + c_2 + c_3)\\mathbf{u}_1 + (c_2 + c_3)\\mathbf{u}_2 + c_3\\mathbf{u}_3 = \\mathbf{0}",
            why: "Collecting coefficients turns the test into a clean triangular system!",
          },
          {
            label: "Forward ($\\Rightarrow$) and Reverse ($\\Leftarrow$)",
            math: "\\begin{cases} c_1 + c_2 + c_3 = 0 \\\\ c_2 + c_3 = 0 \\\\ c_3 = 0 \\end{cases} \\iff c_3 = c_2 = c_1 = 0",
            why: "Back-substitution forces $c_3 = 0 \\implies c_2 = 0 \\implies c_1 = 0$, proving both directions cleanly!",
          },
        ],
        finalAnswer: "Proved — the transformation matrix $\\begin{pmatrix}1&1&1\\\\0&1&1\\\\0&0&1\\end{pmatrix}$ has determinant $1 \\neq 0$, preserving independence both ways.",
      },
    ],
    quickChecks: [
      {
        id: "bm-6-1-q1",
        prompt: "Without doing any row reduction, is $S = \\{(1,3,3),\\; (0,1,4),\\; (5,6,3),\\; (7,2,-1)\\} \\subset \\mathbb{R}^3$ linearly independent?",
        options: [
          "Yes, because all four vectors are distinct",
          "No — 4 vectors in $\\mathbb{R}^3$ ($k > n$) are ALWAYS linearly dependent",
          "Impossible to tell without computing RREF",
          "Yes, because none of them is the zero vector",
        ],
        correctIndex: 1,
        hint: "Count the vectors ($k = 4$) vs. the ambient dimension ($n = 3$)! (Part II Tutorial 3 Q8b!)",
        explanation: "With $k = 4 > n = 3$, the homogeneous system has 3 equations and 4 unknowns, forcing at least 1 free variable — ALWAYS dependent!",
      },
    ],
    keyTakeaways: [
      "Linear independence = ONLY the trivial combination $c_1 = \\dots = c_k = 0$ produces $\\mathbf{0}$.",
      "More vectors than dimensions ($k > n$) in $\\mathbb{R}^n$ is ALWAYS linearly dependent.",
      "For $n$ vectors in $\\mathbb{R}^n$, linear independence $\\iff \\det([\\mathbf{u}_1 \\cdots \\mathbf{u}_n]) \\neq 0$.",
    ],
  },

  {
    slug: "eigenvalues-diagonalization-cayley",
    number: "6.2",
    title: "Eigenvalues, Eigenvectors, Diagonalization & Cayley–Hamilton",
    shortTitle: "Eigenvalues & Diagonalization",
    chapterId: "bm-mod6",
    stewartRef: "Part II · Ch 4 · Weeks 13–14",
    lectureRef: "Part II Notes Ch 4 · Larson Ch 7",
    tutorialRef: "Part II Tutorial 4 (Q1–Q7)",
    estimatedMinutes: 30,
    summary:
      "Discover eigenvectors geometrically as invariant lines under $A$, solve the characteristic equation $\\det(A - \\lambda I) = 0$, diagonalize $D = P^{-1}AP$ to compute huge powers like $A^{2024}$ in seconds, and apply the Cayley–Hamilton Theorem.",
    prerequisites: ["5.1 Determinants", "6.1 Linear Independence"],
    hook: {
      question: "How can you compute $A^{2024}$ for a $3 \\times 3$ matrix in 30 seconds — WITHOUT multiplying $A$ by itself 2024 times?",
      story:
        "Most vectors get knocked off their span when you multiply them by a matrix $A$. But a few special **eigenvectors** stay locked right onto their own line — $A$ merely stretches or flips them by a pure scalar $\\lambda$: $A\\mathbf{v} = \\lambda\\mathbf{v}$! If $A$ has $n$ independent eigenvectors packed into $P$, then changing into the eigenbasis turns $A$ into a **diagonal matrix $D$** ($A = PDP^{-1}$). Raising $A$ to the 2024th power cancels every inner $P^{-1}P = I$, leaving **$A^{2024} = P D^{2024} P^{-1}$** — where you just raise the diagonal numbers to 2024!",
    },
    visuals: [
      {
        kind: "bm-eigen-diagonalization",
        title: "3Blue1Brown Eigenvector Span-Lock & Aᵏ Power Visualizer",
        caption:
          "Drag angle θ to sweep unit vector v (cyan) around the circle and watch its transformed image Av (purple)! Whenever Av aligns perfectly with v's dashed span line, it FLASHES GOLD — you just caught an eigenvector!",
        tryPrompts: [
          "Click 'Auto-Sweep θ' and watch the gold flashes lock directly onto the two eigenlines with exact λ₁ and λ₂ readouts!",
          "Switch to 'Shear (Defective)' [[1,1],[0,1]] to see a matrix with ONLY ONE eigenline (geometric multiplicity 1 < algebraic multiplicity 2), proving visually why it is NOT diagonalizable!",
        ],
      },
    ],
    blocks: [
      {
        type: "definition",
        title: "Eigenvalues, Eigenvectors & Characteristic Polynomial",
        source: "SIM1001 Part II Ch 4",
        body:
          "A scalar $\\lambda$ is an **eigenvalue** of an $n \\times n$ matrix $A$ if there exists a **NONZERO** vector $\\mathbf{v} \\neq \\mathbf{0}$ (an **eigenvector**) such that $A\\mathbf{v} = \\lambda\\mathbf{v}$, equivalently $(A - \\lambda I)\\mathbf{v} = \\mathbf{0}$. Because $\\mathbf{v} \\neq \\mathbf{0}$ requires $(A - \\lambda I)$ to be singular, the eigenvalues are precisely the roots of the **characteristic polynomial**:",
        formula:
          "p(\\lambda) = \\det(A - \\lambda I) = 0 \\quad \\text{(equivalently } \\det(\\lambda I - A) = 0\\text{)}",
        note:
          "Quick sanity checks for EVERY $n \\times n$ matrix: $\\sum \\lambda_i = \\operatorname{tr}(A)$ (sum of diagonal entries) AND $\\prod \\lambda_i = \\det(A)$! For any **triangular** matrix, the eigenvalues are literally its diagonal entries!",
      },
      {
        type: "theorem",
        title: "Diagonalization ($D = P^{-1}AP$) & Fast Matrix Powers",
        source: "SIM1001 Part II Ch 4 · Tutorial 4 Q3–Q4",
        statement:
          "An $n \\times n$ matrix $A$ is **diagonalizable** iff $A$ has **$n$ linearly independent eigenvectors** $\\mathbf{v}_1, \\dots, \\mathbf{v}_n$. Setting $P = [\\mathbf{v}_1 \\;\\cdots\\; \\mathbf{v}_n]$ and $D = \\operatorname{diag}(\\lambda_1, \\dots, \\lambda_n)$ in the **exact matching column order** gives:",
        formula:
          "P^{-1} A P = D \\iff A = P D P^{-1} \\implies A^k = P D^k P^{-1} = P \\operatorname{diag}(\\lambda_1^k, \\dots, \\lambda_n^k) P^{-1}",
        note:
          "Sufficient shortcut: if $A$ has **$n$ distinct eigenvalues**, it is **automatically diagonalizable**! If an eigenvalue is repeated, check that its eigenspace dimension (geometric multiplicity) equals its root multiplicity (algebraic multiplicity).",
      },
      {
        type: "theorem",
        title: "Cayley–Hamilton Theorem",
        source: "SIM1001 Part II Ch 4 · Tutorial 4 Q5–Q7",
        statement:
          "Every square matrix $A$ satisfies its own characteristic equation: if $p(\\lambda) = \\det(\\lambda I - A) = \\lambda^n + c_{n-1}\\lambda^{n-1} + \\dots + c_1\\lambda + c_0$, then substituting $A$ for $\\lambda$ (and $c_0 I$ for $c_0$) yields the zero matrix:",
        formula:
          "p(A) = A^n + c_{n-1} A^{n-1} + \\dots + c_1 A + c_0 I_n = 0",
        note:
          "Two killer exam uses: (1) Reduce high powers $A^5$ using $A^n = -c_{n-1}A^{n-1} - \\dots - c_0 I$; (2) If $\\det(A) \\neq 0$ ($c_0 \\neq 0$), multiply by $A^{-1}$ and isolate **$A^{-1} = -\\frac{1}{c_0}(A^{n-1} + c_{n-1}A^{n-2} + \\dots + c_1 I)$**!",
      },
    ],
    misconceptions: [
      {
        trap: "Thinking $\\mathbf{v} = \\mathbf{0}$ counts as an eigenvector, or thinking $\\lambda = 0$ CANNOT be an eigenvalue!",
        whyItHappens: "Mixing up which one is forbidden to be zero.",
        correction:
          "An **eigenvector** $\\mathbf{v}$ can **NEVER be $\\mathbf{0}$** (otherwise $A\\mathbf{0} = \\lambda\\mathbf{0}$ holds trivially for every $\\lambda$). By contrast, **$\\lambda = 0$ CAN be an eigenvalue** — it happens whenever $\\det(A) = 0$ (singular matrix)!",
      },
      {
        trap: "Forgetting the identity matrix $I$ when writing $p(A) = 0$ in Cayley–Hamilton.",
        whyItHappens: "Writing $A^2 - 5A + 6 = 0$ mixes a matrix with the scalar $6$.",
        correction:
          "Always attach $I_n$ to the constant term: $A^2 - 5A + 6I_2 = 0$!",
      },
    ],
    workedExamples: [
      {
        title: "Full Diagonalization $A = PDP^{-1}$ & Computing $A^{2024}$",
        source: "SIM1001 Part II Tutorial 4, Q3(c) & Q4",
        difficulty: "Exam-Level",
        problem:
          "For $A = \\begin{pmatrix} 3 & -1 & -2 \\\\ 2 & 0 & -2 \\\\ 2 & -1 & -1 \\end{pmatrix}$, find all eigenvalues and eigenvectors, diagonalize $A = PDP^{-1}$, and evaluate $A^{2024}$.",
        strategy: "Compute $\\det(A - \\lambda I) = 0$, solve $(A - \\lambda I)\\mathbf{v} = \\mathbf{0}$ for each $\\lambda$, verify 3 independent eigenvectors, and use $A^{2024} = PD^{2024}P^{-1}$.",
        steps: [
          {
            label: "Find the characteristic polynomial $\\det(A - \\lambda I) = 0$",
            math: "\\det\\begin{pmatrix} 3-\\lambda & -1 & -2 \\\\ 2 & -\\lambda & -2 \\\\ 2 & -1 & -1-\\lambda \\end{pmatrix} = -\\lambda(\\lambda - 1)^2 = 0 \\implies \\lambda_1 = 0,\\; \\lambda_2 = 1 \\text{ (mult 2)}",
            why: "Sanity check: $\\operatorname{tr}(A) = 3 + 0 - 1 = 2 = 0 + 1 + 1$ and $\\det(A) = 0 = 0 \\cdot 1 \\cdot 1$!",
          },
          {
            label: "Find eigenvector for $\\lambda_1 = 0$ via $A\\mathbf{v} = \\mathbf{0}$",
            math: "RREF(A) = \\begin{pmatrix} 1 & 0 & -1 \\\\ 0 & 1 & -1 \\\\ 0 & 0 & 0 \\end{pmatrix} \\implies \\mathbf{v}_1 = \\begin{pmatrix} 1 \\\\ 1 \\\\ 1 \\end{pmatrix}",
            why: "Check: $A(1,1,1)^T = (3-1-2,\\; 2-2,\\; 2-1-1)^T = (0,0,0)^T = 0\\mathbf{v}_1$!",
          },
          {
            label: "Find TWO independent eigenvectors for $\\lambda_2 = 1$ via $(A - I)\\mathbf{v} = \\mathbf{0}$",
            math: "A - I = \\begin{pmatrix} 2 & -1 & -2 \\\\ 2 & -1 & -2 \\\\ 2 & -1 & -2 \\end{pmatrix} \\implies 2x - y - 2z = 0 \\implies \\mathbf{v}_2 = \\begin{pmatrix} 1 \\\\ 2 \\\\ 0 \\end{pmatrix},\\; \\mathbf{v}_3 = \\begin{pmatrix} 1 \\\\ 0 \\\\ 1 \\end{pmatrix}",
            why: "All 3 rows are identical, giving 2 free parameters — geometric multiplicity $= 2 =$ algebraic multiplicity, so $A$ IS diagonalizable!",
          },
          {
            label: "Assemble $P, D$ and compute $A^{2024} = PD^{2024}P^{-1}$",
            math: "P = \\begin{pmatrix} 1 & 1 & 1 \\\\ 1 & 2 & 0 \\\\ 1 & 0 & 1 \\end{pmatrix},\\; D = \\operatorname{diag}(0, 1, 1) \\implies D^{2024} = \\operatorname{diag}(0^{2024}, 1^{2024}, 1^{2024}) = D \\implies A^{2024} = PDP^{-1} = A!",
            why: "Because $D^2 = D$ (idempotent!), $A^k = A$ for EVERY positive integer $k \\ge 1$ — so $A^{2024} = A$ without even needing $P^{-1}$!",
          },
        ],
        finalAnswer:
          "Eigenvalues $\\lambda = 0, 1, 1$; $P = \\begin{pmatrix}1&1&1\\\\1&2&0\\\\1&0&1\\end{pmatrix}$, $D = \\operatorname{diag}(0,1,1)$, and **$A^{2024} = A$**!",
      },
      {
        title: "Finding $A^{-1}$ via the Cayley–Hamilton Theorem",
        source: "SIM1001 Part II Tutorial 4, Q7(ii)",
        difficulty: "Standard",
        problem:
          "For $A = \\begin{pmatrix} 2 & 2 & 0 \\\\ 2 & 3 & 0 \\\\ 0 & 0 & 1 \\end{pmatrix}$, find the characteristic polynomial, $\\det(A)$, and $A^{-1}$ using Cayley–Hamilton.",
        strategy: "Factor the block-diagonal characteristic polynomial, replace $\\lambda$ with $A$, and isolate $A^{-1}$.",
        steps: [
          {
            label: "Characteristic polynomial & determinant",
            math: "p(\\lambda) = (\\lambda - 1)[(\\lambda - 2)(\\lambda - 3) - 4] = (\\lambda - 1)(\\lambda^2 - 5\\lambda + 2) = \\lambda^3 - 6\\lambda^2 + 7\\lambda - 2",
            why: "Setting $\\lambda = 0$ gives $\\det(A) = -c_0 = +2 \\neq 0$ (also directly $(6-4)(1) = 2$).",
          },
          {
            label: "Apply Cayley–Hamilton $p(A) = 0$ and solve for $A^{-1}$",
            math: "A^3 - 6A^2 + 7A - 2I_3 = 0 \\implies A(A^2 - 6A + 7I_3) = 2I_3 \\implies A^{-1} = \\frac{1}{2}(A^2 - 6A + 7I_3)",
            why: "Computing $A^2 = \\begin{pmatrix}8&10&0\\\\10&13&0\\\\0&0&1\\end{pmatrix}$ gives $A^{-1} = \\frac{1}{2}\\begin{pmatrix}3&-2&0\\\\-2&2&0\\\\0&0&2\\end{pmatrix} = \\begin{pmatrix}3/2&-1&0\\\\-1&1&0\\\\0&0&1\\end{pmatrix}$!",
          },
        ],
        finalAnswer:
          "$p(\\lambda) = \\lambda^3 - 6\\lambda^2 + 7\\lambda - 2$, $\\det(A) = 2$, and $A^{-1} = \\frac{1}{2}(A^2 - 6A + 7I_3) = \\begin{pmatrix}3/2&-1&0\\\\-1&1&0\\\\0&0&1\\end{pmatrix}$.",
      },
    ],
    quickChecks: [
      {
        id: "bm-6-2-q1",
        prompt: "What are the eigenvalues of the lower-triangular matrix $A = \\begin{pmatrix} 1 & 0 & 0 \\\\ 40 & 2 & 0 \\\\ 50 & 60 & 3 \\end{pmatrix}$?",
        options: [
          "$\\lambda = 1, 2, 3$ (the diagonal entries — instantly!)",
          "$\\lambda = 0, 40, 50$",
          "$\\lambda = 1, 40, 60$",
          "Cannot be found without expanding a cubic",
        ],
        correctIndex: 0,
        hint: "Part II Tutorial 4 Q2(ii)! What is $\\det(A - \\lambda I)$ for ANY triangular matrix?",
        explanation: "For any triangular matrix, $\\det(A - \\lambda I) = (1-\\lambda)(2-\\lambda)(3-\\lambda) = 0$, so the eigenvalues are simply the diagonal entries $1, 2, 3$!",
      },
    ],
    keyTakeaways: [
      "Solve $\\det(A - \\lambda I) = 0$ for eigenvalues, then $(A - \\lambda I)\\mathbf{v} = \\mathbf{0}$ for nonzero eigenvectors.",
      "Always verify $\\sum \\lambda_i = \\operatorname{tr}(A)$ and $\\prod \\lambda_i = \\det(A)$ immediately after finding eigenvalues.",
      "Diagonalization $A = PDP^{-1}$ reduces matrix powers to $A^k = PD^kP^{-1}$; Cayley–Hamilton $p(A) = 0$ reduces powers and yields $A^{-1}$ directly.",
    ],
  },
];
