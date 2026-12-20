import type { TopicLesson } from "../types";

export const CH1_TOPICS: TopicLesson[] = [
  {
    slug: "1-1-functions-domain-range",
    number: "1.1",
    title: "Functions, Domain, Range & Piecewise Graphs",
    shortTitle: "Functions, Domain & Range",
    chapterId: "ch1",
    stewartRef: "Stewart §1.1 (pp. 10–22)",
    lectureRef: "SIM1002 Week 1",
    tutorialRef: "Tutorial 1 (Ex 1.1)",
    estimatedMinutes: 18,
    summary:
      "Understand functions as deterministic input-output machines, project shadows onto axes to read domain and range visually, master the Vertical Line Test, and decode piecewise, absolute-value, and floor/ceiling functions.",
    prerequisites: ["Real number line ℝ", "Interval notation", "Basic algebra & inequalities"],
    hook: {
      question: "Why does every equation on a graph NOT count as a function — and how can you see domain and range in two seconds?",
      story:
        "Think of a function as a reliable vending machine: press one button (an input $x$), and you must receive **exactly one** snack (output $f(x)$). Two different buttons can dispense the same drink, but pressing button $x=2$ cannot randomly hand you two different items at once. Geometrically, if you shine a flashlight straight down onto the $x$-axis, the shadow of the curve is its **domain**; shine a flashlight sideways onto the $y$-axis, and the shadow is its **range**.",
    },
    visuals: [
      {
        kind: "function-domain-piecewise",
        title: "Domain Shadow, Range Shadow & The Vertical Line Test",
        caption:
          "Watch the yellow scanner sweep across the x-axis. For f(x) = √(9 - x²), the green bar on the x-axis shows every valid input [-3, 3] and the gold bar on the y-axis shows every reachable output [0, 3]. Switch presets to inspect piecewise jumps and why a full circle fails the Vertical Line Test.",
        tryPrompts: [
          "Watch the yellow vertical line on √(9 - x²): outside [-3, 3] there is no curve because you cannot take a real square root of a negative number.",
          "Switch to 'Piecewise Jump': notice the solid dot at (1, 2.5) vs. the hollow dot at (1, 1) — only one branch owns x = 1 so it still passes the Vertical Line Test.",
          "Switch to 'x² + y² = 9': see two yellow dots appear at once for a single x, proving a full circle is a relation, not a single function y = f(x).",
        ],
      },
    ],
    blocks: [
      {
        type: "definition",
        title: "Function, Domain, and Range",
        source: "Stewart §1.1 · SIM1002 W1",
        body: "A **function** $f$ is a rule that assigns to each element $x$ in a set $D$ **exactly one** element, called $f(x)$, in a set $E$. The set $D$ of all allowed inputs is the **domain**, and the set of all actual outputs $\\{f(x) : x \\in D\\}$ is the **range**.",
        formula: "f : D \\to E, \\qquad \\text{Range}(f) = \\{f(x) \\mid x \\in D\\}",
        note: "When a function is given by an algebraic formula without a stated domain, we use the **natural domain**: all real numbers $x \\in \\mathbb{R}$ for which the formula produces a real number.",
      },
      {
        type: "prose",
        heading: "The Four Ways to Represent a Function (Stewart's Rule of Four)",
        paragraphs: [
          "Stewart emphasizes that real mastery means translating effortlessly between four representations of the same relationship: **Verbally** (in words, such as 'the distance a rock falls is proportional to time squared'), **Numerically** (a table of measured inputs and outputs), **Visually** (a graph in the $xy$-plane), and **Algebraically** (an explicit formula like $y = 4.9t^2$).",
          "When finding a **natural domain** algebraically, only three real-number danger zones exist in Calculus I: (1) **Division by zero** (any denominator must satisfy $q(x) \\neq 0$), (2) **Even roots of negatives** (inside $\\sqrt{\\cdot}$ or $\\sqrt[4]{\\cdot}$, the expression must be $\\ge 0$), and (3) **Logarithms of non-positives** (inside $\\ln(\\cdot)$, the argument must be strictly $> 0$).",
        ],
      },
      {
        type: "intuition",
        title: "Piecewise, Absolute Value, and Floor/Ceiling Functions",
        body: "Real-world rules change behavior across thresholds (tax brackets, shipping fees, digital rounding). A **piecewise function** glues different formulas onto separate intervals. The most famous piecewise function is the **absolute value** $|x|$, which equals $x$ when $x \\ge 0$ and $-x$ when $x < 0$. Similarly, the **floor** $\\lfloor x \\rfloor$ rounds down to the greatest integer $\\le x$, while the **ceiling** $\\lceil x \\rceil$ rounds up to the least integer $\\ge x$. Notice that $\\lfloor x \\rfloor = \\lceil x \\rceil$ **if and only if $x$ is an integer**!",
      },
      {
        type: "theorem",
        title: "The Vertical Line Test & Symmetry (Even vs. Odd)",
        source: "Stewart §1.1",
        statement:
          "A curve in the $xy$-plane is the graph of a function of $x$ if and only if no vertical line intersects the curve more than once. Furthermore, a function is **even** if $f(-x) = f(x)$ (mirror symmetry across the $y$-axis) and **odd** if $f(-x) = -f(x)$ ($180^\\circ$ rotational symmetry about the origin).",
        formula: "\\text{Even: } f(-x) = f(x) \\qquad \\text{Odd: } f(-x) = -f(x)",
      },
      {
        type: "callout",
        tone: "exam",
        title: "SIM1002 Domain Checklist for Radicals in Denominators",
        body: "If a square root appears in a **numerator** like $\\sqrt{x-3}$, we require $x - 3 \\ge 0$. If it sits in a **denominator** like $\\frac{1}{\\sqrt{x-3}}$, the inequality becomes strict: $x - 3 > 0$, because zero would cause division by zero!",
      },
    ],
    misconceptions: [
      {
        trap: "Thinking $\\sqrt{x^2} = x$ for every real number $x$.",
        whyItHappens: "People cancel the square and square root mechanically without checking negative inputs.",
        correction: "$\\sqrt{x^2} = |x|$. For example, if $x = -3$, then $\\sqrt{(-3)^2} = \\sqrt{9} = +3 = |-3|$, NOT $-3$.",
      },
      {
        trap: "Assuming a function is neither even nor odd only when it has mixed powers, or forgetting to test $f(-x)$ algebraically.",
        whyItHappens: "Products and quotients of odd functions can become even! For instance, $x \\cdot \\sin(x)$ is $(\\text{odd})(\\text{odd}) = \\text{even}$.",
        correction: "Always substitute $-x$ into the formula and simplify: if $f(-x)$ matches $f(x)$, it is even; if it equals $-f(x)$, it is odd.",
      },
    ],
    workedExamples: [
      {
        title: "Finding Domain and Range with a Square Root",
        source: "SIM1002 Tutorial 1 · Ex 1.1 Q1(b) & Q3",
        difficulty: "Foundation",
        problem: "Find (a) the domain of $g(x) = \\sqrt{x^2 - 3x}$ and (b) the range of $y = 2 + \\sqrt{9 - x^2}$.",
        strategy: "Enforce non-negative radicands using sign analysis for (a), and bound the square root from its minimum and maximum values for (b).",
        steps: [
          {
            label: "Set up the domain inequality for g(x)",
            math: "x^2 - 3x \\ge 0 \\implies x(x - 3) \\ge 0",
            why: "A real square root requires the expression inside to be zero or positive.",
          },
          {
            label: "Test intervals around roots x = 0 and x = 3",
            math: "\\text{For } x \\le 0: (-)(-) \\ge 0 \\quad | \\quad 0 < x < 3: (+)(-) < 0 \\quad | \\quad x \\ge 3: (+)(+) \\ge 0",
            why: "A product of two factors is non-negative when both have the same sign.",
          },
          {
            label: "Bound the radical for the range of y = 2 + √(9 - x²)",
            math: "0 \\le 9 - x^2 \\le 9 \\implies 0 \\le \\sqrt{9 - x^2} \\le 3",
            why: "Since $x^2 \\ge 0$, subtracting $x^2$ from $9$ gives at most $9$ (when $x=0$) and at least $0$ (when $x=\\pm 3$).",
          },
          {
            label: "Add 2 to every part of the inequality",
            math: "2 \\le 2 + \\sqrt{9 - x^2} \\le 5",
            why: "Adding a constant shifts the entire range vertically up by $2$.",
          },
        ],
        finalAnswer: "(a) Domain: $(-\\infty, 0] \\cup [3, \\infty)$; (b) Range: $[2, 5]$.",
      },
      {
        title: "Testing Even, Odd, or Neither Symmetry",
        source: "SIM1002 Tutorial 1 · Ex 1.1 Q8",
        difficulty: "Standard",
        problem: "Determine whether $g(x) = \\frac{x}{x^2 - 1}$ and $h(x) = 1 + \\cos x$ are even, odd, or neither.",
        strategy: "Replace every $x$ with $-x$ and compare the simplified expression with the original.",
        steps: [
          {
            label: "Evaluate g(-x)",
            math: "g(-x) = \\frac{-x}{(-x)^2 - 1} = \\frac{-x}{x^2 - 1} = -\\frac{x}{x^2 - 1} = -g(x)",
            why: "Squaring removes the minus sign in the denominator, leaving one negative sign overall.",
          },
          {
            label: "Evaluate h(-x)",
            math: "h(-x) = 1 + \\cos(-x) = 1 + \\cos x = h(x)",
            why: "Cosine is an even function ($\\cos(-x) = \\cos x$), and constants are even.",
          },
        ],
        finalAnswer: "$g(x)$ is **odd**; $h(x)$ is **even**.",
      },
    ],
    quickChecks: [
      {
        id: "1-1-q1",
        prompt: "What is the natural domain of $f(x) = \\frac{1}{\\sqrt{4 - x}}$?",
        options: ["$(-\\infty, 4]$", "$(-\\infty, 4)$", "$(4, \\infty)$", "$[4, \\infty)$"],
        correctIndex: 1,
        hint: "Because the square root is in the denominator, $4 - x$ cannot even equal $0$.",
        explanation: "We need $4 - x > 0 \\implies x < 4$, which in interval notation is $(-\\infty, 4)$.",
      },
      {
        id: "1-1-q2",
        prompt: "Which real numbers $x$ satisfy $\\lfloor x \\rfloor = \\lceil x \\rceil$?",
        options: ["Only $x = 0$", "All real numbers $x \\in \\mathbb{R}$", "All integers $x \\in \\mathbb{Z}$", "Only positive integers"],
        correctIndex: 2,
        hint: "Try $x = 2.3$ versus $x = 2$ and $x = -4$.",
        explanation: "If $x$ is not an integer, $\\lfloor x \\rfloor < x < \\lceil x \\rceil$. Equality holds if and only if $x \\in \\mathbb{Z}$.",
      },
      {
        id: "1-1-q3",
        prompt: "If $f(x)$ is odd and $g(x)$ is odd, what is the symmetry of their product $h(x) = f(x)g(x)$?",
        options: ["Odd", "Even", "Always neither", "Depends on the functions"],
        correctIndex: 1,
        hint: "Compute $h(-x) = f(-x)g(-x)$.",
        explanation: "$h(-x) = (-f(x))(-g(x)) = +f(x)g(x) = h(x)$, so the product of two odd functions is always **even**.",
      },
    ],
    keyTakeaways: [
      "A function assigns **exactly one** output $f(x)$ to each input $x$ in its domain (Vertical Line Test).",
      "Domain is the horizontal shadow on the $x$-axis; Range is the vertical shadow on the $y$-axis.",
      "Watch the 3 natural domain restrictions: no dividing by $0$, no even roots of negatives, no logs of $\\le 0$.",
      "Test symmetry algebraically via $f(-x)$: $+f(x)$ means even, $-f(x)$ means odd.",
    ],
  },

  {
    slug: "1-2-essential-functions-and-trig",
    number: "1.2",
    title: "Essential Functions & Trigonometric Foundations",
    shortTitle: "Essential & Trig Functions",
    chapterId: "ch1",
    stewartRef: "Stewart §1.2 & Appendix D (pp. 23–35)",
    lectureRef: "SIM1002 Week 1–2",
    tutorialRef: "Tutorial 1 (Ex 1.3)",
    estimatedMinutes: 20,
    summary:
      "Build fluency with Stewart's catalog of essential functions — linear, polynomial, power, rational, algebraic, and trigonometric — and understand radians and sine/cosine directly from circular motion.",
    prerequisites: ["1.1 Functions, Domain & Range", "Pythagorean Theorem"],
    hook: {
      question: "Why does Calculus insist on radians instead of degrees — and where do sine and cosine waves actually come from?",
      story:
        "Picture a glowing point walking around a circle of radius $1$ at steady speed. The distance it walks along the rim is the angle $\\theta$ in **radians**. At every instant, its **height** is $\\sin\\theta$ and its **horizontal position** is $\\cos\\theta$. Unroll that circular motion across time and the familiar smooth waves appear automatically — and because arc length equals $\\theta$ (with no arbitrary $360/2\\pi$ scaling factor), the slope of $\\sin\\theta$ at $0$ is cleanly $1$ instead of $\\pi/180$!",
    },
    visuals: [
      {
        kind: "trig-unit-circle",
        title: "Unit Circle Motion Unrolling into Sine & Cosine Waves",
        caption:
          "Watch the yellow point trace the unit circle on the left. The green vertical height directly draws y = sin(θ) on the right, while the purple horizontal shadow draws y = cos(θ). Notice they are identical waves shifted by π/2 radians.",
        tryPrompts: [
          "Pause when θ ≈ π/2 (0.50π): notice sin(θ) hits its peak +1 precisely where cos(θ) crosses 0.",
          "Watch the quarter-turn symmetry: whenever the point is in Quadrant III (π to 3π/2), both green (sin) and purple (cos) are negative.",
          "Notice that one complete lap around the circle (circumference 2π) produces exactly one period of both waves.",
        ],
      },
    ],
    blocks: [
      {
        type: "prose",
        heading: "Stewart's Catalog of Building-Block Functions",
        paragraphs: [
          "Nearly every function you differentiate or integrate in Calculus I is built from a small toolkit of elementary families. Recognizing a function's family immediately tells you its end behavior, smoothness, and likely domain traps.",
          "**Polynomials** $P(x) = a_n x^n + \\dots + a_1 x + a_0$ have domain $(-\\infty, \\infty)$ and are infinitely smooth with no corners or breaks. **Power functions** $x^a$ behave dramatically differently depending on $a$: $x^n$ (positive integer), $x^{1/n} = \\sqrt[n]{x}$ (roots), and $x^{-1} = 1/x$ (hyperbola with asymptotes). **Rational functions** $P(x)/Q(x)$ are ratios of polynomials and are defined everywhere except where $Q(x) = 0$.",
        ],
      },
      {
        type: "formula-grid",
        heading: "Core Trigonometric Identities Needed Throughout Calculus",
        items: [
          {
            name: "Pythagorean Identity",
            formula: "\\sin^2\\theta + \\cos^2\\theta = 1",
            meaning: "Every point $(\\cos\\theta, \\sin\\theta)$ lies on the unit circle $x^2 + y^2 = 1$.",
          },
          {
            name: "Secant / Tangent Form",
            formula: "1 + \\tan^2\\theta = \\sec^2\\theta",
            meaning: "Divide the Pythagorean identity by $\\cos^2\\theta$; crucial for trig derivatives & integrals.",
          },
          {
            name: "Addition Formulas",
            formula: "\\sin(A\\pm B) = \\sin A\\cos B \\pm \\cos A\\sin B",
            meaning: "The exact algebraic engine used to prove $\\frac{d}{dx}\\sin x = \\cos x$.",
          },
          {
            name: "Half-Angle / Power Reduction",
            formula: "\\cos^2\\theta = \\frac{1 + \\cos 2\\theta}{2}, \\quad \\sin^2\\theta = \\frac{1 - \\cos 2\\theta}{2}",
            meaning: "Turns squared trig functions into easy-to-integrate first powers.",
          },
        ],
      },
      {
        type: "definition",
        title: "Radian Measure & Periodicity",
        source: "SIM1002 Week 2 · Stewart Appendix D",
        body: "An angle of $\\theta$ **radians** subtends an arc of length $s = r\\theta$ on a circle of radius $r$. A function $f$ is **periodic** with period $p > 0$ if $f(x + p) = f(x)$ for all $x$ in its domain.",
        formula: "180^\\circ = \\pi \\text{ rad}, \\qquad \\sin(x + 2\\pi) = \\sin x, \\qquad \\tan(x + \\pi) = \\tan x",
      },
      {
        type: "callout",
        tone: "tip",
        title: "Why $\\tan x$ Has Period $\\pi$ (Not $2\\pi$)",
        body: "Rotating halfway around the unit circle (by $+\\pi$) negates both $\\sin x$ and $\\cos x$. Their ratio $\\frac{-\\sin x}{-\\cos x} = \\frac{\\sin x}{\\cos x}$ stays unchanged! And $\\tan x$ has vertical asymptotes wherever $\\cos x = 0$, i.e. $x = \\frac{\\pi}{2} + k\\pi$.",
      },
    ],
    misconceptions: [
      {
        trap: "Using a calculator in Degree mode when evaluating Calculus limits or derivatives.",
        whyItHappens: "Geometry classes use degrees, so students forget to switch modes.",
        correction: "In Calculus, **every** trig formula ($\\lim_{x\\to 0} \\frac{\\sin x}{x} = 1$, $(\\sin x)' = \\cos x$) is ONLY true in **radians**.",
      },
      {
        trap: "Confusing $\\sin^{-1}(x)$ (inverse sine, $\\arcsin x$) with $(\\sin x)^{-1} = \\frac{1}{\\sin x} = \\csc x$.",
        whyItHappens: "Exponent notation $-1$ means reciprocal for numbers, but inverse function for function names.",
        correction: "Remember: $\\sin^{-1}(x)$ asks 'which angle has sine equal to $x$?', whereas $\\csc(x) = \\frac{1}{\\sin x}$ is the reciprocal.",
      },
    ],
    workedExamples: [
      {
        title: "Evaluating Exact Trig Values & Solving a Trig Equation",
        source: "SIM1002 Week 2 · Tutorial 1 Ex 1.3",
        difficulty: "Standard",
        problem: "Find all solutions in $[0, 2\\pi)$ to $2\\cos^2 x - \\cos x - 1 = 0$, and express $f(x) = 3\\sin(2x - \\pi)$'s amplitude and period.",
        strategy: "Treat $\\cos x$ as a quadratic variable $u = \\cos x$, factor cleanly, then read angles off the unit circle.",
        steps: [
          {
            label: "Substitute u = cos x and factor the quadratic",
            math: "2u^2 - u - 1 = (2u + 1)(u - 1) = 0",
            why: "Turning a trig equation into a polynomial in $u$ exposes its algebraic structure immediately.",
          },
          {
            label: "Solve each factor for cos x",
            math: "\\cos x = -\\frac{1}{2} \\quad \\text{or} \\quad \\cos x = 1",
            why: "By the Zero Product Property, either factor can vanish.",
          },
          {
            label: "Read exact radian angles in [0, 2π)",
            math: "\\cos x = 1 \\implies x = 0; \\qquad \\cos x = -\\frac{1}{2} \\implies x = \\frac{2\\pi}{3}, \\frac{4\\pi}{3}",
            why: "Cosine is negative in Quadrants II and III with reference angle $\\pi/3$.",
          },
          {
            label: "Extract amplitude and period of 3 sin(2x - π)",
            math: "\\text{Amplitude } A = |3| = 3, \\qquad \\text{Period } T = \\frac{2\\pi}{|B|} = \\frac{2\\pi}{2} = \\pi",
            why: "Multiplying $x$ by $2$ makes the angle sweep twice as fast, halving the period.",
          },
        ],
        finalAnswer: "Solutions: $x = 0, \\frac{2\\pi}{3}, \\frac{4\\pi}{3}$. Amplitude $= 3$, Period $= \\pi$.",
      },
    ],
    quickChecks: [
      {
        id: "1-2-q1",
        prompt: "What is the period of $f(x) = 5\\cos(3x) - 2$?",
        options: ["$2\\pi$", "$\\frac{2\\pi}{3}$", "$6\\pi$", "$\\frac{\\pi}{3}$"],
        correctIndex: 1,
        hint: "Divide the standard cosine period $2\\pi$ by the frequency multiplier $3$.",
        explanation: "For $A\\cos(Bx) + D$, the period is $\\frac{2\\pi}{|B|} = \\frac{2\\pi}{3}$.",
      },
      {
        id: "1-2-q2",
        prompt: "Which identity is directly obtained by dividing $\\sin^2 x + \\cos^2 x = 1$ by $\\sin^2 x$?",
        options: ["$1 + \\tan^2 x = \\sec^2 x$", "$1 + \\cot^2 x = \\csc^2 x$", "$\\cos 2x = 1 - 2\\sin^2 x$", "$\\sin 2x = 2\\sin x\\cos x$"],
        correctIndex: 1,
        hint: "Recall $\\frac{\\cos x}{\\sin x} = \\cot x$ and $\\frac{1}{\\sin x} = \\csc x$.",
        explanation: "$\\frac{\\sin^2 x}{\\sin^2 x} + \\frac{\\cos^2 x}{\\sin^2 x} = \\frac{1}{\\sin^2 x} \\implies 1 + \\cot^2 x = \\csc^2 x$.",
      },
      {
        id: "1-2-q3",
        prompt: "What is the domain of $f(x) = \\frac{x+1}{x^2 - 4}$?",
        options: ["All real numbers", "$x \\neq 2$", "$x \\neq -2$ and $x \\neq 2$", "$x > 2$"],
        correctIndex: 2,
        hint: "Factor the denominator $x^2 - 4$.",
        explanation: "$x^2 - 4 = (x-2)(x+2) = 0$ at $x = \\pm 2$, so both values are excluded.",
      },
    ],
    keyTakeaways: [
      "Always work in **radians** throughout Calculus so arc length equals angle ($s = r\\theta$).",
      "$(\\cos\\theta, \\sin\\theta)$ are literally the $(x, y)$ coordinates on the unit circle.",
      "Memorize the Pythagorean identities and double/half-angle identities — they reappear constantly in derivatives and integrals.",
    ],
  },

  {
    slug: "1-3-transformations-and-composition",
    number: "1.3",
    title: "Transformations, Scaling & Function Composition",
    shortTitle: "Transformations & Composition",
    chapterId: "ch1",
    stewartRef: "Stewart §1.3 (pp. 36–44)",
    lectureRef: "SIM1002 Week 2 (§1.2)",
    tutorialRef: "Tutorial 1 (Ex 1.2)",
    estimatedMinutes: 19,
    summary:
      "See why horizontal transformations behave 'backwards' from vertical ones, master shifting, stretching, and reflecting graphs, and combine functions through arithmetic and composition f(g(x)).",
    prerequisites: ["1.1 Functions, Domain & Range"],
    hook: {
      question: "Why does replacing $x$ with $x - 2$ shift a graph to the RIGHT instead of the left, and why does $f(2x)$ SQUASH the graph horizontally?",
      story:
        "Imagine $f$ is a movie playing over time $x$. If you watch $f(x - 2)$, at $x = 2$ you are only seeing the frame from $t = 0$ — everything happens **2 seconds later**, which shifts the whole picture **right**! And if you watch $f(2x)$, you pressed **2× fast-forward**: the entire movie finishes in half the horizontal space, so the graph compresses by a factor of $2$!",
    },
    visuals: [
      {
        kind: "function-transformations",
        title: "Live Morphing: y = a · sin(b(x - h)) + k",
        caption:
          "Compare the dashed base wave sin(x) against the luminous blue transformed curve. Drag a, b, h, and k to feel how outside operations (a, k) reshape the vertical output while inside operations (b, h) warp the horizontal input clock.",
        tryPrompts: [
          "Slide h from 0 to +2.0: watch the yellow anchor move RIGHT by 2 even though the formula says (x - 2).",
          "Increase b from 1.0 to 2.5: notice the wave compresses horizontally like pressing fast-forward.",
          "Slide a negative (e.g. a = -1.5): the curve flips upside-down across the x-axis AND stretches vertically.",
        ],
      },
    ],
    blocks: [
      {
        type: "formula-grid",
        heading: "Complete Graph Transformation Table",
        items: [
          { name: "Vertical Shift", formula: "y = f(x) + k", meaning: "Moves graph UP by $k$ (if $k>0$) or DOWN (if $k<0$)." },
          { name: "Horizontal Shift", formula: "y = f(x - h)", meaning: "Moves graph RIGHT by $h$ (if $h>0$) or LEFT (if $h<0$)." },
          { name: "Vertical Stretch / Flip", formula: "y = a\\,f(x)", meaning: "Scales heights by $|a|$; if $a < 0$, reflects across the $x$-axis." },
          { name: "Horizontal Scale / Flip", formula: "y = f(bx)", meaning: "Compresses horizontally by factor $|b|$ (divides $x$-coords by $b$); if $b<0$, reflects across $y$-axis." },
        ],
      },
      {
        type: "definition",
        title: "Algebraic Combinations & Composition of Functions",
        source: "Stewart §1.3 · SIM1002 W2",
        body: "For arithmetic combinations $f+g, f-g, fg$, the domain is the intersection $D_f \\cap D_g$ (and for $f/g$, we additionally exclude points where $g(x)=0$). The **composition** $(f \\circ g)(x) = f(g(x))$ feeds the output of $g$ directly into the input of $f$.",
        formula: "(f \\circ g)(x) = f(g(x)), \\qquad D_{f\\circ g} = \\{x \\in D_g \\mid g(x) \\in D_f\\}",
        note: "Order matters! In general, $f(g(x)) \\neq g(f(x))$. Think: putting on socks then shoes is very different from shoes then socks!",
      },
      {
        type: "callout",
        tone: "warning",
        title: "Factor Out $b$ Before Reading Horizontal Shift!",
        body: "For $y = f(2x - 6)$, the horizontal shift is **NOT** $6$! Rewrite it as $f(2(x - 3))$ first: it is compressed horizontally by $2$ and shifted right by $3$.",
      },
    ],
    misconceptions: [
      {
        trap: "Finding the domain of $(f \\circ g)(x)$ ONLY from the final simplified algebra.",
        whyItHappens: "For $f(x) = x^2$ and $g(x) = \\sqrt{x}$, the simplified formula $(f \\circ g)(x) = (\\sqrt{x})^2 = x$ looks defined for negative $x$.",
        correction: "An input $x$ must FIRST survive the inner function $g$! Since $g(x)=\\sqrt{x}$ rejects $x < 0$, the domain of $f(g(x))$ is still $[0, \\infty)$, NOT $\\mathbb{R}$.",
      },
    ],
    workedExamples: [
      {
        title: "Combining Functions and Intersecting Domains",
        source: "SIM1002 Week 2 · Example 1",
        difficulty: "Foundation",
        problem: "Let $f(x) = \\sqrt{x}$ and $g(x) = \\sqrt{1 - x}$. Find the domains of $f + g$, $f/g$, and $g/f$.",
        strategy: "Find each individual domain first, intersect them, then check for zero denominators.",
        steps: [
          { label: "Find individual domains", math: "D_f = [0, \\infty), \\qquad D_g = (-\\infty, 1]", why: "We require $x \\ge 0$ for $f$ and $1 - x \\ge 0 \\implies x \\le 1$ for $g$." },
          { label: "Intersect the domains for f + g", math: "D_{f+g} = D_f \\cap D_g = [0, 1]", why: "Both functions must produce valid real numbers simultaneously." },
          { label: "Exclude zeros of denominator for f/g and g/f", math: "D_{f/g} = [0, 1) \\quad (g(1)=0), \\qquad D_{g/f} = (0, 1] \\quad (f(0)=0)", why: "Quotients inherit $D_f \\cap D_g$ minus any point where the bottom equals zero." },
        ],
        finalAnswer: "$D_{f+g} = [0, 1]$, $D_{f/g} = [0, 1)$, $D_{g/f} = (0, 1]$.",
      },
      {
        title: "Decomposing a Composite Function (Chain Rule Prep!)",
        source: "Stewart §1.3 · SIM1002 T1 Ex 1.2",
        difficulty: "Standard",
        problem: "Express $H(x) = \\sqrt[3]{\\sin^2(x) + 1}$ as a composition of three simpler functions $f(g(h(x)))$.",
        strategy: "Peel the function like an onion from innermost operation on $x$ to outermost operation.",
        steps: [
          { label: "Identify innermost step", math: "h(x) = \\sin x", why: "The very first thing done to $x$ is taking its sine." },
          { label: "Identify middle step", math: "g(u) = u^2 + 1", why: "Next we square that result and add $1$." },
          { label: "Identify outermost step", math: "f(v) = \\sqrt[3]{v} = v^{1/3}", why: "Finally we take the cube root of the entire quantity." },
        ],
        finalAnswer: "$H(x) = (f \\circ g \\circ h)(x)$ with $h(x) = \\sin x$, $g(u) = u^2 + 1$, $f(v) = v^{1/3}$.",
      },
    ],
    quickChecks: [
      {
        id: "1-3-q1",
        prompt: "Starting from $y = x^2$, what equation represents shifting **left 4** and **up 3**?",
        options: ["$y = (x - 4)^2 + 3$", "$y = (x + 4)^2 + 3$", "$y = (x + 3)^2 - 4$", "$y = 4x^2 + 3$"],
        correctIndex: 1,
        hint: "Horizontal shift left by $4$ means $h = -4$, so $x - (-4) = x + 4$.",
        explanation: "Replacing $x$ by $x + 4$ shifts left 4 units, and adding $3$ outside shifts up 3 units.",
      },
      {
        id: "1-3-q2",
        prompt: "If $f(x) = \\frac{1}{x}$ and $g(x) = x - 2$, what is the domain of $(f \\circ g)(x)$?",
        options: ["$x \\neq 0$", "$x \\neq 2$", "$x \\neq 0$ and $x \\neq 2$", "All real numbers"],
        correctIndex: 1,
        hint: "Compute $f(g(x)) = \\frac{1}{x - 2}$.",
        explanation: "$g(x)$ is defined for all $x$, and $f(g(x))$ requires $g(x) \\neq 0 \\implies x - 2 \\neq 0 \\implies x \\neq 2$.",
      },
      {
        id: "1-3-q3",
        prompt: "How does $y = \\sqrt{4 - x^2}$ change when compressed vertically by a factor of $3$?",
        options: ["$y = 3\\sqrt{4 - x^2}$", "$y = \\frac{1}{3}\\sqrt{4 - x^2}$", "$y = \\sqrt{4 - 9x^2}$", "$y = \\sqrt{4 - x^2/9}$"],
        correctIndex: 1,
        hint: "Vertical compression multiplies the outside $y$-output by $1/3$.",
        explanation: "Multiplying outside by $\\frac{1}{3}$ scales every height to one-third of its original value.",
      },
    ],
    keyTakeaways: [
      "Outside changes ($a f(x) + k$) act intuitively on $y$; inside changes ($f(b(x-h))$) act inversely on $x$.",
      "Always check the inner function's domain BEFORE simplifying a composite function $f(g(x))$.",
      "Spotting inner vs. outer layers in $f(g(x))$ is the exact skill that unlocks the Chain Rule in Chapter 3.",
    ],
  },

  {
    slug: "1-4-exponential-functions",
    number: "1.4",
    title: "Exponential Functions & Discovering Euler's Number e",
    shortTitle: "Exponentials & Euler's e",
    chapterId: "ch1",
    stewartRef: "Stewart §1.4 (pp. 45–54)",
    lectureRef: "Stewart Early Transcendentals",
    tutorialRef: "Tutorial 11 (Ex 7.3)",
    estimatedMinutes: 16,
    summary:
      "Contrast power functions x^a with exponential functions a^x, review laws of exponents, and discover geometrically why Euler's number e ≈ 2.71828 is the unique natural base of Calculus.",
    prerequisites: ["1.1 Functions, Domain & Range", "1.3 Transformations"],
    hook: {
      question: "Out of all infinitely many exponential bases $2^x, 3^x, 10^x$, why is everyone in math and science obsessed with the bizarre irrational number $e = 2.7182818\\dots$?",
      story:
        "Every exponential curve $y = a^x$ crosses the $y$-axis at $(0, 1)$. For $2^x$, the slope at that crossing is about $0.69$ (too shallow). For $3^x$, the slope is about $1.10$ (too steep). Somewhere between $2$ and $3$, there MUST be one magic base whose tangent line at $(0,1)$ has slope **exactly $1$**! That magic base is $e$ — and because its starting slope is $1$, $e^x$ becomes the only non-zero function in the universe that is **equal to its own derivative**!",
    },
    visuals: [
      {
        kind: "exponential-euler-e",
        title: "Discovering Euler's e via the Tangent Slope at (0, 1)",
        caption:
          "Watch the exponential curve aˣ tilt as the base a varies between 1.5 and 3.5. Compare the bright yellow tangent line at (0, 1) against the green dashed slope-1 reference line y = x + 1. They align perfectly at a = e ≈ 2.7183.",
        tryPrompts: [
          "Pause the animation and click 'Snap to e': notice the yellow tangent line locks onto y = x + 1 with slope exactly 1.0000.",
          "Drag a down to 2.0: see how 2ˣ sits flatter than slope 1 (slope ≈ 0.693 = ln 2).",
          "Drag a up to 3.5: see how 3.5ˣ climbs steeper than slope 1 (slope ≈ 1.253 = ln 3.5).",
        ],
      },
    ],
    blocks: [
      {
        type: "definition",
        title: "Exponential Function & The Natural Base e",
        source: "Stewart §1.4",
        body: "An **exponential function** has the form $f(x) = a^x$ where the base $a > 0$ is a constant and the variable $x$ is in the exponent. Its domain is $(-\\infty, \\infty)$ and its range (for $a \\neq 1$) is $(0, \\infty)$. The **natural exponential base** $e$ is the unique number such that the tangent line to $y = e^x$ at $(0, 1)$ has slope $1$:",
        formula: "\\lim_{h \\to 0} \\frac{e^h - 1}{h} = 1, \\qquad e = \\lim_{n \\to \\infty} \\left(1 + \\frac{1}{n}\\right)^n \\approx 2.718281828\\dots",
      },
      {
        type: "formula-grid",
        heading: "Laws of Exponents (For Any $a, b > 0$ and $x, y \\in \\mathbb{R}$)",
        items: [
          { name: "Product to Sum", formula: "a^{x+y} = a^x a^y", meaning: "Multiplying same bases adds exponents — converts multiplication to addition." },
          { name: "Quotient to Difference", formula: "a^{x-y} = \\frac{a^x}{a^y}", meaning: "Dividing same bases subtracts exponents; $a^{-x} = 1/a^x$." },
          { name: "Power of a Power", formula: "(a^x)^y = a^{xy}", meaning: "Nested exponents multiply (careful: not $a^{(x^y)}$!)." },
          { name: "Growth vs. Decay", formula: "a > 1 \\text{ grows}, \\quad 0 < a < 1 \\text{ decays}", meaning: "Note that $e^{-x} = (1/e)^x$ decays smoothly to $0$ as $x \\to \\infty$." },
        ],
      },
      {
        type: "intuition",
        title: "Why Exponentials Always Beat Polynomials",
        body: "Compare $x^2$ and $2^x$. Every time $x$ increases by $+1$, $2^x$ **doubles**. Even $x^{100}$ eventually loses to $1.01^x$ for sufficiently large $x$, because multiplicative compounding always overwhelms polynomial power growth!",
      },
    ],
    misconceptions: [
      {
        trap: "Applying the Power Rule to $2^x$ and writing $\\frac{d}{dx}(2^x) = x \\cdot 2^{x-1}$.",
        whyItHappens: "Visually confusing $x^a$ (variable base, constant exponent) with $a^x$ (constant base, variable exponent).",
        correction: "$x^2$ is a power function; $2^x$ is an **exponential** function! Their derivatives follow completely different rules (Chapter 3).",
      },
      {
        trap: "Thinking $e^x$ can equal $0$ or a negative number.",
        whyItHappens: "Forgetting that $e^{-100} = 1/e^{100}$ is tiny, yet still strictly positive.",
        correction: "$e^u > 0$ for EVERY real number $u$. Therefore equations like $e^x = 0$ or $e^x = -3$ have **no real solutions**!",
      },
    ],
    workedExamples: [
      {
        title: "Solving Quadratic-Form Exponential Equations",
        source: "SIM1002 Tutorial 11 · Ex 7.3 Q2",
        difficulty: "Standard",
        problem: "Solve for $t$: $e^{-2t} + 6 = 5e^{-t}$.",
        strategy: "Recognize that $e^{-2t} = (e^{-t})^2$, substitute $u = e^{-t} > 0$, solve the quadratic, then take $\\ln$.",
        steps: [
          { label: "Rearrange and substitute u = e^(-t)", math: "(e^{-t})^2 - 5e^{-t} + 6 = 0 \\implies u^2 - 5u + 6 = 0", why: "By the power law, $e^{-2t} = (e^{-t})^2$." },
          { label: "Factor the quadratic in u", math: "(u - 2)(u - 3) = 0 \\implies u = 2 \\text{ or } u = 3", why: "Both roots are positive, so both are valid values for $e^{-t} > 0$." },
          { label: "Solve back for t using natural log", math: "e^{-t} = 2 \\implies -t = \\ln 2 \\implies t = -\\ln 2; \\qquad e^{-t} = 3 \\implies t = -\\ln 3", why: "Taking $\\ln$ undoes the exponential $e^{(\\cdot)}$." },
        ],
        finalAnswer: "$t = -\\ln 2$ or $t = -\\ln 3$ (equivalently $\\ln(1/2)$ and $\\ln(1/3)$).",
      },
    ],
    quickChecks: [
      {
        id: "1-4-q1",
        prompt: "What is the geometric property that uniquely defines Euler's number $e$?",
        options: [
          "The curve $y = e^x$ passes through $(0, 1)$",
          "The tangent line to $y = e^x$ at $(0, 1)$ has slope exactly $1$",
          "The curve $y = e^x$ is always positive",
          "$e^x$ grows faster than $x^2$",
        ],
        correctIndex: 1,
        hint: "Every $a^x$ passes through $(0, 1)$ and is positive — what makes $e$ special?",
        explanation: "Every $a^x$ has $y(0) = 1$, but only $a = e$ has tangent slope $\\ln(e) = 1$ at $(0, 1)$.",
      },
      {
        id: "1-4-q2",
        prompt: "Which of the following equals the range of $f(x) = 3 - e^{-x}$?",
        options: ["$(3, \\infty)$", "$(-\\infty, 3)$", "$(-\\infty, 3]$", "$(0, \\infty)$"],
        correctIndex: 1,
        hint: "Since $e^{-x} > 0$, what can $-e^{-x}$ be?",
        explanation: "$e^{-x} \\in (0, \\infty) \\implies -e^{-x} \\in (-\\infty, 0) \\implies 3 - e^{-x} \\in (-\\infty, 3)$.",
      },
      {
        id: "1-4-q3",
        prompt: "Solve $e^{x^2} \\cdot e^{2x+1} = e^t$ for $t$ in terms of $x$.",
        options: ["$t = x^2(2x+1)$", "$t = (x+1)^2$", "$t = x^2 - 2x - 1$", "$t = 2x^3 + 1$"],
        correctIndex: 1,
        hint: "Add exponents on the left-hand side, then factor.",
        explanation: "$e^{x^2 + 2x + 1} = e^t \\implies t = x^2 + 2x + 1 = (x + 1)^2$.",
      },
    ],
    keyTakeaways: [
      "$e \\approx 2.71828$ is the unique base where the slope of $y = e^x$ at $(0,1)$ equals $1$.",
      "Always verify $e^u > 0$ when solving equations or analyzing signs in Calculus.",
      "Stewart introduces $e^x$ and $\\ln x$ in Chapter 1 ('Early Transcendentals') so we can use them throughout Limits, Derivatives, and Integrals.",
    ],
  },

  {
    slug: "1-5-inverses-and-logarithms",
    number: "1.5",
    title: "Inverse Functions, One-to-One & Natural Logarithms",
    shortTitle: "Inverses & Logarithms",
    chapterId: "ch1",
    stewartRef: "Stewart §1.5 (pp. 55–67)",
    lectureRef: "Stewart Early Transcendentals",
    tutorialRef: "Tutorial 11 (Ex 7.2)",
    estimatedMinutes: 20,
    summary:
      "Master one-to-one functions and the Horizontal Line Test, reflect curves across y = x to build inverses, wield natural logarithms ln(x) fluently, and understand restricted-domain inverse trig functions.",
    prerequisites: ["1.1 Functions, Domain & Range", "1.4 Exponential Functions"],
    hook: {
      question: "Why can you 'undo' $e^x$ everywhere, yet you have to chop $x^2$ and $\\sin x$ in pieces before defining $\\sqrt{x}$ and $\\arcsin x$?",
      story:
        "Running a function backwards swaps inputs and outputs — geometrically, it folds the coordinate plane diagonally across the mirror line $y = x$. If two different inputs landed on the same height (like $(-2)^2 = 4$ and $(+2)^2 = 4$), then trying to undo $4$ is ambiguous: should it return $+2$ or $-2$? Only a **one-to-one** function (passing the Horizontal Line Test) can be reversed cleanly without ambiguity!",
    },
    visuals: [
      {
        kind: "inverse-reflection",
        title: "Mirror Reflection Across y = x: Swapping (a, b) ↔ (b, a)",
        caption:
          "Watch every point (a, b) on the blue curve f(x) reflect symmetrically across the gold diagonal y = x into the green point (b, a) on f⁻¹(x). Notice how domain and range swap roles completely!",
        tryPrompts: [
          "On eˣ ↔ ln(x), observe how eˣ has horizontal asymptote y = 0, so its mirror ln(x) automatically has vertical asymptote x = 0!",
          "Switch to 'x² (x≥0) ↔ √x': we had to delete the left half x < 0 so that the curve stays one-to-one.",
          "Notice that wherever f(x) is very steep, its inverse f⁻¹(x) is very flat — a preview of the Inverse Derivative Formula!",
        ],
      },
    ],
    blocks: [
      {
        type: "definition",
        title: "One-to-One Function & Inverse Function",
        source: "Stewart §1.5",
        body: "A function $f$ is **one-to-one** (injective) if it never takes on the same value twice: $f(x_1) \\neq f(x_2)$ whenever $x_1 \\neq x_2$ (Horizontal Line Test). If $f$ is one-to-one with domain $A$ and range $B$, its **inverse function** $f^{-1}$ has domain $B$ and range $A$ defined by:",
        formula: "f^{-1}(y) = x \\iff f(x) = y, \\qquad f^{-1}(f(x)) = x, \\quad f(f^{-1}(y)) = y",
      },
      {
        type: "definition",
        title: "The Natural Logarithm & Change of Base",
        source: "Stewart §1.5 · SIM1002 T11",
        body: "Because $y = e^x$ is strictly increasing (hence one-to-one), it has an inverse called the **natural logarithm**, written $\\ln x = \\log_e x$, with domain $(0, \\infty)$ and range $(-\\infty, \\infty)$.",
        formula: "y = \\ln x \\iff e^y = x, \\qquad \\log_a x = \\frac{\\ln x}{\\ln a}, \\qquad a^x = e^{x \\ln a}",
        note: "The identity $a^x = e^{x \\ln a}$ is the Swiss Army knife of Early Transcendentals — it converts ANY exponential base into base $e$!",
      },
      {
        type: "formula-grid",
        heading: "Laws of Logarithms & Principal Inverse Trig Ranges",
        items: [
          { name: "Product Rule", formula: "\\ln(xy) = \\ln x + \\ln y", meaning: "Turns messy products into easy sums (foundation of logarithmic differentiation)." },
          { name: "Quotient & Power", formula: "\\ln(x/y) = \\ln x - \\ln y, \\quad \\ln(x^r) = r\\ln x", meaning: "Pulls exponents right down in front!" },
          { name: "Arcsin & Arctan", formula: "\\arcsin x \\in \\left[-\\tfrac{\\pi}{2}, \\tfrac{\\pi}{2}\\right], \\quad \\arctan x \\in \\left(-\\tfrac{\\pi}{2}, \\tfrac{\\pi}{2}\\right)", meaning: "Restricted to Quadrants IV & I so $\\sin$ and $\\tan$ are one-to-one." },
          { name: "Arccos", formula: "\\arccos x \\in [0, \\pi]", meaning: "Restricted to Quadrants I & II so $\\cos$ is strictly decreasing (one-to-one)." },
        ],
      },
    ],
    misconceptions: [
      {
        trap: "Splitting a logarithm across addition: writing $\\ln(a + b) = \\ln a + \\ln b$.",
        whyItHappens: "Confusing $\\ln(ab) = \\ln a + \\ln b$ with distributivity.",
        correction: "$\\ln(a + b)$ **cannot** be split! Test $a = 1, b = 1$: $\\ln(2) \\approx 0.693$, while $\\ln(1) + \\ln(1) = 0 + 0 = 0$.",
      },
      {
        trap: "Forgetting to check extraneous roots when solving logarithmic equations.",
        whyItHappens: "Combining $\\ln(t - 2) + \\ln t = \\ln 8$ into a quadratic produces negative roots that violate $\\ln(\\text{positive})$.",
        correction: "Always plug every candidate solution back into the **original** log equation and reject any value making an argument $\\le 0$.",
      },
    ],
    workedExamples: [
      {
        title: "Solving a Logarithmic Equation with Domain Filtering",
        source: "SIM1002 Tutorial 11 · Ex 7.2 Q1",
        difficulty: "Foundation",
        problem: "Solve for $t$: $\\ln(t - 2) = \\ln 8 - \\ln t$.",
        strategy: "Move logs together using log laws, apply $e^{(\\cdot)}$ to both sides, solve the quadratic, and check domain $t > 2$.",
        steps: [
          { label: "Check domain of the original equation", math: "t - 2 > 0 \\text{ and } t > 0 \\implies t > 2", why: "Both arguments inside $\\ln$ must be strictly positive." },
          { label: "Combine logarithms on the left", math: "\\ln(t - 2) + \\ln t = \\ln 8 \\implies \\ln(t(t - 2)) = \\ln 8", why: "The sum of logs equals the log of the product." },
          { label: "Use one-to-one property of ln", math: "t^2 - 2t = 8 \\implies t^2 - 2t - 8 = 0 \\implies (t - 4)(t + 2) = 0", why: "Since $\\ln$ is one-to-one, $\\ln A = \\ln B \\iff A = B$." },
          { label: "Filter against domain t > 2", math: "t = 4 \\text{ (valid)}, \\qquad t = -2 \\text{ (REJECTED)}", why: "$t = -2$ makes $\\ln(-4)$ and $\\ln(-2)$ undefined." },
        ],
        finalAnswer: "$t = 4$.",
      },
      {
        title: "Simplifying Trig-of-Inverse-Trig Using a Right Triangle",
        source: "Stewart §1.5 · Example 11",
        difficulty: "Standard",
        problem: "Simplify $\\cos(\\arctan x)$ as an algebraic expression in $x$.",
        strategy: "Set $\\theta = \\arctan x$ (so $\\tan\\theta = x/1$), draw a right triangle, and read $\\cos\\theta = \\text{adj}/\\text{hyp}$.",
        steps: [
          { label: "Define angle θ", math: "\\theta = \\arctan x \\implies \\tan\\theta = \\frac{x}{1}, \\quad \\theta \\in \\left(-\\frac{\\pi}{2}, \\frac{\\pi}{2}\\right)", why: "In Quadrants IV & I, $\\cos\\theta > 0$ automatically." },
          { label: "Find the hypotenuse via Pythagoras", math: "\\text{opposite} = x, \\quad \\text{adjacent} = 1 \\implies \\text{hypotenuse} = \\sqrt{1 + x^2}", why: "The right triangle encodes the trig relationship cleanly." },
          { label: "Read cosine from the triangle", math: "\\cos(\\arctan x) = \\cos\\theta = \\frac{1}{\\sqrt{1 + x^2}}", why: "Cosine is adjacent over hypotenuse, positive on $(-\\pi/2, \\pi/2)$." },
        ],
        finalAnswer: "$\\cos(\\arctan x) = \\frac{1}{\\sqrt{1 + x^2}}$.",
      },
    ],
    quickChecks: [
      {
        id: "1-5-q1",
        prompt: "If $f(x) = e^{2x - 1}$, what is $f^{-1}(x)$?",
        options: ["$\\frac{\\ln x + 1}{2}$", "$\\ln(2x - 1)$", "$2\\ln x - 1$", "$e^{(x+1)/2}$"],
        correctIndex: 0,
        hint: "Set $y = e^{2x - 1}$, take $\\ln$ of both sides, and solve for $x$.",
        explanation: "$\\ln y = 2x - 1 \\implies x = \\frac{\\ln y + 1}{2}$, so $f^{-1}(x) = \\frac{\\ln x + 1}{2}$.",
      },
      {
        id: "1-5-q2",
        prompt: "Evaluate $\\arcsin\\!\\left(\\sin\\frac{5\\pi}{6}\\right)$ carefully!",
        options: ["$\\frac{5\\pi}{6}$", "$\\frac{\\pi}{6}$", "$-\\frac{\\pi}{6}$", "$\\frac{1}{2}$"],
        correctIndex: 1,
        hint: "Remember $\\arcsin$ MUST output an angle in $[-\\pi/2, \\pi/2]$.",
        explanation: "$\\sin(5\\pi/6) = 1/2$, and the unique angle in $[-\\pi/2, \\pi/2]$ whose sine is $1/2$ is $\\frac{\\pi}{6}$!",
      },
      {
        id: "1-5-q3",
        prompt: "Rewrite $y = \\ln\\sqrt{\\frac{(x+1)^5}{(x+2)^{20}}}$ as a linear combination of logs.",
        options: [
          "$\\frac{5}{2}\\ln(x+1) - 10\\ln(x+2)$",
          "$5\\ln(x+1) - 20\\ln(x+2)$",
          "$\\frac{5}{2}\\ln(x+1) + 10\\ln(x+2)$",
          "$\\frac{1}{2}\\ln(x+1)^5 / \\ln(x+2)^{20}$",
        ],
        correctIndex: 0,
        hint: "Write the square root as power $\\frac{1}{2}$ first, then split the quotient.",
        explanation: "$\\frac{1}{2}[5\\ln(x+1) - 20\\ln(x+2)] = \\frac{5}{2}\\ln(x+1) - 10\\ln(x+2)$.",
      },
    ],
    keyTakeaways: [
      "Only one-to-one functions (Horizontal Line Test) possess inverses; otherwise we restrict the domain.",
      "Graphing $f^{-1}$ simply reflects $f$ across $y = x$, swapping domain/range and horizontal/vertical asymptotes.",
      "Logarithm laws turn powers/products/quotients into multiples/sums/differences — a superpower in Chapter 3.",
    ],
  },
];
