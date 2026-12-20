import type { TopicLesson } from "../types";

export const BM_MOD5_TOPICS: TopicLesson[] = [
  {
    slug: "determinants-cofactors-properties",
    number: "5.1",
    title: "Determinants, Cofactor Expansion & Row-Op Properties",
    shortTitle: "Determinants & Properties",
    chapterId: "bm-mod5",
    stewartRef: "Part II · Ch 3 · Week 10",
    lectureRef: "Part II Notes Ch 3 · Larson Ch 3",
    tutorialRef: "Part II Tutorial 3 (Q1–Q4)",
    estimatedMinutes: 26,
    summary:
      "See $\\det(A)$ geometrically as the signed area/volume scale factor of a linear transformation, compute determinants via cofactor expansion and fast ERO triangularization, and master $\\det(AB), \\det(kA), \\det(A^{-1})$, and Vandermonde determinants.",
    prerequisites: ["4.3 Elementary Matrices"],
    hook: {
      question: "What IS a determinant — why does this single magical number tell you whether a matrix is invertible?",
      story:
        "Draw the unit square $[0,1] \\times [0,1]$ (area = 1) and apply a $2 \\times 2$ matrix $A$. The square warps into a parallelogram spanned by the columns of $A$. Its **signed area** IS $\\det(A)$! If $\\det(A) = 3$, $A$ stretches every area by $3\\times$. If $\\det(A) = -2$, it flips space inside-out and doubles area. And if **$\\det(A) = 0$**, the entire 2D plane gets squashed flat into a 1D line of **zero area** — making it mathematically impossible to invert!",
    },
    visuals: [
      {
        kind: "bm-determinant-cramer",
        title: "Signed Area Determinant & Cramer's Rule Parallelogram Lab",
        caption:
          "Adjust columns a₁ and a₂ of A to watch the shaded parallelogram area |det(A)| grow, flip orientation to crimson when det(A) < 0, and collapse to zero area when the columns become collinear!",
        tryPrompts: [
          "Set a₂ parallel to a₁ (e.g., a₁ = (2,1), a₂ = (4,2)): watch the parallelogram flatten to zero area and det(A) = 0!",
          "Swap the orientation so a₂ swings clockwise of a₁: watch the fill flip from cyan (det > 0) to red (det < 0).",
        ],
      },
    ],
    blocks: [
      {
        type: "definition",
        title: "Minors, Cofactors & Laplace Cofactor Expansion",
        source: "SIM1001 Part II Ch 3",
        body:
          "For an $n \\times n$ matrix $A$, the **minor** $M_{ij}$ is the determinant of the $(n-1)\\times(n-1)$ submatrix formed by deleting row $i$ and column $j$. The **cofactor** adds the checkerboard sign: $C_{ij} = (-1)^{i+j} M_{ij}$. Expanding along **any** row $i$ or column $j$ gives the exact same $\\det(A)$ — ALWAYS choose the row/column with the **most zeros**!",
        formula:
          "\\det(A) = \\sum_{j=1}^{n} a_{ij} C_{ij} = \\sum_{i=1}^{n} a_{ij} C_{ij}, \\qquad C_{ij} = (-1)^{i+j} M_{ij}",
      },
      {
        type: "formula-grid",
        heading: "How EROs & Matrix Operations Transform $\\det(A)$ (Exam Must-Know!)",
        items: [
          {
            name: "[E1] Row Swap ($R_i \\leftrightarrow R_j$)",
            formula: "\\det(B) = -\\det(A)",
            meaning: "Every swap flips the sign of the determinant (flips orientation!).",
          },
          {
            name: "[E2] Row Scale ($R_i \\to c R_i$)",
            formula: "\\det(B) = c\\,\\det(A) \\implies \\det(kA) = k^n \\det(A)",
            meaning: "Scaling ONE row scales $\\det$ by $c$; scaling ALL $n$ rows of an $n \\times n$ matrix scales $\\det$ by $k^n$!",
          },
          {
            name: "[E3] Row Addition ($R_i \\to R_i + \\beta R_j$)",
            formula: "\\det(B) = \\det(A) \\quad (\\text{UNCHANGED!})",
            meaning: "Shearing a parallelogram preserves its base and height — so area never changes!",
          },
          {
            name: "Triangular Matrix Shortcut",
            formula: "\\det(U) = u_{11} u_{22} \\cdots u_{nn}",
            meaning: "Use EROs to reach upper-triangular form, then just multiply the diagonal entries!",
          },
          {
            name: "Multiplicative & Inverse Laws",
            formula: "\\det(AB) = \\det(A)\\det(B), \\quad \\det(A^{-1}) = \\frac{1}{\\det(A)}, \\quad \\det(A^T) = \\det(A)",
            meaning: "Invertible $\\iff \\det(A) \\neq 0$.",
          },
        ],
      },
    ],
    misconceptions: [
      {
        trap: "Writing $\\det(3A) = 3\\det(A)$ for a $3 \\times 3$ matrix!",
        whyItHappens: "Confusing single-row scaling with scalar multiplication of the whole matrix.",
        correction:
          "Multiplying a $3 \\times 3$ matrix $A$ by $3$ multiplies **ALL THREE ROWS** by $3$, so $\\det(3A) = 3^3 \\det(A) = 27\\det(A)$! (Tested directly in Part II Tutorial 3 Q3!)",
      },
      {
        trap: "Writing $\\det(A + B) = \\det(A) + \\det(B)$.",
        whyItHappens: "Assuming $\\det$ is linear across matrix sums.",
        correction:
          "Determinant is **multiplicative** ($\\det(AB) = \\det A \\det B$), NEVER additive! Example: $\\det(I_2 + I_2) = \\det(2I_2) = 4 \\neq 1 + 1 = 2$.",
      },
    ],
    workedExamples: [
      {
        title: "Determinant Scaling Laws for a $3 \\times 3$ Matrix",
        source: "SIM1001 Part II Tutorial 3, Q3",
        difficulty: "Standard",
        problem:
          "Let $A$ be a $3 \\times 3$ matrix with $\\det(A) = 9$. Find: (a) $\\det(3A)$, (b) $\\det(A^{-1})$, (c) $\\det(5A^2)$, (d) $\\det((5A)^{-1})$, (e) $\\det((A^{-1})^T)$.",
        strategy: "Apply $\\det(kM) = k^3\\det(M)$ (since $n = 3$), $\\det(M^2) = (\\det M)^2$, $\\det(M^{-1}) = 1/\\det(M)$, and $\\det(M^T) = \\det(M)$.",
        steps: [
          {
            label: "Parts (a) and (b)",
            math: "\\det(3A) = 3^3 \\det(A) = 27(9) = 243; \\qquad \\det(A^{-1}) = \\frac{1}{\\det(A)} = \\frac{1}{9}",
            why: "Each of the 3 rows contributes a factor of $3$.",
          },
          {
            label: "Part (c): $\\det(5A^2)$",
            math: "\\det(5A^2) = 5^3 \\det(A^2) = 125 (\\det A)^2 = 125 \\times 81 = 10125",
            why: "Factor out $5^3$ first, then apply $\\det(A^2) = (\\det A)^2 = 9^2 = 81$.",
          },
          {
            label: "Parts (d) and (e)",
            math: "\\det((5A)^{-1}) = \\frac{1}{\\det(5A)} = \\frac{1}{5^3(9)} = \\frac{1}{1125}; \\qquad \\det((A^{-1})^T) = \\det(A^{-1}) = \\frac{1}{9}",
            why: "Transposing never changes the determinant.",
          },
        ],
        finalAnswer: "(a) $243$, (b) $\\frac{1}{9}$, (c) $10125$, (d) $\\frac{1}{1125}$, (e) $\\frac{1}{9}$.",
      },
      {
        title: "Proving the $3 \\times 3$ Vandermonde Determinant via Row Operations",
        source: "SIM1001 Part II Tutorial 3, Q4(a)",
        difficulty: "Exam-Level",
        problem:
          "Show that $\\det\\begin{pmatrix} 1 & 1 & 1 \\\\ a & b & c \\\\ a^2 & b^2 & c^2 \\end{pmatrix} = (b - a)(c - a)(c - b) = (a - b)(b - c)(c - a)$.",
        strategy: "Use column operations $C_2 \\to C_2 - C_1$ and $C_3 \\to C_3 - C_1$ to create zeros in Row 1, factor out $(b-a)$ and $(c-a)$, and finish the $2 \\times 2$ minor!",
        steps: [
          {
            label: "Clear Row 1 using $C_2 \\to C_2 - C_1$ and $C_3 \\to C_3 - C_1$ (det unchanged!)",
            math: "\\det\\begin{pmatrix} 1 & 0 & 0 \\\\ a & b-a & c-a \\\\ a^2 & b^2-a^2 & c^2-a^2 \\end{pmatrix} = \\det\\begin{pmatrix} b-a & c-a \\\\ (b-a)(b+a) & (c-a)(c+a) \\end{pmatrix}",
            why: "Expanding along Row 1 immediately shrinks the $3 \\times 3$ to a $2 \\times 2$!",
          },
          {
            label: "Factor $(b-a)$ from Col 1 and $(c-a)$ from Col 2",
            math: "= (b-a)(c-a)\\det\\begin{pmatrix} 1 & 1 \\\\ b+a & c+a \\end{pmatrix} = (b-a)(c-a)(c - b)",
            why: "Flipping signs on TWO factors gives $(b-a)=-(a-b)$ and $(c-b)=-(b-c)$, and $(-1)(-1)=+1$, yielding $(a-b)(b-c)(c-a)$ identically!",
          },
        ],
        finalAnswer: "$\\det = (a - b)(b - c)(c - a)$.",
      },
    ],
    quickChecks: [
      {
        id: "bm-5-1-q1",
        prompt: "If you swap Row 1 and Row 3 of a $4 \\times 4$ matrix $A$ and then add $5 R_2$ to $R_4$, how does $\\det(A)$ change?",
        options: [
          "Multiplied by $-5$",
          "Multiplied by $-1$",
          "Unchanged",
          "Multiplied by $+5$",
        ],
        correctIndex: 1,
        hint: "Row swap multiplies by $-1$; adding a multiple of one row to another leaves $\\det$ untouched!",
        explanation: "Swap flips the sign ($-1$); row addition $[E3]$ has factor $1$. Net effect: $-\\det(A)$.",
      },
    ],
    keyTakeaways: [
      "Geometrically, $|\\det(A)|$ is the area/volume scale factor of $A$; $\\det(A) = 0$ iff $A$ collapses space (singular).",
      "For an $n \\times n$ matrix, $\\det(kA) = k^n \\det(A)$ — never forget the exponent $n$!",
      "Use $[E3]$ row/column additions to manufacture zeros before cofactor expansion or triangularizing.",
    ],
  },

  {
    slug: "adjoint-inverse-cramers-rule",
    number: "5.2",
    title: "Adjoint Matrix Inverse & Cramer's Rule",
    shortTitle: "Adjoint & Cramer's Rule",
    chapterId: "bm-mod5",
    stewartRef: "Part II · Ch 3 · Week 11",
    lectureRef: "Part II Notes Ch 3 · Larson §3.3",
    tutorialRef: "Part II Tutorial 3 (Q5–Q7)",
    estimatedMinutes: 25,
    summary:
      "Construct the classical adjoint (adjugate) matrix $\\operatorname{adj}(A) = C^T$, verify $A(\\operatorname{adj} A) = (\\det A)I_n$, invert matrices via $A^{-1} = \\frac{1}{\\det A}\\operatorname{adj}(A)$, and solve linear systems geometrically and algebraically via Cramer's Rule.",
    prerequisites: ["5.1 Determinants & Cofactors"],
    hook: {
      question: "Why does Cramer's Rule $x_1 = \\frac{\\det(A_1)}{\\det(A)}$ work — and can you actually SEE it with pure parallelogram area?",
      story:
        "Take $x_1\\mathbf{a}_1 + x_2\\mathbf{a}_2 = \\mathbf{b}$ in 2D! Draw the unit-height parallelogram spanned by $\\mathbf{e}_1$ and $\\mathbf{a}_2$ — wait, even better: take the parallelogram spanned by $\\mathbf{b}$ and $\\mathbf{a}_2$! Because $\\mathbf{b} = x_1\\mathbf{a}_1 + x_2\\mathbf{a}_2$, adding $x_2\\mathbf{a}_2$ just shears the parallelogram parallel to $\\mathbf{a}_2$ without changing its area! So $\\text{Area}(\\mathbf{b}, \\mathbf{a}_2) = x_1 \\cdot \\text{Area}(\\mathbf{a}_1, \\mathbf{a}_2)$, which divides out instantaneously to **$x_1 = \\frac{\\det(A_1)}{\\det(A)}$**!",
    },
    visuals: [
      {
        kind: "bm-determinant-cramer",
        title: "Geometric Proof of Cramer's Rule (Area Ratio Visualizer)",
        caption:
          "Switch to the 'Cramer's Rule' tab to see the original parallelogram Area(a₁, a₂) = det(A) overlaid with the target parallelogram Area(b, a₂) = det(A₁) — proving visually that x₁ = det(A₁)/det(A)!",
        tryPrompts: [
          "Click the 'Cramer's Rule' tab and drag the target vector b (gold) to watch both det(A₁) and det(A₂) update live and divide by det(A) to give exact (x₁, x₂)!",
        ],
      },
    ],
    blocks: [
      {
        type: "theorem",
        title: "Classical Adjoint (Adjugate) & Inverse Formula",
        source: "SIM1001 Part II Ch 3 · Tutorial 3 Q5",
        statement:
          "Let $C = [C_{ij}]$ be the **cofactor matrix** of an $n \\times n$ matrix $A$. Its **transpose** is the **adjoint (adjugate)** $\\operatorname{adj}(A) = C^T$. For EVERY square matrix $A$:",
        formula:
          "A(\\operatorname{adj} A) = (\\operatorname{adj} A)A = (\\det A) I_n \\implies A^{-1} = \\frac{1}{\\det A}\\operatorname{adj}(A) \\quad (\\text{when } \\det A \\neq 0)",
        note:
          "Never forget the **TRANSPOSE** when forming $\\operatorname{adj}(A) = C^T$! That single step is the #1 source of lost marks in Tutorial 3 Q5–Q6.",
      },
      {
        type: "theorem",
        title: "Cramer's Rule for $AX = B$",
        source: "SIM1001 Part II Ch 3 · Tutorial 3 Q6–Q7",
        statement:
          "If $A$ is an $n \\times n$ coefficient matrix with $\\det(A) \\neq 0$, then $AX = B$ has the **unique** solution:",
        formula:
          "x_j = \\frac{\\det(A_j)}{\\det(A)}, \\qquad j = 1, 2, \\dots, n",
        note:
          "Here $A_j$ is the matrix formed by replacing the **$j$-th column** of $A$ with the right-hand constant column $B$. If $\\det(A) = 0$, Cramer's Rule CANNOT be applied — switch to Gaussian Elimination!",
      },
    ],
    misconceptions: [
      {
        trap: "Forgetting to transpose the cofactor matrix $C$ when writing $\\operatorname{adj}(A)$.",
        whyItHappens: "Computing all 9 cofactors is already tiring, so students divide $C$ by $\\det(A)$ directly.",
        correction:
          "ALWAYS verify $A(\\operatorname{adj} A) = (\\det A)I_n$ on at least Row 1 $\\times$ Col 1 and Row 1 $\\times$ Col 2 — if you forgot the transpose, the off-diagonal won't cancel to $0$!",
      },
      {
        trap: "Replacing a ROW instead of a COLUMN when building $A_j$ in Cramer's Rule.",
        whyItHappens: "We read equations row-by-row.",
        correction:
          "In $AX = B = x_1\\mathbf{a}_1 + \\dots + x_n\\mathbf{a}_n$, each unknown $x_j$ multiplies the **$j$-th COLUMN** $\\mathbf{a}_j$ — so $B$ replaces **COLUMN $j$**!",
      },
    ],
    workedExamples: [
      {
        title: "Adjoint Inverse & Verification $A(\\operatorname{adj} A) = (\\det A)I_3$",
        source: "SIM1001 Part II Tutorial 3, Q5",
        difficulty: "Exam-Level",
        problem:
          "Given $A = \\begin{pmatrix} 1 & 0 & 1 \\\\ 1 & 2 & 3 \\\\ 1 & 3 & 3 \\end{pmatrix}$, find $\\det(A)$, $\\operatorname{adj}(A)$, verify $A(\\operatorname{adj} A) = (\\det A)I_3$, and deduce $A^{-1}$.",
        strategy: "Expand $\\det(A)$ along Row 1 (it has a zero!), compute all 9 cofactors with checkerboard signs, TRANSPOSE to get $\\operatorname{adj}(A)$, and multiply!",
        steps: [
          {
            label: "Compute $\\det(A)$ along Row 1",
            math: "\\det(A) = 1(6 - 9) - 0 + 1(3 - 2) = -3 + 1 = -2 \\neq 0",
            why: "Since $\\det(A) = -2 \\neq 0$, $A$ is invertible!",
          },
          {
            label: "Compute the cofactor matrix $C$ (with $+,-,+;\\; -,+,-;\\; +,-,+$ signs)",
            math: "C = \\begin{pmatrix} -3 & 0 & 1 \\\\ 3 & 2 & -3 \\\\ -2 & -2 & 2 \\end{pmatrix}",
            why: "Check $C_{12} = -(3-3)=0$, $C_{21} = -(0-3)=+3$, $C_{23} = -(3-0)=-3$, $C_{32} = -(3-1)=-2$.",
          },
          {
            label: "Transpose $C$ to obtain $\\operatorname{adj}(A) = C^T$ and form $A^{-1}$",
            math: "\\operatorname{adj}(A) = C^T = \\begin{pmatrix} -3 & 3 & -2 \\\\ 0 & 2 & -2 \\\\ 1 & -3 & 2 \\end{pmatrix}, \\qquad A^{-1} = -\\frac{1}{2}\\begin{pmatrix} -3 & 3 & -2 \\\\ 0 & 2 & -2 \\\\ 1 & -3 & 2 \\end{pmatrix}",
            why: "Verification: Row 1 of $A$ times $\\operatorname{adj}(A)$ gives $[-3+1,\\; 3-3,\\; -2+2] = [-2,\\; 0,\\; 0] = (\\det A)[1, 0, 0]$!",
          },
        ],
        finalAnswer:
          "$\\det(A) = -2$, $\\operatorname{adj}(A) = \\begin{pmatrix} -3 & 3 & -2 \\\\ 0 & 2 & -2 \\\\ 1 & -3 & 2 \\end{pmatrix}$, and $A^{-1} = \\begin{pmatrix} 3/2 & -3/2 & 1 \\\\ 0 & -1 & 1 \\\\ -1/2 & 3/2 & -1 \\end{pmatrix}$.",
      },
      {
        title: "Solving a $3 \\times 3$ System via Cramer's Rule",
        source: "SIM1001 Part II Tutorial 3, Q7(a)",
        difficulty: "Standard",
        problem: "Solve $x - y = 0,\\; y - z = -1,\\; x + z = 2$ using Cramer's Rule.",
        strategy: "Compute $\\det(A)$, then replace Columns 1, 2, 3 in turn with $B = (0, -1, 2)^T$.",
        steps: [
          {
            label: "Compute $\\det(A)$",
            math: "\\det(A) = \\det\\begin{pmatrix} 1 & -1 & 0 \\\\ 0 & 1 & -1 \\\\ 1 & 0 & 1 \\end{pmatrix} = 1(1 - 0) - (-1)(0 + 1) = 2",
            why: "$\\det(A) = 2 \\neq 0$, so Cramer's Rule applies!",
          },
          {
            label: "Compute $\\det(A_1),\\; \\det(A_2),\\; \\det(A_3)$",
            math: "\\det(A_1) = \\det\\begin{pmatrix} 0 & -1 & 0 \\\\ -1 & 1 & -1 \\\\ 2 & 0 & 1 \\end{pmatrix} = 1, \\quad \\det(A_2) = \\det\\begin{pmatrix} 1 & 0 & 0 \\\\ 0 & -1 & -1 \\\\ 1 & 2 & 1 \\end{pmatrix} = 1, \\quad \\det(A_3) = \\det\\begin{pmatrix} 1 & -1 & 0 \\\\ 0 & 1 & -1 \\\\ 1 & 0 & 2 \\end{pmatrix} = 3",
            why: "Expand each determinant along its row/column with the most zeros!",
          },
          {
            label: "Divide by $\\det(A) = 2$",
            math: "x = \\frac{1}{2}, \\qquad y = \\frac{1}{2}, \\qquad z = \\frac{3}{2}",
            why: "Quick check: $\\frac{1}{2} - \\frac{1}{2} = 0$, $\\frac{1}{2} - \\frac{3}{2} = -1$, $\\frac{1}{2} + \\frac{3}{2} = 2$!",
          },
        ],
        finalAnswer: "$x = \\frac{1}{2},\\; y = \\frac{1}{2},\\; z = \\frac{3}{2}$.",
      },
    ],
    quickChecks: [
      {
        id: "bm-5-2-q1",
        prompt: "If $A$ is a $3 \\times 3$ matrix with $\\det(A) = 4$, what is $\\det(\\operatorname{adj}(A))$?",
        options: ["$4$", "$16$", "$64$", "$\\frac{1}{4}$"],
        correctIndex: 1,
        hint: "Take determinants of both sides of $A(\\operatorname{adj} A) = (\\det A) I_3$ — remember $\\det(kI_3) = k^3$!",
        explanation: "$\\det(A)\\det(\\operatorname{adj} A) = (\\det A)^3 \\implies \\det(\\operatorname{adj} A) = (\\det A)^{n-1} = 4^2 = 16$!",
      },
    ],
    keyTakeaways: [
      "$\\operatorname{adj}(A) = C^T$ (always transpose the cofactor matrix!) and $A^{-1} = \\frac{1}{\\det A}\\operatorname{adj}(A)$.",
      "Cramer's Rule replaces COLUMN $j$ with $B$ to get $x_j = \\det(A_j)/\\det(A)$, valid only when $\\det(A) \\neq 0$.",
      "Shortcut identity: $\\det(\\operatorname{adj} A) = (\\det A)^{n-1}$.",
    ],
  },
];
