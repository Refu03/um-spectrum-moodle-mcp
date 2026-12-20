import type { TopicLesson } from "../types";

export const BM_MOD3_TOPICS: TopicLesson[] = [
  {
    slug: "complex-arithmetic-argand",
    number: "3.1",
    title: "Complex Numbers, Conjugates & the Argand Plane",
    shortTitle: "Complex & Argand Plane",
    chapterId: "bm-mod3",
    stewartRef: "Part I · Ch 3a · Week 5",
    lectureRef: "Dr. Chng Slides 3a",
    tutorialRef: "Part I Tutorial 4 (Q1–Q3, Q11)",
    estimatedMinutes: 24,
    summary:
      "Master complex arithmetic, conjugates $\\bar{z}$, modulus $|z|$, Argand plane vector geometry, the Triangle Inequality, and complex loci (circles and perpendicular bisectors).",
    prerequisites: ["2D vectors and quadratic equations"],
    hook: {
      question: "Why is multiplying by $i$ literally a $90^\\circ$ counterclockwise rotation — not just a made-up symbol?",
      story:
        "On the real number line, multiplying by $-1$ flips you $180^\\circ$ to the opposite side. So what operation, done TWICE, produces a $180^\\circ$ turn? A **$90^\\circ$ rotation**! Starting at $1$, rotate $90^\\circ$ to land on $i$; rotate $90^\\circ$ again to land on $i^2 = -1$. Complex numbers aren't 'imaginary' — they are the natural 2D geometry of scaling and rotation!",
    },
    visuals: [
      {
        kind: "bm-complex-argand-roots",
        title: "Interactive Argand Plane, Conjugate & Multiplication Lab",
        caption:
          "Adjust radius r and angle θ of z = r e^(iθ) to see z, its mirror conjugate z̄, and how complex powers zⁿ spiral by multiplying radii and adding angles.",
        tryPrompts: [
          "Set r = 1.0 and drag θ = 90° (π/2): watch z = i, z² = -1, z³ = -i, z⁴ = 1 march around the unit circle!",
          "Watch how the conjugate z̄ reflects z cleanly across the real axis, so z·z̄ = |z|² is ALWAYS real and non-negative.",
        ],
      },
    ],
    blocks: [
      {
        type: "definition",
        title: "Cartesian Form, Conjugate & Modulus",
        source: "SIM1001 Part I Ch 3a",
        body:
          "A complex number $z = a + bi$ ($a, b \\in \\mathbb{R}$, $i^2 = -1$) has real part $\\operatorname{Re}(z) = a$, imaginary part $\\operatorname{Im}(z) = b$ (note: $b$ is real, NOT $bi$!), **complex conjugate** $\\bar{z} = a - bi$, and **modulus** $|z| = \\sqrt{a^2 + b^2}$.",
        formula:
          "z\\bar{z} = |z|^2 = a^2 + b^2, \\qquad \\frac{z_1}{z_2} = \\frac{z_1 \\bar{z}_2}{|z_2|^2}, \\qquad |z_1 + z_2| \\le |z_1| + |z_2|",
        note:
          "Two complex numbers are equal iff BOTH real parts match AND imaginary parts match: $a + bi = c + di \\iff a = c \\land b = d$.",
      },
      {
        type: "formula-grid",
        heading: "Conjugate, Modulus & Complex Loci Identities",
        items: [
          {
            name: "Conjugate Homomorphism",
            formula: "\\overline{z_1 \\pm z_2} = \\bar{z}_1 \\pm \\bar{z}_2, \\quad \\overline{z_1 z_2} = \\bar{z}_1 \\bar{z}_2",
            meaning: "Conjugation passes cleanly through sums, products, quotients, and integer powers.",
          },
          {
            name: "Modulus Product Rule",
            formula: "|z_1 z_2| = |z_1||z_2|, \\quad \\left|\\frac{z_1}{z_2}\\right| = \\frac{|z_1|}{|z_2|}, \\quad |z^n| = |z|^n",
            meaning: "Never expand $z^{10}$ to find $|z^{10}|$ — just compute $|z|^{10}$ directly!",
          },
          {
            name: "Circle Locus",
            formula: "|z - z_0| = R",
            meaning: "All points at distance $R$ from center $z_0 = x_0 + iy_0$: $(x-x_0)^2 + (y-y_0)^2 = R^2$.",
          },
          {
            name: "Perpendicular Bisector",
            formula: "|z - z_1| = |z - z_2|",
            meaning: "All points equidistant from $z_1$ and $z_2$ — a straight line!",
          },
        ],
      },
    ],
    misconceptions: [
      {
        trap: "Writing $\\operatorname{Im}(3 - 4i) = -4i$.",
        whyItHappens: "Students grab the whole imaginary term instead of its real coefficient.",
        correction: "$\\operatorname{Im}(3 - 4i) = -4$ (a real number — NO $i$!).",
      },
      {
        trap: "Writing $|z_1 + z_2| = |z_1| + |z_2|$ as an equality.",
        whyItHappens: "Confusing addition with multiplication ($|z_1 z_2| = |z_1||z_2|$).",
        correction:
          "Modulus does NOT distribute over sums! By the Triangle Inequality, $|z_1 + z_2| \\le |z_1| + |z_2|$ (equality only when $z_1, z_2$ point in the same direction).",
      },
    ],
    workedExamples: [
      {
        title: "Solving Real Parameters by Equating Real & Imaginary Parts",
        source: "SIM1001 Part I Tutorial 4, Q1(i)",
        difficulty: "Foundation",
        problem: "Find real numbers $x$ and $y$ such that $(x + 2y) + (x - y)i = 1 + 4i$.",
        strategy: "Equate real parts and imaginary parts separately to form a $2 \\times 2$ linear system.",
        steps: [
          {
            label: "Equate real and imaginary components",
            math: "x + 2y = 1 \\quad (1), \\qquad x - y = 4 \\quad (2)",
            why: "Since $x, y \\in \\mathbb{R}$, the real and imaginary parts must match independently.",
          },
          {
            label: "Subtract (2) from (1)",
            math: "3y = -3 \\implies y = -1, \\qquad x = 4 + y = 3",
            why: "Quick check: $(3 + 2(-1)) + (3 - (-1))i = 1 + 4i$.",
          },
        ],
        finalAnswer: "$x = 3,\\; y = -1$.",
      },
      {
        title: "Complex Locus: Apollonius Circle $|z - 3| = 2|z + 1|$",
        source: "SIM1001 Part I Tutorial 4, Q11(i)(a)",
        difficulty: "Exam-Level",
        problem: "Find the Cartesian equation of the locus of $z = x + iy$ satisfying $\\left|\\frac{z - 3}{z + 1}\\right| = 2$.",
        strategy: "Multiply across, square both sides to eliminate square roots, and complete the square.",
        steps: [
          {
            label: "Substitute $z = x + iy$ and square both sides",
            math: "|(x - 3) + iy|^2 = 4|(x + 1) + iy|^2 \\implies (x - 3)^2 + y^2 = 4\\big[(x + 1)^2 + y^2\\big]",
            why: "Using $|u + iv|^2 = u^2 + v^2$ converts complex distances into pure Cartesian algebra.",
          },
          {
            label: "Expand and simplify",
            math: "x^2 - 6x + 9 + y^2 = 4x^2 + 8x + 4 + 4y^2 \\implies 3x^2 + 14x + 3y^2 = 5",
            why: "Move all terms to the right side.",
          },
          {
            label: "Divide by 3 and complete the square",
            math: "\\left(x + \\frac{7}{3}\\right)^2 + y^2 = \\frac{5}{3} + \\frac{49}{9} = \\frac{64}{9}",
            why: "Reveals a circle with center $(-\\frac{7}{3}, 0)$ and radius $\\frac{8}{3}$.",
          },
        ],
        finalAnswer:
          "Circle $\\left(x + \\frac{7}{3}\\right)^2 + y^2 = \\left(\\frac{8}{3}\\right)^2$, center $(-\\frac{7}{3}, 0)$, radius $\\frac{8}{3}$.",
      },
    ],
    quickChecks: [
      {
        id: "bm-3-1-q1",
        prompt: "What is $\\left|\\frac{(3 + 4i)^3}{(1 - i)^4}\\right|$?",
        options: ["$\\frac{125}{4}$", "$\\frac{25}{2}$", "$\\frac{125}{16}$", "$\\frac{15}{4}$"],
        correctIndex: 0,
        hint: "Use $|z_1^3 / z_2^4| = |z_1|^3 / |z_2|^4$ without expanding!",
        explanation: "$|3+4i| = 5$ and $|1-i| = \\sqrt{2}$, so $5^3 / (\\sqrt{2})^4 = 125 / 4$.",
      },
    ],
    keyTakeaways: [
      "Divide complex numbers by multiplying top and bottom by the denominator's conjugate $\\bar{z}_2$.",
      "Modulus multiplies cleanly ($|z^n| = |z|^n$) — never expand high powers before taking modulus!",
      "Convert locus equations to Cartesian form by setting $z = x + iy$ and squaring both sides.",
    ],
  },

  {
    slug: "polar-de-moivre-roots",
    number: "3.2",
    title: "Polar/Euler Form, De Moivre's Theorem & $n$-th Roots",
    shortTitle: "De Moivre & nth Roots",
    chapterId: "bm-mod3",
    stewartRef: "Part I · Ch 3b–3e · Week 5",
    lectureRef: "Dr. Chng Slides 3b–3e",
    tutorialRef: "Part I Tutorial 4 (Q4–Q10)",
    estimatedMinutes: 28,
    summary:
      "Convert complex numbers between Cartesian, Polar, and Euler exponential forms; compute high powers & trig identities via De Moivre's Theorem; and find all $n$ symmetric $n$-th roots of complex equations.",
    prerequisites: ["3.1 Complex Numbers & Argand Plane"],
    hook: {
      question: "How do you compute $(-1 + \\sqrt{3}i)^{100}$ in 20 seconds — and why do the 5th roots of any complex number ALWAYS form a perfect regular pentagon?",
      story:
        "Expanding $(-1 + \\sqrt{3}i)^{100}$ in Cartesian form is a nightmare of 101 Binomial terms. Switch to **Euler polar form** $r e^{i\\theta} = 2 e^{i(2\\pi/3)}$ and watch the miracle happen: raising to the 100th power just raises $r$ to $2^{100}$ and rotates the angle 100 times to $200\\pi/3$! Reversing that rotation to take an $n$-th root divides the circle into $n$ equal wedges of $2\\pi/n$ — automatically producing a regular $n$-gon!",
    },
    visuals: [
      {
        kind: "bm-complex-argand-roots",
        title: "De Moivre Power Spiral & Regular n-gon Roots Visualizer",
        caption:
          "Toggle between 'Power Spiral (zⁿ)' and 'n-th Roots (z^(1/n))' modes! Change n = 2..8 and drag angle θ to see all n complex roots rotate as a rigid regular polygon.",
        tryPrompts: [
          "Switch to 'n-th Roots' mode, set n = 4 and z = 1 (r=1, θ=0): see the 4th roots of unity {1, i, -1, -i} form a glowing square!",
          "Set n = 5 and drag θ slowly from 0° to 360° — watch the entire pentagon rotate by 72° (one-fifth of a full turn) so each root steps smoothly into its neighbor's slot!",
        ],
      },
    ],
    blocks: [
      {
        type: "definition",
        title: "Polar Form, Principal Argument & Euler's Formula",
        source: "SIM1001 Part I Ch 3b–3c",
        body:
          "Every nonzero $z = a + bi$ can be written in **polar form** $z = r(\\cos\\theta + i\\sin\\theta)$ or **Euler exponential form** $z = r e^{i\\theta}$, where $r = |z| = \\sqrt{a^2 + b^2}$ and the **principal argument** $\\operatorname{Arg}(z) = \\theta \\in (-\\pi, \\pi]$ is chosen in the **correct quadrant** of $(a, b)$!",
        formula:
          "e^{i\\theta} = \\cos\\theta + i\\sin\\theta, \\qquad z_1 z_2 = r_1 r_2 e^{i(\\theta_1 + \\theta_2)}, \\qquad \\frac{z_1}{z_2} = \\frac{r_1}{r_2} e^{i(\\theta_1 - \\theta_2)}",
      },
      {
        type: "theorem",
        title: "De Moivre's Theorem & The $n$-th Roots Formula",
        source: "SIM1001 Part I Ch 3c–3d",
        statement:
          "For any integer $n \\in \\mathbb{Z}$, $(\\cos\\theta + i\\sin\\theta)^n = \\cos(n\\theta) + i\\sin(n\\theta)$. Conversely, every nonzero $w = r e^{i\\theta}$ has **exactly $n$ distinct $n$-th roots** $z_0, z_1, \\dots, z_{n-1}$ satisfying $z^n = w$:",
        formula:
          "z_k = r^{1/n} \\exp\\!\\left(i\\,\\frac{\\theta + 2\\pi k}{n}\\right) = r^{1/n}\\left[\\cos\\!\\left(\\frac{\\theta + 2\\pi k}{n}\\right) + i\\sin\\!\\left(\\frac{\\theta + 2\\pi k}{n}\\right)\\right], \\quad k = 0, 1, \\dots, n-1",
        note:
          "All $n$ roots lie on the circle of radius $r^{1/n}$, spaced evenly by $\\frac{2\\pi}{n}$ radians — and their sum is ALWAYS zero ($\\sum_{k=0}^{n-1} z_k = 0$) for $n \\ge 2$!",
      },
    ],
    misconceptions: [
      {
        trap: "Using $\\theta = \\arctan(b/a)$ blindly for Quadrants II and III.",
        whyItHappens: "Your calculator's $\\arctan$ ONLY outputs angles in $(-\\frac{\\pi}{2}, \\frac{\\pi}{2})$ (Quadrants I & IV)!",
        correction:
          "ALWAYS sketch $(a, b)$ in the Argand plane first! For $-1 + \\sqrt{3}i$ (Quadrant II), $\\arctan(-\\sqrt{3}) = -\\frac{\\pi}{3}$ is in Quadrant IV — you must add $\\pi$ to get the true argument $\\theta = \\frac{2\\pi}{3}$!",
      },
      {
        trap: "Forgetting the $+ 2\\pi k$ term and finding only ONE $n$-th root.",
        whyItHappens: "In real algebra $\\sqrt[3]{8} = 2$ has only one real value.",
        correction:
          "Over $\\mathbb{C}$, $z^n = w$ ALWAYS has $n$ distinct roots ($k = 0, 1, \\dots, n-1$). Missing $+2\\pi k$ loses $n-1$ roots on the exam!",
      },
    ],
    workedExamples: [
      {
        title: "Evaluating $(-1 + \\sqrt{3}i)^{100}$ via De Moivre's Theorem",
        source: "SIM1001 Part I Tutorial 4, Q7(a)",
        difficulty: "Standard",
        problem: "Evaluate $(-1 + \\sqrt{3}i)^{100}$ and express the result in exact Cartesian form.",
        strategy: "Convert $-1 + \\sqrt{3}i$ to Euler form $r e^{i\\theta}$, apply De Moivre, and reduce the angle modulo $2\\pi$.",
        steps: [
          {
            label: "Find modulus and Quadrant II argument",
            math: "r = \\sqrt{(-1)^2 + (\\sqrt{3})^2} = 2, \\qquad \\theta = \\pi - \\frac{\\pi}{3} = \\frac{2\\pi}{3}",
            why: "Since $a = -1 < 0$ and $b = \\sqrt{3} > 0$, $z$ lies in Quadrant II.",
          },
          {
            label: "Apply De Moivre's Theorem",
            math: "(-1 + \\sqrt{3}i)^{100} = 2^{100} e^{i(200\\pi/3)}",
            why: "Raise $r$ to 100 and multiply $\\theta$ by 100.",
          },
          {
            label: "Reduce $200\\pi/3$ modulo $2\\pi$ ($= 6\\pi/3$)",
            math: "\\frac{200\\pi}{3} = 33(2\\pi) + \\frac{2\\pi}{3} \\implies 2^{100}\\left(\\cos\\frac{2\\pi}{3} + i\\sin\\frac{2\\pi}{3}\\right) = 2^{100}\\left(-\\frac{1}{2} + \\frac{\\sqrt{3}}{2}i\\right)",
            why: "$200 = 6(33) + 2$, so the angle lands back at $2\\pi/3$!",
          },
        ],
        finalAnswer: "$2^{99}(-1 + \\sqrt{3}i)$.",
      },
      {
        title: "Finding All Cube Roots of $-1 + \\sqrt{3}i$",
        source: "SIM1001 Part I Tutorial 4, Q8(b)",
        difficulty: "Exam-Level",
        problem: "Find all three cube roots of $w = -1 + \\sqrt{3}i$ in polar/exponential form.",
        strategy: "Write $w = 2 e^{i(2\\pi/3 + 2\\pi k)}$ and divide the angle by 3 for $k = 0, 1, 2$.",
        steps: [
          {
            label: "Write general polar form",
            math: "z^3 = 2 e^{i(2\\pi/3 + 2\\pi k)} \\implies z_k = 2^{1/3} e^{i\\left(\\frac{2\\pi}{9} + \\frac{2\\pi k}{3}\\right)}, \\quad k = 0, 1, 2",
            why: "Take the real positive cube root of $r = 2$ and divide the argument by $3$.",
          },
          {
            label: "List all 3 distinct roots (principal angles in $(-\\pi, \\pi]$)",
            math: "z_0 = \\sqrt[3]{2}\\,e^{i\\frac{2\\pi}{9}}, \\qquad z_1 = \\sqrt[3]{2}\\,e^{i\\frac{8\\pi}{9}}, \\qquad z_2 = \\sqrt[3]{2}\\,e^{i\\frac{14\\pi}{9}} = \\sqrt[3]{2}\\,e^{-i\\frac{4\\pi}{9}}",
            why: "Notice the angles are $40^\\circ, 160^\\circ, -80^\\circ$ — an equilateral triangle of radius $\\sqrt[3]{2}$!",
          },
        ],
        finalAnswer:
          "$z_0 = \\sqrt[3]{2}\\,e^{i\\frac{2\\pi}{9}},\\; z_1 = \\sqrt[3]{2}\\,e^{i\\frac{8\\pi}{9}},\\; z_2 = \\sqrt[3]{2}\\,e^{-i\\frac{4\\pi}{9}}$.",
      },
    ],
    quickChecks: [
      {
        id: "bm-3-2-q1",
        prompt: "What is the principal argument $\\operatorname{Arg}(-1 - i)$?",
        options: ["$\\frac{\\pi}{4}$", "$\\frac{5\\pi}{4}$", "$-\\frac{3\\pi}{4}$", "$-\\frac{\\pi}{4}$"],
        correctIndex: 2,
        hint: "$(-1, -1)$ is in Quadrant III, and principal argument MUST lie in $(-\\pi, \\pi]$.",
        explanation: "$5\\pi/4$ exceeds $\\pi$; subtracting $2\\pi$ gives $-3\\pi/4 \\in (-\\pi, \\pi]$.",
      },
    ],
    keyTakeaways: [
      "ALWAYS locate the quadrant of $z = a + bi$ before computing $\\operatorname{Arg}(z) \\in (-\\pi, \\pi]$.",
      "Euler form $re^{i\\theta}$ turns complex multiplication/powers into effortless addition/multiplication of angles.",
      "$z^n = re^{i\\theta}$ always yields $n$ roots spaced by $2\\pi/n$ forming a regular $n$-gon of radius $r^{1/n}$.",
    ],
  },

  {
    slug: "polynomial-division-remainder-factor",
    number: "3.3",
    title: "Polynomial Division Algorithm, Remainder & Factor Theorems",
    shortTitle: "Division & Factor Thm",
    chapterId: "bm-mod3",
    stewartRef: "Part I · Ch 4a–4b · Weeks 6–7",
    lectureRef: "Dr. Chng Slides 4a–4b",
    tutorialRef: "Part I Tutorial 5 (Q1–Q5)",
    estimatedMinutes: 24,
    summary:
      "Master polynomial long division, synthetic division (Horner's method), the Division Algorithm, and how the Remainder and Factor Theorems turn division problems into instant substitutions.",
    prerequisites: ["3.1 Complex Numbers"],
    hook: {
      question: "How can you find the EXACT remainder of $(x^{100} - 3x^{17} + 5) \\div (x - 1)$ in 3 seconds — without doing 100 steps of long division?",
      story:
        "Write the Division Algorithm: $P(x) = (x - 1)Q(x) + r$. Now plug in $x = 1$! The entire terrifying unknown quotient $Q(x)$ gets multiplied by ZERO and vanishes instantaneously, leaving $P(1) = r = 1 - 3 + 5 = 3$! That one-line annihilation trick even works for quadratic divisors $(x-a)(x-b)$ by setting $R(x) = Ax + B$!",
    },
    visuals: [
      {
        kind: "bm-polynomial-roots",
        title: "Interactive Polynomial Remainder, Factor & Multiplicity Lab",
        caption:
          "Slide the test point c along the x-axis to watch the Remainder P(c) shrink to ZERO precisely when (x − c) is a factor — and switch presets to compare simple, double, triple, and complex roots.",
        tryPrompts: [
          "Drag test point c directly onto a root of P(x): watch the Remainder readout hit P(c) = 0.00 and light up green (Factor Theorem!).",
          "Switch to the 'Double Root (Multiplicity 2)' preset and notice the curve kisses the x-axis tangentially without crossing.",
        ],
      },
    ],
    blocks: [
      {
        type: "theorem",
        title: "Division Algorithm for Polynomials",
        source: "SIM1001 Part I Ch 4b",
        statement:
          "Given any polynomial $P(x)$ and any nonzero divisor $D(x)$, there exist **unique** polynomials $Q(x)$ (quotient) and $R(x)$ (remainder) such that:",
        formula:
          "P(x) = D(x)Q(x) + R(x), \\qquad \\text{where } R(x) = 0 \\text{ or } \\deg(R) < \\deg(D).",
        note:
          "Crucial degree rule: dividing by a degree-2 polynomial $D(x)$ ALWAYS leaves a remainder of form $R(x) = ax + b$ (at most linear!).",
      },
      {
        type: "theorem",
        title: "Remainder Theorem & Factor Theorem",
        source: "SIM1001 Part I Ch 4b",
        statement:
          "When $P(x)$ is divided by $(x - c)$, the remainder is $P(c)$. When divided by $(ax - b)$, the remainder is $P(b/a)$. Consequently, **$(x - c)$ is a factor of $P(x)$ if and only if $P(c) = 0$**.",
        formula:
          "P(x) = (x - c)Q(x) + P(c) \\implies \\big[(x - c) \\mid P(x) \\iff P(c) = 0\\big]",
      },
    ],
    misconceptions: [
      {
        trap: "Forgetting placeholder zeros in Synthetic Division (e.g., for $x^4 - 2x + 1$).",
        whyItHappens: "Missing powers like $0x^3$ and $0x^2$ are invisible in the written polynomial.",
        correction:
          "Always list EVERY descending power coefficient including zeros: $[1,\\; 0,\\; 0,\\; -2,\\; 1]$.",
      },
      {
        trap: "When dividing by $(2x - 1)$ with synthetic division at $c = 1/2$, forgetting to divide the quotient by $2$!",
        whyItHappens: "Synthetic division computes $P(x) = (x - \\frac{1}{2})Q_1(x) + R$, NOT $(2x - 1)Q_1(x) + R$.",
        correction:
          "Rewrite $(x - \\frac{1}{2})Q_1(x) = (2x - 1)\\left(\\frac{1}{2}Q_1(x)\\right)$ — **divide the quotient by $a = 2$**, while keeping the **remainder $R$ unchanged**!",
      },
    ],
    workedExamples: [
      {
        title: "Remainder When Dividing by a Quadratic (Factorable & Repeated)",
        source: "SIM1001 Part I Tutorial 5, Q1(d)–(e)",
        difficulty: "Exam-Level",
        problem:
          "Find the remainder when $P(x) = x^3 + x^2 - 3x + 2$ is divided by: (a) $x^2 - 2x - 3$, and (b) $x^2 - 4x + 4 = (x - 2)^2$.",
        strategy:
          "Since $\\deg(D) = 2$, set $R(x) = ax + b$. For distinct roots $(x-3)(x+1)$, plug in $x = 3$ and $x = -1$. For the repeated root $(x-2)^2$, differentiate $P(x) = (x-2)^2 Q(x) + ax + b$ to get a second equation at $x = 2$!",
        steps: [
          {
            label: "Part (a): Factor $x^2 - 2x - 3 = (x - 3)(x + 1)$ and substitute both roots",
            math: "P(3) = 27 + 9 - 9 + 2 = 29 = 3a + b; \\qquad P(-1) = -1 + 1 + 3 + 2 = 5 = -a + b",
            why: "At both roots of $D(x)$, the $D(x)Q(x)$ term vanishes!",
          },
          {
            label: "Solve for $a, b$ in Part (a)",
            math: "4a = 24 \\implies a = 6, \\quad b = 5 + 6 = 11 \\implies R(x) = 6x + 11",
            why: "Subtracting the two linear equations gives $a$ immediately.",
          },
          {
            label: "Part (b): Repeated root $(x - 2)^2$ — use $P(2)$ and $P'(2)$!",
            math: "P(2) = 8 + 4 - 6 + 2 = 8 = 2a + b; \\qquad P'(x) = 3x^2 + 2x - 3 \\implies P'(2) = 13 = a",
            why: "Differentiating $P(x) = (x-2)^2 Q(x) + ax + b$ leaves $2(x-2)Q(x) + (x-2)^2Q'(x) + a$, which equals $a$ at $x = 2$!",
          },
          {
            label: "Solve for $b$ in Part (b)",
            math: "b = 8 - 2(13) = -18 \\implies R(x) = 13x - 18",
            why: "No long division needed even for repeated quadratic divisors!",
          },
        ],
        finalAnswer: "(a) $R(x) = 6x + 11$; (b) $R(x) = 13x - 18$.",
      },
    ],
    quickChecks: [
      {
        id: "bm-3-3-q1",
        prompt: "What is the remainder when $P(x) = 2x^3 - 5x^2 + x + 7$ is divided by $(x - 2)$?",
        options: ["$5$", "$3$", "$7$", "$-1$"],
        correctIndex: 0,
        hint: "Compute $P(2)$ directly using the Remainder Theorem.",
        explanation: "$P(2) = 2(8) - 5(4) + 2 + 7 = 16 - 20 + 9 = 5$.",
      },
    ],
    keyTakeaways: [
      "Remainder Theorem: $P(x) \\div (x - c)$ leaves remainder $P(c)$; Factor Theorem: $(x - c) \\mid P(x) \\iff P(c) = 0$.",
      "For quadratic divisors $(x-r_1)(x-r_2)$, write $R(x) = ax + b$ and evaluate at $r_1, r_2$; for $(x-r)^2$, evaluate $P(r)$ and $P'(r)$.",
      "With synthetic division by $(ax - b)$, remember to divide the quotient by $a$ (leave the remainder alone).",
    ],
  },

  {
    slug: "fta-multiplicity-rational-roots",
    number: "3.4",
    title: "Fundamental Theorem of Algebra, Multiplicity, Conjugate & Rational Roots",
    shortTitle: "FTA & Root Theorems",
    chapterId: "bm-mod3",
    stewartRef: "Part I · Ch 4c · Week 7",
    lectureRef: "Dr. Chng Slides 4c",
    tutorialRef: "Part I Tutorial 5 (Q4–Q10)",
    estimatedMinutes: 26,
    summary:
      "Factor degree-$n$ polynomials completely over $\\mathbb{C}$ and $\\mathbb{R}$, detect repeated roots with the Multiple Root derivative test, pair complex conjugate roots for real polynomials, and hunt rational roots with the Rational Root Theorem.",
    prerequisites: ["3.2 Polar Form & Complex Numbers", "3.3 Factor Theorem"],
    hook: {
      question: "Why MUST every real cubic polynomial cross the $x$-axis at least once — and why can you NEVER have a real polynomial with ONLY ONE non-real complex root?",
      story:
        "If a polynomial has strictly **real coefficients**, taking the complex conjugate of $P(z) = 0$ leaves every real coefficient untouched, forcing $P(\\bar{z}) = \\overline{P(z)} = 0$! So non-real complex roots ALWAYS come in married conjugate pairs $a \\pm bi$. An odd-degree real polynomial (like degree 3, 5, or 7) has an odd number of roots total, so after pairing off all complex conjugates, at least ONE root is forced to be real!",
    },
    visuals: [
      {
        kind: "bm-polynomial-roots",
        title: "Multiplicity & Conjugate Root Pair Visualizer",
        caption:
          "Compare simple roots (clean crossing), double roots (tangent bounce where P(c) = P'(c) = 0), triple roots (flat inflection where P(c) = P'(c) = P''(c) = 0), and complex conjugate pairs in the inset Argand plane.",
        tryPrompts: [
          "Select 'Triple Root (Multiplicity 3)' and see the horizontal shelf at x = 1 where BOTH slope P'(1) = 0 and curvature P''(1) = 0!",
          "Select 'Complex Conjugate Pair' to see why x² - 2x + 5 never touches the real x-axis, while its roots 1 ± 2i sit symmetrically in the Argand inset.",
        ],
      },
    ],
    blocks: [
      {
        type: "theorem",
        title: "Fundamental Theorem of Algebra (FTA) & Linear Factorization",
        source: "SIM1001 Part I Ch 4c",
        statement:
          "Every non-constant polynomial $P(x) = a_n x^n + \\dots + a_0$ of degree $n \\ge 1$ over $\\mathbb{C}$ has at least one root in $\\mathbb{C}$, and therefore factors **uniquely** into exactly $n$ linear factors (counting multiplicity):",
        formula:
          "P(x) = a_n (x - r_1)^{m_1}(x - r_2)^{m_2}\\cdots(x - r_k)^{m_k}, \\qquad m_1 + m_2 + \\dots + m_k = n.",
      },
      {
        type: "formula-grid",
        heading: "The Three Root-Hunting Power Tools (Ch 4c)",
        items: [
          {
            name: "Multiple Root Theorem",
            formula: "c \\text{ has multiplicity } m \\iff P(c) = P'(c) = \\dots = P^{(m-1)}(c) = 0 \\text{ and } P^{(m)}(c) \\neq 0",
            meaning: "A root is repeated ($m \\ge 2$) iff $P(c) = 0$ AND $P'(c) = 0$; multiplicity $3$ iff $P(c)=P'(c)=P''(c)=0$!",
          },
          {
            name: "Complex Conjugate Root Theorem",
            formula: "P(x) \\in \\mathbb{R}[x] \\text{ and } P(z) = 0 \\implies P(\\bar{z}) = 0 \\text{ (same multiplicity!)}",
            meaning: "ONLY valid when ALL coefficients of $P(x)$ are REAL! Multiply $(x-z)(x-\\bar{z}) = x^2 - 2\\operatorname{Re}(z)x + |z|^2$.",
          },
          {
            name: "Rational Root Theorem",
            formula: "P(x) \\in \\mathbb{Z}[x],\\; \\gcd(p,q)=1,\\; P(p/q)=0 \\implies p \\mid a_0 \\text{ and } q \\mid a_n",
            meaning: "Narrows all possible rational roots to a tiny finite list $\\pm \\frac{\\text{factors of } a_0}{\\text{factors of } a_n}$.",
          },
        ],
      },
    ],
    misconceptions: [
      {
        trap: "Applying the Complex Conjugate Root Theorem to a polynomial with COMPLEX coefficients!",
        whyItHappens: "Tutorial 5 Q6(b) tests this exact trap: $P(x) = x^2 + (1-i)x - 2(1+i)$ has root $1+i$, yet $1-i$ is NOT a root!",
        correction:
          "Conjugate pairing ONLY works if **every coefficient of $P(x)$ is real** ($P \\in \\mathbb{R}[x]$)!",
      },
    ],
    workedExamples: [
      {
        title: "Constructing a Degree-7 Real Polynomial from Multiplicity & Remainder Clues",
        source: "SIM1001 Part I Tutorial 5, Q7",
        difficulty: "Exam-Level",
        problem:
          "Find the real monic polynomial $P(x)$ of degree $7$ such that: (i) leading coefficient is $1$, (ii) $i$ is a multiple root, (iii) $2i$ is a root, and (iv) the remainder when divided by $(x - 1)$ is $40$.",
        strategy:
          "Use Conjugate Root pairing to count degrees! Since $i$ is a multiple root ($m \\ge 2$), $-i$ also has multiplicity $\\ge 2$ (that's 4 roots). With $2i$ and $-2i$ (2 more roots), 6 roots are accounted for — leaving exactly 1 real root $r$!",
        steps: [
          {
            label: "Pair conjugate roots and count degrees",
            math: "\\text{Roots: } i\\;(\\text{mult } 2),\\; -i\\;(\\text{mult } 2),\\; 2i,\\; -2i,\\; \\text{and one real root } r",
            why: "If $i$ had multiplicity 3, then $-i$ would also have multiplicity 3 ($6 + 2 = 8 > 7$, impossible!). So $i$ has multiplicity exactly 2.",
          },
          {
            label: "Build the real factored form",
            math: "P(x) = (x^2 + 1)^2 (x^2 + 4)(x - r)",
            why: "$(x - i)(x + i) = x^2 + 1$ and $(x - 2i)(x + 2i) = x^2 + 4$, with leading coefficient $1$.",
          },
          {
            label: "Use $P(1) = 40$ to find $r$",
            math: "P(1) = (1 + 1)^2(1 + 4)(1 - r) = 4(5)(1 - r) = 20(1 - r) = 40 \\implies 1 - r = 2 \\implies r = -1",
            why: "The Remainder Theorem gives $P(1) = 40$ immediately!",
          },
        ],
        finalAnswer: "$P(x) = (x^2 + 1)^2(x^2 + 4)(x + 1)$.",
      },
      {
        title: "Using the Multiple Root Theorem to Solve a Quartic",
        source: "SIM1001 Part I Tutorial 5, Q4(b)",
        difficulty: "Standard",
        problem: "Solve $P(x) = 2x^4 - 9x^3 + 6x^2 + 20x - 24 = 0$ given that it has a root of multiplicity 3.",
        strategy: "A triple root satisfies $P''(c) = 0$, which is a simple QUADRATIC! Solve $P''(x) = 0$ first, then test which candidate satisfies $P'(c) = 0$ and $P(c) = 0$.",
        steps: [
          {
            label: "Differentiate twice",
            math: "P'(x) = 8x^3 - 27x^2 + 12x + 20, \\qquad P''(x) = 24x^2 - 54x + 12 = 6(4x^2 - 9x + 2) = 6(4x - 1)(x - 2)",
            why: "Every root of multiplicity 3 MUST satisfy $P''(c) = 0$.",
          },
          {
            label: "Test $c = 2$ in $P'(x)$ and $P(x)$",
            math: "P'(2) = 64 - 108 + 24 + 20 = 0, \\qquad P(2) = 32 - 72 + 24 + 40 - 24 = 0",
            why: "Since $P(2)=P'(2)=P''(2)=0$, $(x - 2)^3$ is a factor!",
          },
          {
            label: "Find the 4th root by matching constant terms",
            math: "2x^4 - 9x^3 + 6x^2 + 20x - 24 = (x - 2)^3(2x + 3) \\implies x = 2 \\text{ (mult 3)},\\; x = -\\frac{3}{2}",
            why: "Constant term: $(-2)^3(3) = -24$ and leading term $2x^4$ match identically!",
          },
        ],
        finalAnswer: "$x = 2$ (multiplicity 3) and $x = -\\frac{3}{2}$.",
      },
    ],
    quickChecks: [
      {
        id: "bm-3-4-q1",
        prompt: "By the Rational Root Theorem, which number is NOT a possible rational root of $3x^3 - 2x^2 + 20 = 0$?",
        options: ["$-\\frac{5}{3}$", "$\\frac{4}{3}$", "$\\frac{3}{5}$", "$-10$"],
        correctIndex: 2,
        hint: "Numerator $p$ must divide $a_0 = 20$ and denominator $q$ must divide $a_n = 3$.",
        explanation: "For $3/5$, the denominator $q = 5$ does NOT divide the leading coefficient $3$ (and $3$ does not divide $20$).",
      },
    ],
    keyTakeaways: [
      "A degree-$n$ polynomial has exactly $n$ roots in $\\mathbb{C}$ counting multiplicity.",
      "For real polynomials ($\\mathbb{R}[x]$), non-real complex roots ALWAYS appear in conjugate pairs $a \\pm bi$.",
      "A root $c$ has multiplicity $m$ iff $P(c) = P'(c) = \\dots = P^{(m-1)}(c) = 0$ and $P^{(m)}(c) \\neq 0$.",
    ],
  },
];
