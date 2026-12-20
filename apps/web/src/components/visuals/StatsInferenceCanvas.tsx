"use client";

import React, { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import {
  C3B,
  createMetrics,
  drawCoordinateGrid,
  drawDashedLine,
  drawPoint,
  drawTag,
  plotCurve,
  setupHiDpiCanvas,
  type Viewport,
} from "./canvasTheme";
import { normalCdf } from "./StatsDescriptiveProbCanvas";

export type StatsInferenceKind =
  | "stats-clt-sampling"
  | "stats-hypothesis-test"
  | "stats-chi-square"
  | "stats-regression-ols"
  | "stats-anova-f";

function normalPdf(x: number, mu = 0, sigma = 1): number {
  const z = (x - mu) / sigma;
  return Math.exp(-0.5 * z * z) / (sigma * Math.sqrt(2 * Math.PI));
}

function logGamma(z: number): number {
  // Lanczos approximation
  const p = [
    676.5203681218851, -1259.1392167224028, 771.32342877765313,
    -176.61502916214059, 12.507343278686905, -0.13857109526572012,
    9.9843695780195716e-6, 1.5056327351493116e-7,
  ];
  if (z < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * z)) - logGamma(1 - z);
  z -= 1;
  let x = 0.99999999999980993;
  for (let i = 0; i < p.length; i++) x += p[i] / (z + i + 1);
  const t = z + p.length - 0.5;
  return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(x);
}

function chiSquarePdf(x: number, df: number): number {
  if (x <= 0) return 0;
  const k = df / 2;
  return Math.exp((k - 1) * Math.log(x) - x / 2 - k * Math.log(2) - logGamma(k));
}

const CHI_CRIT_05: Record<number, number> = {
  1: 3.841,
  2: 5.991,
  3: 7.815,
  4: 9.488,
  5: 11.07,
  6: 12.592,
  8: 15.507,
  10: 18.307,
};

// Dr. Adina Tutorial 9 Q1: Hours studied vs Exam score
const REG_DATA = [
  { x: 2, y: 52 },
  { x: 3, y: 58 },
  { x: 4, y: 63 },
  { x: 5, y: 67 },
  { x: 6, y: 73 },
  { x: 8, y: 85 },
];

