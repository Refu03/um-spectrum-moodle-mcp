export type VisualizerKind =
  | "function-domain-piecewise"
  | "trig-unit-circle"
  | "function-transformations"
  | "exponential-euler-e"
  | "inverse-reflection"
  | "secant-to-tangent"
  | "limit-approaching"
  | "squeeze-theorem"
  | "epsilon-delta-game"
  | "continuity-ivt"
  | "limits-at-infinity"
  | "local-linearity"
  | "derivative-painter"
  | "power-rule-geometry"
  | "product-rule-rectangle"
  | "trig-derivative-circle"
  | "chain-rule-gears"
  | "implicit-curve"
  | "log-derivative-inverse"
  | "related-rates-ladder"
  | "extrema-scanner"
  | "mean-value-theorem"
  | "first-derivative-test"
  | "lhopital-zoom"
  | "concavity-triple-graph"
  | "optimization-and-antiderivative"
  | "riemann-sums"
  | "ftc-area-accumulator"
  | "area-between-curves"
  | "stats-data-variation"
  | "stats-descriptive-boxplot"
  | "stats-sampling-methods"
  | "stats-probability-discrete"
  | "stats-normal-zscore"
  | "stats-clt-sampling"
  | "stats-hypothesis-test"
  | "stats-chi-square"
  | "stats-regression-ols"
  | "stats-anova-f"
  | "bm-logic-truth-gates"
  | "bm-induction-dominoes"
  | "bm-sets-relations-functions"
  | "bm-complex-argand-roots"
  | "bm-polynomial-roots"
  | "bm-linear-systems-rref"
  | "bm-matrix-transform-2d"
  | "bm-determinant-cramer"
  | "bm-linear-independence"
  | "bm-eigen-diagonalization";

export interface VisualizerSpec {
  kind: VisualizerKind;
  title: string;
  caption: string;
  tryPrompts: string[];
  initialPreset?: string;
}

export type LessonBlock =
  | {
      type: "prose";
      heading?: string;
      paragraphs: string[];
    }
  | {
      type: "definition";
      title: string;
      source?: string;
      body: string;
      formula?: string;
      note?: string;
    }
  | {
      type: "theorem";
      title: string;
      source?: string;
      statement: string;
      formula?: string;
      note?: string;
      proofTitle?: string;
      proofSteps?: string[];
    }
  | {
      type: "intuition";
      title: string;
      body: string;
    }
  | {
      type: "formula-grid";
      heading: string;
      items: Array<{
        name: string;
        formula: string;
        meaning: string;
      }>;
    }
  | {
      type: "callout";
      tone: "tip" | "warning" | "exam";
      title: string;
      body: string;
    };

export interface MisconceptionItem {
  trap: string;
  whyItHappens: string;
  correction: string;
}

export interface WorkedExampleStep {
  label: string;
  math: string;
  why: string;
}

export interface WorkedExample {
  title: string;
  source: string;
  difficulty: "Foundation" | "Standard" | "Exam-Level";
  problem: string;
  strategy: string;
  steps: WorkedExampleStep[];
  finalAnswer: string;
}

export interface QuickCheckQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  hint: string;
  explanation: string;
}

export interface TopicLesson {
  slug: string;
  number: string;
  title: string;
  shortTitle: string;
  chapterId: string;
  stewartRef: string;
  lectureRef: string;
  tutorialRef?: string;
  estimatedMinutes: number;
  summary: string;
  prerequisites: string[];
  hook: {
    question: string;
    story: string;
  };
  visuals: VisualizerSpec[];
  blocks: LessonBlock[];
  misconceptions: MisconceptionItem[];
  workedExamples: WorkedExample[];
  quickChecks: QuickCheckQuestion[];
  keyTakeaways: string[];
}

export interface ChapterMeta {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  stewartRange: string;
  simWeeks: string;
  accentColor: string;
}

export interface SubjectMeta {
  slug: string;
  title: string;
  subtitle: string;
  textbook: string;
  courseCode: string;
  accentColor: string;
  status: "active" | "coming-soon";
  topicCount: number;
  chapterCount: number;
  description: string;
}
