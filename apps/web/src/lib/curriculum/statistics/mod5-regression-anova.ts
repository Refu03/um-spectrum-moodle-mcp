import type { TopicLesson } from "../types";

export const STATS_MOD5_TOPICS: TopicLesson[] = [
  {
    slug: "w9a-simple-linear-regression-ols",
    number: "W9.1",
    title: "Simple Linear Regression, Least Squares (OLS) & Residuals",
    shortTitle: "Linear Regression (OLS)",
    chapterId: "s-mod5",
    stewartRef: "SIX1004 / SIX1016 / GBS0028 · Week 9 (Part 1)",
    lectureRef: "Statistics_Week9.pdf Slides 1–17 (Dr. Adina Najwa Kamarudin)",
    tutorialRef: "Tutorial 9 (Q1, Q2, Q4)",
    estimatedMinutes: 22,
    summary:
      "Specify the classical simple linear regression model Y = α + βx + ε, derive Ordinary Least Squares (OLS) slope and intercept formulas using S_xx and S_xy, interpret coefficients in context, compute residuals, and avoid dangerous extrapolation.",
    prerequisites: ["W2 Descriptive Stats & Scatter Plots", "Calculus 3.1 Derivatives (minimization)"],
    hook: {
      question: "Out of infinitely many straight lines you could draw through a scatter plot, what makes the **Least-Squares Regression Line** the single 'best' line?",
      story:
        "Draw a vertical error segment (residual $e_i = y_i - \\hat{y}_i$) from every blue data point to your candidate line, and build a **red square** on each segment! Ordinary Least Squares (OLS) tilts the line around the centre of gravity $(\\bar{x}, \\bar{y})$ until the **total area of all red squares** $\\text{SSE} = \\sum(y_i - \\hat{y}_i)^2$ hits its exact Calculus minimum!",
    },
    visuals: [
      {
        kind: "stats-regression-ols",
        title: "Interactive Least-Squares (OLS) Lab: Shrinking the Red Squared Residuals",
        caption:
          "Using Tutorial 9 Q1's exact dataset (Study Hours x vs. Exam Score y): drag the slope slider β̂ and watch the line pivot around the gold anchor (x̄, ȳ) = (4.67, 66.33) while the red residual squares shrink to their global minimum at β̂ = 5.42!",
        tryPrompts: [
          "Pause and drag Slope β̂ away from 5.42 (say to 2.0 or 8.5): watch the red squares inflate and SSE explode!",
          "Slide β̂ right onto 5.42: watch the active line snap onto the dashed green OLS optimum with minimum SSE ≈ 2.2!",
        ],
      },
    ],
    blocks: [
      {
        type: "definition",
        title: "Simple Linear Regression Model & OLS Formulas",
        source: "Week 9 Slides 6–13",
        body: "The classical model is $Y_i = \\alpha + \\beta x_i + \\varepsilon_i$ with four assumptions: **(1) Linearity**, **(2) Independent errors**, **(3) Constant variance $\\text{Var}(\\varepsilon_i)=\\sigma^2$**, and **(4) Normal errors $\\varepsilon_i \\sim N(0, \\sigma^2)$**. Minimizing $L(\\alpha,\\beta)=\\sum(y_i - \\alpha - \\beta x_i)^2$ gives:",
        formula: "S_{xx} = \\sum x_i^2 - \\frac{(\\sum x_i)^2}{n}, \\quad S_{xy} = \\sum x_i y_i - \\frac{(\\sum x_i)(\\sum y_i)}{n}, \\quad \\hat{\\beta} = \\frac{S_{xy}}{S_{xx}}, \\quad \\hat{\\alpha} = \\bar{y} - \\hat{\\beta}\\bar{x}",
        note: "Built-in hand-calculation checks (Slide 13): the fitted line ALWAYS passes through $(\\bar{x}, \\bar{y})$, residuals ALWAYS sum to zero ($\\sum e_i = 0$), and $\\sum x_i e_i = 0$!",
      },
      {
        type: "callout",
        tone: "warning",
        title: "Interpolation vs. Extrapolation (Tutorial 9 Q2e!)",
        body: "Predicting $\\hat{y}$ inside the observed $x$-range (e.g., $32^\\circ\\text{C}$ when data span $20^\\circ\\text{C}$–$40^\\circ\\text{C}$) is **interpolation** (reliable). Predicting at $45^\\circ\\text{C}$ outside the observed range is **extrapolation** — risky because the linear relationship may bend or break beyond observed data! Also only interpret intercept $\\hat{\\alpha}$ when $x = 0$ is physically meaningful.",
      },
    ],
    misconceptions: [
      {
        trap: "Thinking regression is symmetric between $X$ and $Y$ (like correlation $r$).",
        whyItHappens: "Confusing regression with correlation.",
        correction: "Correlation $r(X, Y) = r(Y, X)$ is symmetric, whereas regressing $Y$ on $X$ minimizes **vertical** errors ($\\hat{\\beta} = S_{xy}/S_{xx}$) and gives a DIFFERENT line from regressing $X$ on $Y$!",
      },
    ],
    workedExamples: [
      {
        title: "Fitting the OLS Line from Summary Totals (Temperature vs. Electricity)",
        source: "SIX1016 Tutorial 9 Q2",
        difficulty: "Standard",
        problem: "For $n = 12$ days, $\\sum x = 360$, $\\sum y = 1440$, $\\sum x^2 = 11100$, $\\sum y^2 = 177600$, $\\sum xy = 43800$. Find the OLS equation and predict consumption at $x = 32^\\circ\\text{C}$.",
        strategy: "Compute $\\bar{x}, \\bar{y}$, calculate $S_{xx}, S_{xy}$, find $\\hat{\\beta} = S_{xy}/S_{xx}$ and $\\hat{\\alpha} = \\bar{y} - \\hat{\\beta}\\bar{x}$.",
        steps: [
          { label: "Sample means & corrected sums of squares", math: "\\bar{x} = 30, \\; \\bar{y} = 120; \\quad S_{xx} = 11100 - \\frac{360^2}{12} = 300; \\quad S_{xy} = 43800 - \\frac{360(1440)}{12} = 600", why: "Notice how clean the shortcut formulas are when summary totals are given!" },
          { label: "Estimate slope β̂ and intercept α̂", math: "\\hat{\\beta} = \\frac{600}{300} = 2.0, \\qquad \\hat{\\alpha} = 120 - 2.0(30) = 60 \\implies \\hat{y} = 60 + 2x", why: "Each $+1^\\circ\\text{C}$ rise predicts $+2$ units of electricity consumption." },
          { label: "Interpolate at x = 32°C", math: "\\hat{y}(32) = 60 + 2(32) = 124", why: "$32^\\circ\\text{C}$ sits safely inside the observed $20$–$40^\\circ\\text{C}$ range." },
        ],
        finalAnswer: "$\\hat{y} = 60 + 2x$; predicted consumption at $32^\\circ\\text{C}$ is **$124$**.",
      },
    ],
    quickChecks: [
      {
        id: "s-w9a-q1",
        prompt: "For the fitted line $\\hat{y} = 15 + 4.5x$, an observation is $(x = 4, y = 31)$. What is its residual $e_i = y_i - \\hat{y}_i$?",
        options: ["$+2$", "$-2$", "$+33$", "$-4$"],
        correctIndex: 1,
        hint: "Tutorial 9 Q4: Compute $\\hat{y} = 15 + 4.5(4) = 33$, then $y - \\hat{y}$.",
        explanation: "$e = 31 - 33 = -2$ (observed point sits $2$ units BELOW the fitted line).",
      },
    ],
    keyTakeaways: [
      "OLS chooses $\\hat{\\beta} = S_{xy}/S_{xx}$ and $\\hat{\\alpha} = \\bar{y} - \\hat{\\beta}\\bar{x}$ to minimize $\\text{SSE} = \\sum(y_i - \\hat{y}_i)^2$.",
      "Check your work: the line passes through $(\\bar{x}, \\bar{y})$ and $\\sum e_i = 0$. Avoid extrapolating far beyond observed $x$!",
    ],
  },

  {
    slug: "w9b-regression-inference-correlation-anova",
    number: "W9.2",
    title: "Slope t-Test, Regression F-Test, Pearson r, R² & Residual Diagnostics",
    shortTitle: "Regression Inference & R²",
    chapterId: "s-mod5",
    stewartRef: "SIX1004 / SIX1016 / GBS0028 · Week 9 (Part 2)",
    lectureRef: "Statistics_Week9.pdf Slides 18–32 (Dr. Adina Najwa Kamarudin)",
    tutorialRef: "Tutorial 9 (Q3, Q5)",
    estimatedMinutes: 20,
    summary:
      "Decompose total variation into SST = SSR + SSE, compute MSE with df = n - 2, build confidence intervals and t-tests for the population slope β, construct the Regression ANOVA F-table (confirming F = t²), interpret r and R², and diagnose residual plots.",
    prerequisites: ["W9.1 Linear Regression (OLS)", "W6 Hypothesis Testing"],
    hook: {
      question: "Just because your sample data produces a non-zero slope $\\hat{\\beta} = 2.0$, how do you prove the true population slope $\\beta$ isn't actually **zero** (random noise)?",
      story:
        "Even completely unrelated noise produces a tiny non-zero sample slope by accident! To test $H_0: \\beta = 0$, we split total variation into **Explained (SSR)** + **Unexplained Error (SSE)**. Comparing $\\hat{\\beta}$ against its standard error $\\sqrt{\\text{MSE}/S_{xx}}$ gives a Student **$t$-test ($\\text{df}=n-2$)** — and squaring that exact $t$ gives the **Regression ANOVA $F = \\text{MSR}/\\text{MSE} = t^2$**!",
    },
    visuals: [
      {
        kind: "stats-regression-ols",
        title: "Variation Decomposition (SST = SSR + SSE) & R² Explorer",
        caption:
          "Watch SSE = Σ(y - ŷ)² shrink as the line approaches the OLS slope β̂ = 5.42. At OLS, SSR explains R² = 99.7% of total exam-score variation, leaving only 0.3% unexplained error SSE!",
        tryPrompts: [
          "Pause right on the OLS optimum β̂ = 5.42: notice R² = r² = 0.997 means 99.7% of the variance in exam scores is accounted for linearly by study hours.",
          "Notice that in simple linear regression with an intercept, R² = SSR/SST ALWAYS equals Pearson's r squared (r²)!",
        ],
      },
    ],
    blocks: [
      {
        type: "formula-grid",
        heading: "Regression Inference, ANOVA & Fit Formulas (Week 9 Slides 18–29)",
        items: [
          { name: "Variation Partition & MSE", formula: "\\text{SST} = \\text{SSR} + \\text{SSE}, \\quad \\text{SSE} = S_{yy} - \\hat{\\beta}S_{xy}, \\quad \\text{MSE} = \\frac{\\text{SSE}}{n - 2}", meaning: "Divides by **$n - 2$** because two parameters ($\\alpha$ and $\\beta$) were estimated!" },
          { name: "Slope CI & t-Test (H₀: β = 0)", formula: "\\hat{\\beta} \\pm t_{\\gamma/2, n-2}\\sqrt{\\frac{\\text{MSE}}{S_{xx}}}, \\qquad t_{\\text{test}} = \\frac{\\hat{\\beta}}{\\sqrt{\\text{MSE}/S_{xx}}}", meaning: "Tests whether a significant linear trend exists ($\\text{df} = n - 2$)." },
          { name: "Regression ANOVA F-Test", formula: "F_{\\text{test}} = \\frac{\\text{MSR}}{\\text{MSE}} = \\frac{\\text{SSR}/1}{\\text{SSE}/(n-2)} = t_{\\text{test}}^2 \\sim F_{1, n-2}", meaning: "For simple linear regression, the two-sided slope $t$-test and ANOVA $F$-test are mathematically identical!" },
          { name: "Pearson r & R²", formula: "r = \\frac{S_{xy}}{\\sqrt{S_{xx}S_{yy}}}, \\qquad R^2 = \\frac{\\text{SSR}}{\\text{SST}} = 1 - \\frac{\\text{SSE}}{\\text{SST}} = r^2", meaning: "$R^2$ is the proportion of sample $Y$-variation explained by the fitted line." },
        ],
      },
      {
        type: "prose",
        heading: "Checking Regression Assumptions via Diagnostic Plots (Slide 30)",
        paragraphs: [
          "Never trust a regression equation blindly! Inspect a **Residuals vs. Fitted Values plot**: ideally it looks like a random horizontal cloud around $0$. A U-shape reveals **non-linearity**; a widening megaphone/funnel reveals **non-constant variance (heteroscedasticity)**; isolated extreme points signal **outliers or influential leverage points**.",
          "Inspect a **Normal Q–Q plot** of residuals to check error normality (points should hug the diagonal line), and plot residuals against time/order when data were collected sequentially to check **independence**.",
        ],
      },
    ],
    misconceptions: [
      {
        trap: "Thinking a high $R^2 = 0.92$ proves the relationship is purely linear AND causal.",
        whyItHappens: "Relying on a single summary number without plotting residuals.",
        correction: "A smooth curved trend can still produce $R^2 > 0.90$ while failing linearity, and high $R^2$ NEVER proves $X$ causes $Y$!",
      },
    ],
    workedExamples: [
      {
        title: "Pearson r, R², Slope & Regression ANOVA Table from Summary Quantities",
        source: "SIX1016 Tutorial 9 Q3 & Q5",
        difficulty: "Standard",
        problem: "(a) Given $n = 15$, $S_{xx} = 120, S_{yy} = 500, S_{xy} = 210$, compute $r$, $R^2$, and $\\hat{\\beta}$. (b) For $n = 20$ with $\\text{SST} = 850$ and $\\text{SSR} = 680$, compute $\\text{SSE}$, $\\text{MSE}$, $F_{\\text{test}}$, and $R^2$.",
        strategy: "Apply $r = S_{xy}/\\sqrt{S_{xx}S_{yy}}$ and $\\text{SSE} = \\text{SST} - \\text{SSR}$ directly.",
        steps: [
          { label: "Part (a): r, R², and slope β̂", math: "r = \\frac{210}{\\sqrt{120 \\times 500}} = \\frac{210}{244.95} = 0.8573; \\quad R^2 = r^2 = 0.735\\;(73.5\\%); \\quad \\hat{\\beta} = \\frac{210}{120} = 1.75", why: "Strong positive linear association; $73.5\\%$ of sales variation is explained linearly by ad spend." },
          { label: "Part (b): Regression ANOVA table (n = 20 ⇒ df_E = 18)", math: "\\text{SSE} = 850 - 680 = 170, \\quad \\text{MSR} = \\frac{680}{1} = 680, \\quad \\text{MSE} = \\frac{170}{18} = 9.444", why: "Regression has $1$ df; Error has $n - 2 = 18$ df." },
          { label: "Compute F statistic and R²", math: "F_{\\text{test}} = \\frac{680}{9.444} = 72.00 \\; (\\implies |t| = \\sqrt{72} = 8.485), \\qquad R^2 = \\frac{680}{850} = 0.80\\;(80\\%)", why: "Massive $F = 72.0$ strongly rejects $H_0: \\beta = 0$!" },
        ],
        finalAnswer: "(a) $r = 0.8573, R^2 = 73.5\\%, \\hat{\\beta} = 1.75$; (b) $\\text{SSE} = 170, \\text{MSE} = 9.444, F = 72.00, R^2 = 80\\%$.",
      },
    ],
    quickChecks: [
      {
        id: "s-w9b-q1",
        prompt: "In simple linear regression with $n = 12$ observations, if the slope test gives $t_{\\text{test}} = -4.0$, what is the Regression ANOVA $F_{\\text{test}}$ and its degrees of freedom?",
        options: ["$F = -4.0$, $\\text{df}=(1, 10)$", "$F = 16.0$, $\\text{df}=(1, 10)$", "$F = 16.0$, $\\text{df}=(1, 11)$", "$F = 2.0$, $\\text{df}=(2, 10)$"],
        correctIndex: 1,
        hint: "Recall $F = t^2$ and error $\\text{df} = n - 2$!",
        explanation: "$F = (-4.0)^2 = 16.0$ with $\\text{df} = (1, 12 - 2) = (1, 10)$.",
      },
    ],
    keyTakeaways: [
      "$\\text{SST} = \\text{SSR} + \\text{SSE}$, $\\text{MSE} = \\text{SSE}/(n-2)$, and $R^2 = \\text{SSR}/\\text{SST} = r^2$.",
      "For two-sided $H_0: \\beta = 0$, the slope $t$-test ($\\text{df}=n-2$) and Regression ANOVA $F$-test ($\\text{df}=1, n-2$) obey $F = t^2$.",
    ],
  },

  {
    slug: "w10-one-way-anova",
    number: "W10",
    title: "One-Way Analysis of Variance (ANOVA), F-Test & Post-Hoc Thinking",
    shortTitle: "One-Way ANOVA (F-Test)",
    chapterId: "s-mod5",
    stewartRef: "SIX1004 / SIX1016 / GBS0028 · Week 10",
    lectureRef: "Statistics_Week_10.pdf (Dr. Adina Najwa Kamarudin · 27 slides)",
    tutorialRef: "Tutorial 10",
    estimatedMinutes: 24,
    summary:
      "Compare k ≥ 3 population means simultaneously with a single right-tailed F-test, partition SST = SS_Trt + SSE into between-group vs. within-group variability, assemble complete ANOVA tables cleanly, and interpret significant F-tests with post-hoc Tukey follow-up.",
    prerequisites: ["W7.2 Two-Sample Means", "W9.2 Regression ANOVA"],
    hook: {
      question: "Why is it called **Analysis of VARIANCE (ANOVA)** when our actual goal is to test whether three or more group **MEANS** are equal?",
      story:
        "Picture three groups of measurements! How can you tell whether their means genuinely differ versus looking different by luck? Compare **two kinds of variance**: how far apart the **group centres sit from each other** (Between-Group Signal, $\\text{MS}_{\\text{Trt}}$) divided by how **noisy/spread-out points are inside each group** (Within-Group Noise, $\\text{MSE}$)! When the Signal-to-Noise ratio $F = \\text{MS}_{\\text{Trt}}/\\text{MSE}$ grows much larger than $1$, the group means cannot all be equal!",
    },
    visuals: [
      {
        kind: "stats-anova-f",
        title: "One-Way ANOVA Signal-vs-Noise Lab: Between-Group vs. Within-Group Variance",
        caption:
          "Watch three group bell curves separate! Drag 'Group Gap' (Between-Group MS_Trt) and 'Within SD' (Within-Group MSE) to feel how F = MS_Trt / MSE shoots past the critical threshold F₀.₀₅ = 3.47 when groups separate OR tighten!",
        tryPrompts: [
          "Pause with Group Gap = 2.0 and Within SD = 2.2: the three curves overlap heavily, giving small F < 3.47 (Fail to reject H₀)!",
          "Now keep the EXACT same Group Gap = 2.0, but shrink Within SD down to 0.8: the three peaks become crystal clear and F explodes past 30 (Reject H₀!) — proving ANOVA depends on the RATIO of between-to-within variance!",
        ],
      },
    ],
    blocks: [
      {
        type: "definition",
        title: "One-Way ANOVA Model, Hypotheses & Assumptions",
        source: "Week 10 Slides 5–6, 14",
        body: "For $k$ levels of a single factor with group sizes $n_1, \\dots, n_k$ ($N = \\sum n_i$), the model is $y_{ij} = \\mu_i + \\varepsilon_{ij} = \\mu + \\alpha_i + \\varepsilon_{ij}$ assuming **(1) Independent observations**, **(2) Normal errors in each group**, and **(3) Equal population variance $\\sigma^2$ across all $k$ groups**.",
        formula: "H_0: \\mu_1 = \\mu_2 = \\cdots = \\mu_k \\qquad \\text{vs.} \\qquad H_1: \\text{At least one } \\mu_i \\text{ differs}",
        note: "Careful! $H_1$ is NOT 'all means differ' — even just ONE group mean differing from the rest makes $H_0$ false!",
      },
      {
        type: "formula-grid",
        heading: "One-Way ANOVA Sums of Squares & Master Table (Week 10 Slides 9–13)",
        items: [
          { name: "Total SS (df = N - 1)", formula: "\\text{SST} = \\sum_{i=1}^k \\sum_{j=1}^{n_i} y_{ij}^2 - \\frac{G^2}{N}", meaning: "$G = \\sum T_i$ is the grand total; $G^2/N$ is the correction factor." },
          { name: "Treatment / Between SS (df = k - 1)", formula: "\\text{SS}_{\\text{Trt}} = \\sum_{i=1}^k \\frac{T_i^2}{n_i} - \\frac{G^2}{N}", meaning: "Measures how far group means $\\bar{y}_{i\\cdot}$ spread around grand mean $\\bar{y}_{\\cdot\\cdot}$." },
          { name: "Error / Within SS (df = N - k)", formula: "\\text{SSE} = \\text{SST} - \\text{SS}_{\\text{Trt}}", meaning: "Measures unexplained variation among observations inside the same group." },
          { name: "Mean Squares & Right-Tail F", formula: "\\text{MS}_{\\text{Trt}} = \\frac{\\text{SS}_{\\text{Trt}}}{k-1}, \\; \\text{MSE} = \\frac{\\text{SSE}}{N-k}, \\; F = \\frac{\\text{MS}_{\\text{Trt}}}{\\text{MSE}}", meaning: "Reject $H_0$ if $F_{\\text{test}} > F_{\\alpha;\\,k-1,\\,N-k}$!" },
        ],
      },
    ],
    misconceptions: [
      {
        trap: "Concluding from a significant ANOVA $F$-test that **every** group mean differs from every other group mean.",
        whyItHappens: "Over-interpreting 'Reject $H_0$'.",
        correction: "ANOVA is an omnibus test: rejecting $H_0$ ONLY proves **at least one** pair of means differs! To find *which specific pairs* differ (e.g., Type 1 vs. Type 2), you must run a follow-up **post-hoc comparison** such as **Tukey's method** (Week 10 Slide 26)!",
      },
    ],
    workedExamples: [
      {
        title: "Complete One-Way ANOVA with Unequal Group Sizes (Phosphor Types)",
        source: "Week 10 Slides 23–25 · Tutorial 10 Q3",
        difficulty: "Exam-Level",
        problem: "Three phosphor types give coded monitor outputs: Type 1 ($n_1=6, T_1=35$), Type 2 ($n_2=4, T_2=12$), Type 3 ($n_3=5, T_3=20$), with $\\sum y_{ij}^2 = 337$. Construct the ANOVA table and test at $\\alpha = 0.025$.",
        strategy: "Compute $N = 15, G = 67$, calculate $\\text{SST}, \\text{SS}_{\\text{Trt}}, \\text{SSE}$, divide by $\\text{df} = (2, 12)$, and compute $F$.",
        steps: [
          { label: "Compute Totals and Sums of Squares", math: "N = 15, \\; G = 67; \\quad \\text{SST} = 337 - \\frac{67^2}{15} = 37.733; \\quad \\text{SS}_{\\text{Trt}} = \\frac{35^2}{6} + \\frac{12^2}{4} + \\frac{20^2}{5} - \\frac{67^2}{15} = 20.900", why: "Notice each $T_i^2$ is divided by its OWN group size $n_i$ ($6, 4, 5$)!" },
          { label: "Find SSE, Degrees of Freedom & Mean Squares", math: "\\text{SSE} = 37.733 - 20.900 = 16.833; \\quad \\text{MS}_{\\text{Trt}} = \\frac{20.900}{3 - 1} = 10.450; \\quad \\text{MSE} = \\frac{16.833}{15 - 3} = 1.403", why: "Treatment $\\text{df} = k - 1 = 2$, Error $\\text{df} = N - k = 12$, Total $\\text{df} = 14$." },
          { label: "Compute F statistic & conclude at α = 0.025", math: "F_{\\text{test}} = \\frac{10.450}{1.403} = 7.450 \\; (p \\approx 0.0079 < 0.025) \\implies \\text{Reject } H_0", why: "Because $F = 7.450 > F_{0.025;\\,2,\\,12} = 5.10$, at least one phosphor type has a different mean output!" },
        ],
        finalAnswer: "$F_{\\text{test}} = 7.450$ ($\\text{df} = 2, 12$, $p = 0.0079$) $\\Rightarrow$ Reject $H_0$; run Tukey post-hoc to identify which phosphor pairs differ.",
      },
    ],
    quickChecks: [
      {
        id: "s-w10-q1",
        prompt: "Four lens-coating formulations are tested with $4$ samples each ($k = 4, N = 16$). What are the Treatment, Error, and Total degrees of freedom?",
        options: ["$(4, 12, 16)$", "$(3, 12, 15)$", "$(3, 13, 16)$", "$(4, 11, 15)$"],
        correctIndex: 1,
        hint: "Week 10 Slide 22: Treatment $= k - 1$, Error $= N - k$, Total $= N - 1$.",
        explanation: "$k - 1 = 3$, $N - k = 16 - 4 = 12$, $N - 1 = 15$ (notice $3 + 12 = 15$!).",
      },
      {
        id: "s-w10-q2",
        prompt: "Why do we use One-Way ANOVA instead of running many separate two-sample $t$-tests across $k = 5$ groups?",
        options: [
          "ANOVA does not require normality",
          "Running $\\binom{5}{2} = 10$ separate $t$-tests inflates the overall Type I error rate far above $\\alpha$",
          "ANOVA tells you directly which pairs differ",
          "$t$-tests cannot handle unequal sample sizes",
        ],
        correctIndex: 1,
        hint: "Each extra $t$-test at 5% adds another chance of a false positive!",
        explanation: "Multiple pairwise $t$-tests inflate the family-wise Type I error rate; ANOVA tests all $k$ means simultaneously at a single controlled $\\alpha$.",
      },
    ],
    keyTakeaways: [
      "ANOVA tests $H_0: \\mu_1 = \\dots = \\mu_k$ using the right-tailed Signal/Noise ratio $F = \\text{MS}_{\\text{Trt}} / \\text{MSE}$ ($\\text{df} = k-1, N-k$).",
      "Verify degrees of freedom add up: $(k - 1) + (N - k) = N - 1$, and $\\text{SS}_{\\text{Trt}} + \\text{SSE} = \\text{SST}$.",
      "A significant $F$-test means *at least one* mean differs — follow up with **Tukey's method** to locate specific differing pairs.",
    ],
  },
];
