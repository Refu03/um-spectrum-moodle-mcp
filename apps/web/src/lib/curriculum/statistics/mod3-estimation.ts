import type { TopicLesson } from "../types";

export const STATS_MOD3_TOPICS: TopicLesson[] = [
  {
    slug: "w5a-sampling-distributions-and-clt",
    number: "W5.1",
    title: "Sampling Distributions, Standard Error, FPC & Central Limit Theorem",
    shortTitle: "Sampling Dist. & CLT",
    chapterId: "s-mod3",
    stewartRef: "SIX1004 / SIX1016 / GBS0028 · Week 5 (Part 1)",
    lectureRef: "Lec5.pdf Slides 1–23 (Dr. Tan Shay Kee)",
    tutorialRef: "Tutorial 5 (Q1–Q5)",
    estimatedMinutes: 22,
    summary:
      "Separate population, sample, and sampling distributions clearly, calculate standard errors for means and proportions (including Finite Population Correction), and watch the Central Limit Theorem transform skewed populations into Normal sample means.",
    prerequisites: ["W4.3 Normal Distribution & Z-Scores", "W3 Sampling Methods"],
    hook: {
      question: "How can we use a Normal $Z$-table to find probabilities about a sample mean $\\bar{X}$ when the underlying population is **heavily skewed**?",
      story:
        "Averaging $n$ independent observations cancels out wild highs against lows! That miracle is the **Central Limit Theorem (CLT)**: even if individual values come from a jagged, right-skewed distribution, the distribution of their **sample average $\\bar{X}$** tightens by $\\frac{1}{\\sqrt{n}}$ and morphs into a smooth bell curve once $n$ is large enough ($n \\ge 30$ rule of thumb)!",
    },
    visuals: [
      {
        kind: "stats-clt-sampling",
        title: "Live Central Limit Theorem Convergence & Standard Error Shrinkage",
        caption:
          "Purple dashed: a strongly right-skewed population (μ=2, σ=2). Blue solid: exact sampling distribution of x̄ as sample size n grows from 1 to 60! Watch it pull inward (SE = σ/√n) and lock onto the green Normal CLT curve!",
        tryPrompts: [
          "Pause at n = 2 vs. n = 35: notice how the skewness melts completely away and the peak sharpens tightly around μ = 2!",
          "Notice the square-root law: quadrupling n from 16 to 64 cuts the Standard Error in HALF!",
        ],
      },
    ],
    blocks: [
      {
        type: "formula-grid",
        heading: "Sampling Distribution Formulas (Week 5 Slides 10–23)",
        items: [
          { name: "Mean & SE of x̄", formula: "E(\\bar{X}) = \\mu, \\qquad \\text{SE}(\\bar{X}) = \\frac{\\sigma}{\\sqrt{n}}", meaning: "Standard Error = SD of the *sampling distribution* (never confuse with individual SD $\\sigma$!)." },
          { name: "Finite Population Correction", formula: "\\text{SE}(\\bar{X}) = \\frac{\\sigma}{\\sqrt{n}}\\sqrt{\\frac{N - n}{N - 1}}", meaning: "Use when sampling **without replacement** from a finite population with $n/N > 0.05$." },
          { name: "CLT Standardization", formula: "Z = \\frac{\\bar{X} - \\mu}{\\sigma / \\sqrt{n}} \\approx N(0, 1)", meaning: "Exact for ANY $n$ if population is Normal; approximate for $n \\ge 30$ under CLT." },
          { name: "Sampling Dist. of p̂", formula: "E(\\hat{P}) = p, \\qquad \\text{SE}(\\hat{P}) = \\sqrt{\\frac{p(1-p)}{n}}", meaning: "Approximately Normal when $np \\ge 10$ and $n(1-p) \\ge 10$." },
        ],
      },
      {
        type: "callout",
        tone: "warning",
        title: "Sampling Error vs. Recording (Nonsampling) Error",
        body: "Sampling error ($\\bar{x} - \\mu$) arises naturally from observing a subset rather than the full population. Recording/measurement mistakes (e.g. typing 82 instead of 80) are **nonsampling errors** — and remember, a large convenience sample STILL cannot be rescued by the CLT!",
      },
    ],
    misconceptions: [
      {
        trap: "Forgetting to divide $\\sigma$ by $\\sqrt{n}$ when calculating $P(a < \\bar{X} < b)$.",
        whyItHappens: "Confusing an individual observation $X$ (spread $\\sigma$) with a sample mean $\\bar{X}$ (spread $\\sigma/\\sqrt{n}$).",
        correction: "Ask: 'Is the question about ONE individual ($X$) or an AVERAGE of $n$ individuals ($\\bar{X}$)?' For $\\bar{X}$, ALWAYS divide by $\\text{SE} = \\sigma/\\sqrt{n}$!",
      },
    ],
    workedExamples: [
      {
        title: "CLT Probability for a Skewed Population & FPC Check",
        source: "Week 5 Lec5.pdf Slides 13 & 21 · Tutorial 5 Q3 & Q5",
        difficulty: "Standard",
        problem: "(a) Weekly study time is right-skewed with $\\mu = 8.4\\text{ h}, \\sigma = 2.7\\text{ h}$. For an independent sample of $n = 45$ students, find $P(8 < \\bar{X} < 9)$. (b) From $N = 5000$ employees ($\\sigma = 3.70$), compute $\\text{SE}(\\bar{X})$ for $n = 300$ without replacement.",
        strategy: "Use CLT ($n = 45 \\ge 30$) for (a); check $n/N = 300/5000 = 0.06 > 0.05$ so include FPC for (b).",
        steps: [
          { label: "Part (a): Standard Error and Z limits", math: "\\text{SE} = \\frac{2.7}{\\sqrt{45}} = 0.4025; \\quad z_L = \\frac{8 - 8.4}{0.4025} = -0.994, \\quad z_U = \\frac{9 - 8.4}{0.4025} = 1.491", why: "Because $n = 45 \\ge 30$, $\\bar{X}$ is approximately Normal despite population skewness." },
          { label: "Evaluate Φ(1.491) - Φ(-0.994)", math: "P(8 < \\bar{X} < 9) \\approx 0.9320 - 0.1602 = 0.7718", why: "About $77.2\\%$ of random samples of 45 students average between 8 and 9 hours." },
          { label: "Part (b): Apply FPC since n/N = 0.06 > 0.05", math: "\\text{SE}(\\bar{X}) = \\frac{3.70}{\\sqrt{300}}\\sqrt{\\frac{5000 - 300}{5000 - 1}} = 0.2136 \\times 0.9696 = 0.2071", why: "Sampling a noticeable fraction ($6\\%$) without replacement reduces sampling variability slightly." },
        ],
        finalAnswer: "(a) $0.7718$; (b) $\\text{RM } 0.2071$.",
      },
    ],
    quickChecks: [
      {
        id: "s-w5a-q1",
        prompt: "If sample size $n$ increases from $25$ to $100$ (independent sampling), how does $\\text{SE}(\\bar{X})$ change?",
        options: ["Divided by $4$", "Divided by $2$ (halved)", "Doubled", "Unchanged"],
        correctIndex: 1,
        hint: "Week 5 Slide 48: $\\sqrt{100} = 10$ vs. $\\sqrt{25} = 5$.",
        explanation: "$\\text{SE} = \\sigma/\\sqrt{n}$ shrinks by factor $\\sqrt{100/25} = 2$, so it is **halved**.",
      },
      {
        id: "s-w5a-q2",
        prompt: "If $80\\%$ of batteries last 70+ months and $n = 100$ are sampled independently, what is $\\text{SE}(\\hat{P})$?",
        options: ["$0.0016$", "$0.04$", "$0.40$", "$0.08$"],
        correctIndex: 1,
        hint: "Compute $\\sqrt{p(1-p)/n} = \\sqrt{0.8(0.2)/100}$.",
        explanation: "$\\sqrt{0.16/100} = \\sqrt{0.0016} = 0.04$.",
      },
    ],
    keyTakeaways: [
      "Keep three distributions distinct: Population (individuals), Sample (one dataset), Sampling Distribution (statistic across repeated samples).",
      "CLT makes $\\bar{X}$ approximately Normal for large $n$ ($n \\ge 30$) with $\\text{SE} = \\sigma/\\sqrt{n}$ (add FPC when $n/N > 0.05$).",
    ],
  },

  {
    slug: "w5b-confidence-intervals-and-sample-size",
    number: "W5.2",
    title: "Confidence Intervals (z, t, Proportion) & Sample Size Planning",
    shortTitle: "Confidence Intervals & n",
    chapterId: "s-mod3",
    stewartRef: "SIX1004 / SIX1016 / GBS0028 · Week 5 (Part 2)",
    lectureRef: "Lec5.pdf Slides 24–48 (Dr. Tan Shay Kee)",
    tutorialRef: "Tutorial 5 (Q6–Q10)",
    estimatedMinutes: 22,
    summary:
      "Understand unbiased and consistent estimators, build and interpret z, Student-t, and Wald proportion confidence intervals accurately, and plan required sample sizes (always rounding UP!) before collecting data.",
    prerequisites: ["W5.1 Sampling Dist. & CLT"],
    hook: {
      question: "Does a '95% confidence interval (39.03, 44.97) minutes' mean 95% of students take between 39 and 45 minutes to reach campus?",
      story:
        "**NO!** That interval estimates the **population mean $\\mu$**, NOT individual students! Imagine repeating the whole survey 100 times with new random samples: about **95 of those 100 intervals** will successfully trap the true hidden mean $\\mu$, and about 5 will miss by bad luck. The 95% describes the long-run reliability of the **method**!",
    },
    visuals: [
      {
        kind: "stats-clt-sampling",
        title: "95% Confidence Interval Coverage Lab (Click '95% CI Coverage'!)",
        caption:
          "Click the '95% CI Coverage' button above to watch 20 repeated random samples generate horizontal 95% confidence bars around the true yellow population mean μ = 50. Green bars capture μ; red bars miss!",
        tryPrompts: [
          "Click '95% CI Coverage' and watch all 20 intervals appear: 19 out of 20 (95%) cross the yellow line μ = 50, while 1 red bar misses purely by random sampling variation!",
          "Remember: once a single interval is computed, μ is a fixed number (either inside or outside) — confidence refers to the repeated-sampling procedure.",
        ],
      },
    ],
    blocks: [
      {
        type: "formula-grid",
        heading: "Confidence Interval & Sample Size Master Sheet (Week 5 Slide 47)",
        items: [
          { name: "CI for μ (σ known)", formula: "\\bar{x} \\pm z_{1-\\alpha/2}\\frac{\\sigma}{\\sqrt{n}}", meaning: "Critical $z$: $90\\%\\to 1.645$, $95\\%\\to 1.960$, $98\\%\\to 2.326$, $99\\%\\to 2.576$." },
          { name: "CI for μ (σ unknown)", formula: "\\bar{x} \\pm t_{1-\\alpha/2,\\,n-1}\\frac{s}{\\sqrt{n}}", meaning: "Heavier $t$-tails account for the extra uncertainty of estimating $\\sigma$ with $s$!" },
          { name: "CI for Proportion p (Wald)", formula: "\\hat{p} \\pm z_{1-\\alpha/2}\\sqrt{\\frac{\\hat{p}(1-\\hat{p})}{n}}", meaning: "Requires large sample ($n\\hat{p} \\ge 10$ and $n(1-\\hat{p}) \\ge 10$)." },
          { name: "Sample Size Planning (Round UP!)", formula: "n = \\left\\lceil\\left(\\frac{z\\sigma}{E}\\right)^2\\right\\rceil, \\qquad n = \\left\\lceil\\frac{z^2 p^*(1-p^*)}{E^2}\\right\\rceil", meaning: "Always round **UP** ($\\lceil n_0 \\rceil$) so margin of error stays $\\le E$; use $p^*=0.5$ if no prior estimate exists." },
        ],
      },
      {
        type: "prose",
        heading: "Estimator Properties & Controlling Interval Width",
        paragraphs: [
          "An estimator $T$ is **unbiased** if $E(T) = \\theta$ (no systematic miss: $E(\\bar{X}) = \\mu$, $E(\\hat{P}) = p$, $E(s^2) = \\sigma^2$), and **consistent** if it concentrates tightly onto $\\theta$ as $n \\to \\infty$ ($\\text{Var}(\\bar{X}) = \\sigma^2/n \\to 0$).",
          "Margin of error $E = \\text{critical value} \\times \\text{SE}$ gets **wider** with higher confidence or larger $\\sigma$, and gets **narrower** with a larger sample size $n$ (to halve $E$, you must **quadruple** $n$!).",
        ],
      },
    ],
    misconceptions: [
      {
        trap: "Rounding sample size $n_0 = 4146.12$ DOWN to $4146$ using standard rounding.",
        whyItHappens: "Forgetting that $n_0$ is a minimum threshold to keep error $\\le E$.",
        correction: "With $4146$, the margin of error slightly EXCEEDS $E$! Always round **UP** to the next integer ($4147$). And if only $75\\%$ respond, invite $\\lceil n / 0.75 \\rceil$ people!",
      },
    ],
    workedExamples: [
      {
        title: "Unknown-σ Student-t CI & Conservative Proportion Sample Size",
        source: "Week 5 Lec5.pdf Slides 35 & 44",
        difficulty: "Standard",
        problem: "(a) $n = 25$ families have mean healthcare spending $\\bar{x} = \\text{RM}253$ and $s = \\text{RM}47$ (normal population). Build a $98\\%$ CI for $\\mu$. (b) Find sample size $n$ for a $99\\%$ CI for a proportion with $E = 0.02$ and no prior estimate.",
        strategy: "Use $t_{0.99, 24} = 2.4922$ for (a), and conservative $p^* = 0.5$ with $z_{0.995} = 2.5758$ for (b).",
        steps: [
          { label: "Part (a): Student-t interval (df = 24)", math: "\\text{SE} = \\frac{47}{\\sqrt{25}} = 9.4, \\quad E = 2.4922(9.4) = 23.43 \\implies 253 \\pm 23.43 = (229.57, 276.43)", why: "$\\sigma$ is unknown and replaced by $s$, requiring Student's $t$ with $\\text{df} = n - 1 = 24$." },
          { label: "Part (b): Conservative proportion sample size", math: "n_0 = \\frac{(2.5758)^2(0.5)(0.5)}{(0.02)^2} = 4146.81 \\implies n = \\lceil 4146.81 \\rceil = 4147", why: "$p^*(1-p^*)$ is maximized at $p^* = 0.5$, guaranteeing worst-case precision." },
        ],
        finalAnswer: "(a) $(\\text{RM }229.57, \\text{RM }276.43)$; (b) At least **$4147$** usable independent observations.",
      },
    ],
    quickChecks: [
      {
        id: "s-w5b-q1",
        prompt: "Why is $t_{0.975, 24} = 2.064$ larger than $z_{0.975} = 1.960$?",
        options: [
          "Because $t$ is skewed right",
          "Because estimating unknown $\\sigma$ with $s$ adds extra uncertainty, giving heavier tails",
          "Because $95\\%$ confidence changes",
          "Only when $n > 30$",
        ],
        correctIndex: 1,
        hint: "Week 5 Slide 34: What happens to $t$ as $\\text{df} \\to \\infty$?",
        explanation: "Estimating $\\sigma$ with $s$ introduces extra variability, producing heavier tails that converge to $N(0,1)$ as $\\text{df}$ grows.",
      },
      {
        id: "s-w5b-q2",
        prompt: "To cut a confidence interval's margin of error $E$ in HALF (keeping confidence & $\\sigma$ fixed), how must $n$ change?",
        options: ["Double $n$", "Multiply $n$ by $4$", "Halve $n$", "Increase $n$ by $10$"],
        correctIndex: 1,
        hint: "Look at $E \\propto 1/\\sqrt{n}$ (or $n \\propto 1/E^2$).",
        explanation: "Since $n \\propto 1/E^2$, halving $E$ requires $4\\times$ as many observations!",
      },
    ],
    keyTakeaways: [
      "Unknown $\\sigma \\implies$ use Student's $t$ with $\\text{df} = n - 1$.",
      "Confidence level ($95\\%$) describes the long-run capture rate of the **procedure**, NOT a probability about individual data points.",
      "Sample size planning ALWAYS rounds **UP** ($\\lceil n_0 \\rceil$), using $p^* = 0.5$ when no pilot proportion is known.",
    ],
  },
];
