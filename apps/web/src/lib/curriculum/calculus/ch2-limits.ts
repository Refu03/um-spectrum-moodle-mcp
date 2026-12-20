import type { TopicLesson } from "../types";

export const CH2_TOPICS: TopicLesson[] = [
  {
    slug: "2-1-tangent-and-velocity",
    number: "2.1",
    title: "Rate of Change, Galileo's Drop & Tangent Lines",
    shortTitle: "Tangents & Velocity",
    chapterId: "ch2",
    stewartRef: "Stewart §2.1 (pp. 78–82)",
    lectureRef: "SIM1002 Week 3 (§2.1)",
    estimatedMinutes: 16,
    summary:
      "See how two seemingly unrelated puzzles — finding the exact tangent slope to a curve and measuring a falling rock's instantaneous speed — turn out to be the exact same limiting process.",
    prerequisites: ["1.1 Functions, Domain & Range", "Slope of a line"],
    hook: {
      question: "How can an object have a 'speed at a single frozen instant' when in zero elapsed time it moves zero distance?",
      story:
        "If you drive $100\\text{ km}$ in $2$ hours, your average speed is $50\\text{ km/h}$. Yet your car's speedometer reads $83\\text{ km/h}$ at a single snapshot! Trying to compute $\\frac{\\Delta y}{\\Delta t}$ at one instant gives the nonsensical $0/0$. Galileo and Newton broke the paradox: don't freeze time at zero — instead measure average speed over smaller and smaller windows $\\Delta t = 1, 0.1, 0.01, 0.0001\\text{ s}$ and watch what number the ratio locks onto!",
    },
    visuals: [
      {
        kind: "secant-to-tangent",
        title: "Secant Line Collapsing into the Tangent Line (h → 0)",
        caption:
          "Watch the green point Q slide down the curve toward the yellow anchor P as the horizontal step h = Δx shrinks toward zero. The green secant line pivots smoothly until it snaps directly onto the yellow tangent line.",
        tryPrompts: [
          "Switch to 'Galileo 4.9t²': at t = 1 s, watch the average speed over [1, 1 + h] converge tightly to 9.80 m/s — Earth's gravitational acceleration!",
          "Pause and drag the 'Step h' slider slowly down toward 0.02: watch the gold Δx–Δy triangle shrink while its ratio Δy/Δx stays finite and stable.",
          "Switch to '2.2 sin(x) + 1.5' to see the same collapsing secant principle on a wavy curve.",
        ],
      },
    ],
    blocks: [
      {
        type: "definition",
        title: "Average vs. Instantaneous Rate of Change",
        source: "SIM1002 Week 3 (§2.1) · Stewart §2.1",
        body: "For a function $y = f(x)$, the **average rate of change** over $[x_1, x_2]$ is the slope of the **secant line** connecting $(x_1, f(x_1))$ and $(x_2, f(x_2))$. Letting $h = x_2 - x_1 \\to 0$ yields the **instantaneous rate of change** (the slope of the **tangent line**).",
        formula: "m_{\\text{sec}} = \\frac{f(x_1 + h) - f(x_1)}{h}, \\qquad m_{\\text{tan}} = \\lim_{h \\to 0} \\frac{f(x_1 + h) - f(x_1)}{h}",
      },
      {
        type: "intuition",
        title: "The Galileo Spark: $y(t) = 4.9t^2$",
        body: "In the late 16th century, Galileo discovered that a free-falling object drops $y(t) = 4.9t^2$ meters in $t$ seconds (ignoring air resistance). Over $[1, 1+h]$, the average speed is $\\frac{4.9(1+h)^2 - 4.9(1)^2}{h} = \\frac{4.9(2h + h^2)}{h} = 9.8 + 4.9h$. Notice how the troublesome $h$ cancels algebraically! As $h \\to 0$, the extra $+4.9h$ disappears, revealing the exact speed $9.8\\text{ m/s}$ at $t = 1\\text{ s}$.",
      },
    ],
    misconceptions: [
      {
        trap: "Thinking a tangent line can touch a curve at ONLY one point globally.",
        whyItHappens: "In high-school geometry, tangent lines to circles touch at only one point.",
        correction: "A tangent line is a **local** best linear approximation at $P$. On a cubic or sine curve, a tangent line at $P$ can easily cross the curve again elsewhere — or even pass straight through $P$ at an inflection point!",
      },
    ],
    workedExamples: [
      {
        title: "Galileo's Falling Rock — Average & Instantaneous Speed",
        source: "SIM1002 Week 3 (§2.1 Example 1)",
        difficulty: "Foundation",
        problem: "A rock falls from a cliff with distance $y(t) = 4.9t^2$ meters. Find its average speed during (a) the first $2$ seconds, (b) between $t = 1$ and $t = 2$, and (c) its instantaneous speed at $t = 2\\text{ s}$.",
        strategy: "Compute $\\Delta y / \\Delta t$ for each interval, then simplify the difference quotient at $t = 2$ as $h \\to 0$.",
        steps: [
          { label: "Average speed on [0, 2]", math: "\\frac{y(2) - y(0)}{2 - 0} = \\frac{4.9(4) - 0}{2} = 9.8\\text{ m/s}", why: "Total distance $19.6\\text{ m}$ divided by $2\\text{ s}$." },
          { label: "Average speed on [1, 2]", math: "\\frac{y(2) - y(1)}{2 - 1} = \\frac{19.6 - 4.9}{1} = 14.7\\text{ m/s}", why: "The rock accelerates as it falls, so the second second is faster." },
          { label: "Instantaneous speed at t = 2", math: "\\lim_{h \\to 0} \\frac{4.9(2+h)^2 - 4.9(4)}{h} = \\lim_{h \\to 0} \\frac{4.9(4h + h^2)}{h} = \\lim_{h \\to 0} (19.6 + 4.9h) = 19.6\\text{ m/s}", why: "Factor and cancel $h$ before letting $h \\to 0$." },
        ],
        finalAnswer: "(a) $9.8\\text{ m/s}$, (b) $14.7\\text{ m/s}$, (c) $19.6\\text{ m/s}$.",
      },
    ],
    quickChecks: [
      {
        id: "2-1-q1",
        prompt: "What is the slope of the secant line to $f(x) = x^2$ between $x = 1$ and $x = 3$?",
        options: ["$2$", "$4$", "$6$", "$8$"],
        correctIndex: 1,
        hint: "Compute $\\frac{f(3) - f(1)}{3 - 1}$.",
        explanation: "$\\frac{9 - 1}{3 - 1} = \\frac{8}{2} = 4$.",
      },
      {
        id: "2-1-q2",
        prompt: "Geometrically, the tangent line at point $P$ is the limiting position of what?",
        options: ["The normal line at $P$", "Secant lines $PQ$ as $Q \\to P$", "Horizontal lines $y = f(P)$", "The chord through the origin"],
        correctIndex: 1,
        hint: "Watch the animation above as $h \\to 0$.",
        explanation: "As $Q$ slides along the curve toward $P$, the secant line $PQ$ rotates into the tangent line at $P$.",
      },
    ],
    keyTakeaways: [
      "Average rate of change = secant slope $\\frac{\\Delta y}{\\Delta x}$; instantaneous rate of change = tangent slope $\\lim_{h\\to 0} \\frac{\\Delta y}{\\Delta x}$.",
      "The limit concept was invented precisely to resolve the $0/0$ paradox of instantaneous velocity and tangent slopes.",
    ],
  },

  {
    slug: "2-2-limits-and-one-sided",
    number: "2.2",
    title: "The Limit of a Function & One-Sided Limits",
    shortTitle: "Limits & One-Sided Limits",
    chapterId: "ch2",
    stewartRef: "Stewart §2.2 (pp. 83–94)",
    lectureRef: "SIM1002 Week 3–4 (§2.2, §2.4)",
    tutorialRef: "Tutorials 2 & 3",
    estimatedMinutes: 22,
    summary:
      "Grasp the core philosophy of limits — what happens NEAR x = c, completely ignoring what happens AT x = c — and diagnose all three ways a limit can fail to exist: jumps, vertical blowups, and wild oscillations.",
    prerequisites: ["2.1 Tangents & Velocity"],
    hook: {
      question: "How can $\\lim_{x \\to 1} f(x) = 2$ even when $f(1) = 3.5$ — or when $f(1)$ doesn't exist at all?",
      story:
        "A limit is like asking a crowd of hikers approaching a foggy mountain cabin from both sides: 'What elevation are you heading toward?' Even if the cabin itself vanished overnight (a hole!) or someone teleported the cabin roof onto a floating balloon at $y = 3.5$, every hiker walking in from the left and right is still aimed squarely at $y = 2$. The limit cares **only** about the neighborhood around $c$, never at $x = c$ itself!",
    },
    visuals: [
      {
        kind: "limit-approaching",
        title: "Approaching from the Left (c⁻) and Right (c⁺)",
        caption:
          "Watch the green particle approach from the left and the yellow particle approach from the right. Toggle all three cases to see when two-sided limits exist versus when they fail.",
        tryPrompts: [
          "On 'Removable Hole': notice BOTH green and yellow particles converge to y = 2, completely ignoring the red dot teleported up to f(1) = 3.5!",
          "Switch to 'Jump (|x|/x)': green aims at -1 while yellow aims at +1. Because -1 ≠ +1, the two-sided limit Does Not Exist (DNE).",
          "Switch to 'Oscillation sin(1/x)': as x nears 0, the curve whips infinitely fast between -1 and +1, never settling on any target.",
        ],
      },
    ],
    blocks: [
      {
        type: "definition",
        title: "Two-Sided and One-Sided Limits",
        source: "Stewart §2.2 · SIM1002 W4 (§2.4)",
        body: "We write $\\lim_{x \\to c} f(x) = L$ if we can make $f(x)$ arbitrarily close to $L$ by taking $x$ sufficiently close to $c$ (on both sides), **with $x \\neq c$**. The **left-hand limit** $\\lim_{x \\to c^-} f(x)$ only considers $x < c$, and the **right-hand limit** $\\lim_{x \\to c^+} f(x)$ only considers $x > c$.",
        formula: "\\lim_{x \\to c} f(x) = L \\iff \\lim_{x \\to c^-} f(x) = L \\text{ and } \\lim_{x \\to c^+} f(x) = L",
      },
      {
        type: "prose",
        heading: "The Three Classic Ways a Limit Fails to Exist",
        paragraphs: [
          "**1. Jump (Left $\\neq$ Right):** Like $f(x) = \\frac{|x|}{x}$, where the left limit is $-1$ and the right limit is $+1$. Each one-sided limit exists, yet they disagree.",
          "**2. Unbounded Blowup ($\\pm\\infty$):** Like $f(x) = \\frac{1}{x^2}$ as $x \\to 0$ (values shoot to $+\\infty$). We write $\\lim_{x\\to 0} \\frac{1}{x^2} = \\infty$ to describe *how* the limit fails — infinity is a behavior, not a finite real number! A vertical line $x = a$ where at least one one-sided limit is $\\pm\\infty$ is a **vertical asymptote**.",
          "**3. Infinite Oscillation:** Like $f(x) = \\sin(1/x)$ near $x = 0$, which hits every value between $-1$ and $1$ infinitely many times inside any tiny neighborhood around $0$.",
        ],
      },
    ],
    misconceptions: [
      {
        trap: "Thinking $\\lim_{x \\to c} f(x)$ does not exist just because $f(c)$ is undefined (e.g. $0/0$).",
        whyItHappens: "Direct substitution gives $0/0$, so students stop immediately.",
        correction: "$0/0$ is an **indeterminate form** — a glowing neon sign saying 'keep working!' Factor, cancel, rationalize, or use trig limits to uncover the hidden finite limit.",
      },
    ],
    workedExamples: [
      {
        title: "One-Sided Limits of an Absolute-Value Ratio",
        source: "SIM1002 Week 4 (§2.4) · Tutorial 3 Ex 2.4",
        difficulty: "Standard",
        problem: "Evaluate $\\lim_{x \\to 2^+} \\frac{x^2 - 4}{|x - 2|}$ and $\\lim_{x \\to 2^-} \\frac{x^2 - 4}{|x - 2|}$. Does the two-sided limit at $x = 2$ exist?",
        strategy: "Replace $|x - 2|$ with its piecewise definition on each side of $2$, factor $x^2 - 4$, and cancel.",
        steps: [
          { label: "Evaluate right-hand limit (x > 2)", math: "|x - 2| = +(x - 2) \\implies \\lim_{x \\to 2^+} \\frac{(x - 2)(x + 2)}{x - 2} = \\lim_{x \\to 2^+} (x + 2) = 4", why: "Since $x > 2$, $x - 2$ is positive so $|x - 2| = x - 2$." },
          { label: "Evaluate left-hand limit (x < 2)", math: "|x - 2| = -(x - 2) \\implies \\lim_{x \\to 2^-} \\frac{(x - 2)(x + 2)}{-(x - 2)} = \\lim_{x \\to 2^-} -(x + 2) = -4", why: "Since $x < 2$, $x - 2$ is negative so $|x - 2| = -(x - 2)$." },
          { label: "Compare both sides", math: "4 \\neq -4 \\implies \\lim_{x \\to 2} \\frac{x^2 - 4}{|x - 2|} \\text{ does not exist (DNE)}", why: "A two-sided limit exists only when left and right limits match." },
        ],
        finalAnswer: "Right limit $= 4$, Left limit $= -4$, Two-sided limit **DNE**.",
      },
    ],
    quickChecks: [
      {
        id: "2-2-q1",
        prompt: "Evaluate $\\lim_{x \\to 3^-} \\frac{x + 1}{x - 3}$.",
        options: ["$+\\infty$", "$-\\infty$", "$0$", "$4$"],
        correctIndex: 1,
        hint: "Plug in $x = 2.999$: numerator is near $+4$, denominator is $-0.001$.",
        explanation: "Positive divided by tiny negative shoots to $-\\infty$.",
      },
      {
        id: "2-2-q2",
        prompt: "If $\\lim_{x \\to 5^-} f(x) = 7$, $\\lim_{x \\to 5^+} f(x) = 7$, and $f(5) = 99$, what is $\\lim_{x \\to 5} f(x)$?",
        options: ["$99$", "$7$", "Does not exist", "$53$"],
        correctIndex: 1,
        hint: "Does the limit depend on $f(5)$?",
        explanation: "Both one-sided limits agree at $7$, so $\\lim_{x\\to 5} f(x) = 7$ regardless of $f(5) = 99$.",
      },
    ],
    keyTakeaways: [
      "Limits look strictly at $x$ **near** $c$, never at $x = c$ itself.",
      "Two-sided limit exists $\\iff$ left-hand limit = right-hand limit (both finite).",
      "Always test the sign of tiny denominators ($0^+$ vs $0^-$) to distinguish $+\\infty$ from $-\\infty$.",
    ],
  },

  {
    slug: "2-3-limit-laws-and-squeeze",
    number: "2.3",
    title: "Limit Laws & The Squeeze (Sandwich) Theorem",
    shortTitle: "Limit Laws & Squeeze",
    chapterId: "ch2",
    stewartRef: "Stewart §2.3 (pp. 95–103)",
    lectureRef: "SIM1002 Week 3–4 (§2.2, §2.4)",
    tutorialRef: "Tutorial 2 (Ex 2.2)",
    estimatedMinutes: 20,
    summary:
      "Compute limits rigorously using Stewart's Limit Laws, clear 0/0 indeterminate forms via factoring and conjugate rationalization, and trap wild oscillating functions using the Squeeze Theorem.",
    prerequisites: ["2.2 Limits & One-Sided Limits"],
    hook: {
      question: "How do you prove $\\lim_{x \\to 0} x^2 \\sin(1/x) = 0$ when $\\sin(1/x)$ has NO limit at all?",
      story:
        "You can't use the Product Law because $\\lim \\sin(1/x)$ doesn't exist! Instead, imagine walking between two guards on either side of you. Even if you zigzag wildly back and forth between them, if **both guards** walk into the exact same doorway $y = 0$, you have zero choice — you are squeezed straight through $y = 0$ too!",
    },
    visuals: [
      {
        kind: "squeeze-theorem",
        title: "The Squeeze (Sandwich) Theorem in Action",
        caption:
          "Because -1 ≤ sin(1/x) ≤ 1, multiplying by x² traps the oscillating blue curve permanently inside the green ceiling (+x²) and gold floor (-x²). As x → 0, both envelopes pinch together at 0.",
        tryPrompts: [
          "Watch the yellow point on x² sin(1/x) stay strictly caged between the green and gold boundary dots as x → 0.",
          "Switch to 'sin(θ)/θ → 1': see how cos(θ) from below and 1 from above sandwich sin(θ)/θ right into the hollow dot at (0, 1) — the single most important trig limit in Calculus!",
        ],
      },
    ],
    blocks: [
      {
        type: "theorem",
        title: "The Limit Laws (Assuming $\\lim f = L$ and $\\lim g = M$ exist)",
        source: "Stewart §2.3 · SIM1002 W3",
        statement: "Limits distribute cleanly across sums, differences, constant multiples, products, powers, roots, and quotients (whenever $M \\neq 0$). In particular, for any polynomial or rational function whose denominator is non-zero at $c$, **Direct Substitution** works immediately.",
        formula: "\\lim_{x\\to c}[f(x)\\pm g(x)] = L \\pm M, \\quad \\lim_{x\\to c}[f(x)g(x)] = LM, \\quad \\lim_{x\\to c}\\frac{f(x)}{g(x)} = \\frac{L}{M}\\;(M\\neq 0)",
      },
      {
        type: "theorem",
        title: "The Squeeze (Sandwich) Theorem",
        source: "Stewart §2.3 · SIM1002 W3 Theorem 4",
        statement: "If $g(x) \\le f(x) \\le h(x)$ for all $x$ in an open interval around $c$ (except possibly at $c$ itself), and $\\lim_{x \\to c} g(x) = \\lim_{x \\to c} h(x) = L$, then $\\lim_{x \\to c} f(x) = L$.",
        formula: "g(x) \\le f(x) \\le h(x) \\quad \\text{and} \\quad \\lim_{x\\to c} g(x) = \\lim_{x\\to c} h(x) = L \\implies \\lim_{x\\to c} f(x) = L",
        proofTitle: "Why $\\lim_{\\theta\\to 0} \\frac{\\sin\\theta}{\\theta} = 1$ (Geometric Proof)",
        proofSteps: [
          "On a unit circle for $0 < \\theta < \\frac{\\pi}{2}$, compare three nested areas: inner triangle ($\\frac{1}{2}\\sin\\theta\\cos\\theta$) $\\le$ circular sector ($\\frac{1}{2}\\theta$) $\\le$ outer right triangle ($\\frac{1}{2}\\tan\\theta$).",
          "Multiply by $2$ and divide by $\\sin\\theta > 0$: $\\cos\\theta \\le \\frac{\\theta}{\\sin\\theta} \\le \\frac{1}{\\cos\\theta}$.",
          "Take reciprocals (reversing inequalities): $\\cos\\theta \\le \\frac{\\sin\\theta}{\\theta} \\le 1$.",
          "As $\\theta \\to 0$, $\\cos\\theta \\to 1$ and $1 \\to 1$. By the Squeeze Theorem, $\\lim_{\\theta\\to 0}\\frac{\\sin\\theta}{\\theta} = 1$!",
        ],
      },
      {
        type: "callout",
        tone: "exam",
        title: "Four-Tool Toolkit for 0/0 Limits",
        body: "When direct substitution gives $0/0$: (1) **Factor & cancel** polynomials, (2) **Multiply by conjugate** $\\sqrt{A} + \\sqrt{B}$ when square roots appear, (3) **Combine fractions** into a single common denominator, or (4) **Match the trig kernel** $\\lim_{u\\to 0}\\frac{\\sin u}{u} = 1$ and $\\lim_{u\\to 0}\\frac{1 - \\cos u}{u} = 0$.",
      },
    ],
    misconceptions: [
      {
        trap: "Applying $\\lim(f \\cdot g) = (\\lim f)(\\lim g)$ when one of the limits does NOT exist.",
        whyItHappens: "Writing $\\lim_{x\\to 0} x^2 \\sin(1/x) = 0 \\cdot (\\text{DNE}) = 0$.",
        correction: "The Product Law ONLY applies if **both** individual limits exist! Always invoke the **Squeeze Theorem** when multiplying a vanishing term by a bounded oscillator.",
      },
    ],
    workedExamples: [
      {
        title: "Conjugate Rationalization for a Radical 0/0 Limit",
        source: "Stewart §2.3 · SIM1002 Tutorial 2",
        difficulty: "Standard",
        problem: "Evaluate $\\lim_{t \\to 0} \\frac{\\sqrt{t^2 + 9} - 3}{t^2}$.",
        strategy: "Direct substitution gives $0/0$. Multiply numerator and denominator by the conjugate $\\sqrt{t^2 + 9} + 3$.",
        steps: [
          { label: "Multiply by the conjugate", math: "\\frac{\\sqrt{t^2+9}-3}{t^2} \\cdot \\frac{\\sqrt{t^2+9}+3}{\\sqrt{t^2+9}+3} = \\frac{(t^2+9) - 9}{t^2(\\sqrt{t^2+9}+3)}", why: "$(a-b)(a+b) = a^2 - b^2$ eliminates the square root on top." },
          { label: "Simplify and cancel t²", math: "= \\frac{t^2}{t^2(\\sqrt{t^2+9}+3)} = \\frac{1}{\\sqrt{t^2+9}+3}", why: "Since $t \\neq 0$ in the limit, cancelling $t^2$ is completely valid." },
          { label: "Direct substitution", math: "\\lim_{t\\to 0} \\frac{1}{\\sqrt{t^2+9}+3} = \\frac{1}{\\sqrt{9}+3} = \\frac{1}{6}", why: "The denominator is now $6 \\neq 0$." },
        ],
        finalAnswer: "$\\frac{1}{6}$.",
      },
      {
        title: "Trigonometric Limit with Scaled Arguments",
        source: "SIM1002 Tutorial 3 · Ex 2.4",
        difficulty: "Standard",
        problem: "Evaluate $\\lim_{x \\to 0} \\frac{\\sin(5x)}{\\sin(3x)}$.",
        strategy: "Divide top and bottom by $x$, then match each denominator to the exact inside argument ($5x$ and $3x$).",
        steps: [
          { label: "Introduce matching denominators", math: "\\frac{\\sin(5x)}{\\sin(3x)} = \\frac{5 \\cdot \\frac{\\sin(5x)}{5x}}{3 \\cdot \\frac{\\sin(3x)}{3x}}", why: "We want $\\frac{\\sin u}{u}$ with $u = 5x \\to 0$ and $v = 3x \\to 0$." },
          { label: "Apply fundamental trig limit", math: "\\lim_{x\\to 0} \\frac{5 \\cdot \\frac{\\sin(5x)}{5x}}{3 \\cdot \\frac{\\sin(3x)}{3x}} = \\frac{5(1)}{3(1)} = \\frac{5}{3}", why: "Both fractions converge to $1$." },
        ],
        finalAnswer: "$\\frac{5}{3}$.",
      },
    ],
    quickChecks: [
      {
        id: "2-3-q1",
        prompt: "Evaluate $\\lim_{x \\to 0} \\frac{\\tan(4x)}{x}$.",
        options: ["$0$", "$1$", "$4$", "DNE"],
        correctIndex: 2,
        hint: "Rewrite $\\tan(4x) = \\frac{\\sin(4x)}{\\cos(4x)}$.",
        explanation: "$\\lim_{x\\to 0} \\frac{\\sin(4x)}{4x} \\cdot \\frac{4}{\\cos(4x)} = 1 \\cdot \\frac{4}{1} = 4$.",
      },
      {
        id: "2-3-q2",
        prompt: "If $2x - 1 \\le f(x) \\le x^2$ for all $x$ near $1$, what is $\\lim_{x \\to 1} f(x)$?",
        options: ["$0$", "$1$", "$2$", "Cannot be determined"],
        correctIndex: 1,
        hint: "Check both bounding functions at $x = 1$.",
        explanation: "At $x = 1$, $2(1)-1 = 1$ and $1^2 = 1$, so by the Squeeze Theorem $\\lim_{x\\to 1} f(x) = 1$.",
      },
    ],
    keyTakeaways: [
      "Always try direct substitution first; if $0/0$, factor, rationalize, or use $\\lim_{u\\to 0}\\frac{\\sin u}{u} = 1$.",
      "Use the Squeeze Theorem whenever a vanishing factor multiplies a bounded function like $\\sin(1/x)$ or $\\cos(1/x)$.",
    ],
  },

  {
    slug: "2-4-epsilon-delta-definition",
    number: "2.4",
    title: "The Precise (ε-δ) Definition of a Limit",
    shortTitle: "Precise ε-δ Definition",
    chapterId: "ch2",
    stewartRef: "Stewart §2.4 (pp. 104–113)",
    lectureRef: "SIM1002 Week 3 (§2.3)",
    tutorialRef: "Tutorial 2 (Ex 2.3)",
    estimatedMinutes: 22,
    summary:
      "Turn the vague word 'arbitrarily close' into an airtight mathematical game: for any vertical tolerance ε > 0 your challenger picks, construct a horizontal corridor δ > 0 that traps f(x) inside L ± ε.",
    prerequisites: ["2.2 Limits & One-Sided Limits", "Absolute value inequalities"],
    hook: {
      question: "How do mathematicians turn 'gets really close to $L$' into a rock-solid proof with zero hand-waving?",
      story:
        "Imagine an adversary game! Your opponent challenges you: 'Make $f(x)$ stay within **$\\varepsilon = 0.01$** of $L$!' You win that round if you can reply with a horizontal distance **$\\delta$** around $c$ so tight that EVERY point inside $(c-\\delta, c+\\delta)$ (except possibly $c$ itself) lands safely inside the yellow band $(L-\\varepsilon, L+\\varepsilon)$. If you have a **formula** for $\\delta$ that wins for *every* possible $\\varepsilon > 0$ — even $\\varepsilon = 10^{-100}$ — you have mathematically PROVED $\\lim_{x\\to c} f(x) = L$!",
    },
    visuals: [
      {
        kind: "epsilon-delta-game",
        title: "Interactive ε-δ Challenge Game",
        caption:
          "The yellow horizontal band is the challenger's tolerance L ± ε. The vertical strip is your response c ± δ. When the highlighted curve segment stays completely inside the yellow band, it turns GREEN (proof succeeds); if it pokes out, it turns RED!",
        tryPrompts: [
          "Shrink ε down to 0.25: notice the curve immediately escapes the yellow band (turns RED)!",
          "Now shrink δ smaller until the highlighted curve snaps back completely inside the yellow band (turns GREEN).",
          "Notice that the curve is steeper on the right of c = 1.5 than on the left — so the right edge determines how small δ must be!",
        ],
      },
    ],
    blocks: [
      {
        type: "definition",
        title: "Precise (ε-δ) Definition of a Limit",
        source: "Stewart §2.4 · SIM1002 W3 (§2.3)",
        body: "Let $f$ be defined on an open interval containing $c$ (except possibly at $c$). We say $\\lim_{x \\to c} f(x) = L$ if for **every** number $\\varepsilon > 0$ there exists a corresponding number $\\delta > 0$ such that:",
        formula: "0 < |x - c| < \\delta \\implies |f(x) - L| < \\varepsilon",
        note: "Notice $0 < |x - c|$ explicitly excludes $x = c$! And $\\delta$ is allowed to depend on $\\varepsilon$ (and $c$), NEVER on $x$.",
      },
      {
        type: "prose",
        heading: "The 2-Phase Recipe for Every ε-δ Proof",
        paragraphs: [
          "**Phase 1 (Scratchwork — work backwards):** Start from the goal $|f(x) - L| < \\varepsilon$ and algebraically factor out $|x - c|$. For linear functions like $f(x) = mx + b$, $|(mx+b) - (mc+b)| = |m|\\cdot|x-c| < \\varepsilon$, so choosing $\\delta = \\frac{\\varepsilon}{|m|}$ works instantly!",
          "**Phase 2 (Formal Proof — write forwards):** Begin with 'Let $\\varepsilon > 0$ be given. Choose $\\delta = \\dots$' Then assume $0 < |x - c| < \\delta$ and deduce $|f(x) - L| < \\varepsilon$. For nonlinear functions like $x^2$, we first cap $\\delta \\le 1$ so the extra factor $|x + c|$ is bounded by a constant, then take $\\delta = \\min(1, \\varepsilon / M)$!",
        ],
      },
    ],
    misconceptions: [
      {
        trap: "Letting $\\delta$ depend on $x$, such as writing $\\delta = \\frac{\\varepsilon}{|x + 3|}$.",
        whyItHappens: "In scratchwork $|x^2 - 9| = |x+3||x-3| < \\varepsilon$, dividing by $|x+3|$ is tempting.",
        correction: "$\\delta$ MUST be a fixed positive constant depending only on $\\varepsilon$ (and $c$). First assume $\\delta \\le 1$ (so $2 < x < 4 \\implies |x+3| < 7$), then choose $\\delta = \\min\\left(1, \\frac{\\varepsilon}{7}\\right)$.",
      },
    ],
    workedExamples: [
      {
        title: "ε-δ Proof for a Linear Function",
        source: "Stewart §2.4 Example 1 · SIM1002 T2 Ex 2.3",
        difficulty: "Foundation",
        problem: "Prove rigorously using the $\\varepsilon$-$\\delta$ definition that $\\lim_{x \\to 3} (4x - 5) = 7$.",
        strategy: "Factor out $|x - 3|$ from $|(4x-5) - 7|$ to find $\\delta = \\varepsilon / 4$.",
        steps: [
          { label: "Scratchwork: simplify |f(x) - L|", math: "|(4x - 5) - 7| = |4x - 12| = 4|x - 3|", why: "This reveals that output error is always $4\\times$ input error." },
          { label: "Choose δ in terms of ε", math: "\\text{Given any } \\varepsilon > 0, \\text{ choose } \\delta = \\frac{\\varepsilon}{4} > 0", why: "Dividing $\\varepsilon$ by the slope $4$ guarantees $4\\delta = \\varepsilon$." },
          { label: "Write forward proof", math: "0 < |x - 3| < \\delta \\implies |(4x - 5) - 7| = 4|x - 3| < 4\\delta = 4\\left(\\frac{\\varepsilon}{4}\\right) = \\varepsilon \\;\\blacksquare", why: "Every step flows strictly from hypothesis to conclusion." },
        ],
        finalAnswer: "Proved with $\\delta = \\varepsilon / 4$.",
      },
      {
        title: "ε-δ Proof for a Quadratic Function",
        source: "Stewart §2.4 Example 4",
        difficulty: "Exam-Level",
        problem: "Prove that $\\lim_{x \\to 3} x^2 = 9$.",
        strategy: "Factor $|x^2 - 9| = |x+3||x-3|$, bound $|x+3|$ using $\\delta \\le 1$, then pick $\\delta = \\min(1, \\varepsilon/7)$.",
        steps: [
          { label: "Cap δ ≤ 1 to control |x + 3|", math: "|x - 3| < 1 \\implies 2 < x < 4 \\implies 5 < x + 3 < 7 \\implies |x + 3| < 7", why: "Restricting $x$ within $1$ unit of $3$ keeps the extra factor below $7$." },
          { label: "Define δ as the minimum of both constraints", math: "\\delta = \\min\\left(1, \\frac{\\varepsilon}{7}\\right)", why: "Taking the minimum guarantees BOTH $|x-3| < 1$ AND $|x-3| < \\varepsilon/7$ hold simultaneously." },
          { label: "Complete the inequality chain", math: "|x^2 - 9| = |x+3||x-3| < 7 \\cdot \\frac{\\varepsilon}{7} = \\varepsilon \\;\\blacksquare", why: "Multiplying the two upper bounds yields $< \\varepsilon$." },
        ],
        finalAnswer: "Proved with $\\delta = \\min(1, \\varepsilon / 7)$.",
      },
    ],
    quickChecks: [
      {
        id: "2-4-q1",
        prompt: "For $\\lim_{x \\to 2} (5x + 1) = 11$, what is the largest $\\delta$ that works for $\\varepsilon = 0.2$?",
        options: ["$\\delta = 1.0$", "$\\delta = 0.04$", "$\\delta = 0.2$", "$\\delta = 0.02$"],
        correctIndex: 1,
        hint: "$|(5x+1)-11| = 5|x-2| < 0.2$.",
        explanation: "Dividing $0.2$ by slope $5$ gives $\\delta = 0.2 / 5 = 0.04$.",
      },
      {
        id: "2-4-q2",
        prompt: "Why does the definition specify $0 < |x - c| < \\delta$ instead of $|x - c| < \\delta$?",
        options: [
          "To force $x$ to be positive",
          "To exclude $x = c$ so the value $f(c)$ does not affect the limit",
          "Because $\\delta$ can be negative",
          "To make $f$ continuous",
        ],
        correctIndex: 1,
        hint: "When is $|x - c| = 0$?",
        explanation: "$|x - c| = 0$ precisely when $x = c$; requiring $0 < |x - c|$ ensures we only inspect points *near* $c$.",
      },
    ],
    keyTakeaways: [
      "The $\\varepsilon$-$\\delta$ game: opponent picks vertical tolerance $\\varepsilon > 0$, you construct horizontal window $\\delta > 0$.",
      "For linear $mx+b$, $\\delta = \\varepsilon/|m|$; for nonlinear functions, cap $\\delta \\le 1$ first and use $\\delta = \\min(1, \\varepsilon/M)$.",
    ],
  },

  {
    slug: "2-5-continuity-and-ivt",
    number: "2.5",
    title: "Continuity & The Intermediate Value Theorem",
    shortTitle: "Continuity & IVT",
    chapterId: "ch2",
    stewartRef: "Stewart §2.5 (pp. 114–125)",
    lectureRef: "SIM1002 Week 4 (§2.5)",
    tutorialRef: "Tutorial 3 (Ex 2.5)",
    estimatedMinutes: 19,
    summary:
      "Formalize 'drawing without lifting your pen' via the 3-step continuity checklist, classify removable/jump/infinite discontinuities, and apply the Intermediate Value Theorem to prove roots exist.",
    prerequisites: ["2.2 Limits & One-Sided Limits"],
    hook: {
      question: "If your temperature was $36.5^\\circ\\text{C}$ at noon and $38.2^\\circ\\text{C}$ at 4 PM, must there have been an exact instant when it was $37.0^\\circ\\text{C}$?",
      story:
        "Of course! Because body temperature changes **continuously** without teleporting across numbers, it cannot get from $36.5$ to $38.2$ without passing through every single value in between. That simple physical truth is the **Intermediate Value Theorem (IVT)** — and mathematicians use it to prove equations like $x^5 - 2x^3 + x = 7$ MUST have a real solution even when no algebraic formula exists to solve them!",
    },
    visuals: [
      {
        kind: "continuity-ivt",
        title: "Intermediate Value Theorem: Horizontal Sweep Guarantee",
        caption:
          "Because the blue curve is continuous on [a, b], ANY horizontal target line y = N between f(a) and f(b) is guaranteed to intersect the curve at least once at some input c ∈ (a, b).",
        tryPrompts: [
          "Pause and drag the 'Target N' slider up and down between f(a) and f(b): notice the green guaranteed root c tracks smoothly without ever failing.",
          "Ask yourself: what would break if the curve had a jump discontinuity right at height N? The yellow line could slip straight through the gap!",
        ],
      },
    ],
    blocks: [
      {
        type: "definition",
        title: "Continuity at a Number $a$ (The 3-Condition Checklist)",
        source: "Stewart §2.5 · SIM1002 W4 (§2.5)",
        body: "A function $f$ is **continuous at $a$** if and only if $\\lim_{x \\to a} f(x) = f(a)$. Unpacked, this requires **all three** conditions to hold:",
        formula: "1.\\; f(a)\\text{ is defined} \\qquad 2.\\; \\lim_{x\\to a} f(x)\\text{ exists} \\qquad 3.\\; \\lim_{x\\to a} f(x) = f(a)",
        note: "If condition 2 holds but 1 or 3 fails, it is a **removable discontinuity** (a single hole you can patch). If left $\\neq$ right limits, it is a **jump discontinuity**. If a side goes to $\\pm\\infty$, it is an **infinite discontinuity**.",
      },
      {
        type: "theorem",
        title: "The Intermediate Value Theorem (IVT)",
        source: "Stewart §2.5 Theorem 10",
        statement: "Suppose $f$ is **continuous** on the closed interval $[a, b]$ and let $N$ be any number strictly between $f(a)$ and $f(b)$ (with $f(a) \\neq f(b)$). Then there exists at least one number $c \\in (a, b)$ such that $f(c) = N$.",
        formula: "f\\text{ continuous on }[a,b],\\; f(a) < 0 < f(b) \\implies \\exists\\, c \\in (a,b)\\text{ with } f(c) = 0",
      },
      {
        type: "callout",
        tone: "exam",
        title: "How to Score Full Marks on an IVT Root Proof",
        body: "Always write all 3 mandatory lines: (1) State explicitly that **$f$ is continuous on $[a, b]$** (e.g., polynomial/trig/exp), (2) Evaluate $f(a)$ and $f(b)$ and show **$0$ lies strictly between them** (opposite signs!), and (3) Conclude 'By the Intermediate Value Theorem, there exists $c \\in (a, b)$ such that $f(c) = 0$.'",
      },
    ],
    misconceptions: [
      {
        trap: "Applying IVT to a function that has a vertical asymptote inside $[a, b]$.",
        whyItHappens: "For $f(x) = 1/x$, $f(-1) = -1 < 0$ and $f(1) = +1 > 0$, yet $1/x$ is NEVER zero!",
        correction: "Continuity on the ENTIRE closed interval $[a, b]$ is non-negotiable! $1/x$ breaks at $x = 0 \\in [-1, 1]$, so IVT does not apply.",
      },
    ],
    workedExamples: [
      {
        title: "Finding Constants to Glue a Piecewise Function Continuously",
        source: "SIM1002 Tutorial 3 · Ex 2.5",
        difficulty: "Standard",
        problem: "Find the value of $k$ that makes $f(x) = \\begin{cases} kx^2 - 1 & x < 2 \\\\ 3x + k & x \\ge 2 \\end{cases}$ continuous everywhere.",
        strategy: "Each branch is a polynomial (continuous on its own). We only need the left limit, right limit, and function value to match at the seam $x = 2$.",
        steps: [
          { label: "Compute left-hand limit at x = 2", math: "\\lim_{x \\to 2^-} (kx^2 - 1) = 4k - 1", why: "For $x < 2$ we use the top branch." },
          { label: "Compute right-hand limit and f(2)", math: "\\lim_{x \\to 2^+} (3x + k) = f(2) = 6 + k", why: "For $x \\ge 2$ we use the bottom branch." },
          { label: "Set left = right and solve for k", math: "4k - 1 = 6 + k \\implies 3k = 7 \\implies k = \\frac{7}{3}", why: "Matching both branches eliminates the jump at $x = 2$." },
        ],
        finalAnswer: "$k = \\frac{7}{3}$.",
      },
      {
        title: "Using IVT to Prove a Root Exists",
        source: "Stewart §2.5 Example 10",
        difficulty: "Foundation",
        problem: "Show that $4x^3 - 6x^2 + 3x - 2 = 0$ has a root between $1$ and $2$.",
        strategy: "Define $f(x)$ as the polynomial, verify continuity on $[1, 2]$, and check for a sign change.",
        steps: [
          { label: "Confirm continuity", math: "f(x) = 4x^3 - 6x^2 + 3x - 2 \\text{ is a polynomial} \\implies \\text{continuous on } [1, 2]", why: "IVT requires continuity on the closed interval." },
          { label: "Evaluate endpoints", math: "f(1) = 4 - 6 + 3 - 2 = -1 < 0, \\qquad f(2) = 32 - 24 + 6 - 2 = 12 > 0", why: "$0$ lies strictly between $-1$ and $12$." },
          { label: "Invoke IVT", math: "\\text{By IVT, } \\exists\\, c \\in (1, 2) \\text{ such that } f(c) = 0", why: "The curve must cross the $x$-axis somewhere in $(1, 2)$." },
        ],
        finalAnswer: "Root guaranteed in $(1, 2)$ by the Intermediate Value Theorem.",
      },
    ],
    quickChecks: [
      {
        id: "2-5-q1",
        prompt: "What type of discontinuity does $f(x) = \\frac{x^2 - 9}{x - 3}$ have at $x = 3$?",
        options: ["Jump discontinuity", "Infinite discontinuity", "Removable discontinuity", "None (it is continuous)"],
        correctIndex: 2,
        hint: "Factor the numerator and compute $\\lim_{x\\to 3} f(x)$.",
        explanation: "$\\lim_{x\\to 3} (x+3) = 6$ exists finitely, while $f(3)$ is undefined — a single patchable hole (removable).",
      },
      {
        id: "2-5-q2",
        prompt: "Why can you move a limit *inside* a continuous function, i.e. $\\lim_{x\\to a} \\sin(g(x)) = \\sin(\\lim_{x\\to a} g(x))$?",
        options: ["Only when $g(x) = x$", "Because $\\sin$ is continuous everywhere", "Only when the limit is $0$", "By the Squeeze Theorem"],
        correctIndex: 1,
        hint: "Continuous functions preserve limits of compositions.",
        explanation: "Stewart Theorem 8: if $f$ is continuous at $b$ and $\\lim_{x\\to a} g(x) = b$, then $\\lim_{x\\to a} f(g(x)) = f(b)$.",
      },
    ],
    keyTakeaways: [
      "Continuity at $a$ means three things: $f(a)$ defined, $\\lim_{x\\to a} f(x)$ exists, and they are **equal**.",
      "Every polynomial, rational, root, trig, exponential, and log function is continuous at every point in its domain.",
      "IVT proves existence of roots via sign change — ONLY after verifying continuity on $[a, b]$.",
    ],
  },

  {
    slug: "2-6-limits-at-infinity",
    number: "2.6",
    title: "Limits at Infinity & Horizontal / Vertical Asymptotes",
    shortTitle: "Limits at Infinity",
    chapterId: "ch2",
    stewartRef: "Stewart §2.6 (pp. 126–139)",
    lectureRef: "SIM1002 Week 4 (§2.6)",
    tutorialRef: "Tutorial 3 (Ex 2.6)",
    estimatedMinutes: 18,
    summary:
      "Zoom out to cosmic scales to discover end behavior as x → ±∞, master the highest-power division technique, watch out for the √(x²) = |x| sign trap as x → -∞, and identify every horizontal and oblique asymptote.",
    prerequisites: ["2.2 Limits & One-Sided Limits", "2.3 Limit Laws"],
    hook: {
      question: "When $x$ reaches one billion, why does $+1000x^2 - 999999$ become completely negligible next to $2x^3$?",
      story:
        "Imagine zooming a camera farther and farther out from a graph. Small hills, bumps, and lower-degree terms shrink to microscopic dust, until only the **dominant leading terms** govern the curve's destiny! A curve can cross its horizontal asymptote a hundred times near the origin — an asymptote only describes where the curve settles down at the far edges of the universe ($x \\to +\\infty$ or $x \\to -\\infty$).",
    },
    visuals: [
      {
        kind: "limits-at-infinity",
        title: "Cosmic Zoom-Out: Locking onto Horizontal Asymptote y = 2",
        caption:
          "Watch the viewport zoom from ±6 out to ±40 on f(x) = (2x² - 1)/(x² + 1). Near the origin the curve dips down to -1, yet as |x| grows huge, the -1 and +1 become invisible and the curve hugs the gold asymptote y = 2.",
        tryPrompts: [
          "Pause and drag 'Zoom Range' to ±60: watch f(x) approach 2.0000 on both ends.",
          "Divide top and bottom of (2x² - 1)/(x² + 1) mentally by x²: you get (2 - 1/x²)/(1 + 1/x²) → 2/1 = 2!",
        ],
      },
    ],
    blocks: [
      {
        type: "definition",
        title: "Limits at Infinity & Horizontal Asymptotes",
        source: "Stewart §2.6 · SIM1002 W4 (§2.6)",
        body: "The line $y = L$ is a **horizontal asymptote** of $y = f(x)$ if either $\\lim_{x \\to \\infty} f(x) = L$ or $\\lim_{x \\to -\\infty} f(x) = L$. A single function can have **at most two** distinct horizontal asymptotes (one as $x \\to +\\infty$ and a different one as $x \\to -\\infty$, such as $y = \\arctan x$ approaching $\\pm\\frac{\\pi}{2}$).",
        formula: "\\lim_{x \\to \\pm\\infty} \\frac{1}{x^r} = 0 \\quad (r > 0), \\qquad \\lim_{x \\to \\infty} \\arctan x = \\frac{\\pi}{2}, \\quad \\lim_{x \\to -\\infty} \\arctan x = -\\frac{\\pi}{2}",
      },
      {
        type: "callout",
        tone: "warning",
        title: "The #1 Exam Trap in §2.6: $\\sqrt{x^2} = -x$ When $x \\to -\\infty$!",
        body: "When dividing a square root by $x$ as $x \\to -\\infty$, remember $x$ is **negative**, while $\\sqrt{x^2} = |x| > 0$. Therefore, when pulling $x^2$ out of a square root as $x \\to -\\infty$, you MUST write $\\sqrt{x^2} = -x$ (or equivalently $x = -\\sqrt{x^2}$)! Missing this minus sign is the single most common Calculus I test mistake.",
      },
    ],
    misconceptions: [
      {
        trap: "Thinking $\\infty - \\infty = 0$.",
        whyItHappens: "Treating $\\infty$ like an ordinary real number.",
        correction: "$\\infty - \\infty$ is an **indeterminate form**! For example, $\\lim_{x\\to\\infty}(\\sqrt{x^2 + 3x} - x) = \\frac{3}{2}$, NOT $0$! Always multiply by the conjugate to resolve $\\infty - \\infty$.",
      },
    ],
    workedExamples: [
      {
        title: "Radical Limit as x → -∞ (Catching the Negative Sign!)",
        source: "Stewart §2.6 Example 3 · SIM1002 T3 Ex 2.6",
        difficulty: "Exam-Level",
        problem: "Find the horizontal asymptotes of $f(x) = \\frac{\\sqrt{2x^2 + 1}}{3x - 5}$.",
        strategy: "Evaluate $x \\to +\\infty$ and $x \\to -\\infty$ separately, dividing top and bottom by $|x| = \\sqrt{x^2}$.",
        steps: [
          { label: "Case 1: x → +∞ (so √(x²) = +x)", math: "\\lim_{x\\to\\infty} \\frac{\\sqrt{2x^2+1}/x}{(3x-5)/x} = \\lim_{x\\to\\infty} \\frac{\\sqrt{2 + 1/x^2}}{3 - 5/x} = \\frac{\\sqrt{2}}{3}", why: "For $x > 0$, dividing by $x$ puts $+x^2$ inside the square root." },
          { label: "Case 2: x → -∞ (so x = -√(x²))", math: "\\lim_{x\\to -\\infty} \\frac{\\sqrt{2x^2+1}/(-\\sqrt{x^2})}{(3x-5)/x} = \\lim_{x\\to -\\infty} \\frac{-\\sqrt{2 + 1/x^2}}{3 - 5/x} = -\\frac{\\sqrt{2}}{3}", why: "Because $x < 0$, $\\frac{\\sqrt{2x^2+1}}{x}$ is positive divided by negative, hence negative!" },
        ],
        finalAnswer: "Two horizontal asymptotes: $y = \\frac{\\sqrt{2}}{3}$ (as $x \\to \\infty$) and $y = -\\frac{\\sqrt{2}}{3}$ (as $x \\to -\\infty$).",
      },
      {
        title: "Resolving ∞ - ∞ with Conjugates",
        source: "Stewart §2.6 Example 4",
        difficulty: "Standard",
        problem: "Evaluate $\\lim_{x \\to \\infty} (\\sqrt{x^2 + 1} - x)$.",
        strategy: "Multiply and divide by $\\sqrt{x^2 + 1} + x$ to turn $\\infty - \\infty$ into a clean fraction.",
        steps: [
          { label: "Rationalize the numerator", math: "(\\sqrt{x^2+1} - x) \\cdot \\frac{\\sqrt{x^2+1} + x}{\\sqrt{x^2+1} + x} = \\frac{(x^2+1) - x^2}{\\sqrt{x^2+1} + x} = \\frac{1}{\\sqrt{x^2+1} + x}", why: "The $x^2$ terms cancel cleanly, leaving $1$ on top." },
          { label: "Evaluate as x → ∞", math: "\\lim_{x\\to\\infty} \\frac{1}{\\sqrt{x^2+1} + x} = 0", why: "Denominator grows to $+\\infty$ while numerator stays $1$." },
        ],
        finalAnswer: "$0$.",
      },
    ],
    quickChecks: [
      {
        id: "2-6-q1",
        prompt: "Evaluate $\\lim_{x \\to \\infty} \\frac{4x^3 - 7x + 2}{2x^3 + 9x^2 - 1}$.",
        options: ["$0$", "$2$", "$4$", "$\\infty$"],
        correctIndex: 1,
        hint: "Compare leading terms $4x^3 / 2x^3$.",
        explanation: "Dividing top and bottom by $x^3$ leaves $\\frac{4 - 0 + 0}{2 + 0 - 0} = 2$.",
      },
      {
        id: "2-6-q2",
        prompt: "Evaluate $\\lim_{x \\to -\\infty} e^x$.",
        options: ["$+\\infty$", "$-\\infty$", "$0$", "$1$"],
        correctIndex: 2,
        hint: "Think of $e^{-100} = 1/e^{100}$.",
        explanation: "As $x \\to -\\infty$, $e^x$ decays toward its horizontal asymptote $y = 0$.",
      },
    ],
    keyTakeaways: [
      "Divide numerator and denominator by the highest power of $x$ in the denominator.",
      "Always check $x \\to +\\infty$ and $x \\to -\\infty$ separately whenever square roots, exponentials, or $\\arctan$ appear!",
      "When $x < 0$, $\\sqrt{x^2} = -x$.",
    ],
  },

  {
    slug: "2-7-derivative-at-a-point",
    number: "2.7",
    title: "Derivatives, Instantaneous Rate & Local Linearity",
    shortTitle: "Derivative at a Point",
    chapterId: "ch2",
    stewartRef: "Stewart §2.7 (pp. 140–151)",
    lectureRef: "SIM1002 Week 5 (§3.1)",
    tutorialRef: "Tutorial 4 (Ex 3.2)",
    estimatedMinutes: 19,
    summary:
      "Unify tangent slope and instantaneous rate of change into the formal definition of f'(a), experience local linearity by zooming into a smooth curve, and build tangent and normal line equations.",
    prerequisites: ["2.1 Tangents & Velocity", "2.3 Limit Laws"],
    hook: {
      question: "Why does the curved Earth look completely flat beneath your feet — and what does that have to do with derivatives?",
      story:
        "Stand on a giant sphere of radius $6,371\\text{ km}$, and the ground right around you looks like a flat plane. Smooth curves work the exact same way! Zoom in $10\\times$, $100\\times$, $1000\\times$ on any differentiable curve at $x = a$, and all curvature melts away until the curve becomes indistinguishable from a straight line. The slope of that zoomed-in straight line IS the derivative $f'(a)$!",
    },
    visuals: [
      {
        kind: "local-linearity",
        title: "Local Linearity: The Derivative Microscope",
        caption:
          "Watch the camera zoom smoothly into x = 1 on the curved cubic f(x) = 0.5x³ - 0.8x + 1.5. At 1× zoom it bends sharply; by 40× zoom, the blue curve merges completely with its dashed yellow tangent line!",
        tryPrompts: [
          "Watch the magnification counter climb past 25×: can you tell the blue curve apart from the yellow line anymore?",
          "Pause and scrub 'Zoom Level' back and forth to feel why the tangent line is called the 'best linear approximation' near x = 1.",
        ],
      },
    ],
    blocks: [
      {
        type: "definition",
        title: "The Derivative of a Function at a Number $a$",
        source: "Stewart §2.7 · SIM1002 W5 (§3.1)",
        body: "The **derivative of $f$ at a number $a$**, denoted $f'(a)$, is defined by either of two equivalent limits (whenever the limit exists):",
        formula: "f'(a) = \\lim_{h \\to 0} \\frac{f(a + h) - f(a)}{h} = \\lim_{x \\to a} \\frac{f(x) - f(a)}{x - a}",
        note: "The tangent line at $(a, f(a))$ is $y - f(a) = f'(a)(x - a)$, and the **normal line** (perpendicular to the tangent) has slope $-1/f'(a)$ when $f'(a) \\neq 0$.",
      },
      {
        type: "intuition",
        title: "Units Tell You What $f'(a)$ Means in Real Life",
        body: "Because $f'(a) = \\lim \\frac{\\Delta y}{\\Delta x}$, its units are always **(units of $y$) per (unit of $x$)**. If $C(q)$ is cost in dollars to make $q$ shirts, then $C'(100) = 12\\text{ dollars/shirt}$ means making the $101\\text{st}$ shirt costs roughly $\\$12$ extra (marginal cost)!",
      },
    ],
    misconceptions: [
      {
        trap: "Plugging $h = 0$ into $\\frac{f(a+h)-f(a)}{h}$ before simplifying.",
        whyItHappens: "Forgetting that $h$ must cancel first.",
        correction: "Every difference quotient starts as $0/0$. Expand, find a common denominator, or rationalize until a factor of $h$ cancels out cleanly!",
      },
    ],
    workedExamples: [
      {
        title: "Slope of y = 1/x Directly from the Limit Definition",
        source: "SIM1002 Week 5 (§3.1 Example 1)",
        difficulty: "Standard",
        problem: "For $f(x) = \\frac{1}{x}$, use the limit definition to find (a) $f'(a)$ at any $a \\neq 0$, (b) the tangent line at $x = -1$, and (c) where the slope equals $-1/4$.",
        strategy: "Combine the fractions in the numerator of the difference quotient, cancel $h$, and evaluate.",
        steps: [
          { label: "Write difference quotient and combine fractions", math: "f'(a) = \\lim_{h\\to 0} \\frac{\\frac{1}{a+h} - \\frac{1}{a}}{h} = \\lim_{h\\to 0} \\frac{\\frac{a - (a+h)}{a(a+h)}}{h}", why: "Common denominator $a(a+h)$ turns the compound fraction into one ratio." },
          { label: "Cancel h and take limit", math: "= \\lim_{h\\to 0} \\frac{-h}{h \\cdot a(a+h)} = \\lim_{h\\to 0} \\frac{-1}{a(a+h)} = -\\frac{1}{a^2}", why: "Notice the slope is ALWAYS negative — $1/x$ falls on every branch!" },
          { label: "Tangent line at a = -1 and solving f'(a) = -1/4", math: "f(-1) = -1, \\; f'(-1) = -1 \\implies y + 1 = -1(x + 1) \\implies y = -x - 2; \\qquad -\\frac{1}{a^2} = -\\frac{1}{4} \\implies a = \\pm 2", why: "Point-slope form gives the tangent immediately; solving $a^2 = 4$ yields two points." },
        ],
        finalAnswer: "(a) $f'(a) = -1/a^2$, (b) $y = -x - 2$, (c) $a = 2$ and $a = -2$.",
      },
    ],
    quickChecks: [
      {
        id: "2-7-q1",
        prompt: "Which limit represents $f'(2)$ for $f(x) = \\sqrt{x}$?",
        options: [
          "$\\lim_{h\\to 0}\\frac{\\sqrt{2+h}-\\sqrt{2}}{h}$",
          "$\\lim_{h\\to 0}\\frac{\\sqrt{2+h}+\\sqrt{2}}{h}$",
          "$\\lim_{x\\to 0}\\frac{\\sqrt{x}-\\sqrt{2}}{x-2}$",
          "$\\lim_{h\\to 2}\\frac{\\sqrt{h}-\\sqrt{2}}{h}$",
        ],
        correctIndex: 0,
        hint: "Match $\\lim_{h\\to 0}\\frac{f(a+h)-f(a)}{h}$ with $a = 2$.",
        explanation: "Substituting $a = 2$ and $f(x) = \\sqrt{x}$ directly gives $\\lim_{h\\to 0}\\frac{\\sqrt{2+h}-\\sqrt{2}}{h}$.",
      },
      {
        id: "2-7-q2",
        prompt: "If $f(3) = 5$ and $f'(3) = 2$, what is the equation of the tangent line at $x = 3$?",
        options: ["$y = 2x - 1$", "$y = 2x + 5$", "$y = 3x - 4$", "$y = -\\frac{1}{2}x + 5$"],
        correctIndex: 0,
        hint: "Use $y - f(3) = f'(3)(x - 3)$.",
        explanation: "$y - 5 = 2(x - 3) \\implies y = 2x - 6 + 5 = 2x - 1$.",
      },
    ],
    keyTakeaways: [
      "Zooming in on a differentiable function makes it look straight; its slope is $f'(a)$.",
      "Both $\\lim_{h\\to 0}\\frac{f(a+h)-f(a)}{h}$ and $\\lim_{x\\to a}\\frac{f(x)-f(a)}{x-a}$ define $f'(a)$.",
    ],
  },

  {
    slug: "2-8-derivative-as-a-function",
    number: "2.8",
    title: "The Derivative as a Function & Where Differentiability Fails",
    shortTitle: "Derivative as a Function",
    chapterId: "ch2",
    stewartRef: "Stewart §2.8 (pp. 152–164)",
    lectureRef: "SIM1002 Week 5 (§3.2)",
    tutorialRef: "Tutorial 4 (Ex 3.2)",
    estimatedMinutes: 20,
    summary:
      "Elevate the derivative from a single slope into a brand-new function f'(x), learn to read f'(x) directly from the graph of f(x), understand Differentiability ⇒ Continuity (and why the converse fails!), and spot corners, cusps, and vertical tangents.",
    prerequisites: ["2.7 Derivative at a Point", "2.5 Continuity"],
    hook: {
      question: "Instead of recalculating the slope at $x = 1, 2, 3$ one by one, what if we sweep a tangent bar across the entire curve and plot its slope height as a brand-new function?",
      story:
        "Look at the top and bottom graphs below: as the yellow tangent bar glides across $f(x)$, watch the green dot below record the **slope** at every instant! Wherever $f$ climbs, $f'$ sits **above** the axis; wherever $f$ peaks or bottoms out horizontally, $f'$ slices straight through **zero**; and if $f$ hits a sharp corner like $|x|$, the slope snaps instantaneously from $-1$ to $+1$ — so the derivative breaks!",
    },
    visuals: [
      {
        kind: "derivative-painter",
        title: "Synchronized Dual-Graph: Watching f(x) Paint f'(x) Live",
        caption:
          "Top: f(x) with its moving yellow tangent line. Bottom: the exact slope value f'(x) being traced live in green. Switch to '|x| (Corner!)' to witness a function that is continuous at x = 0 yet NOT differentiable there.",
        tryPrompts: [
          "On '¼x³ - 1.2x', pause right at the local peak of f(x): look vertically straight down and confirm f'(x) hits exactly 0!",
          "Switch to '1.8 sin(x)': watch the slope of sine trace out a perfect cosine wave below!",
          "Switch to '|x| (Corner!)': notice the slope jumps abruptly from -1 to +1 at x = 0 — so f'(0) DNE even though |x| is continuous.",
        ],
      },
    ],
    blocks: [
      {
        type: "definition",
        title: "The Derivative Function & Leibniz Notation",
        source: "Stewart §2.8 · SIM1002 W5 (§3.2)",
        body: "Allowing $x$ to vary produces the **derivative function** $f'(x)$. Multiple notations refer to the same object, and higher derivatives repeat the process ($f''(x) = \\frac{d^2y}{dx^2}$ = acceleration):",
        formula: "f'(x) = y' = \\frac{dy}{dx} = \\frac{df}{dx} = \\frac{d}{dx}f(x) = \\lim_{h \\to 0} \\frac{f(x + h) - f(x)}{h}",
      },
      {
        type: "theorem",
        title: "Differentiability Implies Continuity (Converse Is FALSE!)",
        source: "Stewart §2.8 Theorem 4",
        statement: "If $f$ is differentiable at $a$, then $f$ MUST be continuous at $a$. Equivalently (contrapositive): if $f$ is discontinuous at $a$, it can NEVER be differentiable at $a$. However, a continuous function can still fail to be differentiable at a **corner** ($|x|$), a **cusp** ($x^{2/3}$), or a **vertical tangent** ($\\sqrt[3]{x}$).",
        formula: "\\text{Differentiable at } a \\implies \\text{Continuous at } a \\qquad (\\not\\Longleftarrow)",
        proofTitle: "3-Line Proof of Differentiability ⇒ Continuity",
        proofSteps: [
          "We must show $\\lim_{x \\to a} [f(x) - f(a)] = 0$.",
          "Rewrite $f(x) - f(a) = \\frac{f(x) - f(a)}{x - a} \\cdot (x - a)$ for $x \\neq a$.",
          "Take limits: $\\lim_{x\\to a} [f(x) - f(a)] = f'(a) \\cdot 0 = 0 \\implies \\lim_{x\\to a} f(x) = f(a) \\;\\blacksquare$",
        ],
      },
    ],
    misconceptions: [
      {
        trap: "Thinking 'continuous means differentiable'.",
        whyItHappens: "Most elementary formulas look smooth everywhere.",
        correction: "Memorize the counterexample $f(x) = |x|$ at $x = 0$: completely unbroken (continuous), yet the left slope is $-1$ and the right slope is $+1$, so $f'(0)$ does not exist!",
      },
    ],
    workedExamples: [
      {
        title: "Finding f'(x) for √(x + 1) from the Definition",
        source: "Stewart §2.8 · SIM1002 T4 Ex 3.2",
        difficulty: "Standard",
        problem: "Find $f'(x)$ for $f(x) = \\sqrt{x + 1}$ using the limit definition, and compare the domains of $f$ and $f'$.",
        strategy: "Form the difference quotient, multiply by the radical conjugate, cancel $h$, and notice what happens at the endpoint $x = -1$.",
        steps: [
          { label: "Multiply by radical conjugate", math: "f'(x) = \\lim_{h\\to 0} \\frac{\\sqrt{x+h+1} - \\sqrt{x+1}}{h} \\cdot \\frac{\\sqrt{x+h+1} + \\sqrt{x+1}}{\\sqrt{x+h+1} + \\sqrt{x+1}}", why: "Eliminates the radicals in the numerator." },
          { label: "Simplify and cancel h", math: "= \\lim_{h\\to 0} \\frac{(x+h+1) - (x+1)}{h(\\sqrt{x+h+1} + \\sqrt{x+1})} = \\lim_{h\\to 0} \\frac{1}{\\sqrt{x+h+1} + \\sqrt{x+1}} = \\frac{1}{2\\sqrt{x+1}}", why: "Numerator reduces to $h$, cancelling the denominator $h$." },
          { label: "Compare domains", math: "D_f = [-1, \\infty), \\qquad D_{f'} = (-1, \\infty)", why: "At $x = -1$, the curve has a vertical tangent so $f'(-1)$ is undefined." },
        ],
        finalAnswer: "$f'(x) = \\frac{1}{2\\sqrt{x+1}}$ with domain $(-1, \\infty)$.",
      },
    ],
    quickChecks: [
      {
        id: "2-8-q1",
        prompt: "Which of the following functions is continuous at $x = 0$ but NOT differentiable at $x = 0$ because of a vertical tangent?",
        options: ["$f(x) = x^2$", "$f(x) = \\sqrt[3]{x}$", "$f(x) = 1/x$", "$f(x) = e^x$"],
        correctIndex: 1,
        hint: "Check $\\lim_{h\\to 0} \\frac{h^{1/3}}{h} = \\lim_{h\\to 0} h^{-2/3}$.",
        explanation: "$\\sqrt[3]{x}$ is continuous at $0$, yet its slope $h^{-2/3} \\to +\\infty$, producing a vertical tangent at $(0, 0)$.",
      },
      {
        id: "2-8-q2",
        prompt: "If $f(x)$ is strictly decreasing on $(a, b)$, where does the graph of $f'(x)$ lie on $(a, b)$?",
        options: ["Above the $x$-axis", "Below the $x$-axis", "On the $x$-axis", "It must be linear"],
        correctIndex: 1,
        hint: "Decreasing curve $\\implies$ negative tangent slopes.",
        explanation: "Negative slopes mean $f'(x) < 0$, so the graph of $f'$ lies below the $x$-axis.",
      },
    ],
    keyTakeaways: [
      "$f'(x)$ is a function whose height at every $x$ equals the tangent slope of $f$ at $x$.",
      "Differentiable $\\implies$ Continuous, never the reverse! Look for corners, cusps, discontinuities, and vertical tangents.",
    ],
  },
];
