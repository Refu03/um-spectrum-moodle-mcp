import type { TopicLesson } from "../types";

export const STATS_MOD2_TOPICS: TopicLesson[] = [
  {
    slug: "w4a-probability-rules-and-independence",
    number: "W4.1",
    title: "Probability Rules, Conditional Probability & Independence",
    shortTitle: "Probability & Independence",
    chapterId: "s-mod2",
    stewartRef: "SIX1004 / SIX1016 / GBS0028 · Week 4 (§4.1)",
    lectureRef: "Lec4.pdf Slides 1–14 (Dr. Tan Shay Kee)",
    tutorialRef: "Tutorial 4 (Part A)",
    estimatedMinutes: 20,
    summary:
      "Translate English probability phrases into set notation, master Addition, Complement, Conditional, and Multiplication rules, build probability trees for sampling without replacement, and never confuse independence with mutual exclusivity.",
    prerequisites: ["Basic set notation (∪, ∩, complement)"],
    hook: {
      question: "If Event A and Event B are **mutually exclusive** (they can never happen together), are they **independent** — or are they maximally **dependent**?",
      story:
        "This is the #1 probability misconception in university exams! If $A$ and $B$ are mutually exclusive (with non-zero probabilities), learning that $A$ just happened tells you with **100% certainty** that $B$ did NOT happen ($P(B \\mid A) = 0 \\neq P(B)$)! That means mutually exclusive events are **strongly dependent** — independent events MUST overlap with $P(A \\cap B) = P(A)P(B) > 0$!",
    },
    visuals: [
      {
        kind: "stats-probability-discrete",
        title: "Probability Mass Explorer: Seeing Valid Probabilities Sum to 1",
        caption:
          "Every valid probability model assigns non-negative chances summing to 1. Use the interactive cutoff slider k to verify the Complement Rule visually: P(X > k) = 1 - P(X ≤ k)!",
        tryPrompts: [
          "Pause and set k = 0 on Binomial(12, 0.35): notice 'At least one' P(X ≥ 1) is simply 1 minus the tiny green bar at x = 0!",
          "Watch how changing p shifts probability mass left or right while the total sum of all bars always equals 1.0000.",
        ],
      },
    ],
    blocks: [
      {
        type: "formula-grid",
        heading: "Essential Probability Rules (Week 4 §4.1)",
        items: [
          { name: "Addition Rule", formula: "P(A \\cup B) = P(A) + P(B) - P(A \\cap B)", meaning: "Subtract the overlap $A \\cap B$ so it isn't double-counted; equals $P(A)+P(B)$ if mutually exclusive." },
          { name: "Complement Rule", formula: "P(A^c) = 1 - P(A), \\quad P(\\text{at least 1}) = 1 - P(\\text{none})", meaning: "Turning 'at least one' into $1 - P(\\text{none})$ saves huge algebra!" },
          { name: "Conditional Probability", formula: "P(A \\mid B) = \\frac{P(A \\cap B)}{P(B)} \\quad (P(B) > 0)", meaning: "Shrinks the reference sample space from $S$ down to $B$ — note $P(A\\mid B) \\neq P(B\\mid A)$!" },
          { name: "Multiplication & Independence", formula: "P(A \\cap B) = P(A)P(B \\mid A) \\;\\xrightarrow{\\text{indep.}}\\; P(A)P(B)", meaning: "Test independence numerically by checking whether $P(A\\cap B) = P(A)P(B)$ (or $P(A\\mid B) = P(A)$)." },
        ],
      },
      {
        type: "prose",
        heading: "Three Sources of Probability & Two-Way Tables",
        paragraphs: [
          "Probabilities arise in three ways: **Classical** (counting equally likely outcomes, e.g. fair die $3/6$), **Relative frequency** (long-run observed proportion, e.g. $10/500$ faults), and **Subjective** (informed expert judgement).",
          "In a **two-way table**, **marginal probabilities** come from row/column totals divided by the grand total $n$; **joint probabilities** $P(A \\cap B)$ divide an interior cell by $n$; and **conditional probabilities** $P(A \\mid B)$ divide that interior cell by the **row or column total of $B$**!",
        ],
      },
    ],
    misconceptions: [
      {
        trap: "Equating $P(A \\mid B)$ with $P(B \\mid A)$ (the Prosecutor's Fallacy).",
        whyItHappens: "Both use the exact same numerator $P(A \\cap B)$, forgetting their denominators differ!",
        correction: "In Week 4 Slide 9's student table, $P(A \\mid O) = 24/60 = 0.40$ while $P(O \\mid A) = 24/40 = 0.60$. Always put the **given** event's total in the denominator!",
      },
    ],
    workedExamples: [
      {
        title: "Two-Way Table Independence Test & Sampling Without Replacement",
        source: "Week 4 Lec4.pdf Slides 8–11 · Tutorial 4 Q2–Q3",
        difficulty: "Standard",
        problem: "(a) Among 120 students, 72 study online ($O$), 48 attended support ($A$), and 30 did both ($O \\cap A$). Compute $P(O \\cup A)$, $P(A\\mid O)$, $P(O\\mid A)$, and test independence. (b) A box has 10 items with 3 defectives. Draw 2 without replacement: find $P(\\text{at least one defective})$.",
        strategy: "Apply Addition & Conditional formulas directly for (a), and use the Complement Rule $1 - P(\\text{both good})$ for (b).",
        steps: [
          { label: "Compute marginal, joint & union probabilities", math: "P(O) = \\frac{72}{120}=0.60, \\; P(A) = \\frac{48}{120}=0.40, \\; P(O\\cap A) = \\frac{30}{120}=0.25 \\implies P(O\\cup A) = 0.60+0.40-0.25 = 0.75", why: "Subtract the overlap $0.25$ once." },
          { label: "Compute conditionals and test independence", math: "P(A\\mid O) = \\frac{30}{72}=0.4167, \\; P(O\\mid A) = \\frac{30}{48}=0.625; \\quad P(O)P(A) = 0.24 \\neq 0.25 \\implies \\text{NOT independent}", why: "Because $P(O\\cap A) = 0.25 \\neq 0.24$, online mode and support attendance are dependent (and NOT mutually exclusive since $0.25 \\neq 0$)." },
          { label: "Part (b): Sampling without replacement via complement", math: "P(\\text{at least 1 def.}) = 1 - P(\\text{both good}) = 1 - \\frac{7}{10}\\cdot\\frac{6}{9} = 1 - \\frac{42}{90} = \\frac{48}{90} = \\frac{8}{15} \\approx 0.5333", why: "Notice the denominator drops from $10$ to $9$ on the second draw without replacement!" },
        ],
        finalAnswer: "(a) $P(O\\cup A)=0.75$, $P(A\\mid O)=0.4167$, $P(O\\mid A)=0.625$, dependent & not mutually exclusive; (b) $8/15 \\approx 0.5333$.",
      },
    ],
    quickChecks: [
      {
        id: "s-w4a-q1",
        prompt: "Three independent forms each have error probability $0.10$. What is $P(\\text{at least one form has an error})$?",
        options: ["$0.300$", "$0.271$", "$0.001$", "$0.729$"],
        correctIndex: 1,
        hint: "Week 4 Slide 13: Use $1 - P(\\text{no errors}) = 1 - (0.90)^3$.",
        explanation: "$1 - 0.90^3 = 1 - 0.729 = 0.271$.",
      },
      {
        id: "s-w4a-q2",
        prompt: "If $P(A) = 0.4$, $P(B) = 0.5$, and $A, B$ are mutually exclusive, what is $P(A \\cap B)$?",
        options: ["$0.20$", "$0.90$", "$0$", "$0.10$"],
        correctIndex: 2,
        hint: "Mutually exclusive means they cannot happen at the same time.",
        explanation: "By definition, mutually exclusive events have zero intersection: $P(A\\cap B) = 0$.",
      },
    ],
    keyTakeaways: [
      "Independent: $P(A\\cap B) = P(A)P(B)$; Mutually Exclusive: $P(A\\cap B) = 0$ — never mix them up!",
      "For 'at least one', always compute $1 - P(\\text{none})$.",
    ],
  },

  {
    slug: "w4b-discrete-binomial-poisson",
    number: "W4.2",
    title: "Discrete Random Variables, Binomial & Poisson Distributions",
    shortTitle: "Binomial & Poisson",
    chapterId: "s-mod2",
    stewartRef: "SIX1004 / SIX1016 / GBS0028 · Week 4 (§4.2)",
    lectureRef: "Lec4.pdf Slides 15–32 (Dr. Tan Shay Kee)",
    tutorialRef: "Tutorial 4 (Part B)",
    estimatedMinutes: 22,
    summary:
      "Compute expected value E(X) and variance Var(X) from any discrete pmf, recognize when to model counts with Binomial Bin(n, p) vs. Poisson(λ), scale Poisson rates across intervals (λ = rt), and verify model assumptions.",
    prerequisites: ["W4.1 Probability & Independence"],
    hook: {
      question: "When counting defects, how do you know immediately whether to reach for the **Binomial** formula or the **Poisson** formula?",
      story:
        "Ask one simple question: **Is there a fixed number of trials $n$ with a known ceiling (e.g., 20 inspected items), OR are you counting events arriving in a continuous interval of time/length/area with no hard upper cap (e.g., faults per metre of cable, calls per hour)?** Fixed $n$ independent Yes/No trials → **Binomial**! Constant average rate in an interval → **Poisson**!",
    },
    visuals: [
      {
        kind: "stats-probability-discrete",
        title: "Interactive Binomial Bin(n, p) & Poisson(λ) Distribution Lab",
        caption:
          "Toggle between Binomial and Poisson models, adjust n, p, or λ, and drag the green cumulative cutoff k to watch P(X ≤ k) sum the highlighted bars while the yellow line tracks E(X).",
        tryPrompts: [
          "On Binomial, slide p from 0.10 to 0.50 to 0.90: watch the distribution flip from right-skewed to perfectly symmetric to left-skewed!",
          "Switch to Poisson and increase λ from 1.0 to 7.0: notice how Variance = Mean = λ makes the bars spread wider as the peak moves right.",
        ],
      },
    ],
    blocks: [
      {
        type: "formula-grid",
        heading: "Discrete Random Variable, Binomial & Poisson Master Formulas",
        items: [
          { name: "General Discrete PMF", formula: "\\mu = E(X) = \\sum x p(x), \\quad \\sigma^2 = \\sum x^2 p(x) - \\mu^2", meaning: "Requires $p(x) \\ge 0$ and $\\sum p(x) = 1$." },
          { name: "Binomial X ~ Bin(n, p)", formula: "P(X = x) = \\binom{n}{x}p^x(1-p)^{n-x}, \\quad x=0,\\dots,n", meaning: "Mean $= np$, Variance $= np(1-p)$. Needs fixed $n$, binary outcome, independent trials, constant $p$." },
          { name: "Poisson X ~ Poisson(λ)", formula: "P(X = x) = \\frac{e^{-\\lambda}\\lambda^x}{x!}, \\quad x=0,1,2,\\dots", meaning: "Mean $= \\lambda$, Variance $= \\lambda$, SD $= \\sqrt{\\lambda}$. Scale rate cleanly via $\\lambda = r \\cdot t$!" },
        ],
      },
      {
        type: "callout",
        tone: "warning",
        title: "When Binomial Fails (Sampling Without Replacement!)",
        body: "Drawing 4 balls **without replacement** from a small bag of 10 balls is **NOT** binomial because the probability $p$ changes after each draw (dependent trials)! However, when sampling a tiny fraction of a huge population ($n/N < 0.05$), Binomial is an accurate approximation.",
      },
    ],
    misconceptions: [
      {
        trap: "Forgetting to scale $\\lambda$ when the Poisson time window changes (e.g., 3 requests/hour asked for 20 minutes).",
        whyItHappens: "Plugging $\\lambda = 3$ straight into $e^{-\\lambda}\\lambda^x/x!$ without checking units.",
        correction: "Always match $\\lambda = r \\cdot t$ to the **exact** interval requested! For 20 minutes ($1/3$ hour) at $3/\\text{hr}$, $\\lambda = 3 \\times \\frac{1}{3} = 1$!",
      },
    ],
    workedExamples: [
      {
        title: "Expected Value, Binomial Faults & Scaled Poisson Arrivals",
        source: "Week 4 Lec4.pdf Slides 21, 24, 30",
        difficulty: "Standard",
        problem: "(a) For $X \\sim \\text{Bin}(5, 0.10)$, find $P(X = 2)$ and $P(X \\ge 1)$. (b) Requests arrive at $3/\\text{hr}$ under a Poisson process: find $P(X = 2)$ in 1 hour, and $P(Y = 0)$ in 20 minutes.",
        strategy: "Plug directly into Binomial and Poisson pmfs, scaling $\\lambda = 3(20/60) = 1$ for part (b).",
        steps: [
          { label: "Binomial P(X = 2) and P(X ≥ 1)", math: "P(X=2) = \\binom{5}{2}(0.10)^2(0.90)^3 = 10(0.01)(0.729) = 0.0729; \\quad P(X\\ge 1) = 1 - (0.90)^5 = 0.4095", why: "There are $\\binom{5}{2} = 10$ arrangements of 2 faults among 5 items." },
          { label: "Poisson 1-hour (λ = 3) and 20-minute (λ = 1)", math: "P(X=2) = \\frac{e^{-3}3^2}{2!} = 0.2240; \\qquad \\lambda_{20\\text{m}} = 3\\cdot\\frac{1}{3} = 1 \\implies P(Y=0) = e^{-1} = 0.3679", why: "Rate scales linearly with interval length." },
        ],
        finalAnswer: "(a) $0.0729$ and $0.4095$; (b) $0.2240$ and $0.3679$.",
      },
    ],
    quickChecks: [
      {
        id: "s-w4b-q1",
        prompt: "Requests arrive at $6$ per hour under a Poisson process. What is the probability of **zero** requests in a 30-minute period?",
        options: ["$e^{-6}$", "$e^{-3}$", "$3e^{-3}$", "$1 - e^{-3}$"],
        correctIndex: 1,
        hint: "Week 4 Slide 32: Scale $\\lambda = 6 \\times 0.5 = 3$ first!",
        explanation: "With $\\lambda = 3$, $P(X = 0) = \\frac{e^{-3}3^0}{0!} = e^{-3} \\approx 0.0498$.",
      },
      {
        id: "s-w4b-q2",
        prompt: "For $X \\sim \\text{Bin}(20, 0.25)$, what are $E(X)$ and $\\text{Var}(X)$?",
        options: ["$E=5, \\text{Var}=5$", "$E=5, \\text{Var}=3.75$", "$E=4, \\text{Var}=3$", "$E=5, \\text{Var}=1.94$"],
        correctIndex: 1,
        hint: "Use $E = np$ and $\\text{Var} = np(1-p)$.",
        explanation: "$E(X) = 20(0.25) = 5$ and $\\text{Var}(X) = 5(0.75) = 3.75$.",
      },
    ],
    keyTakeaways: [
      "Binomial = fixed $n$ independent binary trials ($E=np$, $\\text{Var}=np(1-p)$).",
      "Poisson = count in fixed time/space interval ($E=\\text{Var}=\\lambda = rt$).",
    ],
  },

  {
    slug: "w4c-continuous-normal-and-zscores",
    number: "W4.3",
    title: "Normal Distribution, Z-Scores, Percentiles & Binomial Approximation",
    shortTitle: "Normal Distribution & Z-Scores",
    chapterId: "s-mod2",
    stewartRef: "SIX1004 / SIX1016 / GBS0028 · Week 4 (§4.3)",
    lectureRef: "Lec4.pdf Slides 33–48 (Dr. Tan Shay Kee)",
    tutorialRef: "Tutorial 4 (Part C)",
    estimatedMinutes: 20,
    summary:
      "Master continuous probability as area under a density curve, standardize any Normal variable to Z ~ N(0, 1), read left-cumulative Φ(z) tables cleanly, solve backwards for percentiles, and apply continuity correction for Normal approximation to Binomial.",
    prerequisites: ["W4.2 Binomial & Poisson"],
    hook: {
      question: "For a continuous variable like travel time, why is $P(X = 30.000\\dots) = 0$ — and how does a single $Z$-table solve EVERY Normal problem on Earth?",
      story:
        "A single point on a continuous line has zero width, so the rectangle above it has zero area! Probabilities for continuous variables live strictly in **intervals** (areas under the density curve). And because shifting by $\\mu$ and scaling by $\\sigma$ maps EVERY bell curve onto the exact same universal bell curve $Z \\sim N(0, 1)$, one table $\\Phi(z)$ unlocks every Normal calculation!",
    },
    visuals: [
      {
        kind: "stats-normal-zscore",
        title: "Normal Distribution N(μ, σ²) & Left-Cumulative Φ(z) Area Lab",
        caption:
          "Watch the yellow value x sweep across N(60, 10²), converting live to Z = (x - μ)/σ while shading Left Tail Φ(z), Right Tail 1 - Φ(z), or Central Symmetry bands!",
        tryPrompts: [
          "Pause at x = 70 (z = +1.00) on 'Left Tail Φ(z)': verify Φ(1.00) = 0.8413 (Week 4 Slide 39)!",
          "Switch to 'Central Band' and pause at x = 80 (z = 2.00): confirm the Empirical Rule 95.45% (~95%) lies within μ ± 2σ!",
        ],
      },
    ],
    blocks: [
      {
        type: "formula-grid",
        heading: "Normal Distribution, Percentiles & Continuity Correction",
        items: [
          { name: "Standardization (Z-Score)", formula: "Z = \\frac{X - \\mu}{\\sigma} \\sim N(0, 1)", meaning: "Divide by **SD $\\sigma$**, NEVER by variance $\\sigma^2$! $N(60, 10^2)$ has $\\sigma = 10$." },
          { name: "Left-Cumulative Table Φ(z)", formula: "P(Z > z) = 1 - \\Phi(z), \\quad P(a < Z < b) = \\Phi(b) - \\Phi(a)", meaning: "By symmetry, $\\Phi(-z) = 1 - \\Phi(z)$. Always sketch the shaded tail first!" },
          { name: "Working Backwards (Percentile)", formula: "x_q = \\mu + z_q\\,\\sigma, \\quad \\text{where } \\Phi(z_q) = q", meaning: "Converts a target left-tail probability $q$ (e.g. 1% warranty) back into an $X$ cutoff." },
          { name: "Normal Approx. to Binomial", formula: "Y \\sim N\\big(np,\\, np(1-p)\\big), \\quad P(X \\le k) \\approx P(Y < k + 0.5)", meaning: "Check $np \\ge 10$ and $n(1-p) \\ge 10$; apply $\\pm 0.5$ **continuity correction**!" },
        ],
      },
    ],
    misconceptions: [
      {
        trap: "Dividing by variance $\\sigma^2$ instead of standard deviation $\\sigma$ when computing $Z$.",
        whyItHappens: "Seeing $X \\sim N(60, 100)$ and dividing by $100$ instead of $\\sqrt{100} = 10$.",
        correction: "In standard notation $N(\\mu, \\sigma^2)$, the second number is **variance** — always take its square root to get $\\sigma$!",
      },
    ],
    workedExamples: [
      {
        title: "Warranty-Period Inverse Normal & Binomial Continuity Correction",
        source: "Week 4 Lec4.pdf Slides 45 & 48",
        difficulty: "Standard",
        problem: "(a) Calculator lifetime $X \\sim N(54, 8^2)$ months. Find warranty $w$ so only $1\\%$ fail before $w$. (b) For $X \\sim \\text{Bin}(100, 0.5)$, approximate $P(45 \\le X \\le 55)$ using Normal with continuity correction.",
        strategy: "Use $z_{0.01} = -2.3263$ for (a), and expand $[45, 55]$ by $\\pm 0.5$ to $(44.5, 55.5)$ for (b).",
        steps: [
          { label: "Part (a): Inverse Normal percentile", math: "P(X < w) = 0.01 \\implies z_{0.01} = -2.3263 \\implies w = 54 + (-2.3263)(8) = 35.39\\text{ months}", why: "Choose a 35-month whole-month warranty to keep replacements under 1%." },
          { label: "Part (b): Continuity correction on Bin(100, 0.5)", math: "\\mu = 50, \\; \\sigma = \\sqrt{100(0.5)(0.5)} = 5; \\quad P(44.5 < Y < 55.5) = \\Phi(1.1) - \\Phi(-1.1) = 0.7287", why: "Including integer endpoints $45$ and $55$ extends boundaries outward by $0.5$ on each side." },
        ],
        finalAnswer: "(a) $w = 35.39$ months ($\approx 35$ months); (b) $0.7287$.",
      },
    ],
    quickChecks: [
      {
        id: "s-w4c-q1",
        prompt: "Travel time follows $T \\sim N(30, 5^2)$ minutes. Find $P(T > 40)$.",
        options: ["$0.9772$", "$0.0228$", "$0.1587$", "$0.0500$"],
        correctIndex: 1,
        hint: "Week 4 Slide 46: Compute $z = (40 - 30)/5 = 2.00$, then take the RIGHT tail $1 - \\Phi(2)$.",
        explanation: "$P(Z > 2) = 1 - 0.9772 = 0.0228$.",
      },
      {
        id: "s-w4c-q2",
        prompt: "To approximate $P(X \\ge 12)$ for a Binomial random variable $X$ using Normal $Y$ with continuity correction, which continuous event do we evaluate?",
        options: ["$P(Y > 12.5)$", "$P(Y > 11.5)$", "$P(Y < 12.5)$", "$P(Y > 12)$"],
        correctIndex: 1,
        hint: "To INCLUDE integer $12$ and everything above it, start $0.5$ to the LEFT of $12$.",
        explanation: "The discrete bar at $12$ spans $[11.5, 12.5]$, so $X \\ge 12$ maps to $Y > 11.5$.",
      },
    ],
    keyTakeaways: [
      "Always sketch the Normal curve and shade the target area before looking up $\\Phi(z)$.",
      "Backwards percentile formula: $x_q = \\mu + z_q\\sigma$ (convert right tails to left tails first!).",
    ],
  },
];
