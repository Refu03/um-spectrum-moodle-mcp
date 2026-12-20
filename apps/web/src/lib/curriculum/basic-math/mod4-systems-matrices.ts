import type { TopicLesson } from "../types";

export const BM_MOD4_TOPICS: TopicLesson[] = [
  {
    slug: "linear-systems-gaussian-rref",
    number: "4.1",
    title: "Linear Systems, Augmented Matrices, REF & RREF",
    shortTitle: "Linear Systems & RREF",
    chapterId: "bm-mod4",
    stewartRef: "Part II · Ch 1 (Ch 5a–5b) · Week 8",
    lectureRef: "Part II Notes Ch 1 · Dr. Chng Slides 5a–5b",
    tutorialRef: "Part II Tutorial 1 (Q1–Q7)",
    estimatedMinutes: 28,
    summary:
      "Translate linear systems $AX = B$ into augmented matrices $[A \\mid B]$, apply the three Elementary Row Operations to reach Row-Echelon (REF) and Reduced Row-Echelon Form (RREF), and read off unique, infinitely many (parametric), or inconsistent solutions.",
    prerequisites: ["Basic simultaneous equations"],
    hook: {
      question: "Why can a system of linear equations NEVER have exactly 2 solutions — only 0, 1, or infinitely many?",
      story:
        "In 2D, every linear equation is a straight line; in 3D, it's a flat plane. Two straight lines can either cross at **one point** (unique solution), run **parallel** and never meet (0 solutions — inconsistent), or lie **right on top of each other** (infinitely many solutions!). Algebraically, if $\\mathbf{x}_1$ and $\\mathbf{x}_2$ are both solutions to $A\\mathbf{x} = \\mathbf{b}$, then EVERY point $(1-t)\\mathbf{x}_1 + t\\mathbf{x}_2$ on the line between them is ALSO a solution!",
    },
    visuals: [
      {
        kind: "bm-linear-systems-rref",
        title: "Interactive 2D Linear System & Live RREF Pivot Lab",
        caption:
          "Switch between Unique Solution, Infinitely Many Solutions (free parameter t), and Inconsistent (parallel lines) — or adjust coefficients live to watch the augmented matrix reduce to RREF alongside the geometric intersection!",
        tryPrompts: [
          "Select 'Unique Solution' and notice both columns get pivots: [1 0 | x] and [0 1 | y].",
          "Select 'Inconsistent (Parallel)' and watch Row 2 collapse to [0 0 | c ≠ 0] — the algebraic alarm bell for NO solution!",
          "Select 'Infinitely Many' and see Row 2 turn into [0 0 | 0], freeing y = t to sweep along the entire overlapping line.",
        ],
      },
    ],
    blocks: [
      {
        type: "definition",
        title: "Elementary Row Operations (EROs), REF & RREF",
        source: "SIM1001 Part II Ch 1 §1.2",
        body:
          "Three reversible **Elementary Row Operations** preserve the exact solution set of $AX = B$: **[E1]** Swap two rows ($R_i \\leftrightarrow R_j$), **[E2]** Multiply a row by a nonzero scalar ($R_i \\to \\lambda R_i,\\; \\lambda \\neq 0$), **[E3]** Add a multiple of one row to another ($R_i \\to R_i + \\beta R_j$). A matrix is in **Row-Echelon Form (REF)** if: (1) all zero rows sit at the bottom, (2) each nonzero row's first nonzero entry (its **leading 1 / pivot**) lies strictly to the right of the row above it. Add (3) **all entries above AND below every leading 1 are 0** to get **Reduced Row-Echelon Form (RREF)** — which is **unique** for every matrix!",
        formula:
          "\\text{Gaussian Elimination: } [A\\mid B] \\xrightarrow{\\text{EROs}} \\text{REF} + \\text{Back-Sub} \\qquad \\text{Gauss–Jordan: } [A\\mid B] \\xrightarrow{\\text{EROs}} \\text{RREF}",
      },
      {
        type: "formula-grid",
        heading: "Diagnosing Solutions Straight From REF/RREF",
        items: [
          {
            name: "Inconsistent (0 solutions)",
            formula: "[\\,0 \\;\\; 0 \\;\\; \\cdots \\;\\; 0 \\mid c\\,], \\quad c \\neq 0",
            meaning: "A pivot in the rightmost augmented column means $0 = c \\neq 0$ — contradiction!",
          },
          {
            name: "Unique Solution (1 solution)",
            formula: "\\text{Consistent AND every variable column has a pivot}",
            meaning: "Zero free variables; each unknown is locked to a single number.",
          },
          {
            name: "Infinitely Many Solutions",
            formula: "\\text{Consistent AND at least one non-pivot (free) column}",
            meaning: "Assign an arbitrary parameter ($t, s \\in \\mathbb{R}$) to each free variable and express pivot variables in terms of them.",
          },
          {
            name: "Homogeneous Systems ($AX = 0$)",
            formula: "X = 0 \\text{ is ALWAYS a solution}; \\quad n > m \\implies \\infty \\text{ solutions!}",
            meaning: "Always consistent! Fewer equations than unknowns ($m < n$) GUARANTEES nontrivial solutions.",
          },
        ],
      },
    ],
    misconceptions: [
      {
        trap: "Thinking a row of ALL ZEROS $[0\\; 0\\; 0 \\mid 0]$ means 'no solution'.",
        whyItHappens: "Zero rows look broken or empty!",
        correction:
          "$[0\\; 0\\; 0 \\mid 0]$ says $0 = 0$ (ALWAYS TRUE — a redundant equation, often giving infinitely many solutions!). ONLY $[0\\; 0\\; 0 \\mid c]$ with $c \\neq 0$ means **no solution**!",
      },
      {
        trap: "Writing $R_2 \\to 2R_2 - R_1$ when an exam asks for strict single elementary row operations.",
        whyItHappens: "Combining [E2] and [E3] is tempting as a shortcut.",
        correction:
          "To keep determinant tracking and elementary-matrix factoring exact, write [E3] purely as $R_i \\to R_i + \\beta R_j$ (leaving the target row's multiplier as $1$) and scale separately with [E2]!",
      },
    ],
    workedExamples: [
      {
        title: "Gauss–Jordan Reduction to RREF with a Free Parameter",
        source: "SIM1001 Part II Tutorial 1, Q3–Q6 Style",
        difficulty: "Standard",
        problem:
          "Solve the linear system $x - 2y + 3z = -2,\\; 2x - y + z = 1,\\; -x + 5y - 8z = 7$ using Gauss–Jordan elimination.",
        strategy: "Form $[A \\mid B]$, eliminate below pivot 1, then pivot 2, check Row 3 for consistency or redundancy, and clear above every pivot.",
        steps: [
          {
            label: "Eliminate column 1 below row 1 ($R_2 \\to R_2 - 2R_1$, $R_3 \\to R_3 + R_1$)",
            math: "\\left[\\begin{array}{ccc|c} 1 & -2 & 3 & -2 \\\\ 2 & -1 & 1 & 1 \\\\ -1 & 5 & -8 & 7 \\end{array}\\right] \\longrightarrow \\left[\\begin{array}{ccc|c} 1 & -2 & 3 & -2 \\\\ 0 & 3 & -5 & 5 \\\\ 0 & 3 & -5 & 5 \\end{array}\\right]",
            why: "Notice Rows 2 and 3 become identical — signaling a redundant equation!",
          },
          {
            label: "Eliminate Row 3 and scale Row 2 ($R_3 \\to R_3 - R_2$, $R_2 \\to \\frac{1}{3}R_2$)",
            math: "\\left[\\begin{array}{ccc|c} 1 & -2 & 3 & -2 \\\\ 0 & 1 & -\\frac{5}{3} & \\frac{5}{3} \\\\ 0 & 0 & 0 & 0 \\end{array}\\right]",
            why: "Row 3 is $[0\\; 0\\; 0 \\mid 0]$, so the system is consistent with $z$ as a free variable.",
          },
          {
            label: "Clear above pivot 2 ($R_1 \\to R_1 + 2R_2$) to reach RREF",
            math: "\\left[\\begin{array}{ccc|c} 1 & 0 & -\\frac{1}{3} & \\frac{4}{3} \\\\ 0 & 1 & -\\frac{5}{3} & \\frac{5}{3} \\\\ 0 & 0 & 0 & 0 \\end{array}\\right]",
            why: "Every pivot column now has a 1 and zeros everywhere else.",
          },
          {
            label: "Read off parametric general solution ($z = t \\in \\mathbb{R}$)",
            math: "x = \\frac{4}{3} + \\frac{1}{3}t, \\qquad y = \\frac{5}{3} + \\frac{5}{3}t, \\qquad z = t \\quad (t \\in \\mathbb{R})",
            why: "Check $t = -1$: $(1, 0, -1)$ satisfies $1 - 0 - 3 = -2$, $2 - 0 - 1 = 1$, $-1 + 0 + 8 = 7$!",
          },
        ],
        finalAnswer:
          "Consistent with infinitely many solutions: $(x, y, z) = \\left(\\frac{4+t}{3},\\; \\frac{5+5t}{3},\\; t\\right),\\; t \\in \\mathbb{R}$.",
      },
    ],
    quickChecks: [
      {
        id: "bm-4-1-q1",
        prompt: "If a homogeneous system $AX = 0$ has $3$ equations in $5$ unknowns, what can you guarantee IMMEDIATELY?",
        options: [
          "It might be inconsistent",
          "It has only the trivial solution $X = 0$",
          "It MUST have infinitely many solutions (at least 2 free variables)",
          "Its RREF is $I_5$",
        ],
        correctIndex: 2,
        hint: "A homogeneous system can NEVER be inconsistent, and with 3 rows there can be at most 3 pivots out of 5 columns!",
        explanation: "At most 3 pivots among 5 unknowns leaves at least $5 - 3 = 2$ free parameters, guaranteeing infinitely many solutions.",
      },
    ],
    keyTakeaways: [
      "REF is not unique, but **RREF is strictly unique** for any matrix.",
      "A pivot in the rightmost augmented column $[0 \\cdots 0 \\mid c\\neq 0]$ signals an inconsistent system.",
      "Non-pivot variable columns become free parameters ($s, t \\in \\mathbb{R}$) generating infinite solution families.",
    ],
  },

  {
    slug: "matrix-algebra-inverses",
    number: "4.2",
    title: "Matrix Algebra, Transpose & Matrix Inversion",
    shortTitle: "Matrices & Inverses",
    chapterId: "bm-mod4",
    stewartRef: "Part II · Ch 2 (Ch 6a–6b) · Week 9",
    lectureRef: "Part II Notes Ch 2 · Dr. Chng Slides 6a–6b",
    tutorialRef: "Part II Tutorial 2 (Q1–Q4, Q6–Q9)",
    estimatedMinutes: 26,
    summary:
      "Understand matrix multiplication geometrically as composing linear transformations, master non-commutativity, transposes, symmetric/skew-symmetric matrices, and invert $n \\times n$ matrices via Gauss–Jordan $[A \\mid I] \\to [I \\mid A^{-1}]$.",
    prerequisites: ["4.1 RREF & Elementary Row Operations"],
    hook: {
      question: "Why does $(AB)^{-1} = B^{-1}A^{-1}$ reverse the order — and why does matrix multiplication have that weird row-times-column rule?",
      story:
        "Picture putting on your **socks ($B$)** first, then your **shoes ($A$)** — that's the combined transformation $AB$ (acting right-to-left on a vector $\\mathbf{x}$ as $A(B\\mathbf{x})$!). How do you undo it? You CANNOT take your socks off while your shoes are still on! You MUST remove shoes first ($A^{-1}$), then socks ($B^{-1}$): $(AB)^{-1} = B^{-1}A^{-1}$! And each column of $A$ simply tells you where the basis vectors $\\hat{\\mathbf{i}}$ and $\\hat{\\mathbf{j}}$ land in 2D space!",
    },
    visuals: [
      {
        kind: "bm-matrix-transform-2d",
        title: "3Blue1Brown 2D Linear Transformation & Inverse Grid Warper",
        caption:
          "Adjust matrix entries a, b, c, d or pick presets (Rotation, Shear, Reflection, Singular Collapse) and slide t from 0 → 1 to watch the entire 2D grid warp smoothly — then click 'Apply A⁻¹' to unwind space back to normal!",
        tryPrompts: [
          "Click 'Shear' and animate t = 0 → 1: watch î stay fixed at (1, 0) while ĵ tilts to (1, 1) — then apply A⁻¹ to shear it cleanly back!",
          "Click 'Singular (det = 0)': watch the entire 2D plane flatten onto a 1D line — visually proving why no inverse A⁻¹ can ever un-squash collapsed points!",
        ],
      },
    ],
    blocks: [
      {
        type: "definition",
        title: "Matrix Product, Transpose & Invertible (Nonsingular) Matrix",
        source: "SIM1001 Part II Ch 2",
        body:
          "If $A$ is $m \\times p$ and $B$ is $p \\times n$, then $AB$ is $m \\times n$ with $(AB)_{ij} = \\sum_{k=1}^{p} a_{ik} b_{kj}$. In general **$AB \\neq BA$** and $AB = 0$ does NOT imply $A = 0$ or $B = 0$! A square $n \\times n$ matrix $A$ is **invertible (nonsingular)** if there exists $A^{-1}$ with $AA^{-1} = A^{-1}A = I_n$.",
        formula:
          "(AB)^T = B^T A^T, \\qquad (AB)^{-1} = B^{-1}A^{-1}, \\qquad (A^T)^{-1} = (A^{-1})^T, \\qquad (\\lambda A)^{-1} = \\frac{1}{\\lambda}A^{-1}",
      },
      {
        type: "theorem",
        title: "Gauss–Jordan Matrix Inversion Algorithm",
        source: "SIM1001 Part II Ch 2 · Tutorial 2 Q6",
        statement:
          "Form the $n \\times 2n$ block matrix $[A \\mid I_n]$ and apply elementary row operations to reduce the left half to RREF:",
        formula:
          "[A \\mid I_n] \\xrightarrow{\\text{EROs}} [I_n \\mid A^{-1}]",
        note:
          "If the left side develops a **row of all zeros**, STOP immediately: $A$ is **singular** (not invertible)! For $2 \\times 2$, shortcut: $\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}^{-1} = \\frac{1}{ad-bc}\\begin{pmatrix} d & -b \\\\ -c & a \\end{pmatrix}$.",
      },
    ],
    misconceptions: [
      {
        trap: "Assuming that if $A$ and $B$ are invertible, then $A + B$ must also be invertible.",
        whyItHappens: "True for products ($AB$), so students expect it for sums!",
        correction:
          "FALSE! Take $A = I_2$ and $B = -I_2$: both are invertible, yet $A + B = 0$ is singular! Conversely, two singular matrices $\\begin{pmatrix}1&0\\\\0&0\\end{pmatrix} + \\begin{pmatrix}0&0\\\\0&1\\end{pmatrix} = I_2$ CAN sum to an invertible matrix! (Part II Tutorial 2 Q4!)",
      },
      {
        trap: "Using $(A + B)^2 = A^2 + 2AB + B^2$ for matrices.",
        whyItHappens: "Habits from scalar algebra.",
        correction:
          "Because $AB \\neq BA$, $(A + B)^2 = A^2 + AB + BA + B^2$! You can only collapse $AB + BA$ into $2AB$ when $A$ and $B$ commute.",
      },
    ],
    workedExamples: [
      {
        title: "Finding $A^{-1}$ with a Parameter $\\lambda$ via Gauss–Jordan",
        source: "SIM1001 Part II Tutorial 2, Q7",
        difficulty: "Exam-Level",
        problem:
          "Let $A = \\begin{pmatrix} 1 & \\lambda & 0 \\\\ 1 & 1 & 1 \\\\ 0 & 0 & 1 \\end{pmatrix}$. Determine all values of $\\lambda$ for which $A$ is invertible, and find $A^{-1}$.",
        strategy: "Row-reduce $[A \\mid I_3]$; see which pivot depends on $\\lambda$ — that pivot must be nonzero for $A$ to be invertible!",
        steps: [
          {
            label: "Eliminate below pivot (1,1): $R_2 \\to R_2 - R_1$",
            math: "\\left[\\begin{array}{ccc|ccc} 1 & \\lambda & 0 & 1 & 0 & 0 \\\\ 0 & 1 - \\lambda & 1 & -1 & 1 & 0 \\\\ 0 & 0 & 1 & 0 & 0 & 1 \\end{array}\\right]",
            why: "The diagonal pivots are $1,\\; (1 - \\lambda),\\; 1$. So $A$ is invertible iff $1 - \\lambda \\neq 0 \\iff \\lambda \\neq 1$!",
          },
          {
            label: "Eliminate above pivot (3,3) ($R_2 \\to R_2 - R_3$) and scale $R_2 \\to \\frac{1}{1-\\lambda}R_2$",
            math: "\\left[\\begin{array}{ccc|ccc} 1 & \\lambda & 0 & 1 & 0 & 0 \\\\ 0 & 1 & 0 & \\frac{-1}{1-\\lambda} & \\frac{1}{1-\\lambda} & \\frac{-1}{1-\\lambda} \\\\ 0 & 0 & 1 & 0 & 0 & 1 \\end{array}\\right]",
            why: "Dividing by $(1 - \\lambda)$ is valid for all $\\lambda \\neq 1$.",
          },
          {
            label: "Clear $(1,2)$ via $R_1 \\to R_1 - \\lambda R_2$",
            math: "A^{-1} = \\frac{1}{1 - \\lambda}\\begin{pmatrix} 1 & -\\lambda & \\lambda \\\\ -1 & 1 & -1 \\\\ 0 & 0 & 1 - \\lambda \\end{pmatrix}",
            why: "Quick check: $1 - \\lambda\\left(\\frac{-1}{1-\\lambda}\\right) = \\frac{1 - \\lambda + \\lambda}{1 - \\lambda} = \\frac{1}{1-\\lambda}$!",
          },
        ],
        finalAnswer:
          "Invertible for all $\\lambda \\neq 1$, with $A^{-1} = \\frac{1}{1-\\lambda}\\begin{pmatrix} 1 & -\\lambda & \\lambda \\\\ -1 & 1 & -1 \\\\ 0 & 0 & 1 - \\lambda \\end{pmatrix}$.",
      },
    ],
    quickChecks: [
      {
        id: "bm-4-2-q1",
        prompt: "If $A, B$ are invertible $3 \\times 3$ matrices, what is $(2AB)^{-1}$?",
        options: [
          "$2 B^{-1} A^{-1}$",
          "$\\frac{1}{2} A^{-1} B^{-1}$",
          "$\\frac{1}{2} B^{-1} A^{-1}$",
          "$\\frac{1}{8} B^{-1} A^{-1}$",
        ],
        correctIndex: 2,
        hint: "Use $(\\lambda M)^{-1} = \\frac{1}{\\lambda}M^{-1}$ and reverse the product order! (Don't confuse with $\\det(2A) = 2^3\\det A$!)",
        explanation: "$(2AB)^{-1} = \\frac{1}{2}(AB)^{-1} = \\frac{1}{2}B^{-1}A^{-1}$.",
      },
    ],
    keyTakeaways: [
      "Matrix multiplication composes linear transformations right-to-left, so $(AB)^{-1} = B^{-1}A^{-1}$ and $(AB)^T = B^T A^T$.",
      "Use $[A \\mid I_n] \\to [I_n \\mid A^{-1}]$ to invert any square matrix — a zero row on the left proves $A$ is singular.",
      "Once $A^{-1}$ is known, $AX = B$ solves in one multiply: $X = A^{-1}B$.",
    ],
  },

  {
    slug: "elementary-matrices-row-equivalence",
    number: "4.3",
    title: "Elementary Matrices & Row Equivalence",
    shortTitle: "Elementary Matrices",
    chapterId: "bm-mod4",
    stewartRef: "Part II · Ch 2 (Ch 6c) · Week 9",
    lectureRef: "Dr. Chng Slides 6c · Larson §2.4",
    tutorialRef: "Part II Tutorial 2 (Q5, Q10)",
    estimatedMinutes: 22,
    summary:
      "Turn every Elementary Row Operation into a concrete matrix multiplication $EA$, invert each of the three types of elementary matrices instantly, factor invertible matrices into elementary products, and unify the Invertible Matrix Theorem.",
    prerequisites: ["4.2 Matrix Algebra & Inverses"],
    hook: {
      question: "Why does applying row operations to $[A \\mid I]$ magically manufacture $A^{-1}$ on the right side?",
      story:
        "Every single row operation you perform on $A$ is secretly **left-multiplying by an elementary matrix $E_k$**! So if $k$ row operations reduce $A$ to the identity $I$, you literally just wrote $E_k \\cdots E_2 E_1 A = I$. That product $E_k \\cdots E_2 E_1$ IS $A^{-1}$! And when you apply those EXACT same row operations to $I$ sitting on the right side of $[A \\mid I]$, you compute $E_k \\cdots E_2 E_1 I = A^{-1}$ automatically!",
    },
    visuals: [
      {
        kind: "bm-matrix-transform-2d",
        title: "Elementary Transformations on the 2D Plane",
        caption:
          "Use the presets to see the three Elementary Matrices geometrically: Row Swap = Reflection across y = x, Row Scale = Axis Stretch, Row Addition = Horizontal/Vertical Shear!",
        tryPrompts: [
          "Test 'Reflection (Swap)' [[0,1],[1,0]]: apply it twice and see why E⁻¹ = E (self-inverse!).",
          "Test 'Shear' [[1,1],[0,1]]: notice area never changes (det = 1), and its inverse is simply [[1,-1],[0,1]]!",
        ],
      },
    ],
    blocks: [
      {
        type: "definition",
        title: "The Three Types of Elementary Matrices & Their Instant Inverses",
        source: "SIM1001 Part II Ch 2 (Slides 6c)",
        body:
          "An **$n \\times n$ elementary matrix** $E$ is obtained by performing **EXACTLY ONE** elementary row operation on $I_n$. Left-multiplying $EA$ performs that exact row operation on $A$. Every elementary matrix is **always invertible**, and its inverse is simply the elementary matrix that undoes the operation:",
        formula:
          "\\begin{aligned} \\text{Type 1 (Swap } R_i \\leftrightarrow R_j\\text{):} &\\quad E^{-1} = E \\\\ \\text{Type 2 (Scale } R_i \\to c R_i,\\; c \\neq 0\\text{):} &\\quad E^{-1} \\text{ scales } R_i \\to \\tfrac{1}{c}R_i \\\\ \\text{Type 3 (Add } R_i \\to R_i + k R_j\\text{):} &\\quad E^{-1} \\text{ subtracts } R_i \\to R_i - k R_j \\end{aligned}",
      },
      {
        type: "theorem",
        title: "Fundamental Equivalence Theorem (Invertible Matrix Theorem — Part 1)",
        source: "SIM1001 Part II Ch 2",
        statement:
          "For any $n \\times n$ square matrix $A$, the following five statements are ALL logically equivalent (either ALL True or ALL False!):",
        formula:
          "\\text{(1) } A \\text{ is invertible} \\iff \\text{(2) } AX = 0 \\text{ has only } X = 0 \\iff \\text{(3) } \\text{RREF}(A) = I_n \\iff \\text{(4) } A = E_1 E_2 \\cdots E_k \\iff \\text{(5) } AX = B \\text{ has a unique solution } \\forall B.",
      },
    ],
    misconceptions: [
      {
        trap: "Thinking $\\begin{pmatrix} 1 & 0 & 0 \\\\ 2 & 2 & 0 \\\\ 0 & 0 & 1 \\end{pmatrix}$ is a single elementary matrix.",
        whyItHappens: "Only one row ($R_2$) was changed!",
        correction:
          "Look closely at Row 2: it took **TWO** elementary operations ($R_2 \\to 2R_2$ AND $R_2 \\to R_2 + 2R_1$)! An elementary matrix may differ from $I_n$ by **at most ONE** ERO. (Part II Tutorial 2 Q5(e)!)",
      },
    ],
    workedExamples: [
      {
        title: "Factoring $A$ and $A^{-1}$ as Products of Elementary Matrices",
        source: "SIM1001 Slides 6c / Tutorial 2 Q5 Style",
        difficulty: "Standard",
        problem: "Express $A = \\begin{pmatrix} 1 & 2 \\\\ 3 & 4 \\end{pmatrix}$ as a product of elementary matrices.",
        strategy: "Reduce $A$ to $I_2$ tracking $E_1, E_2, E_3, E_4$ step-by-step: $E_4 E_3 E_2 E_1 A = I_2 \\implies A = E_1^{-1} E_2^{-1} E_3^{-1} E_4^{-1}$.",
        steps: [
          {
            label: "Record each single ERO from $A$ to $I_2$",
            math: "E_1 (R_2 \\to R_2 - 3R_1) = \\begin{pmatrix}1&0\\\\-3&1\\end{pmatrix},\\; E_2 (R_2 \\to -\\tfrac{1}{2}R_2) = \\begin{pmatrix}1&0\\\\0&-\\tfrac{1}{2}\\end{pmatrix},\\; E_3 (R_1 \\to R_1 - 2R_2) = \\begin{pmatrix}1&-2\\\\0&1\\end{pmatrix}",
            why: "Applying $E_3 E_2 E_1 A$ reduces $A \\to \\begin{pmatrix}1&2\\\\0&-2\\end{pmatrix} \\to \\begin{pmatrix}1&2\\\\0&1\\end{pmatrix} \\to I_2$.",
          },
          {
            label: "Invert each $E_i$ in reverse order",
            math: "A = E_1^{-1} E_2^{-1} E_3^{-1} = \\begin{pmatrix}1&0\\\\3&1\\end{pmatrix}\\begin{pmatrix}1&0\\\\0&-2\\end{pmatrix}\\begin{pmatrix}1&2\\\\0&1\\end{pmatrix}",
            why: "Verify: $\\begin{pmatrix}1&0\\\\3&-2\\end{pmatrix}\\begin{pmatrix}1&2\\\\0&1\\end{pmatrix} = \\begin{pmatrix}1&2\\\\3&4\\end{pmatrix} = A$!",
          },
        ],
        finalAnswer:
          "$A = \\begin{pmatrix}1&0\\\\3&1\\end{pmatrix}\\begin{pmatrix}1&0\\\\0&-2\\end{pmatrix}\\begin{pmatrix}1&2\\\\0&1\\end{pmatrix}$.",
      },
    ],
    quickChecks: [
      {
        id: "bm-4-3-q1",
        prompt: "If $A$ and $B$ are row equivalent $n \\times n$ matrices and $A$ is invertible, what must be true of $B$?",
        options: [
          "$B$ must also be invertible (since $B = E_k \\cdots E_1 A$ is a product of invertible matrices)",
          "$B$ might be singular",
          "$B$ must equal $A^{-1}$",
          "$B$ must equal $I_n$",
        ],
        correctIndex: 0,
        hint: "Row equivalence means $B = E_k \\cdots E_1 A$, and every $E_i$ is invertible! (Part II Tutorial 2 Q10!)",
        explanation: "Since every elementary matrix is invertible and $A$ is invertible, their product $B = E_k \\cdots E_1 A$ is guaranteed invertible with $B^{-1} = A^{-1}E_1^{-1}\\cdots E_k^{-1}$.",
      },
    ],
    keyTakeaways: [
      "An elementary matrix differs from $I_n$ by **exactly one** elementary row operation and is ALWAYS invertible.",
      "Left-multiplying $EA$ performs that ERO on $A$; right-multiplying $AE$ performs the corresponding column operation.",
      "If $E_k \\cdots E_1 A = I$, then $A^{-1} = E_k \\cdots E_1$ and $A = E_1^{-1} \\cdots E_k^{-1}$.",
    ],
  },
];
