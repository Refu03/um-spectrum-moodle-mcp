import type { TopicLesson } from "../types";

export const CH5_6_TOPICS: TopicLesson[] = [
  {
    slug: "5-1-riemann-sums-and-definite-integral",
    number: "5.1–5.2",
    title: "Areas, Distances, Riemann Sums & The Definite Integral",
    shortTitle: "Riemann Sums & Integrals",
    chapterId: "ch5",
    stewartRef: "Stewart §5.1 – §5.2 (pp. 366–390)",
    lectureRef: "SIM1002 Integration Unit",
    tutorialRef: "Tutorial 9 (Ex 5.2, 5.3)",
    estimatedMinutes: 22,
    summary:
      "Slice curved regions into n thin rectangles, watch Riemann sums lock onto exact area as n → ∞, understand signed net area (positive above x-axis, negative below), and wield definite integral properties cleanly.",
    prerequisites: ["2.3 Limit Laws", "Sigma summation notation ∑"],
    hook: {
      question: "How do you measure the exact area under a curved arch $y = 0.5x^2 + 0.5$ when geometry only gives you formulas for straight rectangles and triangles?",
      story:
        "You cheat — and then take a limit! Pack $n$ thin vertical rectangles underneath the curve, each of width $\\Delta x = \\frac{b-a}{n}$ and height $f(x_i^*)$. With $4$ coarse rectangles, the jagged staircase looks rough. Crank $n$ up to $20$, $60$, $120$, $\\dots, \\infty$: the jagged stair-steps melt smoothly into the exact curved boundary, and the sum $\\sum_{i=1}^n f(x_i^*)\\,\\Delta x$ locks onto the **Definite Integral** $\\int_a^b f(x)\\,dx$!",
    },
    visuals: [
      {
        kind: "riemann-sums",
        title: "Riemann Sum Convergence Animator (n = 2 → 120 Rectangles)",
        caption:
          "Watch the green rectangles refine beneath f(x) = 0.5x² + 0.5 on [0, 3]. Compare Left, Midpoint, and Right sample rules and watch the yellow Riemann Sum converge straight to the exact integral 6.0000!",
        tryPrompts: [
          "Pause at n = 6 and switch between Left, Midpoint, and Right: on an increasing curve, Left underestimates, Right overestimates, and Midpoint is astonishingly close!",
          "Slide n all the way up to 120: notice all three rules converge to the exact same area 6.0000.",
        ],
      },
    ],
    blocks: [
      {
        type: "definition",
        title: "Riemann Sum & The Definite Integral",
        source: "Stewart §5.2 · SIM1002 T9 Ex 5.3",
        body: "Partition $[a, b]$ into $n$ subintervals of width $\\Delta x = \\frac{b - a}{n}$ with sample points $x_i^* \\in [x_{i-1}, x_i]$. The **definite integral** of $f$ from $a$ to $b$ is the limit of Riemann sums (whenever this limit exists independently of sample choice):",
        formula: "\\int_a^b f(x)\\,dx = \\lim_{n \\to \\infty} \\sum_{i=1}^n f(x_i^*)\\,\\Delta x",
        note: "Geometrically, $\\int_a^b f(x)\\,dx$ represents **net signed area**: area **above** the $x$-axis counts as positive ($+$), and area **below** the $x$-axis counts as negative ($-$)!",
      },
      {
        type: "formula-grid",
        heading: "Essential Summation & Definite Integral Properties",
        items: [
          { name: "Power Sums (for Limit Eval)", formula: "\\sum_{i=1}^n i = \\frac{n(n+1)}{2}, \\quad \\sum_{i=1}^n i^2 = \\frac{n(n+1)(2n+1)}{6}", meaning: "Turns a finite Riemann sum into a closed formula in $n$ before taking $n \\to \\infty$." },
          { name: "Reversing & Zero-Width", formula: "\\int_b^a f = -\\int_a^b f, \\qquad \\int_a^a f(x)\\,dx = 0", meaning: "Walking backwards flips the sign of $\\Delta x$; zero width holds zero area." },
          { name: "Splitting Intervals", formula: "\\int_a^b f + \\int_b^c f = \\int_a^c f", meaning: "Adjacent signed areas add cleanly (essential for piecewise & $|x|$ integrals)." },
          { name: "Linearity", formula: "\\int_a^b [cf(x) + g(x)]\\,dx = c\\int_a^b f + \\int_a^b g", meaning: "Integrals split over sums and pull constants right outside." },
        ],
      },
    ],
    misconceptions: [
      {
        trap: "Assuming $\\int_{-2}^{2} x^3\\,dx$ equals the total geometric area shaded on both sides of the axis.",
        whyItHappens: "Forgetting that definite integrals compute **signed** area.",
        correction: "Because $x^3$ is odd, the negative area on $[-2, 0]$ cancels the positive area on $[0, 2]$ identically: $\\int_{-2}^2 x^3\\,dx = 0$! For total unsigned area, integrate $|f(x)|$.",
      },
    ],
    workedExamples: [
      {
        title: "Evaluating a Definite Integral via Known Geometry & Riemann Limit",
        source: "SIM1002 Tutorial 9 · Ex 5.3 Q3 & Q13",
        difficulty: "Standard",
        problem: "Evaluate (a) $\\int_{-3}^{3} \\sqrt{9 - x^2}\\,dx$ geometrically, and (b) $\\int_0^2 x^2\\,dx$ using the limit of right-endpoint Riemann sums.",
        strategy: "Recognize the semicircle for (a); set $\\Delta x = 2/n, x_i = 2i/n$ and apply $\\sum i^2$ for (b).",
        steps: [
          { label: "Part (a): Recognize upper semicircle of radius 3", math: "y = \\sqrt{9 - x^2} \\implies \\text{Area} = \\frac{1}{2}\\pi r^2 = \\frac{1}{2}\\pi(3^2) = \\frac{9\\pi}{2}", why: "Geometry solves semicircle and triangle integrals in one line!" },
          { label: "Part (b): Set up right Riemann sum on [0, 2]", math: "\\Delta x = \\frac{2}{n}, \\quad x_i = \\frac{2i}{n} \\implies R_n = \\sum_{i=1}^n \\left(\\frac{2i}{n}\\right)^2 \\frac{2}{n} = \\frac{8}{n^3}\\sum_{i=1}^n i^2", why: "Pull all factors independent of $i$ outside the sum." },
          { label: "Substitute Σ i² and take limit as n → ∞", math: "R_n = \\frac{8}{n^3} \\cdot \\frac{n(n+1)(2n+1)}{6} = \\frac{4}{3}\\left(1 + \\frac{1}{n}\\right)\\left(2 + \\frac{1}{n}\\right) \\xrightarrow{n\\to\\infty} \\frac{8}{3}", why: "Leading coefficient ratio $\\frac{8 \\cdot 2}{6} = \\frac{8}{3}$!" },
        ],
        finalAnswer: "(a) $\\frac{9\\pi}{2}$; (b) $\\frac{8}{3}$.",
      },
    ],
    quickChecks: [
      {
        id: "5-1-q1",
        prompt: "If $\\int_1^5 f(x)\\,dx = 12$ and $\\int_3^5 f(x)\\,dx = 4$, what is $\\int_1^3 f(x)\\,dx$?",
        options: ["$16$", "$8$", "$-8$", "$3$"],
        correctIndex: 1,
        hint: "Use $\\int_1^3 f + \\int_3^5 f = \\int_1^5 f$.",
        explanation: "$\\int_1^3 f = 12 - 4 = 8$.",
      },
      {
        id: "5-1-q2",
        prompt: "Evaluate $\\int_{-\\pi}^{\\pi} (x^5 + \\sin x)\\,dx$ without any antiderivative!",
        options: ["$2\\pi$", "$0$", "$\\pi^6$", "$2$"],
        correctIndex: 1,
        hint: "Check if $x^5 + \\sin x$ is an **odd** function on a symmetric interval $[-a, a]$.",
        explanation: "Every odd function integrated over a symmetric interval $[-a, a]$ has exact net signed area **$0$**!",
      },
    ],
    keyTakeaways: [
      "The definite integral is the exact limit of Riemann sums $\\lim_{n\\to\\infty}\\sum f(x_i^*)\\Delta x$.",
      "Integrals measure **net signed area** (+ above axis, - below axis).",
    ],
  },

  {
    slug: "5-3-fundamental-theorem-of-calculus",
    number: "5.3–5.4",
    title: "The Fundamental Theorem of Calculus & Net Change",
    shortTitle: "Fundamental Theorem (FTC)",
    chapterId: "ch5",
    stewartRef: "Stewart §5.3 – §5.4 (pp. 392–410)",
    lectureRef: "SIM1002 Integration Unit",
    tutorialRef: "Tutorial 10 (Ex 5.4)",
    estimatedMinutes: 24,
    summary:
      "Witness the crown jewel of Calculus: why finding areas (integration) and finding tangent slopes (differentiation) are exact inverses of each other, differentiate variable-limit integrals with FTC Part 1 + Chain Rule, and evaluate definite integrals in seconds with FTC Part 2.",
    prerequisites: ["4.7 & 4.9 Antiderivatives", "5.1–5.2 Riemann Sums"],
    hook: {
      question: "What on earth does the **area under a curve** have to do with **antiderivatives** (reversing tangent slopes)?",
      story:
        "This is the greatest 'Aha!' moment in all of mathematics! Define $A(x) = \\int_a^x f(t)\\,dt$ as the blue shaded area accumulated from $a$ up to a moving right wall $x$. Now nudge that right wall forward by a tiny width $dx$. How much **new area $dA$** did you just sweep up? A glowing yellow rectangle of width $dx$ and height $f(x)$! So $dA \\approx f(x)\\,dx$, meaning **$\\frac{dA}{dx} = f(x)$**! The rate at which area accumulates IS the height of the curve itself — so the area function $A(x)$ IS an antiderivative of $f(x)$!",
    },
    visuals: [
      {
        kind: "ftc-area-accumulator",
        title: "3Blue1Brown Essence of FTC: The Glowing Area Sliver dA = f(x)·dx",
        caption:
          "Watch the right boundary x sweep rightward across f(t). Every tiny step dx adds a bright yellow sliver of area dA ≈ f(x)·dx, proving visually why A'(x) = f(x)!",
        tryPrompts: [
          "Scrub boundary x to where f(x) is tall vs. short: notice that area A(x) grows fastest precisely where the height f(x) is highest!",
          "Because A'(x) = f(x), ANY antiderivative F(x) differs from A(x) only by a constant C, immediately yielding FTC Part 2: ∫ₐᵇ f(x) dx = F(b) - F(a)!",
        ],
      },
    ],
    blocks: [
      {
        type: "theorem",
        title: "The Fundamental Theorem of Calculus (Parts 1 & 2)",
        source: "Stewart §5.3 · SIM1002 T10 Ex 5.4",
        statement:
          "Suppose $f$ is continuous on $[a, b]$. **Part 1 (Derivative of an Integral):** If $g(x) = \\int_a^x f(t)\\,dt$, then $g'(x) = f(x)$. **Part 2 (Evaluation Theorem):** If $F$ is ANY antiderivative of $f$ ($F' = f$), then:",
        formula: "\\text{FTC 1: } \\frac{d}{dx}\\int_a^{u(x)} f(t)\\,dt = f(u(x))\\cdot u'(x) \\qquad \\text{FTC 2: } \\int_a^b f(x)\\,dx = F(b) - F(a)",
        proofTitle: "3-Line Deduction of FTC Part 2 from Part 1",
        proofSteps: [
          "By FTC 1, $A(x) = \\int_a^x f(t)\\,dt$ satisfies $A'(x) = f(x)$.",
          "If $F$ is any other antiderivative ($F' = f$), then by MVT Corollary 2, $F(x) = A(x) + C$.",
          "Since $A(a) = \\int_a^a f = 0$, $F(b) - F(a) = (A(b)+C) - (0+C) = A(b) = \\int_a^b f(t)\\,dt \\;\\blacksquare$",
        ],
      },
      {
        type: "intuition",
        title: "Net Change Theorem (§5.4): Displacement vs. Total Distance",
        body: "Rewriting FTC Part 2 as $\\int_a^b F'(t)\\,dt = F(b) - F(a)$ says: **the integral of a rate of change equals the net change!** For velocity $v(t)$, $\\int_a^b v(t)\\,dt$ gives **net displacement**, while $\\int_a^b |v(t)|\\,dt$ gives **total distance traveled**!",
      },
    ],
    misconceptions: [
      {
        trap: "Forgetting the Chain Rule factor $u'(x)$ when the upper limit of an integral is $x^2$ or $e^{2x}$ instead of plain $x$.",
        whyItHappens: "Mechanically plugging the upper bound into $f(t)$.",
        correction: "For **both** limits depending on $x$, split at a constant $c$: $\\frac{d}{dx}\\int_{v(x)}^{u(x)} f(t)\\,dt = f(u(x))\\,u'(x) - f(v(x))\\,v'(x)$!",
      },
    ],
    workedExamples: [
      {
        title: "FTC Part 1 with Variable Upper AND Lower Limits",
        source: "SIM1002 Tutorial 11 · Ex 7.2 Q7 & Ex 7.3 Q6",
        difficulty: "Exam-Level",
        problem: "Find $\\frac{dy}{dx}$ for $y = \\int_{\\sqrt{x}}^{\\sqrt[3]{x}} \\ln t\\,dt$ (for $x > 0$).",
        strategy: "Split the integral at $t = 1$, flip the lower-limit integral with a minus sign, and apply FTC Part 1 + Chain Rule to both!",
        steps: [
          { label: "Split at constant 1", math: "y = \\int_{1}^{x^{1/3}} \\ln t\\,dt - \\int_{1}^{x^{1/2}} \\ln t\\,dt", why: "FTC Part 1 requires a constant lower limit." },
          { label: "Apply FTC Part 1 + Chain Rule to each term", math: "\\frac{dy}{dx} = \\ln(x^{1/3}) \\cdot \\frac{1}{3}x^{-2/3} - \\ln(x^{1/2}) \\cdot \\frac{1}{2}x^{-1/2}", why: "Plug each upper limit into $\\ln t$, then multiply by its derivative!" },
          { label: "Simplify log powers cleanly", math: "= \\frac{\\ln x}{9 x^{2/3}} - \\frac{\\ln x}{4 x^{1/2}}", why: "$\\ln(x^{1/3}) = \\frac{1}{3}\\ln x$ and $\\ln(x^{1/2}) = \\frac{1}{2}\\ln x$." },
        ],
        finalAnswer: "$\\frac{dy}{dx} = \\frac{\\ln x}{9 x^{2/3}} - \\frac{\\ln x}{4\\sqrt{x}}$.",
      },
    ],
    quickChecks: [
      {
        id: "5-3-q1",
        prompt: "Compute $\\frac{d}{dx}\\int_2^{x^3} \\cos(t^2)\\,dt$.",
        options: ["$\\cos(x^6)$", "$3x^2 \\cos(x^6)$", "$\\sin(x^6) - \\sin(4)$", "$-6x^5\\sin(x^6)$"],
        correctIndex: 1,
        hint: "FTC Part 1 + Chain Rule: $f(x^3) \\cdot (x^3)'$.",
        explanation: "Substituting $t = x^3$ gives $\\cos((x^3)^2) = \\cos(x^6)$, multiplied by $(x^3)' = 3x^2$.",
      },
      {
        id: "5-3-q2",
        prompt: "Evaluate $\\int_1^e \\frac{2}{x}\\,dx$ using FTC Part 2.",
        options: ["$0$", "$2$", "$2e$", "$2e - 2$"],
        correctIndex: 1,
        hint: "Antiderivative of $2/x$ is $2\\ln|x|$.",
        explanation: "$[2\\ln x]_1^e = 2\\ln e - 2\\ln 1 = 2(1) - 0 = 2$.",
      },
    ],
    keyTakeaways: [
      "FTC 1: $\\frac{d}{dx}\\int_a^{u(x)} f(t)\\,dt = f(u(x))\\,u'(x)$ (differentiation undoes integration).",
      "FTC 2: $\\int_a^b f(x)\\,dx = F(b) - F(a)$ (evaluate any definite integral in two clicks once you know an antiderivative!).",
    ],
  },

  {
    slug: "5-5-substitution-and-area-between-curves",
    number: "5.5 & 6.1",
    title: "The Substitution Rule (u-Sub) & Area Between Curves",
    shortTitle: "u-Sub & Area Between Curves",
    chapterId: "ch6",
    stewartRef: "Stewart §5.5 & §6.1 (pp. 412–435)",
    lectureRef: "SIM1002 Integration & Area Unit",
    tutorialRef: "Tutorial 10 (Ex 5.5, 5.6)",
    estimatedMinutes: 24,
    summary:
      "Reverse the Chain Rule using u-substitution (including clean bound-swapping on definite integrals), and compute exact areas enclosed between intersecting curves by slicing vertically (dx) or horizontally (dy).",
    prerequisites: ["3.4 The Chain Rule", "5.3 Fundamental Theorem of Calculus"],
    hook: {
      question: "How do you undo the Chain Rule inside an integral — and how do you measure the propeller-shaped area trapped between two crossing curves?",
      story:
        "If the Chain Rule multiplies by $g'(x)$ when differentiating $F(g(x))$, then **$u$-substitution** spots that matching $g'(x)\\,dx$ sitting right inside the integral and collapses $g(x) \\to u$ and $g'(x)\\,dx \\to du$, turning an ugly integral into a 1-line elementary table integral! And to measure the area between **any two curves**, simply slice the trapped region into thin glowing ribbons of height $[\\text{Top} - \\text{Bottom}]$ (or width $[\\text{Right} - \\text{Left}]$) and sum them with $\\int_a^b$!",
    },
    visuals: [
      {
        kind: "area-between-curves",
        title: "Area Between Intersecting Curves: Sweeping the Ribbon [f(x) - g(x)] dx",
        caption:
          "Watch the yellow vertical slice sweep from the left intersection to the right intersection between the blue parabola y = 3 - x² (top) and purple line y = 0.35x - 1 (bottom). Summing every slice's area [Top - Bottom]·dx yields the exact green enclosed area!",
        tryPrompts: [
          "Notice that even where the purple curve drops BELOW the x-axis (y < 0), subtracting Top - Bottom STILL gives the exact positive distance between the two curves!",
          "Always solve f(x) = g(x) first to pinpoint the green intersection endpoints before setting up your integral bounds.",
        ],
      },
    ],
    blocks: [
      {
        type: "theorem",
        title: "The Substitution Rule (Indefinite & Definite Bounds)",
        source: "Stewart §5.5 · SIM1002 T10 Ex 5.5–5.6",
        statement: "Let $u = g(x)$ so $du = g'(x)\\,dx$. For **definite integrals**, transform the limits $x=a \\to u=g(a)$ and $x=b \\to u=g(b)$ so you NEVER even have to substitute back to $x$!",
        formula: "\\int f(g(x))g'(x)\\,dx = \\int f(u)\\,du, \\qquad \\int_a^b f(g(x))g'(x)\\,dx = \\int_{g(a)}^{g(b)} f(u)\\,du",
      },
      {
        type: "definition",
        title: "Area Between Two Curves (Vertical dx vs. Horizontal dy Slices)",
        source: "Stewart §6.1 · SIM1002 T10 Ex 5.6",
        body: "When $f(x) \\ge g(x)$ on $[a, b]$, slice vertically ($dx$). When the curves are easier to write as $x = f(y)$ (Right) and $x = g(y)$ (Left) on $[c, d]$, slice horizontally ($dy$):",
        formula: "A = \\int_a^b \\big[y_{\\text{top}} - y_{\\text{bottom}}\\big]\\,dx = \\int_c^d \\big[x_{\\text{right}} - x_{\\text{left}}\\big]\\,dy",
        note: "If the curves cross partway through $[a, b]$, split the integral at every crossing point so the integrand stays $\\ge 0$ everywhere!",
      },
    ],
    misconceptions: [
      {
        trap: "Mixing $x$-limits with a $u$-integral (e.g. evaluating $\\int_0^1 u^2\\,du$ when $u = 1 + x^2$ instead of changing bounds to $u = 1$ to $u = 2$!).",
        whyItHappens: "Copying the original $a, b$ limits after changing variable to $u$.",
        correction: "**Either** convert the limits immediately ($x=0 \\Rightarrow u=1$, $x=1 \\Rightarrow u=2$) **or** leave limits off until you substitute $u(x)$ back into $x$!",
      },
    ],
    workedExamples: [
      {
        title: "Definite Integral via u-Substitution with Bound Change",
        source: "SIM1002 Tutorial 10 · Ex 5.6 Q1(a)",
        difficulty: "Standard",
        problem: "Evaluate $\\int_0^1 \\frac{10\\sqrt{v}}{(1 + v^{3/2})^2}\\,dv$.",
        strategy: "Choose $u = 1 + v^{3/2}$ because its derivative $\\frac{3}{2}v^{1/2}$ matches the $\\sqrt{v}\\,dv$ sitting on top!",
        steps: [
          { label: "Choose u and compute du", math: "u = 1 + v^{3/2} \\implies du = \\frac{3}{2}\\sqrt{v}\\,dv \\implies \\sqrt{v}\\,dv = \\frac{2}{3}\\,du", why: "Notice the inner expression's derivative matches the numerator up to a constant." },
          { label: "Transform limits from v to u", math: "v = 0 \\implies u = 1; \\qquad v = 1 \\implies u = 1 + 1 = 2", why: "Updating bounds now avoids switching back to $v$." },
          { label: "Integrate in u and evaluate", math: "\\int_1^2 \\frac{10}{u^2}\\cdot\\frac{2}{3}\\,du = \\frac{20}{3}\\left[-\\frac{1}{u}\\right]_1^2 = \\frac{20}{3}\\left(-\\frac{1}{2} + 1\\right) = \\frac{10}{3}", why: "Clean power rule on $u^{-2}$." },
        ],
        finalAnswer: "$\\frac{10}{3}$.",
      },
      {
        title: "Area Between y = 3 - x² and y = -1 (Both dx and dy!)",
        source: "SIM1002 Tutorial 10 · Ex 5.6 Q8",
        difficulty: "Standard",
        problem: "Find the area enclosed between $y = 3 - x^2$ and $y = -1$.",
        strategy: "Find intersections ($3 - x^2 = -1 \\implies x = \\pm 2$), then integrate $[\\text{Top} - \\text{Bottom}]$ using even symmetry.",
        steps: [
          { label: "Find intersection bounds", math: "3 - x^2 = -1 \\implies x^2 = 4 \\implies x = -2, \\; x = 2", why: "Intersections define the exact left and right edges of the enclosed region." },
          { label: "Set up Top - Bottom integral", math: "A = \\int_{-2}^{2} \\big[(3 - x^2) - (-1)\\big]\\,dx = \\int_{-2}^{2} (4 - x^2)\\,dx = 2\\int_0^2 (4 - x^2)\\,dx", why: "Even symmetry doubles the integral over $[0, 2]$, halving arithmetic errors!" },
          { label: "Evaluate via FTC Part 2", math: "A = 2\\left[4x - \\frac{x^3}{3}\\right]_0^2 = 2\\left(8 - \\frac{8}{3}\\right) = \\frac{32}{3}", why: "Exact enclosed area in square units." },
        ],
        finalAnswer: "$\\frac{32}{3}$.",
      },
    ],
    quickChecks: [
      {
        id: "5-5-q1",
        prompt: "Evaluate $\\int_2^4 \\frac{dx}{x\\ln x}$ (SIM1002 T11 Ex 7.2 Q8).",
        options: ["$\\ln 2$", "$\\ln(4) - \\ln(2)$", "$2$", "$\\frac{1}{2}$"],
        correctIndex: 0,
        hint: "Let $u = \\ln x$, so $du = \\frac{1}{x}\\,dx$, and bounds go from $\\ln 2$ to $\\ln 4 = 2\\ln 2$.",
        explanation: "$\\int_{\\ln 2}^{2\\ln 2} \\frac{du}{u} = [\\ln u]_{\\ln 2}^{2\\ln 2} = \\ln\\left(\\frac{2\\ln 2}{\\ln 2}\\right) = \\ln 2$!",
      },
      {
        id: "5-5-q2",
        prompt: "What is the area enclosed between $y = x$ and $y = x^2$ on $[0, 1]$?",
        options: ["$\\frac{1}{2}$", "$\\frac{1}{3}$", "$\\frac{1}{6}$", "$\\frac{1}{4}$"],
        correctIndex: 2,
        hint: "On $[0, 1]$, $x \\ge x^2$, so compute $\\int_0^1 (x - x^2)\\,dx$.",
        explanation: "$\\left[\\frac{x^2}{2} - \\frac{x^3}{3}\\right]_0^1 = \\frac{1}{2} - \\frac{1}{3} = \\frac{1}{6}$.",
      },
    ],
    keyTakeaways: [
      "$u$-Substitution reverses the Chain Rule: pick $u$ whose derivative $du$ appears as a factor in the integrand.",
      "Always transform definite integral bounds $a, b \\to g(a), g(b)$ cleanly.",
      "Area between curves is always $\\int (\\text{Top} - \\text{Bottom})\\,dx$ or $\\int (\\text{Right} - \\text{Left})\\,dy$ — split wherever curves cross!",
    ],
  },
];
