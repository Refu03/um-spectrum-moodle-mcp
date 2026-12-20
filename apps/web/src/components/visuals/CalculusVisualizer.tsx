"use client";

import React from "react";
import { Compass } from "lucide-react";
import type { VisualizerSpec } from "@/lib/curriculum/types";
import { ApplicationsCanvas } from "./ApplicationsCanvas";
import { DerivativeDualCanvas } from "./DerivativeDualCanvas";
import { FunctionLabCanvas } from "./FunctionLabCanvas";
import { IntegralLabCanvas } from "./IntegralLabCanvas";
import { LimitLabCanvas } from "./LimitLabCanvas";
import { SecantTangentCanvas } from "./SecantTangentCanvas";
import { BasicMathPart1Canvas } from "./BasicMathPart1Canvas";
import { BasicMathPart2Canvas } from "./BasicMathPart2Canvas";
import { StatsDescriptiveProbCanvas } from "./StatsDescriptiveProbCanvas";
import { StatsInferenceCanvas } from "./StatsInferenceCanvas";

export function CalculusVisualizer({ spec }: { spec: VisualizerSpec }) {
  const renderCanvas = () => {
    switch (spec.kind) {
      case "function-domain-piecewise":
      case "trig-unit-circle":
      case "function-transformations":
      case "exponential-euler-e":
      case "inverse-reflection":
        return <FunctionLabCanvas kind={spec.kind} />;

      case "limit-approaching":
      case "squeeze-theorem":
      case "epsilon-delta-game":
      case "continuity-ivt":
      case "limits-at-infinity":
        return <LimitLabCanvas kind={spec.kind} />;

      case "secant-to-tangent":
      case "local-linearity":
      case "lhopital-zoom":
        return <SecantTangentCanvas kind={spec.kind} />;

      case "derivative-painter":
      case "power-rule-geometry":
      case "product-rule-rectangle":
      case "trig-derivative-circle":
      case "chain-rule-gears":
      case "implicit-curve":
      case "log-derivative-inverse":
      case "related-rates-ladder":
        return <DerivativeDualCanvas kind={spec.kind} />;

      case "extrema-scanner":
      case "mean-value-theorem":
      case "first-derivative-test":
      case "concavity-triple-graph":
      case "optimization-and-antiderivative":
        return <ApplicationsCanvas kind={spec.kind} />;

      case "riemann-sums":
      case "ftc-area-accumulator":
      case "area-between-curves":
        return <IntegralLabCanvas kind={spec.kind} />;

      case "stats-data-variation":
      case "stats-descriptive-boxplot":
      case "stats-sampling-methods":
      case "stats-probability-discrete":
      case "stats-normal-zscore":
        return <StatsDescriptiveProbCanvas kind={spec.kind} />;

      case "stats-clt-sampling":
      case "stats-hypothesis-test":
      case "stats-chi-square":
      case "stats-regression-ols":
      case "stats-anova-f":
        return <StatsInferenceCanvas kind={spec.kind} />;

      case "bm-logic-truth-gates":
      case "bm-induction-dominoes":
      case "bm-sets-relations-functions":
      case "bm-complex-argand-roots":
      case "bm-polynomial-roots":
        return <BasicMathPart1Canvas kind={spec.kind} />;

      case "bm-linear-systems-rref":
      case "bm-matrix-transform-2d":
      case "bm-determinant-cramer":
      case "bm-linear-independence":
      case "bm-eigen-diagonalization":
        return <BasicMathPart2Canvas kind={spec.kind} />;
    }
  };

  return (
    <figure className="elevated-surface rounded-xl p-4 sm:p-5 space-y-4 my-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-base font-semibold text-[var(--text-primary)]">{spec.title}</h3>
        <span className="font-data text-[11px] px-2 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent)]">
          Interactive 60fps Lab
        </span>
      </div>

      {renderCanvas()}

      <figcaption className="text-sm text-[var(--text-secondary)] leading-relaxed">
        {spec.caption}
      </figcaption>

      {spec.tryPrompts.length > 0 && (
        <div className="rounded-lg bg-[var(--bg-page)] border border-[var(--border-subtle)] p-3.5 space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--math-gold)]">
            <Compass className="w-3.5 h-3.5" />
            <span>Try This in the Graph</span>
          </div>
          <ul className="space-y-1.5 text-xs text-[var(--text-secondary)] leading-relaxed list-disc pl-4">
            {spec.tryPrompts.map((prompt, idx) => (
              <li key={idx}>{prompt}</li>
            ))}
          </ul>
        </div>
      )}
    </figure>
  );
}