export function StatsInferenceCanvas({ kind }: { kind: StatsInferenceKind }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState({ w: 720, h: 395 });
  const [playing, setPlaying] = useState(true);
  const [phase, setPhase] = useState(0.3);

  // Week 5: CLT & CI
  const [cltMode, setCltMode] = useState<"clt" | "ci">("clt");
  const [sampleN, setSampleN] = useState(25);

  // Weeks 6-7: Hypothesis Testing
  const [tailType, setTailType] = useState<"two" | "right" | "left">("right");
  const [alpha, setAlpha] = useState<0.1 | 0.05 | 0.01>(0.05);
  const [zStat, setZStat] = useState(2.15);

  // Week 8: Chi-Square
  const [chiDf, setChiDf] = useState(4);
  const [chiObs, setChiObs] = useState(11.4);

  // Week 9: OLS Regression
  const [slopeGuess, setSlopeGuess] = useState(5.4);

  // Week 10: One-Way ANOVA
  const [groupGap, setGroupGap] = useState(2.4);
  const [withinSd, setWithinSd] = useState(1.2);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (rect && rect.width > 120) {
        setSize({ w: Math.floor(rect.width), h: rect.width < 520 ? 315 : 395 });
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setPhase((p) => (p + dt * 0.2) % 1);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = setupHiDpiCanvas(canvas, size.w, size.h);
    if (!ctx) return;

    if (kind === "stats-clt-sampling") {
      if (cltMode === "clt") {
        // Skewed population (Exponential-like, μ = 2, σ = 2) vs Sampling Distribution of X-bar (Gamma/Normal)
        const n = playing ? Math.max(1, Math.round(1 + 44 * phase)) : sampleN;
        const mu = 2.0;
        const sigma = 2.0;
        const se = sigma / Math.sqrt(n);

        const vp: Viewport = { xMin: 0, xMax: 6.5, yMin: 0, yMax: Math.max(1.0, normalPdf(mu, mu, se) * 1.2) };
        const m = createMetrics(size.w, size.h, vp);
        drawCoordinateGrid(ctx, m, vp, { xLabel: "Value / Sample Mean x̄", yLabel: "Density" });

        // Original skewed population Exp(rate = 0.5)
        plotCurve(ctx, m, vp, (x) => (x >= 0 ? 0.5 * Math.exp(-0.5 * x) : NaN), {
          color: "rgba(179,136,217,0.55)",
          lineWidth: 2,
          dashed: [5, 4],
          glow: false,
        });

        // Exact Gamma(n, n/2) sampling distribution of X-bar from Exp(0.5)!
        const gammaPdf = (x: number) => {
          if (x <= 0.001) return 0;
          const rate = n / mu;
          return Math.exp(n * Math.log(rate) + (n - 1) * Math.log(x) - rate * x - logGamma(n));
        };
        plotCurve(ctx, m, vp, gammaPdf, { color: C3B.blue, lineWidth: 3 });

        // Normal CLT approximation overlay
        if (n >= 5) {
          plotCurve(ctx, m, vp, (x) => normalPdf(x, mu, se), {
            color: C3B.green,
            lineWidth: 2,
            dashed: [6, 4],
          });
        }

        drawDashedLine(ctx, m.toX(mu), m.plotTop, m.toX(mu), m.plotBottom, C3B.yellow, 1.5);

        drawTag(ctx, `Purple dashed: Right-skewed Population (μ=2, σ=2)`, m.plotLeft + 12, m.plotTop + 18, C3B.purple);
        drawTag(ctx, `Blue solid: Exact Sampling Distribution of x̄ (n = ${n})`, m.plotLeft + 12, m.plotTop + 44, C3B.blue);
        drawTag(ctx, `SE(x̄) = σ/√n = ${se.toFixed(3)}  ${n >= 30 ? "(n ≥ 30: CLT Normal!)" : ""}`, m.plotLeft + 12, m.plotTop + 70, C3B.green);
      } else {
        // 20 Repeated 95% Confidence Intervals (Dr. Tan Week 5 Slide 28!)
        ctx.fillStyle = C3B.bg;
        ctx.fillRect(0, 0, size.w, size.h);
        const vp: Viewport = { xMin: 40, xMax: 60, yMin: 0, yMax: 22, padTop: 58, padBottom: 34 };
        const m = createMetrics(size.w, size.h, vp);
        drawCoordinateGrid(ctx, m, vp, { xLabel: "95% Confidence Interval for μ", yLabel: "Sample #", clear: false });

        const trueMu = 50;
        drawDashedLine(ctx, m.toX(trueMu), m.plotTop, m.toX(trueMu), m.plotBottom, C3B.yellow, 2.2);

        // 20 reproducible sample means around μ = 50 with SE = 1.6 (19 hit, 1 miss!)
        const offsets = [0.6, -1.2, 1.8, -0.4, 2.1, -3.5, 0.9, -1.7, 1.1, -0.8, 2.5, -2.1, 0.2, 1.4, -1.1, 2.8, -0.6, 0.7, -2.4, 1.5];
        const halfWidth = 1.96 * 1.6; // 3.136
        const visibleCount = playing ? Math.max(1, Math.min(20, Math.ceil(phase * 22))) : 20;

        let hits = 0;
        for (let i = 0; i < visibleCount; i++) {
          const xbar = trueMu + offsets[i];
          const lo = xbar - halfWidth;
          const hi = xbar + halfWidth;
          const captures = lo <= trueMu && hi >= trueMu;
          if (captures) hits++;
          const py = m.toY(i + 1);
          ctx.strokeStyle = captures ? C3B.green : C3B.red;
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(m.toX(lo), py);
          ctx.lineTo(m.toX(hi), py);
          ctx.stroke();
          drawPoint(ctx, m.toX(xbar), py, { color: captures ? C3B.green : C3B.red, radius: 3.8, glow: false });
        }

        drawTag(ctx, `True μ = 50 (Yellow)  |  ${hits}/${visibleCount} intervals capture μ (~95%)`, m.plotLeft + 10, 24, C3B.green);
        drawTag(ctx, `Red interval misses μ by chance (Type I rate α = 5%)`, size.w - 20, 24, C3B.red, "right");
      }
      return;
    }

    if (kind === "stats-hypothesis-test") {
      const vp: Viewport = { xMin: -4.2, xMax: 4.2, yMin: 0, yMax: 0.48 };
      const m = createMetrics(size.w, size.h, vp);
      drawCoordinateGrid(ctx, m, vp, { xLabel: "Test Statistic z", yLabel: "Null Density" });

      const critMap: Record<string, number> = {
        "two-0.1": 1.645,
        "two-0.05": 1.96,
        "two-0.01": 2.576,
        "one-0.1": 1.282,
        "one-0.05": 1.645,
        "one-0.01": 2.326,
      };
      const crit = critMap[`${tailType === "two" ? "two" : "one"}-${alpha}`] ?? 1.96;
      const zCur = playing ? -3.2 + phase * 6.4 : zStat;

      const shadeTail = (a: number, b: number, color: string) => {
        ctx.save();
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(m.toX(a), m.toY(0));
        for (let i = 0; i <= 60; i++) {
          const xv = a + (i / 60) * (b - a);
          ctx.lineTo(m.toX(xv), m.toY(normalPdf(xv)));
        }
        ctx.lineTo(m.toX(b), m.toY(0));
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      };

      // Red Rejection Region(s)
      if (tailType === "right" || tailType === "two") {
        shadeTail(crit, 4.2, "rgba(252, 98, 85, 0.34)");
        drawDashedLine(ctx, m.toX(crit), m.plotTop, m.toX(crit), m.plotBottom, C3B.red, 1.7);
      }
      if (tailType === "left" || tailType === "two") {
        shadeTail(-4.2, -crit, "rgba(252, 98, 85, 0.34)");
        drawDashedLine(ctx, m.toX(-crit), m.plotTop, m.toX(-crit), m.plotBottom, C3B.red, 1.7);
      }

      plotCurve(ctx, m, vp, (x) => normalPdf(x), { color: C3B.blue, lineWidth: 3 });

      const reject =
        tailType === "right" ? zCur > crit : tailType === "left" ? zCur < -crit : Math.abs(zCur) > crit;
      const pVal =
        tailType === "right"
          ? 1 - normalCdf(zCur)
          : tailType === "left"
            ? normalCdf(zCur)
            : 2 * (1 - normalCdf(Math.abs(zCur)));

      // Observed test statistic beam
      drawDashedLine(ctx, m.toX(zCur), m.plotTop + 70, m.toX(zCur), m.toY(0), reject ? C3B.red : C3B.yellow, 2.4, []);
      drawPoint(ctx, m.toX(zCur), m.toY(normalPdf(zCur)), { color: reject ? C3B.red : C3B.yellow, radius: 6 });

      drawTag(ctx, `α = ${alpha} | Critical z = ${tailType === "two" ? `±${crit}` : tailType === "left" ? `-${crit}` : `+${crit}`}`, m.plotLeft + 12, m.plotTop + 18, C3B.red);
      drawTag(
        ctx,
        `z_test = ${zCur.toFixed(2)} | p-value = ${pVal.toFixed(4)} ⇒ ${reject ? "REJECT H₀!" : "Fail to reject H₀"}`,
        m.plotLeft + 12,
        m.plotTop + 44,
        reject ? C3B.red : C3B.green,
      );
      return;
    }

    if (kind === "stats-chi-square") {
      const df = chiDf;
      const crit = CHI_CRIT_05[df] ?? 9.488;
      const xMax = Math.max(18, df * 3.2);
      const peakX = Math.max(0.25, df - 2);
      const yMax = Math.min(0.65, Math.max(0.16, chiSquarePdf(peakX, df) * 1.35));

      const vp: Viewport = { xMin: 0, xMax, yMin: 0, yMax };
      const m = createMetrics(size.w, size.h, vp);
      drawCoordinateGrid(ctx, m, vp, { xLabel: "χ² statistic", yLabel: "Density" });

      // Right-tail rejection region (Chi-square tests are ALWAYS right-tailed!)
      ctx.save();
      ctx.fillStyle = "rgba(252, 98, 85, 0.34)";
      ctx.beginPath();
      ctx.moveTo(m.toX(crit), m.toY(0));
      for (let i = 0; i <= 70; i++) {
        const xv = crit + (i / 70) * (xMax - crit);
        ctx.lineTo(m.toX(xv), m.toY(chiSquarePdf(xv, df)));
      }
      ctx.lineTo(m.toX(xMax), m.toY(0));
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      plotCurve(ctx, m, vp, (x) => chiSquarePdf(x, df), { color: C3B.blue, lineWidth: 3, xMin: 0.05 });
      drawDashedLine(ctx, m.toX(crit), m.plotTop, m.toX(crit), m.plotBottom, C3B.red, 1.8);

      const obs = playing ? 0.8 + phase * (xMax - 2) : chiObs;
      const reject = obs > crit;
      drawDashedLine(ctx, m.toX(obs), m.plotTop + 70, m.toX(obs), m.toY(0), reject ? C3B.red : C3B.yellow, 2.4, []);
      drawPoint(ctx, m.toX(obs), m.toY(chiSquarePdf(obs, df)), { color: reject ? C3B.red : C3B.yellow, radius: 6 });

      drawTag(ctx, `χ² distribution (df = ${df})  |  Critical χ²₀.₀₅ = ${crit.toFixed(3)}`, m.plotLeft + 12, m.plotTop + 18, C3B.blue);
      drawTag(
        ctx,
        `Observed χ² = ${obs.toFixed(2)}  ⇒  ${reject ? "REJECT H₀ (Large O - E mismatch!)" : "Fail to reject H₀ (Matches expected)"}`,
        m.plotLeft + 12,
        m.plotTop + 44,
        reject ? C3B.red : C3B.green,
      );
      return;
    }

    if (kind === "stats-regression-ols") {
      // Interactive OLS line passing through (x̄, ȳ) with glowing squared residual boxes!
      const n = REG_DATA.length;
      const xBar = REG_DATA.reduce((s, d) => s + d.x, 0) / n; // 4.667
      const yBar = REG_DATA.reduce((s, d) => s + d.y, 0) / n; // 66.333
      const sxx = REG_DATA.reduce((s, d) => s + (d.x - xBar) ** 2, 0);
      const sxy = REG_DATA.reduce((s, d) => s + (d.x - xBar) * (d.y - yBar), 0);
      const syy = REG_DATA.reduce((s, d) => s + (d.y - yBar) ** 2, 0);
      const trueBeta = sxy / sxx; // ~5.42
      const trueAlpha = yBar - trueBeta * xBar;

      const beta = playing ? trueBeta + 3.2 * Math.sin(phase * Math.PI * 2) : slopeGuess;
      const alphaHat = yBar - beta * xBar;

      const vp: Viewport = { xMin: 0.5, xMax: 9.5, yMin: 40, yMax: 96 };
      const m = createMetrics(size.w, size.h, vp);
      drawCoordinateGrid(ctx, m, vp, { xLabel: "Study Hours (x)", yLabel: "Exam Score (y)" });

      // True OLS faint green guide
      plotCurve(ctx, m, vp, (x) => trueAlpha + trueBeta * x, { color: "rgba(131,193,103,0.45)", lineWidth: 2, dashed: [6, 5], glow: false });

      // Active regression line
      const nearOpt = Math.abs(beta - trueBeta) < 0.25;
      plotCurve(ctx, m, vp, (x) => alphaHat + beta * x, { color: nearOpt ? C3B.green : C3B.yellow, lineWidth: 3 });

      let sse = 0;
      REG_DATA.forEach((pt) => {
        const yHat = alphaHat + beta * pt.x;
        const resid = pt.y - yHat;
        sse += resid * resid;

        const px = m.toX(pt.x);
        const pyObs = m.toY(pt.y);
        const pyHat = m.toY(yHat);
        const side = Math.abs(pyObs - pyHat);

        // Glowing red squared residual square!
        ctx.fillStyle = "rgba(252, 98, 85, 0.22)";
        ctx.strokeStyle = C3B.red;
        ctx.lineWidth = 1.4;
        ctx.fillRect(px, Math.min(pyObs, pyHat), side, side);
        ctx.strokeRect(px, Math.min(pyObs, pyHat), side, side);

        drawPoint(ctx, px, pyObs, { color: C3B.blue, radius: 5.5 });
      });

      // Mean anchor (x̄, ȳ)
      drawPoint(ctx, m.toX(xBar), m.toY(yBar), { color: C3B.gold, radius: 6 });

      const r = sxy / Math.sqrt(sxx * syy);
      const r2 = r * r;
      drawTag(ctx, `ŷ = ${alphaHat.toFixed(1)} + ${beta.toFixed(2)}x  |  SSE = Σ(y - ŷ)² = ${sse.toFixed(1)}`, m.plotLeft + 12, m.plotTop + 18, nearOpt ? C3B.green : C3B.yellow);
      drawTag(ctx, `Exact OLS: β̂ = ${trueBeta.toFixed(2)}, r = ${r.toFixed(3)}, R² = ${(r2 * 100).toFixed(1)}%`, m.plotLeft + 12, m.plotTop + 44, C3B.green);
      return;
    }

    if (kind === "stats-anova-f") {
      // Three normal groups (k=3, n_i=8 each -> N=24, df1=2, df2=21, F_crit ≈ 3.47)
      const gap = playing ? 0.3 + 3.4 * (0.5 - 0.5 * Math.cos(phase * Math.PI * 2)) : groupGap;
      const sd = withinSd;
      const means = [10 - gap, 10, 10 + gap];
      const grandMean = 10;
      const ni = 8;
      // Expected MS_Trt = ni * Σ(μ_i - μ)^2 / (k - 1), MS_E ≈ sd^2
      const ssTrt = means.reduce((s, mu) => s + ni * (mu - grandMean) ** 2, 0);
      const msTrt = ssTrt / 2;
      const msE = sd * sd;
      const fStat = msTrt / msE;
      const fCrit = 3.47;
      const reject = fStat > fCrit;

      const vp: Viewport = { xMin: 2, xMax: 18, yMin: 0, yMax: Math.max(0.45, normalPdf(0, 0, sd) * 1.32) };
      const m = createMetrics(size.w, size.h, vp);
      drawCoordinateGrid(ctx, m, vp, { xLabel: "Response Measurement y", yLabel: "Group Density" });

      const colors = [C3B.blue, C3B.green, C3B.purple];
      means.forEach((mu, idx) => {
        plotCurve(ctx, m, vp, (x) => normalPdf(x, mu, sd), { color: colors[idx], lineWidth: 2.8 });
        drawDashedLine(ctx, m.toX(mu), m.toY(0), m.toX(mu), m.toY(normalPdf(mu, mu, sd)), colors[idx], 1.5);
      });
      drawDashedLine(ctx, m.toX(grandMean), m.plotTop, m.toX(grandMean), m.plotBottom, C3B.yellow, 1.4);

      drawTag(ctx, `Between-group MS_Trt = ${msTrt.toFixed(1)}  |  Within-group MSE = ${msE.toFixed(2)}`, m.plotLeft + 12, m.plotTop + 18, C3B.blue);
      drawTag(
        ctx,
        `F = MS_Trt / MSE = ${fStat.toFixed(2)} (crit F₀.₀₅ = ${fCrit}) ⇒ ${reject ? "REJECT H₀ (Means differ!)" : "Fail to reject H₀"}`,
        m.plotLeft + 12,
        m.plotTop + 44,
        reject ? C3B.red : C3B.green,
      );
    }
  }, [kind, size, phase, playing, cltMode, sampleN, tailType, alpha, zStat, chiDf, chiObs, slopeGuess, groupGap, withinSd]);

  return (
    <div className="space-y-3">
      <div ref={containerRef} className="w-full rounded-lg overflow-hidden border border-[var(--border-subtle)] bg-[#0B0F17]">
        <canvas ref={canvasRef} style={{ width: size.w, height: size.h, display: "block" }} />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[var(--accent-soft)] text-[var(--accent)] font-medium hover:brightness-110 transition"
          >
            {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {playing ? "Pause" : "Animate"}
          </button>
          <button
            type="button"
            onClick={() => {
              setPhase(0.2);
              setSampleN(25);
              setZStat(2.15);
              setSlopeGuess(5.42);
              setGroupGap(2.4);
              setWithinSd(1.2);
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md subtle-surface text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>

          {kind === "stats-clt-sampling" && (
            <div className="flex items-center gap-1.5 ml-1">
              <button
                type="button"
                onClick={() => setCltMode("clt")}
                className={`px-2.5 py-1 rounded-md border transition ${
                  cltMode === "clt"
                    ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                    : "border-[var(--border-subtle)] text-[var(--text-secondary)]"
                }`}
              >
                CLT Convergence
              </button>
              <button
                type="button"
                onClick={() => setCltMode("ci")}
                className={`px-2.5 py-1 rounded-md border transition ${
                  cltMode === "ci"
                    ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                    : "border-[var(--border-subtle)] text-[var(--text-secondary)]"
                }`}
              >
                95% CI Coverage
              </button>
            </div>
          )}

          {kind === "stats-hypothesis-test" && (
            <div className="flex flex-wrap items-center gap-1.5 ml-1">
              {(["left", "two", "right"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTailType(t)}
                  className={`px-2 py-1 rounded-md border capitalize transition ${
                    tailType === t
                      ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                      : "border-[var(--border-subtle)] text-[var(--text-secondary)]"
                  }`}
                >
                  {t}-tail
                </button>
              ))}
              {([0.1, 0.05, 0.01] as const).map((a) => (
                <button
                  key={a}
                  type="button"
                  onClick={() => setAlpha(a)}
                  className={`px-2 py-1 rounded-md border font-data transition ${
                    alpha === a
                      ? "border-[var(--math-red)] bg-[rgba(252,98,85,0.14)] text-[var(--math-red)]"
                      : "border-[var(--border-subtle)] text-[var(--text-secondary)]"
                  }`}
                >
                  α={a}
                </button>
              ))}
            </div>
          )}
        </div>

        {kind === "stats-clt-sampling" && cltMode === "clt" && (
          <label className="flex items-center gap-2 font-data text-[var(--text-secondary)]">
            <span>Sample Size n = {sampleN}</span>
            <input
              type="range"
              min={1}
              max={60}
              step={1}
              value={sampleN}
              onChange={(e) => {
                setPlaying(false);
                setSampleN(parseInt(e.target.value, 10));
              }}
              className="math-slider w-32"
            />
          </label>
        )}

        {kind === "stats-hypothesis-test" && (
          <label className="flex items-center gap-2 font-data text-[var(--text-secondary)]">
            <span>z = {zStat.toFixed(2)}</span>
            <input
              type="range"
              min={-3.5}
              max={3.5}
              step={0.05}
              value={zStat}
              onChange={(e) => {
                setPlaying(false);
                setZStat(parseFloat(e.target.value));
              }}
              className="math-slider w-32"
            />
          </label>
        )}

        {kind === "stats-chi-square" && (
          <div className="flex flex-wrap items-center gap-3 font-data text-[var(--text-secondary)]">
            <label className="flex items-center gap-1.5">
              <span>df = {chiDf}</span>
              <input type="range" min={1} max={10} step={1} value={chiDf} onChange={(e) => setChiDf(parseInt(e.target.value, 10))} className="math-slider w-20" />
            </label>
            <label className="flex items-center gap-1.5">
              <span>χ² = {chiObs.toFixed(1)}</span>
              <input
                type="range"
                min={0.5}
                max={22}
                step={0.2}
                value={chiObs}
                onChange={(e) => {
                  setPlaying(false);
                  setChiObs(parseFloat(e.target.value));
                }}
                className="math-slider w-24"
              />
            </label>
          </div>
        )}

        {kind === "stats-regression-ols" && (
          <label className="flex items-center gap-2 font-data text-[var(--text-secondary)]">
            <span>Slope β̂ = {slopeGuess.toFixed(2)}</span>
            <input
              type="range"
              min={1.0}
              max={9.5}
              step={0.05}
              value={slopeGuess}
              onChange={(e) => {
                setPlaying(false);
                setSlopeGuess(parseFloat(e.target.value));
              }}
              className="math-slider w-32"
            />
          </label>
        )}

        {kind === "stats-anova-f" && (
          <div className="flex flex-wrap items-center gap-3 font-data text-[var(--text-secondary)]">
            <label className="flex items-center gap-1.5">
              <span>Group Gap = {groupGap.toFixed(1)}</span>
              <input
                type="range"
                min={0.2}
                max={4.0}
                step={0.1}
                value={groupGap}
                onChange={(e) => {
                  setPlaying(false);
                  setGroupGap(parseFloat(e.target.value));
                }}
                className="math-slider w-24"
              />
            </label>
            <label className="flex items-center gap-1.5">
              <span>Within SD = {withinSd.toFixed(1)}</span>
              <input
                type="range"
                min={0.6}
                max={2.6}
                step={0.1}
                value={withinSd}
                onChange={(e) => setWithinSd(parseFloat(e.target.value))}
                className="math-slider w-24"
              />
            </label>
          </div>
        )}
      </div>
    </div>
  );
}
