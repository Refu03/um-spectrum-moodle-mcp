import type { TopicLesson } from "../types";

export const CH3_TOPICS: TopicLesson[] = [
  {
    slug: "3-1-polynomials-and-exponentials",
    number: "3.1",
    title: "Power Rule, Polynomials & Natural Exponentials",
    shortTitle: "Power & Exponential Rules",
    chapterId: "ch3",
    stewartRef: "Stewart §3.1 (pp. 172–181)",
    lectureRef: "SIM1002 Week 6 (§3.3)",
    tutorialRef: "Tutorial 5 (Ex 3.3)",
    estimatedMinutes: 17,
    summary:
      "See the 3Blue1Brown geometric proof of the Power Rule via expanding squares and cubes, differentiate polynomials and negative/fractional powers effortlessly, and celebrate why (eˣ)' = eˣ.",
    prerequisites: ["2.8 Derivative as a Function", "1.4 Exponential Functions"],
    hook: {
      question: "Why does the derivative of $x^2$ equal $2x$ — without touching a single messy binomial expansion?",
      story:
        "Picture a square of side $x$, whose area is $x^2$. Now nudge the side length slightly by $+dx$. You glue on **two thin strips** (each of length $x$ and width $dx$, contributing $2x\\,dx$) PLUS one tiny square corner of area $(dx)^2$. As $dx \\to 0$, that corner $(dx)^2$ shrinks infinitely faster than $dx$ and vanishes! Dividing the remaining new area $2x\\,dx$ by $dx$ leaves **pure geometry**: $\\frac{d(x^2)}{dx} = 2x$!",
    },
    visuals: [
      {
        kind: "power-rule-geometry",
        title: "3Blue1Brown Geometric Proof: d(x²) = 2x·dx + (dx)²",
        caption:
          "Watch the blue square of area x² expand by a small nudge dx. The green right strip and yellow top strip each contribute x·dx (total 2x·dx), while the tiny red corner (dx)² collapses to zero quadratically faster as dx → 0!",
        tryPrompts: [
          "Drag the 'Nudge dx' slider down toward 0.05: compare how quickly the red corner (dx)² becomes microscopic compared to the two strips.",
          "Imagine the 3D version for a cube of volume x³: nudging x adds 3 flat faces of area x²·dx, proving d(x³)/dx = 3x²!",
        ],
      },
    ],
    blocks: [
      {
        type: "formula-grid",
        heading: "Core Building-Block Differentiation Rules",
        items: [
          { name: "Constant Rule", formula: "\\frac{d}{dx}(c) = 0", meaning: "A horizontal line never rises or falls — slope is zero everywhere." },
          { name: "Power Rule (Any Real n)", formula: "\\frac{d}{dx}(x^n) = n x^{n-1}", meaning: "Works for integers, negatives ($x^{-2}$), and fractions ($\\sqrt{x} = x^{1/2}$)!" },
          { name: "Linearity (Sum / Constant)", formula: "(cf + g)' = c f' + g'", meaning: "Differentiation splits cleanly across addition, subtraction, and constant multipliers." },
          { name: "Natural Exponential", formula: "\\frac{d}{dx}(e^x) = e^x", meaning: "Because $\\lim_{h\\to 0}\\frac{e^h - 1}{h} = 1$, $e^x$ is its own exact rate of change!" },
        ],
      },
      {
        type: "theorem",
        title: "Proof that $\\frac{d}{dx}(e^x) = e^x$",
        source: "Stewart §3.1",
        statement: "Using the exponent law $e^{x+h} = e^x e^h$, the factor $e^x$ pulls completely outside the limit in $h$, leaving the defining slope-at-zero constant $1$.",
        formula: "\\frac{d}{dx}(e^x) = \\lim_{h\\to 0}\\frac{e^{x+h} - e^x}{h} = e^x \\lim_{h\\to 0}\\frac{e^h - 1}{h} = e^x \\cdot 1 = e^x",
      },
      {
        type: "callout",
        tone: "tip",
        title: "Rewrite Radicals & Fractions as Powers BEFORE Differentiating",
        body: "Before taking a derivative, rewrite $\\frac{5}{x^3} = 5x^{-3}$ and $\\sqrt[3]{x^2} = x^{2/3}$, and split single-term denominators like $\\frac{x^3 + 2x}{\\sqrt{x}} = x^{5/2} + 2x^{1/2}$. You'll avoid unnecessary Quotient Rule work!",
      },
    ],
    misconceptions: [
      {
        trap: "Thinking $\\frac{d}{dx}(e^2) = 2e$ or $\\frac{d}{dx}(\\pi^3) = 3\\pi^2$.",
        whyItHappens: "Seeing an exponent and automatically triggering the Power Rule.",
        correction: "$e^2$ and $\\pi^3$ have **NO $x$** — they are pure constants! Their derivatives are **$0$**.",
      },
    ],
    workedExamples: [
      {
        title: "Differentiating Combined Power, Radical, and Exponential Terms",
        source: "Stewart §3.1 · SIM1002 T5 Ex 3.3",
        difficulty: "Foundation",
        problem: "Find the first and second derivatives of $f(x) = \\frac{x^3 - 4\\sqrt{x}}{x} + 3e^x - \\pi^2$.",
        strategy: "Split the fraction into clean powers of $x$ first, then differentiate term by term.",
        steps: [
          { label: "Rewrite as clean powers of x", math: "f(x) = x^2 - 4x^{-1/2} + 3e^x - \\pi^2", why: "$x^3/x = x^2$ and $x^{1/2}/x = x^{-1/2}$." },
          { label: "Apply Power, Exponential, and Constant rules for f'(x)", math: "f'(x) = 2x - 4\\left(-\\frac{1}{2}\\right)x^{-3/2} + 3e^x - 0 = 2x + 2x^{-3/2} + 3e^x", why: "Notice $-\\pi^2$ is constant so its derivative is $0$." },
          { label: "Differentiate once more for f''(x)", math: "f''(x) = 2 + 2\\left(-\\frac{3}{2}\\right)x^{-5/2} + 3e^x = 2 - 3x^{-5/2} + 3e^x", why: "Apply the Power Rule a second time; $3e^x$ remains unchanged forever." },
        ],
        finalAnswer: "$f'(x) = 2x + \\frac{2}{x^{3/2}} + 3e^x$, $\\;f''(x) = 2 - \\frac{3}{x^{5/2}} + 3e^x$.",
      },
    ],
    quickChecks: [
      {
        id: "3-1-q1",
        prompt: "What is $\\frac{d}{dx}\\left(\\frac{4}{x^2} + e^3\\right)$?",
        options: ["$-\\frac{8}{x^3} + 3e^2$", "$-\\frac{8}{x^3}$", "$\\frac{8}{x^3} + e^3$", "$-\\frac{4}{x}$"],
        correctIndex: 1,
        hint: "Watch out: is $e^3$ a function of $x$ or a constant?",
        explanation: "$4x^{-2}$ differentiates to $-8x^{-3} = -8/x^3$, while $e^3$ is a constant with derivative $0$.",
      },
      {
        id: "3-1-q2",
        prompt: "Find the slope of $y = \\sqrt{x}$ at $x = 9$.",
        options: ["$\\frac{1}{6}$", "$\\frac{1}{3}$", "$3$", "$6$"],
        correctIndex: 0,
        hint: "$\\frac{d}{dx}(x^{1/2}) = \\frac{1}{2\\sqrt{x}}$.",
        explanation: "At $x = 9$, $y'(9) = \\frac{1}{2\\sqrt{9}} = \\frac{1}{6}$.",
      },
    ],
    keyTakeaways: [
      "Power Rule $\\frac{d}{dx}(x^n) = nx^{n-1}$ works for ALL real exponents $n$ (positive, negative, fractional).",
      "Always simplify algebraic fractions and radicals into $c x^n$ form before differentiating.",
      "$(e^x)' = e^x$, while $(e^c)' = 0$ for any constant $c$.",
    ],
  },

  {
    slug: "3-2-product-and-quotient-rules",
    number: "3.2",
    title: "The Product Rule & Quotient Rule",
    shortTitle: "Product & Quotient Rules",
    chapterId: "ch3",
    stewartRef: "Stewart §3.2 (pp. 183–189)",
    lectureRef: "SIM1002 Week 6 (§3.3)",
    tutorialRef: "Tutorial 5 (Ex 3.3)",
    estimatedMinutes: 18,
    summary:
      "Understand visually why (fg)' is NEVER f'g' via 3Blue1Brown's expanding rectangle area proof, and master both the Product Rule and Quotient Rule with zero sign errors.",
    prerequisites: ["3.1 Power & Exponential Rules"],
    hook: {
      question: "Why isn't the derivative of $f(x) \\cdot g(x)$ simply $f'(x) \\cdot g'(x)$?",
      story:
        "Draw a rectangle of width $f(x)$ and height $g(x)$ — its area is the product $f(x)g(x)$. When $x$ nudges forward by $dx$, the width grows by $df$ and the height grows by $dg$. Look at the new area added: a **right strip** of area $g \\cdot df$, a **top strip** of area $f \\cdot dg$, and a microscopic corner $df \\cdot dg$ that vanishes! That's why $(fg)' = f'g + fg'$ — each factor takes turns changing while the other holds steady!",
    },
    visuals: [
      {
        kind: "product-rule-rectangle",
        title: "3Blue1Brown Expanding Rectangle Proof of the Product Rule",
        caption:
          "Width = f(x), Height = g(x), Area = f·g. When both grow slightly, total new area equals the green strip (g·df) plus the yellow strip (f·dg), while the red corner (df·dg) shrinks to zero!",
        tryPrompts: [
          "Slide 'Nudge dx' down toward 0.04: watch the red corner df·dg vanish while the green and yellow strips remain proportional to dx.",
          "Notice that f'·g' alone would represent ONLY the vanishing red corner divided by (dx)² — completely missing the two real strips!",
        ],
      },
    ],
    blocks: [
      {
        type: "theorem",
        title: "Product Rule & Quotient Rule",
        source: "Stewart §3.2 · SIM1002 W6 (§3.3)",
        statement: "If $f$ and $g$ are both differentiable at $x$, then their product $fg$ and quotient $f/g$ (where $g(x) \\neq 0$) are differentiable with:",
        formula: "(fg)' = f'g + fg', \\qquad \\left(\\frac{f}{g}\\right)' = \\frac{f'g - fg'}{g^2}",
        proofTitle: "Algebraic Add-and-Subtract Proof of the Product Rule",
        proofSteps: [
          "Start with $\\frac{f(x+h)g(x+h) - f(x)g(x)}{h}$.",
          "Subtract and add $f(x)g(x+h)$ in the numerator: $\\frac{[f(x+h)-f(x)]g(x+h) + f(x)[g(x+h)-g(x)]}{h}$.",
          "Take $\\lim_{h\\to 0}$: since $g$ is differentiable it is continuous ($g(x+h) \\to g(x)$), giving $f'(x)g(x) + f(x)g'(x) \\;\\blacksquare$",
        ],
      },
      {
        type: "callout",
        tone: "tip",
        title: "Memory Mantra for the Quotient Rule",
        body: "'Low d-High minus High d-Low, square the bottom and away we go!' Order in the numerator is **critical** because subtraction is NOT commutative: the derivative of the TOP ($f'g$) always comes FIRST!",
      },
    ],
    misconceptions: [
      {
        trap: "Using the Quotient Rule on $\\frac{5}{x^3}$ or $\\frac{x^2}{7}$.",
        whyItHappens: "Seeing any fraction bar and reflexively applying $(f'g - fg')/g^2$.",
        correction: "If the top OR bottom is just a constant, rewrite as $5x^{-3}$ or $\\frac{1}{7}x^2$ and use the 1-second Power Rule instead!",
      },
    ],
    workedExamples: [
      {
        title: "Quotient Rule with an Exponential",
        source: "Stewart §3.2 Example 4",
        difficulty: "Standard",
        problem: "Differentiate $y = \\frac{e^x}{1 + x^2}$ and find where its tangent line is horizontal.",
        strategy: "Apply Quotient Rule with $f = e^x$ and $g = 1 + x^2$, factor out $e^x$, and set $y' = 0$.",
        steps: [
          { label: "Apply Quotient Rule", math: "y' = \\frac{(e^x)'(1+x^2) - e^x(1+x^2)'}{(1+x^2)^2} = \\frac{e^x(1+x^2) - e^x(2x)}{(1+x^2)^2}", why: "Low d-High minus High d-Low over Low squared." },
          { label: "Factor eˣ out of the numerator", math: "y' = \\frac{e^x(x^2 - 2x + 1)}{(1+x^2)^2} = \\frac{e^x(x - 1)^2}{(1+x^2)^2}", why: "Factoring reveals a perfect square $(x-1)^2$!" },
          { label: "Solve y' = 0 for horizontal tangent", math: "e^x(x-1)^2 = 0 \\implies x = 1 \\quad (\\text{since } e^x > 0\\text{ always})", why: "A fraction equals zero when its numerator is zero and denominator is non-zero." },
        ],
        finalAnswer: "$y' = \\frac{e^x(x-1)^2}{(1+x^2)^2}$; horizontal tangent at $x = 1$.",
      },
    ],
    quickChecks: [
      {
        id: "3-2-q1",
        prompt: "Differentiate $h(x) = x^2 e^x$.",
        options: ["$2x e^x$", "$e^x(x^2 + 2x)$", "$x^2 e^x$", "$2x + e^x$"],
        correctIndex: 1,
        hint: "Use Product Rule: $(x^2)' e^x + x^2 (e^x)'$.",
        explanation: "$2x e^x + x^2 e^x = e^x(x^2 + 2x)$.",
      },
      {
        id: "3-2-q2",
        prompt: "If $f(2)=3, f'(2)=-1, g(2)=4, g'(2)=5$, find $(fg)'(2)$.",
        options: ["$-5$", "$11$", "$19$", "$7$"],
        correctIndex: 1,
        hint: "Plug into $f'(2)g(2) + f(2)g'(2)$.",
        explanation: "$(-1)(4) + (3)(5) = -4 + 15 = 11$.",
      },
    ],
    keyTakeaways: [
      "Product Rule: $(fg)' = f'g + fg'$ (geometrically: two edge strips of an expanding rectangle).",
      "Quotient Rule: $(f/g)' = \\frac{f'g - fg'}{g^2}$ — always put $f'g$ first!",
    ],
  },

  {
    slug: "3-3-trigonometric-derivatives",
    number: "3.3",
    title: "Derivatives of Trigonometric Functions",
    shortTitle: "Trig Derivatives",
    chapterId: "ch3",
    stewartRef: "Stewart §3.3 (pp. 190–196)",
    lectureRef: "SIM1002 Week 6 (§3.5)",
    tutorialRef: "Tutorial 5 (Ex 3.5)",
    estimatedMinutes: 17,
    summary:
      "See the instantaneous unit-circle triangle proof that d/dθ(sin θ) = cos θ and d/dθ(cos θ) = -sin θ, then derive all four remaining trig derivatives cleanly via the Quotient Rule.",
    prerequisites: ["1.2 Essential & Trig Functions", "2.3 Squeeze Theorem", "3.2 Quotient Rule"],
    hook: {
      question: "Why does differentiating $\\sin\\theta$ give $+\\cos\\theta$, while differentiating $\\cos\\theta$ picks up a minus sign ($-\\sin\\theta$)?",
      story:
        "Put a point on the unit circle at angle $\\theta$ and nudge it counterclockwise by a tiny arc step $d\\theta$. Because the tangent to a circle is perpendicular to the radius, that tiny step moves **up** (increasing height $\\sin\\theta$) and **left** (decreasing width $\\cos\\theta$)! Zoom in on that microscopic right triangle: its hypotenuse is $d\\theta$, its upward rise is $+\\cos\\theta\\,d\\theta$, and its leftward shift is $-\\sin\\theta\\,d\\theta$!",
    },
    visuals: [
      {
        kind: "trig-derivative-circle",
        title: "Unit-Circle Infinitesimal Triangle: Visual Proof of (sin θ)' = cos θ",
        caption:
          "Watch the yellow tangent arc dθ move counterclockwise along the unit circle. The green vertical rise is d(sin θ) = +cos(θ) dθ, and the red horizontal movement points LEFT, giving d(cos θ) = -sin(θ) dθ!",
        tryPrompts: [
          "Scrub θ near 0°: notice the tangent points almost straight UP, so d(sin θ)/dθ ≈ +1 (= cos 0) while d(cos θ)/dθ ≈ 0 (= -sin 0)!",
          "Scrub θ near 90° (1.57 rad): now the tangent points almost straight LEFT, so height barely changes (cos 90° = 0) while x drops fastest (-sin 90° = -1)!",
        ],
      },
    ],
    blocks: [
      {
        type: "formula-grid",
        heading: "All Six Trigonometric Derivatives (In Radians!)",
        items: [
          { name: "Sine & Cosine", formula: "(\\sin x)' = \\cos x, \\qquad (\\cos x)' = -\\sin x", meaning: "Differentiating 4 times returns full circle: $\\sin \\to \\cos \\to -\\sin \\to -\\cos \\to \\sin$." },
          { name: "Tangent & Cotangent", formula: "(\\tan x)' = \\sec^2 x, \\qquad (\\cot x)' = -\\csc^2 x", meaning: "Derived by applying Quotient Rule to $\\sin x / \\cos x$ and $\\cos x / \\sin x$." },
          { name: "Secant & Cosecant", formula: "(\\sec x)' = \\sec x\\tan x, \\qquad (\\csc x)' = -\\csc x\\cot x", meaning: "Notice the symmetry: every **co-**function ($\\cos, \\cot, \\csc$) gets a **minus sign**!" },
        ],
      },
      {
        type: "theorem",
        title: "Deriving $(\\tan x)' = \\sec^2 x$ in Two Lines",
        source: "Stewart §3.3 · SIM1002 W6 (§3.5)",
        statement: "Applying the Quotient Rule to $\\tan x = \\frac{\\sin x}{\\cos x}$ immediately triggers the Pythagorean Identity.",
        formula: "\\frac{d}{dx}\\left(\\frac{\\sin x}{\\cos x}\\right) = \\frac{\\cos x\\cdot\\cos x - \\sin x(-\\sin x)}{\\cos^2 x} = \\frac{\\cos^2 x + \\sin^2 x}{\\cos^2 x} = \\frac{1}{\\cos^2 x} = \\sec^2 x",
      },
    ],
    misconceptions: [
      {
        trap: "Forgetting the minus sign on $(\\cos x)'$, $(\\cot x)'$, and $(\\csc x)'$.",
        whyItHappens: "Mixing up derivatives and antiderivatives of sine and cosine.",
        correction: "Memorize the **Co-Rule**: when **differentiating**, EVERY trig function starting with **'c'** ($\\mathbf{c}\\text{os}, \\mathbf{c}\\text{ot}, \\mathbf{c}\\text{sc}$) produces a **negative** derivative!",
      },
    ],
    workedExamples: [
      {
        title: "Product & Quotient Rules with Trig Functions",
        source: "SIM1002 Tutorial 5 · Ex 3.5",
        difficulty: "Standard",
        problem: "Differentiate $y = \\frac{\\sec x}{1 + \\tan x}$ and $g(x) = x^2 \\sin x$.",
        strategy: "Apply Quotient Rule for $y$ (then factor $\\sec x$) and Product Rule for $g$.",
        steps: [
          { label: "Differentiate y via Quotient Rule", math: "y' = \\frac{(\\sec x\\tan x)(1 + \\tan x) - \\sec x(\\sec^2 x)}{(1 + \\tan x)^2}", why: "Use $(\\sec x)' = \\sec x\\tan x$ and $(\\tan x)' = \\sec^2 x$." },
          { label: "Factor out sec x and use tan²x - sec²x = -1", math: "= \\frac{\\sec x(\\tan x + \\tan^2 x - \\sec^2 x)}{(1 + \\tan x)^2} = \\frac{\\sec x(\\tan x - 1)}{(1 + \\tan x)^2}", why: "Since $1 + \\tan^2 x = \\sec^2 x$, we have $\\tan^2 x - \\sec^2 x = -1$." },
          { label: "Differentiate g(x) = x² sin x via Product Rule", math: "g'(x) = 2x\\sin x + x^2\\cos x", why: "Each factor takes a turn being differentiated." },
        ],
        finalAnswer: "$y' = \\frac{\\sec x(\\tan x - 1)}{(1 + \\tan x)^2}$, $\\;g'(x) = 2x\\sin x + x^2\\cos x$.",
      },
    ],
    quickChecks: [
      {
        id: "3-3-q1",
        prompt: "What is the 27th derivative of $\\sin x$, i.e. $\\frac{d^{27}}{dx^{27}}(\\sin x)$?",
        options: ["$\\sin x$", "$\\cos x$", "$-\\sin x$", "$-\\cos x$"],
        correctIndex: 3,
        hint: "Derivatives of $\\sin x$ cycle every $4$ steps! Divide $27$ by $4$ and check the remainder.",
        explanation: "$27 = 4(6) + 3$, so the 27th derivative equals the 3rd derivative: $\\sin \\to \\cos \\to -\\sin \\to -\\cos x$.",
      },
      {
        id: "3-3-q2",
        prompt: "Differentiate $f(x) = 3\\tan x - 2\\csc x$.",
        options: [
          "$3\\sec^2 x + 2\\csc x\\cot x$",
          "$3\\sec^2 x - 2\\csc x\\cot x$",
          "$3\\sec x\\tan x + 2\\csc^2 x$",
          "$-3\\sec^2 x + 2\\csc x\\cot x$",
        ],
        correctIndex: 0,
        hint: "Remember $(\\csc x)' = -\\csc x\\cot x$, so $-2(-\\csc x\\cot x)$ becomes positive!",
        explanation: "$3\\sec^2 x - 2(-\\csc x\\cot x) = 3\\sec^2 x + 2\\csc x\\cot x$.",
      },
    ],
    keyTakeaways: [
      "Every co-function ($\\cos, \\cot, \\csc$) has a negative derivative.",
      "Geometrically, $(\\sin\\theta)' = \\cos\\theta$ comes straight from the perpendicular tangent vector on the unit circle.",
    ],
  },

  {
    slug: "3-4-the-chain-rule",
    number: "3.4",
    title: "The Chain Rule",
    shortTitle: "The Chain Rule",
    chapterId: "ch3",
    stewartRef: "Stewart §3.4 (pp. 197–207)",
    lectureRef: "SIM1002 Week 7 (§3.6)",
    tutorialRef: "Tutorial 6 (Ex 3.6)",
    estimatedMinutes: 22,
    summary:
      "Master the single most frequently used differentiation rule in all of Calculus: understand composite rates as multiplying magnification factors across linked gears or number lines, and conquer multi-layer nested functions.",
    prerequisites: ["1.3 Composition", "3.1–3.3 Differentiation Rules"],
    hook: {
      question: "If Gear A turns $3\\times$ faster than Gear B, and Gear B turns $2\\times$ faster than Gear C, how much faster does Gear A turn than Gear C?",
      story:
        "You multiply the rates: $3 \\times 2 = 6\\times$! That is the entire **Chain Rule**! When $y = f(g(x))$, a tiny nudge $dx$ on the input number line gets stretched by factor $g'(x)$ into a nudge $du = g'(x)\\,dx$ on the middle line, which then gets stretched by factor $f'(u)$ into $dy = f'(u)\\,du = f'(g(x))g'(x)\\,dx$. Rates of chained machines **always multiply**!",
    },
    visuals: [
      {
        kind: "chain-rule-gears",
        title: "3Blue1Brown Three-Number-Line Chain Rule Magnification",
        caption:
          "Watch a tiny yellow nudge dx on the top input line propagate down to u = x² (stretched by 2x), and then down to y = sin(u) (stretched by cos(u)). The overall sensitivity dy/dx is simply the product (2x)·cos(x²)!",
        tryPrompts: [
          "Pause near x = 1.25 (so u = x² ≈ 1.57 ≈ π/2): notice cos(u) ≈ 0, so even though u moves rapidly, the bottom yellow bar on y = sin(u) freezes completely!",
          "Scrub x slowly across [0.6, 2.0] and watch the bottom yellow bar flip direction whenever cos(x²) changes sign.",
        ],
      },
    ],
    blocks: [
      {
        type: "theorem",
        title: "The Chain Rule (Prime & Leibniz Forms)",
        source: "Stewart §3.4 · SIM1002 W7 (§3.6)",
        statement: "If $g$ is differentiable at $x$ and $f$ is differentiable at $u = g(x)$, then the composite function $F(x) = f(g(x))$ is differentiable at $x$ with:",
        formula: "\\frac{d}{dx}\\big[f(g(x))\\big] = f'(g(x)) \\cdot g'(x) \\qquad \\Longleftrightarrow \\qquad \\frac{dy}{dx} = \\frac{dy}{du} \\cdot \\frac{du}{dx}",
      },
      {
        type: "formula-grid",
        heading: "Chain Rule Super-Templates (Learn These Cold!)",
        items: [
          { name: "Generalized Power", formula: "\\frac{d}{dx}[u^n] = n u^{n-1} \\cdot u'", meaning: "Differentiate the outer power, keep the inside intact, multiply by $u'$." },
          { name: "Generalized Exponential", formula: "\\frac{d}{dx}[e^u] = e^u \\cdot u', \\quad (a^u)' = a^u (\\ln a)\\,u'", meaning: "Notice $(2^x)' = 2^x \\ln 2$ follows from $2^x = e^{x\\ln 2}$!" },
          { name: "Generalized Trig", formula: "(\\sin u)' = (\\cos u)\\,u', \\quad (\\tan u)' = (\\sec^2 u)\\,u'", meaning: "Never forget to multiply by the derivative of the inside angle!" },
        ],
      },
      {
        type: "callout",
        tone: "exam",
        title: "Peel One Layer at a Time (Outside → Inside)",
        body: "For deeply nested functions like $\\sin^3(e^{2x}) = [\\sin(e^{2x})]^3$, differentiate ONLY ONE shell per step while copying everything inside verbatim: $3[\\sin(e^{2x})]^2 \\cdot \\cos(e^{2x}) \\cdot e^{2x} \\cdot 2$.",
      },
    ],
    misconceptions: [
      {
        trap: "Differentiating the inside *inside* the outer derivative: writing $\\frac{d}{dx}\\sin(x^2) = \\cos(2x)$.",
        whyItHappens: "Trying to do both steps in one place.",
        correction: "Keep the original inside $x^2$ untouched inside $\\cos(\\cdot)$, and multiply OUTSIDE by $(x^2)' = 2x$: the correct answer is $2x\\cos(x^2)$!",
      },
    ],
    workedExamples: [
      {
        title: "Multi-Layer Chain Rule + Product Rule",
        source: "SIM1002 Tutorial 6 · Ex 3.6",
        difficulty: "Standard",
        problem: "Differentiate (a) $y = (3x^2 - 5x + 1)^7$ and (b) $y = e^{4\\sqrt{x} + x^2}$ (from Tutorial 11 Ex 7.3 Q3).",
        strategy: "Identify outer shell and inner expression $u$, differentiate outside-in, and simplify.",
        steps: [
          { label: "Part (a): outer u⁷, inner u = 3x² - 5x + 1", math: "\\frac{dy}{dx} = 7(3x^2 - 5x + 1)^6 \\cdot (6x - 5)", why: "Power rule on the outer shell, keeping the polynomial untouched inside, times its derivative." },
          { label: "Part (b): outer eᵘ, inner u = 4x^(1/2) + x²", math: "\\frac{dy}{dx} = e^{4\\sqrt{x} + x^2} \\cdot \\left(4 \\cdot \\frac{1}{2}x^{-1/2} + 2x\\right) = \\left(\\frac{2}{\\sqrt{x}} + 2x\\right)e^{4\\sqrt{x} + x^2}", why: "The exponential repeats itself verbatim, multiplied by the derivative of the exponent." },
        ],
        finalAnswer: "(a) $7(6x-5)(3x^2-5x+1)^6$; (b) $\\left(\\frac{2}{\\sqrt{x}} + 2x\\right)e^{4\\sqrt{x}+x^2}$.",
      },
    ],
    quickChecks: [
      {
        id: "3-4-q1",
        prompt: "Differentiate $f(x) = \\cos(5x^3)$.",
        options: ["$-\\sin(15x^2)$", "$-15x^2\\sin(5x^3)$", "$15x^2\\sin(5x^3)$", "$-\\sin(5x^3)$"],
        correctIndex: 1,
        hint: "Outer derivative is $-\\sin(\\text{keep inside})$, times derivative of $5x^3$.",
        explanation: "$-\\sin(5x^3) \\cdot 15x^2 = -15x^2\\sin(5x^3)$.",
      },
      {
        id: "3-4-q2",
        prompt: "What is $\\frac{d}{dx}(3^x)$?",
        options: ["$x \\cdot 3^{x-1}$", "$3^x$", "$3^x \\ln 3$", "$\\frac{3^x}{\\ln 3}$"],
        correctIndex: 2,
        hint: "Write $3^x = e^{x\\ln 3}$ and apply the Chain Rule.",
        explanation: "$\\frac{d}{dx}(e^{x\\ln 3}) = e^{x\\ln 3}\\cdot \\ln 3 = 3^x \\ln 3$.",
      },
    ],
    keyTakeaways: [
      "Chain Rule multiplies local stretch rates from outside to inside: $\\frac{dy}{dx} = \\frac{dy}{du}\\cdot\\frac{du}{dx}$.",
      "Never differentiate the inside expression *inside* the outer function — copy it verbatim, then multiply outside by $u'$.",
    ],
  },

  {
    slug: "3-5-implicit-differentiation",
    number: "3.5",
    title: "Implicit Differentiation & Inverse Trig Derivatives",
    shortTitle: "Implicit Differentiation",
    chapterId: "ch3",
    stewartRef: "Stewart §3.5 (pp. 208–216)",
    lectureRef: "SIM1002 Week 7 (§3.7)",
    tutorialRef: "Tutorial 6 (Ex 3.7)",
    estimatedMinutes: 20,
    summary:
      "Find tangent slopes on circles, ellipses, and tangled curves like x³ + y³ = 6xy without solving for y first, compute implicit second derivatives d²y/dx², and derive (arcsin x)' and (arctan x)' effortlessly.",
    prerequisites: ["3.4 The Chain Rule", "3.2 Product Rule"],
    hook: {
      question: "How do you find the tangent line to a circle $x^2 + y^2 = 9$ or the loop $x^3 + y^3 = 6xy$ when you can't isolate $y$ as a single formula?",
      story:
        "You don't need to isolate $y$! Treat $y$ as an unknown function $y(x)$ riding along the curve. Differentiate BOTH sides of the equation with respect to $x$ — and every single time you differentiate a $y$-term, the Chain Rule automatically pops out a factor of $\\frac{dy}{dx}$! Then collect all $\\frac{dy}{dx}$ terms on one side and solve linearly!",
    },
    visuals: [
      {
        kind: "implicit-curve",
        title: "Implicit Tangent Tracer on x² + y² = 9",
        caption:
          "Differentiating x² + y² = 9 implicitly gives 2x + 2y(dy/dx) = 0, so dy/dx = -x/y. Watch the yellow tangent vector sweep around the entire circle — notice it stays perpendicular to the purple radius vector (x, y) everywhere!",
        tryPrompts: [
          "Pause near (3, 0) or (-3, 0): watch y → 0 make dy/dx = -x/y shoot to ∞, producing a perfectly vertical tangent line!",
          "Pause near (0, 3): x = 0 gives dy/dx = 0, a perfectly horizontal tangent line.",
        ],
      },
    ],
    blocks: [
      {
        type: "prose",
        heading: "The 3-Step Implicit Differentiation Protocol",
        paragraphs: [
          "**Step 1:** Differentiate every term on both sides with respect to $x$. Differentiate $x$-terms normally; for any $y$-term, differentiate with respect to $y$ and **multiply by $\\frac{dy}{dx}$** (Chain Rule). Watch for products like $xy$, which require the Product Rule: $\\frac{d}{dx}(xy) = 1\\cdot y + x\\frac{dy}{dx}$!",
          "**Step 2:** Move all terms containing $\\frac{dy}{dx}$ to one side and all remaining terms to the other side.",
          "**Step 3:** Factor out $\\frac{dy}{dx}$ and divide. Notice your slope formula may legitimately contain BOTH $x$ and $y$ — because an implicit curve can have different slopes at the same $x$ (like the top vs. bottom of a circle)!",
        ],
      },
      {
        type: "formula-grid",
        heading: "Inverse Trig Derivatives (Derived via Implicit Differentiation!)",
        items: [
          { name: "Arcsine", formula: "\\frac{d}{dx}(\\arcsin x) = \\frac{1}{\\sqrt{1 - x^2}}", meaning: "From $\\sin y = x \\implies (\\cos y)y' = 1 \\implies y' = \\frac{1}{\\sqrt{1-x^2}}$." },
          { name: "Arctangent", formula: "\\frac{d}{dx}(\\arctan x) = \\frac{1}{1 + x^2}", meaning: "From $\\tan y = x \\implies (\\sec^2 y)y' = 1 \\implies y' = \\frac{1}{1+\\tan^2 y} = \\frac{1}{1+x^2}$." },
          { name: "Arccosine", formula: "\\frac{d}{dx}(\\arccos x) = -\\frac{1}{\\sqrt{1 - x^2}}", meaning: "Exact negative of $(\\arcsin x)'$ because $\\arcsin x + \\arccos x = \\frac{\\pi}{2}$." },
        ],
      },
    ],
    misconceptions: [
      {
        trap: "Differentiating $xy$ as $1 \\cdot y'$ instead of using the Product Rule.",
        whyItHappens: "Treating $x$ and $y$ like independent constants.",
        correction: "$x$ and $y(x)$ are BOTH functions of $x$, so $\\frac{d}{dx}(xy) = y + x\\frac{dy}{dx}$!",
      },
    ],
    workedExamples: [
      {
        title: "First AND Second Implicit Derivative at a Point",
        source: "SIM1002 Tutorial 6 · Ex 3.7 Q7",
        difficulty: "Exam-Level",
        problem: "If $xy + y^2 = 1$, find the value of $\\frac{d^2y}{dx^2}$ at the point $(0, -1)$.",
        strategy: "Differentiate implicitly once to find $y'$ at $(0, -1)$, differentiate a second time, and plug in $x=0, y=-1, y'$ immediately.",
        steps: [
          { label: "First implicit derivative", math: "(1\\cdot y + x y') + 2y y' = 0 \\implies y'(x + 2y) = -y \\implies y' = \\frac{-y}{x + 2y}", why: "Use Product Rule on $xy$ and Chain Rule on $y^2$." },
          { label: "Evaluate y' at (0, -1)", math: "y'(0, -1) = \\frac{-(-1)}{0 + 2(-1)} = -\\frac{1}{2}", why: "Having the numeric value of $y'$ makes computing $y''$ super clean!" },
          { label: "Differentiate y + xy' + 2yy' = 0 a second time", math: "y' + (y' + x y'') + (2(y')^2 + 2y y'') = 0", why: "Differentiating the un-fractioned equation avoids Quotient Rule completely!" },
          { label: "Substitute x = 0, y = -1, y' = -1/2", math: "-\\frac{1}{2} + \\left(-\\frac{1}{2} + 0\\right) + 2\\left(\\frac{1}{4}\\right) + 2(-1)y'' = 0 \\implies -\\frac{1}{2} - 2y'' = 0 \\implies y'' = -\\frac{1}{4}", why: "Solve linearly for $y''$." },
        ],
        finalAnswer: "$\\left.\\frac{d^2y}{dx^2}\\right|_{(0,-1)} = -\\frac{1}{4}$.",
      },
    ],
    quickChecks: [
      {
        id: "3-5-q1",
        prompt: "For $x^3 + y^3 = 6xy$, what is $\\frac{dy}{dx}$?",
        options: ["$\\frac{2y - x^2}{y^2 - 2x}$", "$\\frac{x^2}{y^2}$", "$\\frac{6y - 3x^2}{3y^2}$", "$\\frac{2x - y^2}{x^2 - 2y}$"],
        correctIndex: 0,
        hint: "Differentiate: $3x^2 + 3y^2 y' = 6y + 6xy'$, divide by $3$, and isolate $y'$.",
        explanation: "$y^2 y' - 2x y' = 2y - x^2 \\implies y' = \\frac{2y - x^2}{y^2 - 2x}$.",
      },
      {
        id: "3-5-q2",
        prompt: "What is $\\frac{d}{dx}[\\arctan(3x)]$?",
        options: ["$\\frac{1}{1 + 3x^2}$", "$\\frac{3}{1 + 9x^2}$", "$\\frac{1}{\\sqrt{1 - 9x^2}}$", "$\\frac{3}{1 + 3x^2}$"],
        correctIndex: 1,
        hint: "Chain rule with $u = 3x$: $\\frac{u'}{1 + u^2}$.",
        explanation: "$\\frac{3}{1 + (3x)^2} = \\frac{3}{1 + 9x^2}$.",
      },
    ],
    keyTakeaways: [
      "Every time you differentiate a $y$-term with respect to $x$, multiply by $\\frac{dy}{dx}$.",
      "For numerical second derivatives $y''$ at a point, differentiate the flat equation $y + xy' + 2yy' = 0$ directly instead of the fraction!",
    ],
  },

  {
    slug: "3-6-logarithmic-differentiation",
    number: "3.6",
    title: "Derivatives of Logarithms & Logarithmic Differentiation",
    shortTitle: "Log Differentiation",
    chapterId: "ch3",
    stewartRef: "Stewart §3.6 (pp. 218–223)",
    lectureRef: "Stewart Early Transcendentals",
    tutorialRef: "Tutorial 11 (Ex 7.2)",
    estimatedMinutes: 18,
    summary:
      "Prove (ln x)' = 1/x via implicit differentiation on eʸ = x, master (ln |g(x)|)' = g'(x)/g(x), and wield Logarithmic Differentiation to demolish monster products/quotients and variable-exponent functions like xˣ.",
    prerequisites: ["1.5 Inverses & Logarithms", "3.5 Implicit Differentiation"],
    hook: {
      question: "How on earth do you differentiate $y = x^x$ when the variable $x$ is BOTH in the base AND in the exponent — and why is $\\frac{d}{dx}(\\ln x) = \\frac{1}{x}$?",
      story:
        "Neither the Power Rule nor the Exponential Rule works on $x^x$! The secret weapon? Take the natural logarithm of BOTH sides first: $\\ln y = \\ln(x^x) = x \\ln x$! Suddenly the scary exponent drops right down to ground level as an ordinary product. Differentiate implicitly ($\\frac{y'}{y} = \\ln x + 1$) and multiply by $y = x^x$ to get $y' = x^x(\\ln x + 1)$ in three effortless lines!",
    },
    visuals: [
      {
        kind: "log-derivative-inverse",
        title: "Why the Slope of ln(x) Equals Exactly 1/x",
        caption:
          "Because y = ln(x) is the mirror reflection of y = eˣ across y = x, its tangent slope at (x, ln x) is the exact reciprocal of eʸ's slope! Since (eʸ)' = eʸ = x, the slope of ln(x) must be 1/x!",
        tryPrompts: [
          "Pause near x = 1: the slope of ln(x) is 1/1 = 1.000 — identical to eˣ at (0, 1)!",
          "Scrub x out toward 4.0: notice the yellow tangent flattens smoothly as 1/x shrinks to 0.250.",
        ],
      },
    ],
    blocks: [
      {
        type: "theorem",
        title: "Derivative of Logarithms",
        source: "Stewart §3.6 · SIM1002 T11 Ex 7.2",
        statement: "Differentiating $e^y = x$ implicitly gives $e^y y' = 1 \\implies y' = \\frac{1}{e^y} = \\frac{1}{x}$. Combined with the Chain Rule and Change of Base:",
        formula: "\\frac{d}{dx}(\\ln |x|) = \\frac{1}{x}, \\qquad \\frac{d}{dx}\\ln|g(x)| = \\frac{g'(x)}{g(x)}, \\qquad \\frac{d}{dx}(\\log_a x) = \\frac{1}{x \\ln a}",
      },
      {
        type: "prose",
        heading: "When to Unleash Logarithmic Differentiation",
        paragraphs: [
          "**Case 1 — Variable in BOTH Base and Exponent ($f(x)^{g(x)}$):** Such as $x^x$, $x^{\\sin x}$, or $(\\ln x)^x$. Taking $\\ln$ of both sides is **mandatory**!",
          "**Case 2 — Giant Products, Quotients, and Roots:** Like $y = \\sqrt[3]{\\frac{x(x+1)(x+2)}{(x^2+1)(2x+3)}}$ (SIM1002 Tutorial 11 Q15!). Applying Product/Quotient Rules directly would take a full page of algebra; taking $\\ln$ turns every multiplication into $+$ and every division into $-$, letting you differentiate in 20 seconds!",
        ],
      },
    ],
    misconceptions: [
      {
        trap: "Forgetting to multiply back by $y$ at the final step of logarithmic differentiation.",
        whyItHappens: "Differentiating $\\ln y$ produces $\\frac{y'}{y}$, NOT $y'$.",
        correction: "Always finish by multiplying the entire right-hand side by the original $y$ expression: $y' = y \\cdot [\\dots]$!",
      },
    ],
    workedExamples: [
      {
        title: "Logarithmic Differentiation of a Radical Quotient",
        source: "SIM1002 Tutorial 11 · Ex 7.2 Q14",
        difficulty: "Standard",
        problem: "Use logarithmic differentiation to find $\\frac{dy}{dx}$ for $y = \\sqrt{\\frac{(x+1)^{10}}{(2x+1)^5}}$.",
        strategy: "Take $\\ln$ of both sides, expand completely using log laws, differentiate term by term, and multiply by $y$.",
        steps: [
          { label: "Take ln and expand completely", math: "\\ln y = \\frac{1}{2}\\left[10\\ln(x+1) - 5\\ln(2x+1)\\right] = 5\\ln(x+1) - \\frac{5}{2}\\ln(2x+1)", why: "Log laws turn powers and quotients into simple linear sums." },
          { label: "Differentiate implicitly with respect to x", math: "\\frac{1}{y}\\frac{dy}{dx} = \\frac{5}{x+1} - \\frac{5}{2} \\cdot \\frac{2}{2x+1} = \\frac{5}{x+1} - \\frac{5}{2x+1}", why: "Remember Chain Rule on $\\ln(2x+1)$ contributes factor $2$." },
          { label: "Multiply by y to isolate dy/dx", math: "\\frac{dy}{dx} = \\sqrt{\\frac{(x+1)^{10}}{(2x+1)^5}}\\left(\\frac{5}{x+1} - \\frac{5}{2x+1}\\right)", why: "Always substitute the original $y$ back in terms of $x$." },
        ],
        finalAnswer: "$\\frac{dy}{dx} = \\sqrt{\\frac{(x+1)^{10}}{(2x+1)^5}}\\left(\\frac{5}{x+1} - \\frac{5}{2x+1}\\right)$.",
      },
    ],
    quickChecks: [
      {
        id: "3-6-q1",
        prompt: "Differentiate $y = \\ln(\\ln x)$.",
        options: ["$\\frac{1}{\\ln x}$", "$\\frac{1}{x \\ln x}$", "$\\frac{\\ln x}{x}$", "$\\frac{1}{x^2}$"],
        correctIndex: 1,
        hint: "Chain Rule: $\\frac{g'(x)}{g(x)}$ with $g(x) = \\ln x$.",
        explanation: "$\\frac{1/x}{\\ln x} = \\frac{1}{x\\ln x}$.",
      },
      {
        id: "3-6-q2",
        prompt: "Differentiate $y = x^x$ for $x > 0$.",
        options: ["$x \\cdot x^{x-1}$", "$x^x \\ln x$", "$x^x (\\ln x + 1)$", "$x^x$"],
        correctIndex: 2,
        hint: "Set $\\ln y = x\\ln x$ and differentiate both sides.",
        explanation: "$\\frac{y'}{y} = 1\\cdot\\ln x + x\\cdot\\frac{1}{x} = \\ln x + 1 \\implies y' = x^x(\\ln x + 1)$.",
      },
    ],
    keyTakeaways: [
      "$\\frac{d}{dx}\\ln|g(x)| = \\frac{g'(x)}{g(x)}$.",
      "Use Logarithmic Differentiation for $f(x)^{g(x)}$ and messy multi-factor products/quotients — and never forget to multiply by $y$ at the end!",
    ],
  },

  {
    slug: "3-9-related-rates-and-linearization",
    number: "3.9–3.10",
    title: "Related Rates & Linear Approximations",
    shortTitle: "Related Rates & Linearization",
    chapterId: "ch3",
    stewartRef: "Stewart §3.9 & §3.10 (pp. 245–257)",
    lectureRef: "Stewart Early Transcendentals",
    estimatedMinutes: 20,
    summary:
      "Link moving quantities in time via implicit differentiation with respect to t (sliding ladders, inflating balloons, filling cones), and use tangent-line linearization L(x) to estimate nonlinear values with astonishing accuracy.",
    prerequisites: ["3.4 The Chain Rule", "3.5 Implicit Differentiation", "2.7 Local Linearity"],
    hook: {
      question: "If you pull the base of a 10-ft ladder away from a wall at a steady $1\\text{ ft/s}$, does the top of the ladder slide down at a steady speed — or does it accelerate violently near the floor?",
      story:
        "Even though the base moves steadily at $dx/dt = 1\\text{ ft/s}$, the rigid constraint $x^2 + y^2 = 100$ forces $2x\\frac{dx}{dt} + 2y\\frac{dy}{dt} = 0$, so $\\frac{dy}{dt} = -\\frac{x}{y}\\frac{dx}{dt}$. As the top nears the floor ($y \\to 0$), the ratio $-x/y$ explodes! Differentiating geometric equations with respect to time $t$ turns static geometry into living motion!",
    },
    visuals: [
      {
        kind: "related-rates-ladder",
        title: "Sliding 10-ft Ladder: Static Constraint x² + y² = 100 in Motion",
        caption:
          "The green foot slides right at a constant dx/dt = +1.00 ft/s. Watch the red top velocity dy/dt = -(x/y)·dx/dt accelerate dramatically as y shrinks toward the floor!",
        tryPrompts: [
          "Pause when x ≈ 6.0 ft (so y = 8.0 ft): confirm dy/dt = -(6/8)(1) = -0.75 ft/s.",
          "Scrub x close to 9.4 ft: watch dy/dt plunge past -2.7 ft/s even though the base never sped up!",
        ],
      },
    ],
    blocks: [
      {
        type: "prose",
        heading: "The 5-Step Related Rates Blueprint (Stewart §3.9)",
        paragraphs: [
          "**1. Draw & Label:** Sketch the scene and assign variables to EVERY quantity that changes with time $t$ (keep truly fixed numbers like ladder length $10$ as constants).",
          "**2. List Knowns & Target:** Write down the given rate(s) (e.g. $dx/dt = 1$) and the unknown rate ($dy/dt = ?$) at the specific snapshot instant.",
          "**3. Write the Linking Equation:** Connect the variables using Pythagoras, similar triangles, trig, or volume/area formulas.",
          "**4. Differentiate with Respect to $t$:** Apply the Chain Rule to every changing variable **BEFORE** plugging in snapshot numbers!",
          "**5. Substitute Snapshot Values & Solve:** Only NOW plug in the frozen instant's numbers and state units + sign clearly.",
        ],
      },
      {
        type: "definition",
        title: "Linear Approximation (Linearization) & Differentials",
        source: "Stewart §3.10",
        body: "Near $x = a$, a differentiable curve hugs its tangent line $L(x)$, giving a fast, accurate estimate of $f(x)$ and its change $\\Delta y \\approx dy$:",
        formula: "L(x) = f(a) + f'(a)(x - a), \\qquad dy = f'(x)\\,dx",
      },
    ],
    misconceptions: [
      {
        trap: "Plugging the snapshot value (like $x = 6$) into $x^2 + y^2 = 100$ BEFORE differentiating!",
        whyItHappens: "Wanting to simplify early.",
        correction: "If you plug in $x = 6$ before differentiating, $x$ becomes a frozen constant with derivative $0$! **Differentiate first, substitute snapshot numbers second!**",
      },
    ],
    workedExamples: [
      {
        title: "Estimating √(4.08) Using Linear Approximation",
        source: "Stewart §3.10 Example 1",
        difficulty: "Foundation",
        problem: "Find the linearization $L(x)$ of $f(x) = \\sqrt{x}$ at $a = 4$, and use it to estimate $\\sqrt{4.08}$.",
        strategy: "Compute $f(4)$ and $f'(4)$, build the tangent line $L(x)$, and evaluate at $x = 4.08$.",
        steps: [
          { label: "Find anchor point and slope at a = 4", math: "f(4) = \\sqrt{4} = 2, \\qquad f'(x) = \\frac{1}{2\\sqrt{x}} \\implies f'(4) = \\frac{1}{4}", why: "$a = 4$ is a nearby perfect square whose root is exact." },
          { label: "Write linearization L(x)", math: "L(x) = 2 + \\frac{1}{4}(x - 4)", why: "This is simply the tangent line at $(4, 2)$." },
          { label: "Estimate at x = 4.08", math: "\\sqrt{4.08} \\approx 2 + \\frac{1}{4}(0.08) = 2.02", why: "Actual value is $2.01990\\dots$ — accurate to $0.005\\%$!" },
        ],
        finalAnswer: "$L(x) = 2 + \\frac{1}{4}(x - 4)$, so $\\sqrt{4.08} \\approx 2.02$.",
      },
    ],
    quickChecks: [
      {
        id: "3-9-q1",
        prompt: "Air is pumped into a spherical balloon ($V = \\frac{4}{3}\\pi r^3$) so its radius increases at $2\\text{ cm/s}$. How fast is volume increasing when $r = 5\\text{ cm}$?",
        options: ["$50\\pi\\text{ cm}^3/\\text{s}$", "$100\\pi\\text{ cm}^3/\\text{s}$", "$200\\pi\\text{ cm}^3/\\text{s}$", "$400\\pi\\text{ cm}^3/\\text{s}$"],
        correctIndex: 2,
        hint: "Compute $\\frac{dV}{dt} = 4\\pi r^2 \\frac{dr}{dt}$.",
        explanation: "$\\frac{dV}{dt} = 4\\pi (5^2)(2) = 200\\pi\\text{ cm}^3/\\text{s}$.",
      },
      {
        id: "3-9-q2",
        prompt: "For $f(x) = e^x$ near $a = 0$, what is the linear approximation $L(x)$?",
        options: ["$L(x) = x$", "$L(x) = 1 + x$", "$L(x) = 1 - x$", "$L(x) = e + x$"],
        correctIndex: 1,
        hint: "$f(0) = 1$ and $f'(0) = 1$.",
        explanation: "$L(x) = f(0) + f'(0)(x - 0) = 1 + x$.",
      },
    ],
    keyTakeaways: [
      "In Related Rates, **always differentiate with respect to $t$ BEFORE substituting snapshot values**.",
      "Linearization $L(x) = f(a) + f'(a)(x - a)$ turns any smooth curve into a quick straight-line calculator near $a$.",
    ],
  },
];
