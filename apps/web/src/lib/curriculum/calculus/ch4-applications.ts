import type { TopicLesson } from "../types";

export const CH4_TOPICS: TopicLesson[] = [
  {
    slug: "4-1-extreme-values-and-evt",
    number: "4.1",
    title: "Extreme Values, Critical Points & The Extreme Value Theorem",
    shortTitle: "Extreme Values & EVT",
    chapterId: "ch4",
    stewartRef: "Stewart §4.1 (pp. 276–284)",
    lectureRef: "SIM1002 Week 8 (§4.1)",
    tutorialRef: "Tutorial 7 (Ex 4.1)",
    estimatedMinutes: 18,
    summary:
      "Locate global and local maxima/minima systematically using Fermat's Theorem, the Extreme Value Theorem, and the Closed Interval Method — never forgetting endpoints or corners where f'(c) DNE.",
    prerequisites: ["2.5 Continuity", "3.1–3.4 Differentiation Rules"],
    hook: {
      question: "If you want to find the highest and lowest points of a mountain trail between Mile 0 and Mile 10, why isn't checking flat spots ($f'(c) = 0$) enough?",
      story:
        "Imagine hiking a trail that climbs steadily from start to finish — its highest point is right at the **finish gate (endpoint)**, where the slope is NOT zero! Or imagine a jagged V-shaped peak like $-|x|$ where the derivative doesn't exist at the summit! Calculus guarantees that every absolute maximum or minimum on a closed interval $[a, b]$ MUST hide at one of just three places: where $f'(c) = 0$, where $f'(c)$ **DNE**, or at the **endpoints $a$ and $b$**!",
    },
    visuals: [
      {
        kind: "extrema-scanner",
        title: "Closed-Interval Extrema Scanner on [-0.8, 3.2]",
        caption:
          "Inspect f(x) = x³ - 3x² + 1 on [-0.8, 3.2]. The gold dot (x = 0) is only a LOCAL maximum, the red dot (x = 2) is the ABSOLUTE minimum, and the green dot at the RIGHT ENDPOINT x = 3.2 beats every interior peak to claim the ABSOLUTE maximum!",
        tryPrompts: [
          "Compare the gold dot at x = 0 (y = 1.0) against the green right endpoint at x = 3.2 (y = 3.05): endpoints can win global extrema!",
          "Notice that if we opened the interval to (-0.8, 3.2) without endpoints, the curve would have NO absolute maximum at all — showing why the closed interval [a, b] in EVT is essential.",
        ],
      },
    ],
    blocks: [
      {
        type: "theorem",
        title: "Extreme Value Theorem (EVT) & Fermat's Theorem",
        source: "Stewart §4.1 · SIM1002 W8 (§4.1)",
        statement:
          "**EVT:** If $f$ is continuous on a closed bounded interval $[a, b]$, then $f$ attains BOTH an absolute maximum and an absolute minimum on $[a, b]$. **Fermat's Theorem:** If $f$ has a local extremum at an interior point $c$ and $f'(c)$ exists, then $f'(c) = 0$.",
        formula: "c\\text{ is a critical number of } f \\iff c \\in D_f \\text{ and } \\big(f'(c) = 0 \\text{ or } f'(c)\\text{ DNE}\\big)",
      },
      {
        type: "prose",
        heading: "The Closed Interval Method (3 Foolproof Steps)",
        paragraphs: [
          "To find the **absolute maximum and absolute minimum** of a continuous function $f$ on $[a, b]$:",
          "**Step 1:** Find all **critical numbers** of $f$ strictly inside $(a, b)$ (solve $f'(x) = 0$ AND find where $f'(x)$ is undefined while $f(x)$ is defined).",
          "**Step 2:** Evaluate the original function $f(x)$ at every interior critical number AND at both endpoints $x = a$ and $x = b$.",
          "**Step 3:** The largest value in your list is the **absolute maximum**; the smallest is the **absolute minimum**!",
        ],
      },
    ],
    misconceptions: [
      {
        trap: "Assuming every critical point ($f'(c) = 0$) is a local max or min.",
        whyItHappens: "Forgetting flat inflection shelves like $f(x) = x^3$ at $x = 0$.",
        correction: "$f'(0) = 0$ for $x^3$, yet $x^3$ rises on BOTH sides of $0$ — it has NO extremum there! Critical points are merely *candidates*, not guarantees.",
      },
    ],
    workedExamples: [
      {
        title: "Closed Interval Method with a Fractional-Power Critical Point",
        source: "Stewart §4.1 · SIM1002 Tutorial 7 Ex 4.1",
        difficulty: "Standard",
        problem: "Find the absolute maximum and minimum values of $f(x) = x^{2/3}(x - 5)$ on $[-1, 8]$.",
        strategy: "Expand, differentiate, find BOTH $f'(x) = 0$ and $f'(x)$ DNE, and compare all candidates including endpoints.",
        steps: [
          { label: "Expand and differentiate", math: "f(x) = x^{5/3} - 5x^{2/3} \\implies f'(x) = \\frac{5}{3}x^{2/3} - \\frac{10}{3}x^{-1/3} = \\frac{5(x - 2)}{3x^{1/3}}", why: "Writing $f'(x)$ as a single fraction exposes both zeros (top) and DNE points (bottom)!" },
          { label: "List all critical numbers in (-1, 8)", math: "f'(x) = 0 \\implies x = 2; \\qquad f'(x)\\text{ DNE} \\implies x = 0", why: "$x = 0$ IS in the domain of $f$ (a sharp cusp!) so it is a genuine critical number." },
          { label: "Evaluate f(x) at endpoints and critical numbers", math: "f(-1) = -6, \\quad f(0) = 0, \\quad f(2) = -3(2^{2/3}) \\approx -4.76, \\quad f(8) = 4(3) = 12", why: "Compare every candidate value side by side." },
        ],
        finalAnswer: "Absolute maximum $= 12$ at $x = 8$; Absolute minimum $= -6$ at $x = -1$.",
      },
    ],
    quickChecks: [
      {
        id: "4-1-q1",
        prompt: "Find all critical numbers of $f(x) = x^3 - 3x^2 - 9x + 5$.",
        options: ["$x = 1, 3$", "$x = -1, 3$", "$x = -3, 1$", "$x = 0, 2$"],
        correctIndex: 1,
        hint: "Solve $f'(x) = 3x^2 - 6x - 9 = 3(x-3)(x+1) = 0$.",
        explanation: "$3(x-3)(x+1) = 0$ gives $x = -1$ and $x = 3$.",
      },
      {
        id: "4-1-q2",
        prompt: "Is $x = 0$ a critical number of $f(x) = 1/x$?",
        options: ["Yes, because $f'(0)$ DNE", "No, because $x = 0$ is NOT in the domain of $f$", "Yes, because $f(0) = 0$", "Only on $[-1, 1]$"],
        correctIndex: 1,
        hint: "Check the definition: $c$ must belong to the domain of $f$!",
        explanation: "A critical number MUST lie in the domain of $f$. Since $1/0$ is undefined, $0$ is a vertical asymptote, NOT a critical number.",
      },
    ],
    keyTakeaways: [
      "Critical numbers require $c \\in D_f$ AND either $f'(c) = 0$ or $f'(c)$ DNE.",
      "On a closed interval $[a, b]$, always test BOTH critical points AND endpoints $a, b$.",
    ],
  },

  {
    slug: "4-2-mean-value-theorem",
    number: "4.2",
    title: "Rolle's Theorem & The Mean Value Theorem",
    shortTitle: "Mean Value Theorem",
    chapterId: "ch4",
    stewartRef: "Stewart §4.2 (pp. 287–292)",
    lectureRef: "SIM1002 Week 8 (§4.2)",
    tutorialRef: "Tutorial 7 (Ex 4.2)",
    estimatedMinutes: 18,
    summary:
      "Grasp the master bridge connecting derivatives to function values: Rolle's Theorem and the Mean Value Theorem (MVT), plus how MVT proves uniqueness of roots and why f'(x) = 0 forces f to be constant.",
    prerequisites: ["4.1 Extreme Values & EVT", "2.5 IVT"],
    hook: {
      question: "If you drive $140\\text{ km}$ down a highway in $1$ hour, how can a speed camera prove you were driving **at least $140\\text{ km/h}$** at some exact instant — even without catching you on radar?",
      story:
        "That's the **Mean Value Theorem** in real life! Your average speed over the hour was $140\\text{ km/h}$ (the slope of the purple secant line connecting start and finish). Because your position changes smoothly, there MUST be at least one exact moment $c$ when your speedometer (the yellow tangent slope $f'(c)$) matched your average speed **parallel to the secant line**!",
    },
    visuals: [
      {
        kind: "mean-value-theorem",
        title: "Mean Value Theorem: Sliding a Tangent Until Parallel to Secant AB",
        caption:
          "The purple chord connects (a, f(a)) and (b, f(b)). Watch the yellow tangent slide across [a, b]: at the green point c, its slope f'(c) locks EXACTLY parallel to the secant line!",
        tryPrompts: [
          "Watch for the green flash when f'(x) matches the purple secant slope — that exact point is the guaranteed MVT value c!",
          "Notice that if f(a) = f(b), the purple chord is horizontal (slope 0), giving Rolle's Theorem: there must be a horizontal tangent f'(c) = 0!",
        ],
      },
    ],
    blocks: [
      {
        type: "theorem",
        title: "Rolle's Theorem & The Mean Value Theorem (MVT)",
        source: "Stewart §4.2 · SIM1002 W8 (§4.2)",
        statement:
          "Suppose $f$ is **(1) continuous on $[a, b]$** and **(2) differentiable on $(a, b)$**. Then there exists at least one number $c \\in (a, b)$ such that $f'(c) = \\frac{f(b) - f(a)}{b - a}$. When $f(a) = f(b)$, this specializes to **Rolle's Theorem**: $f'(c) = 0$.",
        formula: "f'(c) = \\frac{f(b) - f(a)}{b - a} \\quad \\Longleftrightarrow \\quad f(b) - f(a) = f'(c)(b - a)",
        proofTitle: "Two Vital Corollaries (Why MVT Is the Engine of Chapter 4)",
        proofSteps: [
          "**Corollary 1 (Zero Derivative ⇒ Constant):** If $f'(x) = 0$ on $(a, b)$, then for any $x_1 < x_2$, $f(x_2) - f(x_1) = f'(c)(x_2 - x_1) = 0$, so $f(x_2) = f(x_1)$ everywhere!",
          "**Corollary 2 (Equal Derivatives ⇒ Differ by Constant $C$):** If $F'(x) = G'(x)$ on an interval, then $(F - G)' = 0 \\implies F(x) = G(x) + C$ — the exact reason every indefinite integral has **$+ C$**!",
        ],
      },
    ],
    misconceptions: [
      {
        trap: "Applying MVT to $f(x) = |x|$ on $[-1, 1]$ or $f(x) = 1/x$ on $[-1, 1]$.",
        whyItHappens: "Skipping hypothesis verification.",
        correction: "MVT fails on $|x|$ because of the corner at $0$ (not differentiable on $(-1, 1)$), and fails on $1/x$ because of the discontinuity at $0$! Always verify BOTH hypotheses first.",
      },
    ],
    workedExamples: [
      {
        title: "Proving an Equation Has EXACTLY ONE Real Root (IVT + Rolle's!)",
        source: "Stewart §4.2 Example 2 · SIM1002 Tutorial 7 Ex 4.2 Q9",
        difficulty: "Exam-Level",
        problem: "Prove that $f(x) = x^3 + 3x + 1 = 0$ has **exactly one** real root.",
        strategy: "Use **IVT** to prove *at least one* root exists, then use **Rolle's Theorem by contradiction** to prove there cannot be two!",
        steps: [
          { label: "Existence via IVT (at least one root)", math: "f(-1) = -3 < 0, \\quad f(0) = 1 > 0 \\implies \\text{by IVT, } \\exists\\, r \\in (-1, 0)\\text{ with } f(r) = 0", why: "$f$ is a polynomial, hence continuous everywhere." },
          { label: "Uniqueness via Rolle's Theorem (at most one root)", math: "\\text{Suppose } f(a) = f(b) = 0 \\text{ with } a < b. \\text{ By Rolle's Theorem, } \\exists\\, c \\in (a, b)\\text{ with } f'(c) = 0", why: "Assume two distinct roots for contradiction." },
          { label: "Derive contradiction from f'(x)", math: "f'(x) = 3x^2 + 3 \\ge 3 > 0 \\text{ for ALL } x \\in \\mathbb{R} \\implies f'(c) = 0 \\text{ is IMPOSSIBLE!}", why: "Since $f'(x)$ can never be zero, two roots cannot exist." },
        ],
        finalAnswer: "By IVT + Rolle's Theorem, $x^3 + 3x + 1 = 0$ has **exactly one** real root.",
      },
    ],
    quickChecks: [
      {
        id: "4-2-q1",
        prompt: "Find the value $c \\in (0, 2)$ guaranteed by MVT for $f(x) = x^3 - x$ on $[0, 2]$.",
        options: ["$c = 1$", "$c = \\frac{2}{\\sqrt{3}}$", "$c = \\sqrt{2}$", "$c = \\frac{4}{3}$"],
        correctIndex: 1,
        hint: "Average slope is $\\frac{f(2)-f(0)}{2-0} = \\frac{6-0}{2} = 3$. Set $f'(c) = 3c^2 - 1 = 3$.",
        explanation: "$3c^2 - 1 = 3 \\implies c^2 = \\frac{4}{3} \\implies c = \\frac{2}{\\sqrt{3}} \\in (0, 2)$.",
      },
      {
        id: "4-2-q2",
        prompt: "If $f(1) = 10$ and $f'(x) \\ge 2$ for all $x \\in [1, 4]$, what is the smallest possible value of $f(4)$?",
        options: ["$12$", "$14$", "$16$", "$18$"],
        correctIndex: 2,
        hint: "By MVT, $f(4) - f(1) = f'(c)(4 - 1) \\ge 2(3)$.",
        explanation: "$f(4) \\ge 10 + 2(3) = 16$.",
      },
    ],
    keyTakeaways: [
      "MVT hypotheses: continuous on closed $[a, b]$ AND differentiable on open $(a, b)$.",
      "'Exactly one root' proofs ALWAYS pair **IVT** (existence) + **Rolle's Theorem** (uniqueness).",
    ],
  },

  {
    slug: "4-3-monotonicity-and-first-derivative",
    number: "4.3",
    title: "Monotonicity & The First Derivative Test",
    shortTitle: "First Derivative Test",
    chapterId: "ch4",
    stewartRef: "Stewart §4.3 (pp. 293–296)",
    lectureRef: "SIM1002 Week 9 (§4.3)",
    tutorialRef: "Tutorial 8 (Ex 4.3)",
    estimatedMinutes: 18,
    summary:
      "Connect the sign of f'(x) directly to where f(x) rises or falls using the MVT corollary, build rock-solid sign charts, and classify every local maximum and minimum cleanly via the First Derivative Test.",
    prerequisites: ["4.1 Extreme Values", "4.2 Mean Value Theorem"],
    hook: {
      question: "If you walk uphill and then start walking downhill, what MUST you have just crossed?",
      story:
        "A **summit (local maximum)**! And if you walk downhill then uphill, you just passed through a **valley (local minimum)**! That is the entire **First Derivative Test** — no memorized formulas needed. Just check whether the slope $f'(x)$ switches from $+$ to $-$ (peak), $-$ to $+$ (valley), or keeps the same sign (false alarm shelf)!",
    },
    visuals: [
      {
        kind: "first-derivative-test",
        title: "Color-Coded Monotonicity: Green Rising (f' > 0) vs. Red Falling (f' < 0)",
        caption:
          "Watch the tangent travel across f(x) = x³/3 - x. At x = -1, slope flips Green (+) → Red (-) creating a local MAX; at x = +1, slope flips Red (-) → Green (+) creating a local MIN!",
        tryPrompts: [
          "Pause near x = -1 and scrub just left (-1.2) vs. just right (-0.8): feel the tangent tilt from positive to negative.",
          "Scrub across x = +1 to see the opposite transition (negative → positive) carve out the local valley.",
        ],
      },
    ],
    blocks: [
      {
        type: "theorem",
        title: "Increasing/Decreasing Test & The First Derivative Test",
        source: "SIM1002 Week 9 (§4.3) · Stewart §4.3",
        statement:
          "As a corollary to MVT: if $f'(x) > 0$ on an interval, $f$ is **increasing** there; if $f'(x) < 0$, $f$ is **decreasing**. At a critical point $c$ of a continuous function $f$:",
        formula: "f': (+ \\to -) \\implies \\text{Local Max}, \\quad (- \\to +) \\implies \\text{Local Min}, \\quad (+\\to +)\\text{ or }(-\\to -) \\implies \\text{Neither}",
        proofTitle: "Proof from MVT (SIM1002 Week 9 Slide 3)",
        proofSteps: [
          "Pick any $x_1 < x_2$ in the interval. By MVT, $f(x_2) - f(x_1) = f'(c)(x_2 - x_1)$ for some $c \\in (x_1, x_2)$.",
          "Since $x_2 - x_1 > 0$, if $f'(c) > 0$ then $f(x_2) - f(x_1) > 0 \\implies f(x_2) > f(x_1)$ ($f$ is increasing) $\\blacksquare$",
        ],
      },
      {
        type: "callout",
        tone: "warning",
        title: "Always Place Discontinuities on Your Sign Chart Too!",
        body: "The sign of $f'(x)$ can change across a vertical asymptote (like $f(x) = 1/x^2$ at $x=0$)! Always mark BOTH critical points AND points of discontinuity on your number line, while remembering an asymptote can NEVER be a local extremum.",
      },
    ],
    misconceptions: [
      {
        trap: "Reporting the $x$-coordinate instead of the $y$-value when asked for the 'local maximum VALUE'.",
        whyItHappens: "Stopping as soon as you solve $f'(x) = 0$.",
        correction: "The location is $x = c$, while the local maximum **value** is $f(c)$! Always state BOTH: 'Local maximum value of $f(c) = \\dots$ occurs at $x = c$.'",
      },
    ],
    workedExamples: [
      {
        title: "Complete Sign-Chart Analysis & Local Extrema",
        source: "SIM1002 Week 9 · Tutorial 8 Ex 4.3",
        difficulty: "Standard",
        problem: "Find the intervals of increase/decrease and all local extrema of $f(x) = 3x^4 - 4x^3 - 12x^2 + 5$.",
        strategy: "Factor $f'(x)$ completely, partition $\\mathbb{R}$ at its roots, test signs in each interval, and classify.",
        steps: [
          { label: "Differentiate and factor f'(x)", math: "f'(x) = 12x^3 - 12x^2 - 24x = 12x(x^2 - x - 2) = 12x(x - 2)(x + 1)", why: "Factored form makes sign testing effortless!" },
          { label: "Build sign chart around x = -1, 0, 2", math: "(-\\infty, -1): (-)(-)(-) = - \\;\\mid\\; (-1, 0): (-)(-)(+) = + \\;\\mid\\; (0, 2): (+)(-)(+) = - \\;\\mid\\; (2, \\infty): (+)(+)(+) = +", why: "Test one sample point in each interval." },
          { label: "Classify each critical point and evaluate f(c)", math: "f(-1) = 0 \\text{ (Local Min)}, \\quad f(0) = 5 \\text{ (Local Max)}, \\quad f(2) = -27 \\text{ (Local Min)}", why: "Read sign flips directly off the chart: $-\\to +$ is min, $+\\to -$ is max." },
        ],
        finalAnswer: "Increasing on $(-1, 0)$ and $(2, \\infty)$; decreasing on $(-\\infty, -1)$ and $(0, 2)$. Local max $f(0)=5$; local mins $f(-1)=0$ and $f(2)=-27$.",
      },
    ],
    quickChecks: [
      {
        id: "4-3-q1",
        prompt: "Suppose $f'(x) = (x - 1)^2(x - 4)$. At which point does $f$ have a local minimum?",
        options: ["$x = 1$", "$x = 4$", "Both $x = 1$ and $x = 4$", "Neither"],
        correctIndex: 1,
        hint: "Notice $(x-1)^2 \\ge 0$ NEVER changes sign across $x = 1$!",
        explanation: "Across $x = 1$, $f'$ stays negative ($- \\to -$). Across $x = 4$, $f'$ flips $- \\to +$, giving a local minimum at $x = 4$.",
      },
    ],
    keyTakeaways: [
      "$f' > 0 \\implies$ rising; $f' < 0 \\implies$ falling.",
      "Even-multiplicity factors like $(x-1)^2$ in $f'(x)$ do NOT flip sign — always test signs rather than guessing!",
    ],
  },

  {
    slug: "4-4-lhopitals-rule",
    number: "4.4",
    title: "Indeterminate Forms & L'Hôpital's Rule",
    shortTitle: "L'Hôpital's Rule",
    chapterId: "ch4",
    stewartRef: "Stewart §4.4 (pp. 304–313)",
    lectureRef: "Stewart Early Transcendentals",
    tutorialRef: "Tutorial 11 (Ex 7.5)",
    estimatedMinutes: 20,
    summary:
      "See why L'Hôpital's Rule works visually via local linearity zoom, apply it safely to 0/0 and ∞/∞ forms, and algebraically reshape 0·∞, ∞-∞, and indeterminate powers (1^∞, 0^0, ∞^0) using ln.",
    prerequisites: ["2.7 Local Linearity", "3.6 Log Differentiation"],
    hook: {
      question: "Why can you replace $\\lim_{x\\to a} \\frac{f(x)}{g(x)}$ with $\\lim_{x\\to a} \\frac{f'(x)}{g'(x)}$ when BOTH $f(a)=0$ and $g(a)=0$?",
      story:
        "Remember our Derivative Microscope! Zoom in tightly around $x = a$ where BOTH curves cross zero: $f(x)$ straightens into its tangent line $f'(a)(x - a)$, and $g(x)$ straightens into $g'(a)(x - a)$. Divide them: the $(x - a)$ factors cancel identically, leaving **pure ratio of slopes** $\\frac{f'(a)}{g'(a)}$! L'Hôpital's Rule isn't magic — it's just comparing how fast two curves race away from zero!",
    },
    visuals: [
      {
        kind: "lhopital-zoom",
        title: "3Blue1Brown Local-Linearity Proof of L'Hôpital's Rule (0/0)",
        caption:
          "Both f(x) = eˣ - 1 (blue) and g(x) = sin(2x) (purple) pass through (0, 0). Watch the microscope zoom in: both curves collapse onto their dashed tangent lines y = 1·x and y = 2·x, locking their ratio f(x)/g(x) straight onto 1/2 = 0.5000!",
        tryPrompts: [
          "Pause at maximum zoom: notice the curves are literally straight lines through the origin with slopes 1 and 2.",
          "Look at the live yellow ratio telemetry: as x → 0, f(x)/g(x) locks tightly onto f'(0)/g'(0) = 0.5000.",
        ],
      },
    ],
    blocks: [
      {
        type: "theorem",
        title: "L'Hôpital's Rule",
        source: "Stewart §4.4 · SIM1002 T11 Ex 7.5",
        statement:
          "If $\\lim_{x\\to a} \\frac{f(x)}{g(x)}$ produces an indeterminate form **$\\frac{0}{0}$** or **$\\frac{\\pm\\infty}{\\pm\\infty}$** (with $f, g$ differentiable near $a$ and $g'(x) \\neq 0$), then:",
        formula: "\\lim_{x\\to a} \\frac{f(x)}{g(x)} = \\lim_{x\\to a} \\frac{f'(x)}{g'(x)} \\quad \\text{(provided the right-hand limit exists or is }\\pm\\infty\\text{)}",
      },
      {
        type: "formula-grid",
        heading: "Converting All 7 Indeterminate Forms into L'Hôpital's 0/0 or ∞/∞",
        items: [
          { name: "Products: 0 · ∞", formula: "f \\cdot g = \\frac{f}{1/g} \\text{ or } \\frac{g}{1/f}", meaning: "Flip the simpler factor into the denominator (usually keep $\\ln x$ on top!)." },
          { name: "Differences: ∞ - ∞", formula: "A - B \\to \\text{common denominator or factor}", meaning: "Combine into a single fraction so top and bottom both hit $0$ or $\\infty$." },
          { name: "Powers: 1^∞, 0^0, ∞^0", formula: "y = f^g \\implies \\ln y = g \\ln f", meaning: "Take $\\ln$ to drop the exponent, find $L = \\lim \\ln y$, then answer **$e^L$**!" },
        ],
      },
    ],
    misconceptions: [
      {
        trap: "Applying L'Hôpital's Rule when the limit is NOT $0/0$ or $\\infty/\\infty$ (or differentiating via Quotient Rule!).",
        whyItHappens: "Auto-pilot differentiating top and bottom without checking substitution first.",
        correction: "Two ironclad rules: (1) **Verify $0/0$ or $\\infty/\\infty$ BEFORE every single application** (e.g. $\\lim_{x\\to 0}\\frac{x+1}{x+2} = \\frac{1}{2}$, NOT $\\frac{1}{1}$!), and (2) Differentiate numerator and denominator **SEPARATELY** — NOT Quotient Rule!",
      },
    ],
    workedExamples: [
      {
        title: "Indeterminate Power 1^∞ Using Natural Logarithms",
        source: "SIM1002 Tutorial 11 · Ex 7.5 Q7",
        difficulty: "Exam-Level",
        problem: "Evaluate $\\lim_{x \\to 0} (e^x + x)^{1/x}$.",
        strategy: "Recognize $1^\\infty$, set $y = (e^x + x)^{1/x}$, take $\\ln y = \\frac{\\ln(e^x+x)}{x}$ ($0/0$), apply L'Hôpital, and exponentiate!",
        steps: [
          { label: "Take ln to turn 1^∞ into 0/0", math: "\\ln y = \\frac{\\ln(e^x + x)}{x} \\xrightarrow{x\\to 0} \\frac{\\ln(1)}{0} = \\frac{0}{0}", why: "Now L'Hôpital's Rule legally applies!" },
          { label: "Apply L'Hôpital's Rule", math: "\\lim_{x\\to 0} \\frac{\\frac{e^x + 1}{e^x + x}}{1} = \\frac{e^0 + 1}{e^0 + 0} = \\frac{2}{1} = 2", why: "Differentiate top and bottom separately." },
          { label: "Exponentiate back to find y", math: "\\lim_{x\\to 0} y = e^{\\lim \\ln y} = e^2", why: "Don't stop at $2$ — that was $\\ln y$, not $y$!" },
        ],
        finalAnswer: "$e^2$.",
      },
    ],
    quickChecks: [
      {
        id: "4-4-q1",
        prompt: "Evaluate $\\lim_{h \\to 0} \\frac{e^h - 1 - h}{h^2}$ (SIM1002 T11 Ex 7.5 Q5).",
        options: ["$0$", "$\\frac{1}{2}$", "$1$", "$\\infty$"],
        correctIndex: 1,
        hint: "Apply L'Hôpital twice (checking $0/0$ each time!).",
        explanation: "First L'Hôpital: $\\frac{e^h - 1}{2h}$ (still $0/0$). Second L'Hôpital: $\\frac{e^h}{2} \\to \\frac{1}{2}$.",
      },
      {
        id: "4-4-q2",
        prompt: "Evaluate $\\lim_{x \\to 0^+} x\\ln x$.",
        options: ["$-\\infty$", "$0$", "$1$", "$e$"],
        correctIndex: 1,
        hint: "Rewrite $x\\ln x = \\frac{\\ln x}{1/x}$ ($-\\infty/\\infty$) and apply L'Hôpital.",
        explanation: "$\\lim_{x\\to 0^+} \\frac{1/x}{-1/x^2} = \\lim_{x\\to 0^+} (-x) = 0$.",
      },
    ],
    keyTakeaways: [
      "Always verify $0/0$ or $\\infty/\\infty$ before EVERY application of L'Hôpital's Rule.",
      "For $1^\\infty, 0^0, \\infty^0$, compute $L = \\lim \\ln y$, then finish with $e^L$!",
    ],
  },

  {
    slug: "4-5-concavity-and-curve-sketching",
    number: "4.5",
    title: "Concavity, Inflection Points & Curve Sketching",
    shortTitle: "Concavity & Curve Sketching",
    chapterId: "ch4",
    stewartRef: "Stewart §4.3 & §4.5 (pp. 297–322)",
    lectureRef: "SIM1002 Week 9 (§4.4)",
    tutorialRef: "Tutorial 8 (Ex 4.4)",
    estimatedMinutes: 22,
    summary:
      "Read curvature directly from the second derivative f''(x), master the Second Derivative Test, pinpoint inflection points where concavity flips, and synthesize all Calculus tools into a 7-step Curve Sketching master checklist.",
    prerequisites: ["4.3 First Derivative Test", "2.6 Limits at Infinity"],
    hook: {
      question: "Two functions can BOTH be increasing on $[0, 5]$ — yet one bends upward like a rocket accelerating, while the other bends downward like a plane leveling off. How does Calculus measure that bending?",
      story:
        "If $f'(x)$ measures **slope**, then $f''(x) = (f')'$ measures **how fast the slope itself is changing**! When $f'' > 0$, slopes keep getting steeper (curve bends **concave up**, holding water like a cup $\\cup$, sitting above its tangents). When $f'' < 0$, slopes keep getting flatter (curve bends **concave down**, spilling water like a frown $\\cap$, sitting below its tangents). The exact turning point where concavity flips is an **inflection point**!",
    },
    visuals: [
      {
        kind: "concavity-triple-graph",
        title: "Triple-Aligned Analyzer: f(x), f'(x), and f''(x) Together",
        caption:
          "Follow the yellow vertical beam across all three synchronized graphs! Left of x = 0: f'' < 0 (gold below axis), f' is falling (green), and f bends CONCAVE DOWN (purple). Right of x = 0: f'' > 0, f' rises, and f bends CONCAVE UP (teal), with the yellow inflection point right at x = 0!",
        tryPrompts: [
          "Scrub the beam straight onto x = 0: notice f''(0) = 0, f'(x) hits its lowest valley, and f(x) flips from purple (concave down) to teal (concave up).",
          "Move the beam to the local minimum of f(x) near x = 1.26: look down and confirm f'(1.26) = 0 while f''(1.26) > 0 — that's the Second Derivative Test!",
        ],
      },
    ],
    blocks: [
      {
        type: "theorem",
        title: "Concavity Test & The Second Derivative Test",
        source: "Stewart §4.3 · SIM1002 W9 (§4.4)",
        statement:
          "$f''(x) > 0 \\implies$ **Concave Up** ($\\cup$); $f''(x) < 0 \\implies$ **Concave Down** ($\\cap$). A point $(c, f(c))$ where $f$ is continuous and **concavity changes sign** is an **inflection point**. For local extrema when $f'(c) = 0$:",
        formula: "f'(c) = 0 \\text{ and } f''(c) > 0 \\implies \\text{Local Min}; \\qquad f'(c) = 0 \\text{ and } f''(c) < 0 \\implies \\text{Local Max}",
        note: "If $f''(c) = 0$, the Second Derivative Test is **inconclusive** — fall back to the First Derivative Test!",
      },
      {
        type: "prose",
        heading: "Stewart's 7-Step Complete Curve Sketching Checklist (§4.5)",
        paragraphs: [
          "**1. Domain & Intercepts:** Find $D_f$, $y$-intercept $f(0)$, and $x$-intercepts $f(x) = 0$.",
          "**2. Symmetry & Periodicity:** Check even ($f(-x)=f(x)$) or odd ($f(-x)=-f(x)$).",
          "**3. Asymptotes:** Vertical asymptotes (denominator $= 0$), horizontal asymptotes ($x \\to \\pm\\infty$), and slant/oblique asymptotes (when numerator degree exceeds denominator by $1$).",
          "**4–5. First Derivative $f'$:** Intervals of increase/decrease and local max/min.",
          "**6–7. Second Derivative $f''$ & Sketch:** Concavity, inflection points, then smoothly connect every anchor point with the exact rise/fall and cup-up/cup-down shape!",
        ],
      },
    ],
    misconceptions: [
      {
        trap: "Declaring $x = 0$ an inflection point of $f(x) = x^4$ just because $f''(0) = 0$.",
        whyItHappens: "Equating '$f''(c) = 0$' with 'inflection point'.",
        correction: "For $x^4$, $f''(x) = 12x^2 \\ge 0$ is concave UP on BOTH sides of $0$ — concavity NEVER changes, so $(0, 0)$ is a local minimum, NOT an inflection point!",
      },
    ],
    workedExamples: [
      {
        title: "Finding Concavity, Inflection Points & Local Extrema",
        source: "SIM1002 Week 9 · Tutorial 8 Ex 4.4",
        difficulty: "Standard",
        problem: "Analyze monotonicity, concavity, local extrema, and inflection points of $f(x) = x^4 - 4x^3$.",
        strategy: "Compute $f'(x)$ and $f''(x)$, factor both completely, and construct aligned sign charts.",
        steps: [
          { label: "First derivative analysis", math: "f'(x) = 4x^3 - 12x^2 = 4x^2(x - 3) \\implies \\text{critical pts } x = 0, 3", why: "Notice $4x^2 \\ge 0$ never flips sign! So $f' < 0$ on $(-\\infty, 3)$ and $f' > 0$ on $(3, \\infty)$." },
          { label: "Second derivative analysis", math: "f''(x) = 12x^2 - 24x = 12x(x - 2) \\implies \\text{zeros at } x = 0, 2", why: "Sign of $f''$: $+$ on $(-\\infty, 0)$, $-$ on $(0, 2)$, $+$ on $(2, \\infty)$." },
          { label: "Identify extrema and inflection points", math: "\\text{Local Min at } (3, -27) \\text{ since } f''(3)=36>0; \\qquad \\text{Inflection points at } (0, 0) \\text{ and } (2, -16)", why: "Concavity genuinely flips at both $x = 0$ and $x = 2$." },
        ],
        finalAnswer: "Decreasing $(-\\infty, 3)$, increasing $(3, \\infty)$; Local min $(3, -27)$; Concave up $(-\\infty, 0) \\cup (2, \\infty)$, concave down $(0, 2)$; Inflection points $(0, 0)$ and $(2, -16)$.",
      },
    ],
    quickChecks: [
      {
        id: "4-5-q1",
        prompt: "If $f'(2) = 0$ and $f''(2) = -7$, what does the Second Derivative Test conclude at $x = 2$?",
        options: ["Local minimum", "Local maximum", "Inflection point", "Test is inconclusive"],
        correctIndex: 1,
        hint: "$f''(2) < 0$ means concave DOWN ($\\cap$).",
        explanation: "A horizontal tangent at the top of a concave-down arch is a **local maximum**.",
      },
    ],
    keyTakeaways: [
      "$f'' > 0 \\implies$ concave up ($\\cup$, bowl holds water); $f'' < 0 \\implies$ concave down ($\\cap$).",
      "An inflection point requires an actual **sign change** in $f''$, not merely $f''(c) = 0$.",
    ],
  },

  {
    slug: "4-7-optimization-and-antiderivatives",
    number: "4.7 & 4.9",
    title: "Applied Optimization & Antiderivatives",
    shortTitle: "Optimization & Antiderivatives",
    chapterId: "ch4",
    stewartRef: "Stewart §4.7 & §4.9 (pp. 330–357)",
    lectureRef: "SIM1002 Week 9 (§4.7)",
    tutorialRef: "Tutorial 8 (Ex 4.7)",
    estimatedMinutes: 22,
    summary:
      "Turn real-world maximization/minimization word problems into clean 1-variable Calculus models, then reverse the differentiation machine to discover antiderivatives F(x) + C and solve initial-value problems.",
    prerequisites: ["4.1–4.5 Applications of Derivatives"],
    hook: {
      question: "How do engineers design a soda can using the least possible aluminum for 355 mL — and how do we reconstruct an object's position $s(t)$ when we ONLY know its acceleration $a(t)$?",
      story:
        "Optimization uses derivatives forward: express the cost or area in **one variable**, set $A'(x) = 0$, and verify the global peak! Antiderivatives run the entire machine **in reverse**: given the slope $f(x)$, find every curve $F(x) + C$ whose derivative is $f(x)$. Every member of that infinite vertical stack has the exact same slope at every $x$, shifted up or down by the constant $C$!",
    },
    visuals: [
      {
        kind: "optimization-and-antiderivative",
        title: "Live Area Optimization & The Antiderivative Family F(x) + C",
        caption:
          "Start in 'Optimization Peak' to watch the fence rectangle reshape live along A(x) = 20x - 2x² until it hits the green global maximum at x = 5 (Area = 50). Then toggle to 'Antiderivatives (+C)' to see why infinitely many parallel-tangent curves share the same derivative!",
        tryPrompts: [
          "In 'Optimization Peak', watch the top-right rectangle morph from tall-skinny to wide-flat: it reaches maximum area right where the parabola's tangent flattens to 0!",
          "Switch to 'Antiderivatives (+C)': look at the three green tangent segments at x = 1.5 — all parallel! Adding a constant C shifts the curve vertically without altering a single slope.",
        ],
      },
    ],
    blocks: [
      {
        type: "prose",
        heading: "The 5-Step Applied Optimization Blueprint (Stewart §4.7)",
        paragraphs: [
          "**1. Sketch & Define:** Draw the geometry and label variables clearly.",
          "**2. Objective & Constraint:** Write the quantity to max/min (e.g. $A = xy$) AND the constraint equation (e.g. $2x + y = 20$).",
          "**3. Reduce to 1 Variable & Find Feasible Domain:** Solve the constraint ($y = 20 - 2x$) and substitute so $A(x) = 20x - 2x^2$ on $0 < x < 10$.",
          "**4. Differentiate & Solve $A'(x) = 0$:** Find critical points inside the feasible domain.",
          "**5. Verify Global Optimality:** Confirm it's truly a max or min via Closed Interval Method, First Derivative Test, or $A''(x) < 0$!",
        ],
      },
      {
        type: "formula-grid",
        heading: "Master Antiderivative Table (Reverse Differentiation + C!)",
        items: [
          { name: "Power Rule (n ≠ -1)", formula: "\\int x^n\\,dx = \\frac{x^{n+1}}{n+1} + C", meaning: "Add $1$ to exponent, divide by new exponent!" },
          { name: "Reciprocal (n = -1)", formula: "\\int \\frac{1}{x}\\,dx = \\ln|x| + C", meaning: "Absolute value $|x|$ covers BOTH positive and negative $x$!" },
          { name: "Exponentials", formula: "\\int e^{kx}\\,dx = \\frac{1}{k}e^{kx} + C", meaning: "Chain rule in reverse divides by $k$." },
          { name: "Trig & Inverse Trig", formula: "\\int\\cos x = \\sin x, \\; \\int\\sin x = -\\cos x, \\; \\int\\frac{dx}{1+x^2} = \\arctan x + C", meaning: "Always check by differentiating your answer!" },
        ],
      },
    ],
    misconceptions: [
      {
        trap: "Forgetting $+ C$ on general antiderivatives, or dropping the minus sign on $\\int \\sin x\\,dx = -\\cos x + C$.",
        whyItHappens: "Confusing $(\\sin x)' = +\\cos x$ with its reverse.",
        correction: "**Always differentiate your antiderivative mentally to verify!** $\\frac{d}{dx}(-\\cos x) = -(-\\sin x) = +\\sin x$ ✓",
      },
    ],
    workedExamples: [
      {
        title: "Solving an Initial-Value Problem from Acceleration",
        source: "Stewart §4.9 Example 4 · SIM1002 T8 Ex 4.7",
        difficulty: "Standard",
        problem: "Find $f(x)$ given $f''(x) = 12x^2 + 6x - 4$, with $f(0) = 4$ and $f(1) = 1$.",
        strategy: "Antidifferentiate twice (introducing $C_1$ and $C_2$), then use both initial conditions to pin down the exact constants.",
        steps: [
          { label: "First antiderivative for f'(x)", math: "f'(x) = 4x^3 + 3x^2 - 4x + C_1", why: "Check: $(4x^3 + 3x^2 - 4x + C_1)' = 12x^2 + 6x - 4$." },
          { label: "Second antiderivative for f(x)", math: "f(x) = x^4 + x^3 - 2x^2 + C_1 x + C_2", why: "Integrate every term including the constant $C_1 \\to C_1 x$." },
          { label: "Apply f(0) = 4 and f(1) = 1", math: "f(0) = C_2 = 4; \\qquad f(1) = 1 + 1 - 2 + C_1 + 4 = 1 \\implies C_1 = -3", why: "Two conditions uniquely determine two constants." },
        ],
        finalAnswer: "$f(x) = x^4 + x^3 - 2x^2 - 3x + 4$.",
      },
    ],
    quickChecks: [
      {
        id: "4-7-q1",
        prompt: "What is the most general antiderivative of $f(x) = \\sec^2 x - \\frac{3}{x}$?",
        options: [
          "$\\tan x - 3\\ln|x| + C$",
          "$2\\sec x\\tan x + \\frac{3}{x^2} + C$",
          "$\\tan x + \\frac{3}{x^2} + C$",
          "$\\cot x - 3\\ln|x| + C$",
        ],
        correctIndex: 0,
        hint: "Whose derivative is $\\sec^2 x$? Whose derivative is $1/x$?",
        explanation: "$(\\tan x)' = \\sec^2 x$ and $(\\ln|x|)' = 1/x$, giving $\\tan x - 3\\ln|x| + C$.",
      },
      {
        id: "4-7-q2",
        prompt: "A farmer has $120\\text{ m}$ of fencing for a rectangular pen along a straight river (3 fenced sides: $2x + y = 120$). What dimensions maximize area?",
        options: ["$x = 40, y = 40$", "$x = 30, y = 60$", "$x = 20, y = 80$", "$x = 60, y = 0$"],
        correctIndex: 1,
        hint: "Maximize $A(x) = x(120 - 2x) = 120x - 2x^2$.",
        explanation: "$A'(x) = 120 - 4x = 0 \\implies x = 30\\text{ m}, y = 120 - 60 = 60\\text{ m}$.",
      },
    ],
    keyTakeaways: [
      "Optimization = Objective + Constraint → 1 variable → $f'(x) = 0$ → verify global max/min!",
      "Always verify every antiderivative by differentiating it back — and never forget $+ C$!",
    ],
  },
];
