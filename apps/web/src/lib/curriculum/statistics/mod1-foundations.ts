import type { TopicLesson } from "../types";

export const STATS_MOD1_TOPICS: TopicLesson[] = [
  {
    slug: "w1-intro-statistics-and-data",
    number: "W1",
    title: "Introduction to Statistics, Data Types & Study Design",
    shortTitle: "Intro, Data Types & Design",
    chapterId: "s-mod1",
    stewartRef: "SIX1004 / SIX1016 / GBS0028 · Week 1",
    lectureRef: "Lec1.pdf (Dr. Tan Shay Kee · 26 slides)",
    tutorialRef: "Tutorial 1",
    estimatedMinutes: 18,
    summary:
      "Master the 6-step statistical investigation, distinguish populations from samples and parameters from statistics, classify variables across the 4 measurement scales, and explain why only randomised experiments establish causation.",
    prerequisites: ["None — foundational Week 1 module"],
    hook: {
      question: "If UM students who take the bus report travel times 21 minutes longer than students who walk, does that prove buses are slower than walking?",
      story:
        "Of course not! Students who live **farther** from campus take the bus, while students living next door walk. **Distance** is entangled with both transport mode and travel time — making it a **confounding variable**! Statistics exists to uncover real patterns inside noisy, varying data without being fooled by confounders or biased samples.",
    },
    visuals: [
      {
        kind: "stats-data-variation",
        title: "Variation & Confounding Explorer (UM Campus Travel Study)",
        caption:
          "Compare the naive student-index view against the Distance-adjusted view. Click 'Reveal Confounder (Distance)' to watch both Walk (green) and Bus (red) points align onto a single yellow distance-time trend!",
        tryPrompts: [
          "First observe the naive view: Bus averages 37.5 min vs. Walk 16.3 min — a huge apparent gap.",
          "Click 'Reveal Confounder (Distance)': watch the points slide to their true distances (1–2 km vs. 5–10 km), exposing why observational data alone cannot prove causation!",
        ],
      },
    ],
    blocks: [
      {
        type: "definition",
        title: "Core Building Blocks: Unit, Variable, Population & Sample",
        source: "Week 1 Lec1.pdf (Slides 7–11)",
        body: "An **observational unit** is one entity studied (e.g., one UM student). A **variable** is a recorded characteristic (e.g., travel time). The **population** is the complete set of all target units; a **sample** is the subset selected for observation. A **parameter** summarizes the population ($\\mu, p, N$); a **statistic** summarizes the sample ($\\bar{x}, \\hat{p}, n$).",
        formula: "\\text{Population } \\longrightarrow \\text{ Parameter } (\\mu, \\sigma, p) \\qquad | \\qquad \\text{Sample } \\longrightarrow \\text{ Statistic } (\\bar{x}, s, \\hat{p})",
        note: "**Descriptive statistics** summarize the observed sample via tables, graphs, and numbers; **Inferential statistics** generalize from the sample back to the population while quantifying uncertainty.",
      },
      {
        type: "formula-grid",
        heading: "Data Classification & The Four Measurement Scales",
        items: [
          { name: "Nominal (Categorical)", formula: "\\text{Unordered labels}", meaning: "Transport mode, blood group, faculty, or numeric Student IDs (averages are meaningless!)." },
          { name: "Ordinal (Categorical)", formula: "\\text{Ordered categories}", meaning: "Low / Moderate / High satisfaction — meaningful order, but gaps need NOT be equal." },
          { name: "Interval (Quantitative)", formula: "\\text{Equal gaps, arbitrary 0}", meaning: "Temperature in °C or °F: $20^\\circ\\text{C}$ is NOT 'twice as hot' as $10^\\circ\\text{C}$." },
          { name: "Ratio (Quantitative)", formula: "\\text{Equal gaps + true zero}", meaning: "Travel time, height, rainfall, count of classes: $0$ means total absence, so ratios are valid." },
        ],
      },
      {
        type: "prose",
        heading: "Discrete vs. Continuous, Data Structure & Study Design",
        paragraphs: [
          "Quantitative variables split into **Discrete** (countable values: number of classes, typographical errors, cars owned) and **Continuous** (any value along an interval: travel duration, rainfall, height).",
          "**Cross-sectional data** measures different units at one point in time (e.g., 40 cities on Dec 31), whereas **Time-series data** tracks one variable over successive time points (e.g., monthly bills across a year). **Primary data** is collected directly for your study; **Secondary data** reuses existing records.",
          "**Observational studies** record existing conditions without intervening — they reveal **association**, never proof of causation because of confounding variables. **Randomised experiments** actively assign treatments at random, balancing confounders on average to support **causal conclusions**.",
        ],
      },
    ],
    misconceptions: [
      {
        trap: "Treating Student IDs, postcodes, or satisfaction codes (1=Low, 2=Med, 3=High) as quantitative numerical variables.",
        whyItHappens: "Seeing digits in a spreadsheet column and immediately running `mean()`.",
        correction: "Digits can be **labels**! Student IDs are **nominal**; coded satisfaction ratings are **ordinal** (the gap from 1→2 isn't guaranteed equal to 2→3).",
      },
      {
        trap: "Thinking a census is always error-free and better than a sample survey.",
        whyItHappens: "Assuming measuring everyone eliminates all errors.",
        correction: "Censuses are costly, slow, and can still suffer from missing responses and measurement errors — a well-designed random sample is often faster, cheaper, and higher quality.",
      },
    ],
    workedExamples: [
      {
        title: "Classifying Variables, Populations & Data Structure",
        source: "SIX1016 Tutorial 1 · Q2, Q4, Q5",
        difficulty: "Foundation",
        problem: "Classify each item: (a) Weekly salaries of ALL employees of a company vs. cattle owned by 100 farmers in Perak; (b) Commute time, number of cars owned, car colour; (c) Monthly fast food bills of a family across 2009 vs. sales of 200 shops in July 2009.",
        strategy: "Check whether ALL units are included (population vs. sample), whether values are labels/counts/measurements, and whether time progresses.",
        steps: [
          { label: "Population vs. Sample", math: "\\text{All company employees} \\to \\text{Population}; \\qquad \\text{100 Perak farmers} \\to \\text{Sample}", why: "All units = population; a selected subset = sample." },
          { label: "Variable Types", math: "\\text{Commute time} \\to \\text{Quant. Continuous}; \\; \\text{Cars owned} \\to \\text{Quant. Discrete}; \\; \\text{Car colour} \\to \\text{Qualitative Nominal}", why: "Time varies continuously; cars are integer counts; colour has unordered labels." },
          { label: "Cross-sectional vs. Time-series", math: "\\text{Monthly bills (Jan–Dec)} \\to \\text{Time-series}; \\qquad \\text{200 shops in July 2009} \\to \\text{Cross-sectional}", why: "Tracking one family over time = time-series; comparing 200 units at one time = cross-sectional." },
        ],
        finalAnswer: "See classifications above.",
      },
    ],
    quickChecks: [
      {
        id: "s-w1-q1",
        prompt: "A professor uses all students in her own statistics class to estimate the average GPA of the entire university. What kind of bias is most likely?",
        options: ["Time-series bias", "Selection / convenience bias", "Measurement scale error", "Randomisation error"],
        correctIndex: 1,
        hint: "Tutorial 1 Q6: Is her own class a random sample of every faculty at the university?",
        explanation: "Selecting an easily accessible class instead of randomly sampling all students introduces **selection bias** (convenience sample).",
      },
      {
        id: "s-w1-q2",
        prompt: "Which measurement scale has equal intervals between values AND a meaningful true zero?",
        options: ["Nominal", "Ordinal", "Interval", "Ratio"],
        correctIndex: 3,
        hint: "Think of travel duration ($0$ minutes = zero time) versus Celsius ($0^\\circ\\text{C}$ is just freezing).",
        explanation: "**Ratio** scale has both equal differences and a true absolute zero.",
      },
    ],
    keyTakeaways: [
      "Population → Parameter ($\\mu, p, N$); Sample → Statistic ($\\bar{x}, \\hat{p}, n$).",
      "Check variable type carefully: Nominal, Ordinal, Interval, Ratio; Discrete vs. Continuous.",
      "Observational studies show **association**; only well-run **randomised experiments** support causal claims.",
    ],
  },

  {
    slug: "w2-descriptive-statistics-and-boxplots",
    number: "W2",
    title: "Data Exploration, Descriptive Statistics & Modified Box Plots",
    shortTitle: "Descriptive Stats & Box Plots",
    chapterId: "s-mod1",
    stewartRef: "SIX1004 / SIX1016 / GBS0028 · Week 2",
    lectureRef: "Lec2.pdf (Dr. Tan Shay Kee · 40 slides)",
    tutorialRef: "Tutorial 2",
    estimatedMinutes: 22,
    summary:
      "Explore distributions with frequency tables, histograms, mean/median/mode, sample variance with n-1, quartiles, 1.5×IQR outlier fences, modified box plots, and scatter plots with Pearson correlation r.",
    prerequisites: ["W1 Intro, Data Types & Design"],
    hook: {
      question: "If one student's commute changes from 60 minutes to 120 minutes while the other nine students stay identical, why does the **Mean** jump by +6 minutes while the **Median** doesn't budge by a single second?",
      story:
        "The arithmetic mean acts like a physical balance beam — moving one weight far out to the right shifts the entire fulcrum dramatically! The **median** and **IQR** only look at ordered positions (50th, 25th, 75th percentiles), making them rock-solid against extreme outliers. Matching the right pair — **(Mean, SD)** for symmetric data vs. **(Median, IQR)** for skewed data — is the golden rule of Week 2!",
    },
    visuals: [
      {
        kind: "stats-descriptive-boxplot",
        title: "Dr. Tan's Travel-Time Lab: Live Histogram, Modified Box Plot & Outlier Sensitivity",
        caption:
          "Using Week 2's exact 10 travel times (10, 12, 15, 18, 20, 22, 25, 28, 30, Max): drag the 'Max Student Time' slider from 35 up to 120 minutes! Watch the yellow Mean dot get dragged far right while the green Median line (21) and blue IQR box [15, 28] stay completely frozen!",
        tryPrompts: [
          "Pause and set Max = 60 min (Week 2 Slide 4): confirm Mean = 24.0, Median = 21.0, Q1 = 15, Q3 = 28, IQR = 13, Upper Fence U = 47.5, so 60 is flagged in RED!",
          "Drag Max to 120 min (Week 2 Slide 13): Mean jumps to 30.0 and SD explodes, while Median remains 21.0 and whiskers still stop at the observed value 30!",
        ],
      },
    ],
    blocks: [
      {
        type: "formula-grid",
        heading: "Measures of Centre & Spread (Week 2 Core Formulas)",
        items: [
          { name: "Sample Mean & Weighted Mean", formula: "\\bar{x} = \\frac{\\sum_{i=1}^n x_i}{n}, \\qquad \\bar{x}_w = \\frac{\\sum w_i x_i}{\\sum w_i}", meaning: "Uses every magnitude; sensitive to skew and extreme outliers." },
          { name: "Sample Variance & SD", formula: "s^2 = \\frac{\\sum_{i=1}^n (x_i - \\bar{x})^2}{n - 1}, \\qquad s = \\sqrt{s^2}", meaning: "Divides by $n - 1$ (degrees of freedom) because $\\sum(x_i - \\bar{x}) = 0$ fixes the last deviation and removes downward bias!" },
          { name: "IQR & Outlier Fences", formula: "\\text{IQR} = Q_3 - Q_1, \\quad L = Q_1 - 1.5\\,\\text{IQR}, \\quad U = Q_3 + 1.5\\,\\text{IQR}", meaning: "Whiskers end at the most extreme **observed** values inside $[L, U]$, NOT at the fences!" },
          { name: "Pearson Correlation r", formula: "r = \\frac{\\sum(x_i - \\bar{x})(y_i - \\bar{y})}{\\sqrt{\\sum(x_i - \\bar{x})^2\\sum(y_i - \\bar{y})^2}}", meaning: "$-1 \\le r \\le 1$; measures strength & direction of **linear** association only." },
        ],
      },
      {
        type: "callout",
        tone: "exam",
        title: "Classroom Quartile Convention (Dr. Tan's Median-of-Halves Method)",
        body: "Sort the data first. Split into a lower half and upper half (excluding the single middle value if $n$ is odd): **$Q_1$ = median of the lower half**, **$Q_3$ = median of the upper half**. Also remember: Variance $s^2$ has **squared units** (e.g. $\\text{min}^2$ or ${}^\\circ\\text{F}^2$), while SD $s$ restores the **original units**!",
      },
    ],
    misconceptions: [
      {
        trap: "Drawing modified box plot whiskers all the way out to the fence values $L$ and $U$.",
        whyItHappens: "Confusing the invisible outlier cutoff fences with data points.",
        correction: "Fences $L = Q_1 - 1.5\\text{IQR}$ and $U = Q_3 + 1.5\\text{IQR}$ are invisible tests! Whiskers MUST stop at the most extreme **actual observed data values** within $[L, U]$ (e.g., $10$ and $30$ in the travel-time dataset).",
      },
      {
        trap: "Concluding there is 'no relationship' just because Pearson's $r \\approx 0$.",
        whyItHappens: "Forgetting that $r$ detects ONLY straight-line relationships.",
        correction: "A strong U-shaped (curved) parabola can have $r = 0$! **Always inspect the scatter plot first** (Direction, Form, Strength, Unusual features).",
      },
    ],
    workedExamples: [
      {
        title: "Five-Number Summary, Outlier Fences & Modified Box Plot",
        source: "Week 2 Lec2.pdf Slides 35–36 · Tutorial 2 Q5",
        difficulty: "Standard",
        problem: "Six students report waiting times (minutes): $4, 6, 6, 8, 10, 20$. Find the mean, median, mode, $Q_1, Q_3, \\text{IQR}$, outlier fences, and recommend the best centre/spread pair.",
        strategy: "Data is already sorted ($n = 6$, even). Split cleanly into lower 3 and upper 3 to get $Q_1, Q_3$, then test $20$ against $U$.",
        steps: [
          { label: "Compute Mean, Median, Mode", math: "\\bar{x} = \\frac{54}{6} = 9, \\qquad \\text{Median} = \\frac{6+8}{2} = 7, \\qquad \\text{Mode} = 6", why: "Notice Mean ($9$) > Median ($7$) because $20$ pulls the mean right." },
          { label: "Find Q1, Q3, IQR (median-of-halves)", math: "\\text{Lower: } \\{4, 6, 6\\} \\implies Q_1 = 6; \\qquad \\text{Upper: } \\{8, 10, 20\\} \\implies Q_3 = 10; \\qquad \\text{IQR} = 10 - 6 = 4", why: "Middle value of each 3-element half." },
          { label: "Compute 1.5 × IQR Fences & Flag Outliers", math: "L = 6 - 1.5(4) = 0, \\qquad U = 10 + 1.5(4) = 16 \\implies 20 > 16\\text{ (OUTLIER!)}", why: "Whiskers end at observed values $4$ and $10$; plot $20$ individually as an outlier." },
        ],
        finalAnswer: "Mean $= 9$, Median $= 7$, Mode $= 6$, Five-number summary $(4, 6, 7, 10, 20)$, IQR $= 4$, Fences $[0, 16]$, Outlier $= 20$. Report **Median & IQR**.",
      },
    ],
    quickChecks: [
      {
        id: "s-w2-q1",
        prompt: "Why does sample variance $s^2$ divide by $n - 1$ instead of $n$?",
        options: [
          "To make $s^2$ smaller than $\\sigma^2$",
          "Because $\\sum(x_i - \\bar{x}) = 0$ leaves $n - 1$ free deviations and corrects downward bias in estimating $\\sigma^2$",
          "Because the median uses one observation",
          "Only when $n < 30$",
        ],
        correctIndex: 1,
        hint: "Week 2 Slide 19: What constraint do the deviations $x_i - \\bar{x}$ always obey?",
        explanation: "Using $\\bar{x}$ instead of unknown $\\mu$ imposes 1 linear constraint ($\\sum(x_i - \\bar{x}) = 0$), leaving $n-1$ degrees of freedom so $E(s^2) = \\sigma^2$.",
      },
      {
        id: "s-w2-q2",
        prompt: "For a strongly right-skewed income dataset with several billionaires, which pair best summarizes centre and spread?",
        options: ["Mean and Range", "Mean and Standard Deviation", "Median and IQR", "Mode and Variance"],
        correctIndex: 2,
        hint: "Which pair resists extreme outliers?",
        explanation: "**Median and IQR** are based on ordered positions and resist extreme right skewness.",
      },
    ],
    keyTakeaways: [
      "Symmetric without extreme outliers → **Mean & SD**; Skewed or outliers → **Median & IQR**.",
      "Modified box plot whiskers end at the most extreme **observed values** inside $[Q_1 - 1.5\\text{IQR}, Q_3 + 1.5\\text{IQR}]$.",
      "Always plot scatter data before calculating Pearson's $r$, and remember association $\\neq$ causation.",
    ],
  },

  {
    slug: "w3-populations-samples-and-bias",
    number: "W3",
    title: "Populations, Sampling Methods & Survey Bias",
    shortTitle: "Sampling Methods & Bias",
    chapterId: "s-mod1",
    stewartRef: "SIX1004 / SIX1016 / GBS0028 · Week 3",
    lectureRef: "Lec3.pdf (Dr. Tan Shay Kee · 30 slides)",
    tutorialRef: "Tutorial 3",
    estimatedMinutes: 18,
    summary:
      "Distinguish probability sampling (Simple Random, Systematic) from nonprobability sampling (Convenience, Haphazard), execute reproducible random-number selection, diagnose repeating-pattern traps in systematic sampling, and separate sampling variation from bias.",
    prerequisites: ["W1 Intro, Data Types & Design"],
    hook: {
      question: "Why can 200 randomly selected students beat 2,000 enthusiastic online volunteers — and why can systematic sampling with a random start STILL produce a terrible sample?",
      story:
        "Size cannot cure a biased method! Surveying 2,000 voluntary responders just gives you a giant, super-precise estimate of the *wrong* people. Meanwhile, if a staff register repeats `[Supervisor, Assistant, Technician, Clerk]` every 4 rows and you systematically pick every 4th person ($k=4$), your entire sample will contain **100% Supervisors and zero Clerks**!",
    },
    visuals: [
      {
        kind: "stats-sampling-methods",
        title: "40-Unit Population Grid: SRS vs. Systematic Periodic Trap vs. Convenience",
        caption:
          "Each card is one of N = 40 employees arranged in a repeating 4-role cycle (Blue, Green, Purple, Gold). Switch between Simple Random, Systematic (k=4), and Convenience to see how each method hits — or misses — the true population mean μ!",
        tryPrompts: [
          "Click 'Systematic (k=4)' and drag Start r = 1, 2, 3, 4: notice EVERY sample locks onto only ONE colour/role, creating huge bias!",
          "Click 'Convenience': only the first 10 people (top row) are sampled — zero probability for anyone else.",
          "Click 'Simple Random': every subset has equal chance, keeping sample mean x̄ much closer to true μ.",
        ],
      },
    ],
    blocks: [
      {
        type: "formula-grid",
        heading: "The Four Sampling Methods Compared (Week 3 Slide 29)",
        items: [
          { name: "Simple Random (SRS)", formula: "\\text{Equal chance for EVERY subset of size } n", meaning: "Probability design; each unit has inclusion chance $n/N$ using a random generator on a complete frame." },
          { name: "Systematic Sampling", formula: "k = \\frac{N}{n}, \\; r \\in \\{1,\\dots,k\\} \\implies r, r+k, \\dots", meaning: "Probability design; easy to execute, but vulnerable to **repeating list patterns** (shuffle frame first if needed!)." },
          { name: "Convenience Sampling", formula: "\\text{Nonprobability (easy access)}", meaning: "Asking nearby friends or students leaving your class — fast for pilots, unknown selection probabilities." },
          { name: "Haphazard Sampling", formula: "\\text{Nonprobability (informal 'by eye')}", meaning: "Picking names that 'seem spread out' without a chance device — human habits introduce unseen bias!" },
        ],
      },
      {
        type: "callout",
        tone: "warning",
        title: "Equal Unit Probability Does NOT Automatically Mean Simple Random Sample!",
        body: "In systematic sampling ($N = 12, n = 3, k = 4$), every unit has exact inclusion probability $1/4$, yet ONLY $4$ samples exist ($\\{1,5,9\\}, \\{2,6,10\\}, \\{3,7,11\\}, \\{4,8,12\\}$)! A subset like $\\{1, 2, 3\\}$ has probability $0$, so systematic sampling is **NOT** a Simple Random Sample!",
      },
      {
        type: "prose",
        heading: "Sampling Variation vs. Sources of Survey Error",
        paragraphs: [
          "**Sampling variation** is natural, unavoidable chance fluctuation across random samples — two unbiased random samples will naturally give different $\\bar{x}$ values without being biased!",
          "True survey biases systematically push results off-target: **Selection bias** (method favours certain units), **Undercoverage** (sampling frame omits eligible population members, e.g., a WhatsApp group missing non-members), **Nonresponse bias** (selected individuals don't reply and differ from responders), **Voluntary response bias** (self-selected vocal opinions), and **Measurement error** (bad wording or recording mistakes).",
        ],
      },
    ],
    misconceptions: [
      {
        trap: "Thinking 'choosing people randomly by eye without thinking' is Simple Random Sampling.",
        whyItHappens: "Confusing everyday English 'random' (= unplanned) with statistical randomness.",
        correction: "Picking informally by eye is **haphazard sampling** (nonprobability). Statistical SRS requires an explicit, reproducible **chance mechanism** (mixed slips or RNG on numbered IDs).",
      },
    ],
    workedExamples: [
      {
        title: "Reproducible Random-Number Selection & Systematic Sampling",
        source: "Week 3 Lec3.pdf Slides 15 & 22 · Tutorial 3 Q4",
        difficulty: "Foundation",
        problem: "(a) Select $n = 5$ distinct IDs from $01$–$30$ using the sequence `07, 34, 12, 07, 00, 29, 18, 31, 05, 22`. (b) For $N = 240, n = 20$ with random start $r = 7$, find $k$, the first 3 IDs, and the last ID.",
        strategy: "Skip out-of-range numbers and repeats (without replacement) for (a); use $k = N/n$ and $r + (j-1)k$ for (b).",
        steps: [
          { label: "Filter sequence for valid distinct IDs in 01–30", math: "07 \\;(\\checkmark),\\; 34\\;(\\times),\\; 12\\;(\\checkmark),\\; 07\\;(\\text{repeat}),\\; 00\\;(\\times),\\; 29\\;(\\checkmark),\\; 18\\;(\\checkmark),\\; 31\\;(\\times),\\; 05\\;(\\checkmark)", why: "Stop immediately once the 5th distinct ID ($05$) is collected — $22$ is not reached." },
          { label: "Compute systematic interval k and selected IDs", math: "k = \\frac{240}{20} = 12; \\quad \\text{First 3: } 7, 19, 31; \\quad \\text{Last (20th): } 7 + 19(12) = 235", why: "The $n$-th unit is $r + (n-1)k$." },
        ],
        finalAnswer: "(a) $\\{07, 12, 29, 18, 05\\}$; (b) $k = 12$, IDs $7, 19, 31, \\dots, 235$.",
      },
    ],
    quickChecks: [
      {
        id: "s-w3-q1",
        prompt: "For $N = 180$ and $n = 15$ with random start $r = 4$, what are the first three selected IDs in systematic sampling?",
        options: ["$4, 14, 24$", "$4, 16, 28$", "$4, 19, 34$", "$12, 24, 36$"],
        correctIndex: 1,
        hint: "Week 3 Slide 30: Compute $k = 180 / 15$ first!",
        explanation: "$k = 180/15 = 12$, so the IDs are $4, 4+12=16, 4+24=28$.",
      },
      {
        id: "s-w3-q2",
        prompt: "Two independent simple random samples from the same company give $\\bar{x}_1 = 42.67$ and $\\bar{x}_2 = 41.33$. Does this prove selection bias?",
        options: ["Yes, unbiased samples must match $\\mu$ exactly", "No, this is expected sampling variation", "Yes, because $n$ is too small", "Only if $\\mu$ is unknown"],
        correctIndex: 1,
        hint: "Tutorial 3 Q2(c): Why do different random samples give different means?",
        explanation: "Different random subsets naturally yield different statistics — that is **sampling variation**, not bias.",
      },
    ],
    keyTakeaways: [
      "Probability designs (SRS, Systematic with random start) enable valid statistical inference; Convenience and Haphazard do not.",
      "Always inspect a list for repeating periodicity before running systematic sampling.",
      "Sampling variation = natural random noise; Bias = systematic error that larger sample size alone CANNOT fix.",
    ],
  },
];
