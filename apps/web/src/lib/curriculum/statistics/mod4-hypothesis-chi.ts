import type { TopicLesson } from "../types";

export const STATS_MOD4_TOPICS: TopicLesson[] = [
  {
    slug: "w6-hypothesis-testing-foundations-and-one-mean",
    number: "W6",
    title: "Hypothesis Testing Logic, Errors, p-Values & One-Sample Mean (z & t)",
    shortTitle: "Hypothesis Tests: 1 Mean",
    chapterId: "s-mod4",
    stewartRef: "SIX1004 / SIX1016 / GBS0028 · Week 6",
    lectureRef: "Test of Hypotheses.pdf & Lec67.pdf (Dr. Adina Najwa Kamarudin)",
    tutorialRef: "Tutorial 6",
    estimatedMinutes: 22,
    summary:
      "Master the 6-step hypothesis-testing framework, distinguish Type I (α) vs. Type II errors, decide via critical regions OR p-values, and select cleanly between one-sample z-tests and Student t-tests for a single mean μ.",
    prerequisites: ["W5.1 Sampling Dist. & CLT", "W5.2 Confidence Intervals"],
    hook: {
      question: "Why does every Statistics lecturer penalize you for writing 'We **accept** $H_0$' instead of 'We **fail to reject** $H_0$'?",
      story:
        "Think of a courtroom trial! The defendant starts **presumed innocent ($H_0$)**. Prosecutors present evidence ($z_{\\text{test}}$). If the evidence is extreme enough to land inside the red rejection region (or $p \\le \\alpha$), the jury declares **Guilty (Reject $H_0$)**. If evidence is weak, the verdict is **Not Guilty (Fail to reject $H_0$)** — lack of proof doesn't prove innocence; it simply means the sample didn't provide strong enough evidence against the status quo!",
    },
    visuals: [
      {
        kind: "stats-hypothesis-test",
        title: "Interactive Hypothesis Testing Lab: Critical Regions, α & Live p-Value",
        caption:
          "Switch between Left-tailed, Two-tailed, and Right-tailed tests and toggle α = 0.10, 0.05, 0.01. Drag the test statistic z to watch it cross the red rejection threshold and verify that 'z in red region' is 100% equivalent to 'p-value ≤ α'!",
        tryPrompts: [
          "Set Right-tail and α = 0.01 (critical z = +2.326), then slide z to +2.82 (Week 6 Battery Z1 example): confirm p-value = 0.0024 ≤ 0.01 → Reject H₀!",
          "Switch to Two-tail with α = 0.05 (critical z = ±1.96): notice the significance α splits into α/2 = 0.025 in EACH tail!",
        ],
      },
    ],
    blocks: [
      {
        type: "definition",
        title: "The 6-Step Hypothesis Testing Procedure & Error Matrix",
        source: "Week 6–7 Lec67.pdf (Slides 4–9)",
        body: "**1.** Identify the parameter ($\\mu$ or $\\pi$) and claim. **2.** State $H_0$ (ALWAYS contains equality $=, \\le, \\ge$) and $H_1$ ($\\neq, <, >$). **3.** Choose significance level $\\alpha$ ($0.10, 0.05, 0.01$). **4.** Check assumptions & compute test statistic. **5.** Find critical region or $p$-value. **6.** Decide (Reject or Fail to reject $H_0$) and interpret in plain context!",
        formula: "\\alpha = P(\\text{Type I Error}) = P(\\text{Reject } H_0 \\mid H_0\\text{ is true}), \\qquad \\text{Reject } H_0 \\iff p \\le \\alpha",
        note: "**Type II Error ($\\beta$):** Failing to reject a false $H_0$. Lowering $\\alpha$ reduces Type I error risk but makes it harder to reject a false $H_0$.",
      },
      {
        type: "formula-grid",
        heading: "One-Sample Mean Decision Table (Week 6–7 Slide 12)",
        items: [
          { name: "σ Known (Exact Normal)", formula: "z = \\frac{\\bar{x} - \\mu_0}{\\sigma / \\sqrt{n}} \\sim N(0, 1)", meaning: "Use when population SD $\\sigma$ is explicitly given (normal population or large $n$)." },
          { name: "σ Unknown, n < 30", formula: "t = \\frac{\\bar{x} - \\mu_0}{s / \\sqrt{n}} \\sim t_{n-1}", meaning: "Requires normal population assumption; look up $t_{\\alpha, n-1}$ or $t_{\\alpha/2, n-1}$." },
          { name: "σ Unknown, n ≥ 30", formula: "z \\approx \\frac{\\bar{x} - \\mu_0}{s / \\sqrt{n}} \\sim N(0, 1)", meaning: "Course large-sample normal approximation via CLT (replacing $\\sigma$ by $s$)." },
        ],
      },
    ],
    misconceptions: [
      {
        trap: "Putting strict inequalities ($<, >, \\neq$) inside the Null Hypothesis $H_0$.",
        whyItHappens: "Copying the claim wording directly into $H_0$.",
        correction: "**$H_0$ ALWAYS includes equality** ($=, \\le, \\ge$) because we compute the test statistic at the boundary $\\mu = \\mu_0$! Strict phrases ('exceeds', 'more than', 'differs', 'underfilled') ALWAYS belong in **$H_1$**!",
      },
    ],
    workedExamples: [
      {
        title: "Battery Life Claim (Known σ) vs. Transistor Lifetime (Unknown σ, Small n)",
        source: "Week 6–7 Lec67.pdf Slides 13 & 15 · Tutorial 6 Q1 & Q3",
        difficulty: "Standard",
        problem: "(a) Battery Z1 claims mean life exceeds $90\\text{ hr}$ ($\\sigma = 8.5, n = 19, \\bar{x} = 95.5$, $\\alpha = 0.01$). (b) Transistors claim mean $= 2100\\text{ hr}$ ($n = 20, \\bar{x} = 2140, s = 87$, normal, $\\alpha = 0.01$). Conduct both tests.",
        strategy: "Use right-tailed $z$-test for (a) since $\\sigma$ is known; use two-tailed $t$-test ($\\text{df} = 19$) for (b) since $\\sigma$ is unknown and $n < 30$.",
        steps: [
          { label: "Part (a): Right-tailed z-test (α = 0.01)", math: "H_0: \\mu \\le 90, \\; H_1: \\mu > 90; \\quad z = \\frac{95.5 - 90}{8.5/\\sqrt{19}} = 2.820 > z_{0.01} = 2.326", why: "$2.820$ falls well inside the right rejection region → **Reject $H_0$**; evidence supports the claim!" },
          { label: "Part (b): Two-tailed t-test (df = 19, α = 0.01)", math: "H_0: \\mu = 2100, \\; H_1: \\mu \\neq 2100; \\quad t = \\frac{2140 - 2100}{87/\\sqrt{20}} = 2.056", why: "Compare $|t| = 2.056$ against two-tailed critical $t_{0.005, 19} = 2.861$." },
          { label: "Conclude Part (b)", math: "|2.056| < 2.861 \\implies \\text{Fail to reject } H_0", why: "At $\\alpha = 0.01$, there is insufficient evidence that mean transistor lifetime differs from $2100\\text{ hr}$." },
        ],
        finalAnswer: "(a) $z = 2.82 > 2.326 \\Rightarrow$ Reject $H_0$; (b) $t = 2.056 < 2.861 \\Rightarrow$ Fail to reject $H_0$.",
      },
    ],
    quickChecks: [
      {
        id: "s-w6-q1",
        prompt: "If a hypothesis test produces $p\\text{-value} = 0.032$, what is your decision at $\\alpha = 0.05$ and at $\\alpha = 0.01$?",
        options: [
          "Reject $H_0$ at both levels",
          "Reject $H_0$ at $\\alpha = 0.05$, fail to reject at $\\alpha = 0.01$",
          "Fail to reject $H_0$ at $\\alpha = 0.05$, reject at $\\alpha = 0.01$",
          "Fail to reject at both levels",
        ],
        correctIndex: 1,
        hint: "Rule: Reject $H_0$ whenever $p \\le \\alpha$.",
        explanation: "$0.032 \\le 0.05$ (Reject at 5%), but $0.032 > 0.01$ (Fail to reject at 1%).",
      },
      {
        id: "s-w6-q2",
        prompt: "A shampoo manufacturer advertises $250\\text{ mL}$ and a consumer tests whether bottles are **underfilled** ($n=10, \\bar{x}=243, s=7$, normal). Which test and alternative apply?",
        options: [
          "Two-tailed $z$-test, $H_1: \\mu \\neq 250$",
          "Left-tailed $t$-test ($\\text{df}=9$), $H_1: \\mu < 250$",
          "Right-tailed $t$-test ($\\text{df}=10$), $H_1: \\mu > 250$",
          "Left-tailed $z$-test, $H_1: \\mu < 250$",
        ],
        correctIndex: 1,
        hint: "Tutorial 6 Q5: $\\sigma$ unknown, $n = 10 < 30$, and 'underfilled' means less than $250$.",
        explanation: "Unknown $\\sigma$ with $n = 10$ requires a left-tailed $t$-test with $\\text{df} = 10 - 1 = 9$.",
      },
    ],
    keyTakeaways: [
      "$H_0$ holds equality; $H_1$ holds the strict direction ($<, >, \\neq$).",
      "Reject $H_0 \\iff$ test statistic falls in rejection region $\\iff p \\le \\alpha$.",
      "Check $\\sigma$ known vs. unknown AND $n < 30$ vs. $n \\ge 30$ to pick between $z$ and $t_{n-1}$.",
    ],
  },

  {
    slug: "w7a-one-and-two-proportions",
    number: "W7.1",
    title: "Hypothesis Tests for One & Two Population Proportions",
    shortTitle: "One & Two Proportions",
    chapterId: "s-mod4",
    stewartRef: "SIX1004 / SIX1016 / GBS0028 · Week 7 (Proportions)",
    lectureRef: "Lec67.pdf Slides 17–20 & 28–31 (Dr. Adina Najwa Kamarudin)",
    tutorialRef: "Tutorials 6 & 7",
    estimatedMinutes: 19,
    summary:
      "Conduct large-sample z-tests for a single population proportion π (using π₀ in the standard error!) and compare two independent population proportions π₁ vs. π₂ using the pooled sample proportion p̂_pool.",
    prerequisites: ["W6 Hypothesis Tests: 1 Mean", "W5.1 Sampling Dist. of p̂"],
    hook: {
      question: "When testing $H_0: \\pi_1 = \\pi_2$ between two independent groups, why do we **pool** both samples together into $\\hat{p}_{\\text{pool}} = \\frac{X_1 + X_2}{n_1 + n_2}$ inside the denominator?",
      story:
        "Because every hypothesis test evaluates probabilities **assuming $H_0$ is true**! Under $H_0: \\pi_1 = \\pi_2$, both groups share ONE common true proportion $\\pi$. Combining all successes $X_1 + X_2$ across all $n_1 + n_2$ observations gives the single sharpest, lowest-variance estimate $\\hat{p}_{\\text{pool}}$ of that shared proportion!",
    },
    visuals: [
      {
        kind: "stats-hypothesis-test",
        title: "One- and Two-Proportion z-Test Visualizer",
        caption:
          "Use the same Standard Normal null curve to test proportions! Set Left-tail at α = 0.05 (crit = -1.645) and slide z to -1.39 (Electrical components 245/280 conforming vs. 90% claim) to see why we fail to reject!",
        tryPrompts: [
          "Set Left-tail, α = 0.05, z = -1.39: notice z stays safely OUTSIDE the red tail (p = 0.0823 > 0.05), so we fail to reject the company's ≥90% claim!",
          "Now test Two-tail, α = 0.01 (crit = ±2.576) with z = 1.50 (Student grading system 102/150 vs 108/180): verify p = 0.1336 > 0.01 → Fail to reject H₀!",
        ],
      },
    ],
    blocks: [
      {
        type: "formula-grid",
        heading: "Proportion Hypothesis Test Formulas (Week 7 Slides 17–18, 28–29)",
        items: [
          { name: "One-Sample Proportion z", formula: "z = \\frac{\\hat{p} - \\pi_0}{\\sqrt{\\frac{\\pi_0(1 - \\pi_0)}{n}}}", meaning: "Use **$\\pi_0$** (NOT $\\hat{p}$!) in the standard error because we assume $H_0: \\pi = \\pi_0$ is true!" },
          { name: "Two-Sample Pooled Proportion", formula: "\\hat{p}_{\\text{pool}} = \\frac{X_1 + X_2}{n_1 + n_2}", meaning: "Combines both samples into the best single estimate of the common proportion under $H_0: \\pi_1 = \\pi_2$." },
          { name: "Two-Sample Proportion z", formula: "z = \\frac{\\hat{p}_1 - \\hat{p}_2}{\\sqrt{\\hat{p}_{\\text{pool}}(1 - \\hat{p}_{\\text{pool}})\\left(\\frac{1}{n_1} + \\frac{1}{n_2}\\right)}}", meaning: "Requires independent random samples and adequate expected success/failure counts ($\\ge 5$ or $\\ge 10$)." },
        ],
      },
      {
        type: "callout",
        tone: "warning",
        title: "Watch Out for Flipped Definitions (Conforming vs. Defective!)",
        body: "In Week 7 Slide 19, the company claims **at least 90% CONFORM**, yet the problem reports **35 FAILED** out of 280! Always match $\\hat{p}$ to the exact event in $H_0$: conforming proportion $\\hat{p} = \\frac{280 - 35}{280} = \\frac{245}{280} = 0.875$ (or test defective proportion $\\pi \\le 0.10$ with $\\hat{p} = 35/280 = 0.125$ — both give the exact same $|z| = 1.394$!).",
      },
    ],
    misconceptions: [
      {
        trap: "Using $\\hat{p}(1-\\hat{p})/n$ instead of $\\pi_0(1-\\pi_0)/n$ in a one-sample proportion **hypothesis test**.",
        whyItHappens: "Copying the Confidence Interval SE formula.",
        correction: "Confidence Intervals have no $\\pi_0$, so they use $\\hat{p}$. Hypothesis Tests assume $H_0: \\pi = \\pi_0$, so they MUST use $\\pi_0(1-\\pi_0)/n$!",
      },
    ],
    workedExamples: [
      {
        title: "Comparing Two Independent Proportions (Student Grading System)",
        source: "Week 7 Lec67.pdf Slide 30 · Tutorial 7 Q3",
        difficulty: "Standard",
        problem: "In independent surveys, $102$ of $150$ students at Univ A and $108$ of $180$ students at Univ B favour a new grading system. Test whether the population proportions differ at $\\alpha = 0.01$.",
        strategy: "Compute $\\hat{p}_1, \\hat{p}_2$, calculate pooled $\\hat{p}_{\\text{pool}}$, compute two-sample $z$, and compare with $\\pm z_{0.005} = \\pm 2.576$.",
        steps: [
          { label: "State hypotheses & sample proportions", math: "H_0: \\pi_1 = \\pi_2, \\; H_1: \\pi_1 \\neq \\pi_2; \\qquad \\hat{p}_1 = \\frac{102}{150} = 0.68, \\quad \\hat{p}_2 = \\frac{108}{180} = 0.60", why: "'Differ' signals a two-tailed test." },
          { label: "Compute pooled proportion", math: "\\hat{p}_{\\text{pool}} = \\frac{102 + 108}{150 + 180} = \\frac{210}{330} = 0.6364", why: "Pooling uses all 330 observations to estimate the common rate under $H_0$." },
          { label: "Compute z statistic & decide", math: "z = \\frac{0.68 - 0.60}{\\sqrt{0.6364(0.3636)\\left(\\frac{1}{150} + \\frac{1}{180}\\right)}} = \\frac{0.08}{0.0532} = 1.504", why: "$|1.504| < 2.576 \\implies$ **Fail to reject $H_0$** at $\\alpha = 0.01$." },
        ],
        finalAnswer: "$z = 1.504$ ($|z| < 2.576$) $\\Rightarrow$ Fail to reject $H_0$; insufficient evidence of a difference at the $1\\%$ level.",
      },
    ],
    quickChecks: [
      {
        id: "s-w7a-q1",
        prompt: "In a semiconductor sample of $n = 150$, the company claims $\\pi_0 = 0.99$ are defect-free ($12$ are defective). Why should you be cautious about the normal $z$-test here?",
        options: [
          "Because $n > 100$",
          "Because expected failures $n(1 - \\pi_0) = 150(0.01) = 1.5 < 5$ (violating normal approximation!)",
          "Because $12/150$ is too large",
          "Because $\\alpha = 0.01$",
        ],
        correctIndex: 1,
        hint: "Week 7 Slide 20 discussion question: check $n\\pi_0$ and $n(1-\\pi_0)$!",
        explanation: "With $n(1-\\pi_0) = 1.5$, the sampling distribution is heavily skewed; an exact binomial test is more appropriate.",
      },
    ],
    keyTakeaways: [
      "One-proportion test uses $\\pi_0$ inside $\\text{SE}$; two-proportion test uses pooled $\\hat{p}_{\\text{pool}} = \\frac{X_1+X_2}{n_1+n_2}$.",
      "Always verify large-sample expected counts ($n\\pi_0, n(1-\\pi_0)$) before trusting the normal $z$ approximation.",
    ],
  },

  {
    slug: "w7b-two-sample-means-pooled-welch",
    number: "W7.2",
    title: "Comparing Two Independent Population Means (z, Pooled t & Welch t)",
    shortTitle: "Two-Sample Means",
    chapterId: "s-mod4",
    stewartRef: "SIX1004 / SIX1016 / GBS0028 · Week 7 (Two Means)",
    lectureRef: "Lec67.pdf Slides 21–27 & 32 (Dr. Adina Najwa Kamarudin)",
    tutorialRef: "Tutorial 7 (Q1, Q2, Q5)",
    estimatedMinutes: 20,
    summary:
      "Compare two independent population means μ₁ - μ₂ across all three variance cases: known variances (two-sample z), unknown equal variances (Pooled two-sample t with df = n₁+n₂-2), and unknown unequal variances (Welch's t-test).",
    prerequisites: ["W6 Hypothesis Tests: 1 Mean"],
    hook: {
      question: "When comparing two independent climbing ropes ($R_1$ vs. $R_2$) with unknown variances, how do you know whether to **pool** $s_1^2$ and $s_2^2$ or use **Welch's $t$-test**?",
      story:
        "If both ropes are assumed to have the **same** population variance ($\\sigma_1^2 = \\sigma_2^2$), we merge their squared deviations into a weighted average **pooled variance $s_p^2$** and enjoy full degrees of freedom $\\text{df} = n_1 + n_2 - 2$. If their variances may differ ($\\sigma_1^2 \\neq \\sigma_2^2$), pooling would corrupt the standard error — so we keep $s_1^2/n_1 + s_2^2/n_2$ separate in **Welch's $t$-test**!",
    },
    visuals: [
      {
        kind: "stats-hypothesis-test",
        title: "Two-Sample Mean Test Statistic & Rejection Explorer",
        caption:
          "Compare two independent groups by testing H₀: μ₁ - μ₂ = 0. Try setting Right-tail, α = 0.01 (crit ≈ 2.45 for df=33) and sliding z past +3.5: in Dr. Adina's Climbing Ropes example, t = 6.26 lands WAY inside the red rejection zone!",
        tryPrompts: [
          "Set Two-tail, α = 0.05 (crit = ±1.96) and slide to z = +2.64 (Two Machines M1 vs M2, Week 7 Slide 25): see why p = 0.0083 < 0.05 rejects equal mean rod lengths!",
          "Set Two-tail, α = 0.05 and slide to z = +2.78 (Engineers scores, n₁=35, n₂=40): strong evidence that Group 1 outperformed Group 2!",
        ],
      },
    ],
    blocks: [
      {
        type: "formula-grid",
        heading: "All Three Two-Sample Independent Mean Tests (Week 7 Slides 22–24)",
        items: [
          { name: "1. Known Variances (or Large n)", formula: "z = \\frac{(\\bar{x}_1 - \\bar{x}_2) - \\Delta_0}{\\sqrt{\\frac{\\sigma_1^2}{n_1} + \\frac{\\sigma_2^2}{n_2}}}", meaning: "When both $n_1, n_2 \\ge 30$ and $\\sigma$ unknown, course notes replace $\\sigma_i^2$ with $s_i^2$ in large-sample $z$." },
          { name: "2. Unknown, Equal Variances (Pooled t)", formula: "s_p^2 = \\frac{(n_1-1)s_1^2 + (n_2-1)s_2^2}{n_1 + n_2 - 2}, \\quad t = \\frac{(\\bar{x}_1 - \\bar{x}_2) - \\Delta_0}{s_p\\sqrt{\\frac{1}{n_1} + \\frac{1}{n_2}}}", meaning: "Exact $t_{n_1 + n_2 - 2}$ under independent normal populations with common $\\sigma^2$." },
          { name: "3. Unknown, Unequal Variances (Welch t)", formula: "t = \\frac{(\\bar{x}_1 - \\bar{x}_2) - \\Delta_0}{\\sqrt{\\frac{s_1^2}{n_1} + \\frac{s_2^2}{n_2}}}, \\quad \\nu \\approx \\frac{(s_1^2/n_1 + s_2^2/n_2)^2}{\\frac{(s_1^2/n_1)^2}{n_1-1} + \\frac{(s_2^2/n_2)^2}{n_2-1}}", meaning: "Does NOT assume equal variances; uses Satterthwaite approximate degrees of freedom $\\nu$." },
        ],
      },
    ],
    misconceptions: [
      {
        trap: "Averaging $s_1$ and $s_2$ directly ($s_p = \\frac{s_1+s_2}{2}$) instead of weighting **variances** $s_1^2, s_2^2$ by $(n_i - 1)$.",
        whyItHappens: "Forgetting that variances (not SDs) are weighted by degrees of freedom.",
        correction: "Always compute $s_p^2$ using **squared** SDs weighted by $(n_1-1)$ and $(n_2-1)$, then take $\\sqrt{s_p^2}$! Check sanity: $s_p^2$ MUST lie between $s_1^2$ and $s_2^2$!",
      },
    ],
    workedExamples: [
      {
        title: "Pooled Two-Sample t-Test (Climbing Ropes R1 vs. R2)",
        source: "Week 7 Lec67.pdf Slide 27 · Tutorial 7 Q2",
        difficulty: "Standard",
        problem: "Rope R1 ($n_1 = 15, \\bar{x}_1 = 200\\text{ kg}, s_1 = 5\\text{ kg}$) vs. Rope R2 ($n_2 = 20, \\bar{x}_2 = 188\\text{ kg}, s_2 = 6\\text{ kg}$). Assuming independent normal populations with equal variances, test whether R1 is stronger than R2 at $\\alpha = 0.01$.",
        strategy: "Compute pooled variance $s_p^2$, calculate $t$ with $\\text{df} = 15 + 20 - 2 = 33$, and compare against $t_{0.01, 33}$.",
        steps: [
          { label: "State hypotheses & pooled variance", math: "H_0: \\mu_1 \\le \\mu_2, \\; H_1: \\mu_1 > \\mu_2; \\quad s_p^2 = \\frac{14(25) + 19(36)}{15 + 20 - 2} = \\frac{350 + 684}{33} = 31.333 \\implies s_p = 5.598", why: "Notice $31.33$ lies cleanly between $5^2=25$ and $6^2=36$." },
          { label: "Calculate t statistic & decide", math: "t = \\frac{200 - 188}{5.598\\sqrt{\\frac{1}{15} + \\frac{1}{20}}} = \\frac{12}{1.911} = 6.280, \\quad \\text{df} = 33", why: "$6.280 > t_{0.01, 33} \\approx 2.445 \\implies$ **Reject $H_0$**!" },
        ],
        finalAnswer: "$t = 6.28$ ($\\text{df} = 33$) $\\Rightarrow$ Reject $H_0$; strong evidence that Rope R1 has greater mean breaking strength than R2.",
      },
    ],
    quickChecks: [
      {
        id: "s-w7b-q1",
        prompt: "What are the degrees of freedom for a **pooled** two-sample $t$-test with $n_1 = 15$ and $n_2 = 10$?",
        options: ["$25$", "$24$", "$23$", "$9$"],
        correctIndex: 2,
        hint: "Subtract $1$ for EACH estimated group mean: $n_1 + n_2 - 2$.",
        explanation: "$15 + 10 - 2 = 23$.",
      },
    ],
    keyTakeaways: [
      "Always check: Variances known ($z$) → Unknown & equal (Pooled $t$, $\\text{df}=n_1+n_2-2$) → Unknown & unequal (Welch $t$).",
      "Sanity-check pooled variance: $s_p^2$ must ALWAYS sit between $s_1^2$ and $s_2^2$.",
    ],
  },

  {
    slug: "w8a-chi-square-goodness-of-fit",
    number: "W8.1",
    title: "Chi-Square Goodness-of-Fit Test (Distribution Fitting & Grouping)",
    shortTitle: "Chi-Square Goodness-of-Fit",
    chapterId: "s-mod4",
    stewartRef: "SIX1004 / SIX1016 / GBS0028 · Week 8 (Part 1)",
    lectureRef: "Statistics_Week_8.pdf Slides 1–11 (Dr. Adina Najwa Kamarudin)",
    tutorialRef: "Tutorial 8 (Q1, Q2, Q5)",
    estimatedMinutes: 20,
    summary:
      "Test whether observed categorical counts follow a specified distribution (Uniform, Binomial, Poisson, Normal), compute expected counts Eᵢ = npᵢ, combine small-expected categories, and adjust degrees of freedom ν = k - 1 - m when parameters are estimated.",
    prerequisites: ["W4.2 Binomial & Poisson", "W6 Hypothesis Tests"],
    hook: {
      question: "Why is EVERY Chi-Square ($\chi^2$) test **right-tailed** — never left-tailed or two-tailed?",
      story:
        "Look at the formula $\\chi^2 = \\sum \\frac{(O_i - E_i)^2}{E_i}$. Because every difference is **squared**, a perfect match between Observed and Expected yields $\\chi^2 = 0$, while ANY mismatch — whether observed counts are too high OR too low — pushes $\\chi^2$ **strictly larger to the right**! Therefore, evidence against $H_0$ lives exclusively in the upper right tail!",
    },
    visuals: [
      {
        kind: "stats-chi-square",
        title: "Right-Tailed Chi-Square (χ²) Distribution & Critical Region Lab",
        caption:
          "Adjust degrees of freedom ν and drag the observed χ² statistic across the asymmetric positive curve. Whenever χ² crosses into the red right tail (χ² > χ²₀.₀₅,ν), the mismatch between Observed and Expected counts is too large to be mere chance!",
        tryPrompts: [
          "Slide df from 1 up to 10: watch the χ² curve shift right and grow more bell-shaped (its mean equals df)!",
          "Set df = 4 (crit = 9.488) and compare χ² = 5.2 (Good fit → Fail to reject) vs. χ² = 13.8 (Poor fit → Reject H₀!).",
        ],
      },
    ],
    blocks: [
      {
        type: "definition",
        title: "Goodness-of-Fit Statistic & Adjusted Degrees of Freedom",
        source: "Week 8 Slides 4–7",
        body: "For $k$ mutually exclusive categories (after any grouping so expected counts are adequate, e.g. $E_i \\ge 5$), compare raw observed counts $O_i$ against expected counts $E_i = n p_i$:",
        formula: "\\chi^2_{\\text{test}} = \\sum_{i=1}^k \\frac{(O_i - E_i)^2}{E_i} \\sim \\chi^2_\\nu, \\qquad \\nu = k - 1 - m",
        note: "Here **$m$** is the number of independent distribution parameters estimated from the sample: Fully specified ($m=0 \\Rightarrow \\nu=k-1$), Poisson with estimated $\\hat{\\lambda}$ ($m=1 \\Rightarrow \\nu=k-2$), Normal with estimated $\\bar{x}, s$ ($m=2 \\Rightarrow \\nu=k-3$)!",
      },
      {
        type: "callout",
        tone: "exam",
        title: "Two Crucial Rules for Goodness-of-Fit (Week 8 Slides 9 & 26)",
        body: "(1) Always use **raw counts** (NEVER percentages!) for $O_i$ and $E_i$, and ensure $\\sum E_i = n$ (for Poisson open-ended tail $\\ge 5$, compute $P(X\\ge 5) = 1 - \\sum_{x=0}^4 P(X=x)$!). (2) If any category has $E_i < 5$, **merge adjacent categories** FIRST, and count $k$ **AFTER** merging!",
      },
    ],
    misconceptions: [
      {
        trap: "Forgetting to subtract $m$ from $\\nu = k - 1 - m$ when $\\lambda$ or $p$ was estimated from the sample data.",
        whyItHappens: "Always writing $\\text{df} = k - 1$ automatically.",
        correction: "Each parameter estimated from the sample uses up $1$ extra degree of freedom! Estimating Poisson $\\hat{\\lambda} = \\bar{x}$ drops $\\nu$ from $k - 1$ to $k - 2$.",
      },
    ],
    workedExamples: [
      {
        title: "Poisson Goodness-of-Fit Test (Computer Disk Scratches)",
        source: "Week 8 Slides 8–9 · Tutorial 8 Q1",
        difficulty: "Standard",
        problem: "Scratches on $n = 100$ disks: $0\\;(5),\\; 1\\;(22),\\; 2\\;(30),\\; 3\\;(20),\\; 4\\;(15),\\; \\ge 5\\;(8)$. Test $H_0: X \\sim \\text{Poisson}(\\lambda = 2.5)$ at $\\alpha = 0.05$.",
        strategy: "Compute $E_x = 100\\frac{e^{-2.5}2.5^x}{x!}$ for $x=0..4$, get $E_{\\ge 5} = 100 - \\sum_{0}^4 E_x$, check all $E_i \\ge 5$, and test with $\\nu = 6 - 1 - 0 = 5$.",
        steps: [
          { label: "Calculate expected counts E_i = 100 P(X = x)", math: "E_0 = 8.21, \\; E_1 = 20.52, \\; E_2 = 25.65, \\; E_3 = 21.38, \\; E_4 = 13.36, \\; E_{\\ge 5} = 10.88", why: "Every $E_i \\ge 5$, so NO category merging is needed ($k = 6$)." },
          { label: "Compute χ² test statistic", math: "\\chi^2 = \\frac{(5-8.21)^2}{8.21} + \\frac{(22-20.52)^2}{20.52} + \\frac{(30-25.65)^2}{25.65} + \\frac{(20-21.38)^2}{21.38} + \\frac{(15-13.36)^2}{13.36} + \\frac{(8-10.88)^2}{10.88} = 3.152", why: "Sum squared relative mismatches across all 6 categories." },
          { label: "Compare with critical value (ν = 5, α = 0.05)", math: "\\chi^2 = 3.152 < \\chi^2_{0.05, 5} = 11.070 \\implies \\text{Fail to reject } H_0", why: "The Poisson($2.5$) model fits the scratch counts very well!" },
        ],
        finalAnswer: "$\\chi^2 = 3.152 < 11.070$ ($\\nu = 5$) $\\Rightarrow$ Fail to reject $H_0$; scratch counts are consistent with $\\text{Poisson}(2.5)$.",
      },
    ],
    quickChecks: [
      {
        id: "s-w8a-q1",
        prompt: "After merging two small tail bins, a Poisson goodness-of-fit table has $k = 5$ categories, and $\\lambda$ was **estimated** from the sample. What is $\\nu$?",
        options: ["$5$", "$4$", "$3$", "$2$"],
        correctIndex: 2,
        hint: "Use $\\nu = k - 1 - m$ with $k = 5$ and $m = 1$.",
        explanation: "$\\nu = 5 - 1 - 1 = 3$.",
      },
    ],
    keyTakeaways: [
      "Goodness-of-fit tests a single categorical/count variable against a theoretical model: $\\nu = k - 1 - m$.",
      "Always verify raw counts, $\\sum E_i = n$, and merge adjacent bins if $E_i < 5$.",
    ],
  },

  {
    slug: "w8b-chi-square-independence-homogeneity",
    number: "W8.2",
    title: "Chi-Square Tests of Independence & Homogeneity (r × c Tables)",
    shortTitle: "Independence & Homogeneity",
    chapterId: "s-mod4",
    stewartRef: "SIX1004 / SIX1016 / GBS0028 · Week 8 (Part 2)",
    lectureRef: "Statistics_Week_8.pdf Slides 12–27 (Dr. Adina Najwa Kamarudin)",
    tutorialRef: "Tutorial 8 (Q3, Q4)",
    estimatedMinutes: 19,
    summary:
      "Analyze r × c contingency tables using E_ij = (Row Total × Col Total)/n and df = (r-1)(c-1), and understand the exact conceptual distinction between Independence (one sample, two variables) and Homogeneity (multiple independent group samples, one variable).",
    prerequisites: ["W8.1 Chi-Square Goodness-of-Fit", "W4.1 Independence"],
    hook: {
      question: "If Chi-Square **Independence** and Chi-Square **Homogeneity** use the **exact same formula** $E_{ij} = \\frac{R_i C_j}{n}$ and $\\nu = (r-1)(c-1)$, how do you know which test you're running?",
      story:
        "Look at **how the data were collected**! Take **ONE random sample** of 200 items and classify each item on TWO categorical traits (e.g., Status × Defect) → **Test of Independence**. Take **SEPARATE independent samples** from distinct populations (e.g., 200 Males and 200 Females, or Day vs. Evening vs. Night shifts) and compare ONE categorical variable across them → **Test of Homogeneity**!",
    },
    visuals: [
      {
        kind: "stats-chi-square",
        title: "Contingency Table χ² Right-Tail Decision Explorer",
        caption:
          "Set df = (r-1)(c-1) to test your contingency table! Try df = 2 (e.g. Week 8 Slide 21 Defect Rates across 3 Shifts: χ² = 17.14 > 5.991) to see how dramatically far into the red rejection zone it lands!",
        tryPrompts: [
          "Set df = 1 (for a 2×2 table like Slide 15, crit = 3.841): watch how any χ² > 3.841 rejects independence at α = 0.05!",
          "Set df = 2 (for a 2×3 table like Slide 19–21, crit = 5.991): Slide 21 got χ² = 17.14, proving shift and defect rates are NOT homogeneous!",
        ],
      },
    ],
    blocks: [
      {
        type: "formula-grid",
        heading: "Independence vs. Homogeneity Side-by-Side (Week 8 Slide 25)",
        items: [
          { name: "Expected Cell Count", formula: "E_{ij} = \\frac{R_i \\cdot C_j}{n}", meaning: "Row $i$ total times Column $j$ total divided by Grand Total $n$." },
          { name: "Test Statistic & df", formula: "\\chi^2 = \\sum_{i=1}^r \\sum_{j=1}^c \\frac{(O_{ij} - E_{ij})^2}{E_{ij}}, \\quad \\nu = (r - 1)(c - 1)", meaning: "Identical algebra for both Independence and Homogeneity!" },
          { name: "Independence Design", formula: "H_0: \\text{Variable A and Variable B are independent}", meaning: "**One** random sample cross-classified by **two** categorical variables." },
          { name: "Homogeneity Design", formula: "H_0: \\text{All } r \\text{ groups share the same distribution}", meaning: "**Multiple** independent samples (fixed row/col group sizes) compared on **one** categorical outcome." },
        ],
      },
    ],
    misconceptions: [
      {
        trap: "Using $\\nu = r \\cdot c - 1$ instead of $\\nu = (r - 1)(c - 1)$ for a two-way table.",
        whyItHappens: "Confusing the 1D goodness-of-fit formula $k - 1$ with a 2D table.",
        correction: "Because ALL row totals and ALL column totals are fixed when computing $E_{ij}$, once $(r-1)(c-1)$ inner cells are chosen, every remaining cell is forced! For a $2 \\times 2$ table, $\\nu = (1)(1) = 1$ (NOT $3$).",
      },
    ],
    workedExamples: [
      {
        title: "Chi-Square Test of Homogeneity (Defect Rates Across 3 Shifts)",
        source: "Week 8 Slides 19–21",
        difficulty: "Standard",
        problem: "Defective vs. Non-defective counts across Day $(100, 150)$, Evening $(200, 200)$, Night $(200, 150)$ shifts ($n = 1000$). Test at $\\alpha = 0.05$ whether defect proportions are the same across all three shifts.",
        strategy: "Compute row totals $(500, 500)$ and column totals $(250, 400, 350)$, find $E_{ij} = R_i C_j / 1000$, compute $\\chi^2$ with $\\nu = (2-1)(3-1) = 2$.",
        steps: [
          { label: "Compute Expected Matrix E_ij", math: "E = \\begin{pmatrix} 125 & 200 & 175 \\\\ 125 & 200 & 175 \\end{pmatrix}", why: "e.g. $E_{11} = (500 \\times 250)/1000 = 125$; every $E_{ij} \\ge 5$." },
          { label: "Sum (O - E)² / E across all 6 cells", math: "\\chi^2 = 2\\left(\\frac{25^2}{125} + \\frac{0^2}{200} + \\frac{25^2}{175}\\right) = 2(5 + 0 + 3.571) = 17.143", why: "Notice Evening matches expected ($O = E = 200$), while Day has fewer defects and Night has more!" },
          { label: "Compare with χ²₀.₀₅,₂ = 5.991", math: "17.143 > 5.991 \\implies \\text{Reject } H_0", why: "Strong evidence that defect proportions differ across the three shifts." },
        ],
        finalAnswer: "$\\chi^2 = 17.143 > 5.991$ ($\\nu = 2$) $\\Rightarrow$ Reject $H_0$; defect proportions are NOT homogeneous across shifts.",
      },
    ],
    quickChecks: [
      {
        id: "s-w8b-q1",
        prompt: "Independent random samples of $200$ male and $200$ female car owners report colour preference (Black, Dull, Bright). Which Chi-Square test and degrees of freedom apply?",
        options: [
          "Goodness-of-fit, $\\nu = 5$",
          "Test of Homogeneity, $\\nu = 2$",
          "Test of Independence, $\\nu = 6$",
          "Test of Homogeneity, $\\nu = 3$",
        ],
        correctIndex: 1,
        hint: "Tutorial 8 Q4: Two fixed independent group samples ($r = 2$) across $c = 3$ colours!",
        explanation: "Two independently sampled groups compared on one categorical trait = **Test of Homogeneity** with $\\nu = (2-1)(3-1) = 2$.",
      },
    ],
    keyTakeaways: [
      "Both Independence and Homogeneity use $E_{ij} = R_i C_j / n$ and $\\nu = (r-1)(c-1)$.",
      "Distinguish them by sampling design: 1 sample × 2 variables = Independence; $r$ independent group samples × 1 variable = Homogeneity.",
    ],
  },
];
