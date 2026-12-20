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

export type StatsDescProbKind =
  | "stats-data-variation"
  | "stats-descriptive-boxplot"
  | "stats-sampling-methods"
  | "stats-probability-discrete"
  | "stats-normal-zscore";

function normalPdf(x: number, mu = 0, sigma = 1): number {
  const z = (x - mu) / sigma;
  return Math.exp(-0.5 * z * z) / (sigma * Math.sqrt(2 * Math.PI));
}

function erfApprox(x: number): number {
  const sign = x < 0 ? -1 : 1;
  const a = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * a);
  const y =
    1 -
    (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t +
      0.254829592) *
      t) *
      Math.exp(-a * a);
  return sign * y;
}

export function normalCdf(z: number): number {
  return 0.5 * (1 + erfApprox(z / Math.SQRT2));
}

function comb(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  let res = 1;
  for (let i = 1; i <= Math.min(k, n - k); i++) {
    res = (res * (n - i + 1)) / i;
  }
  return res;
}

function factorial(n: number): number {
  let r = 1;
  for (let i = 2; i <= n; i++) r *= i;
  return r;
}

export function StatsDescriptiveProbCanvas({ kind }: { kind: StatsDescProbKind }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState({ w: 720, h: 390 });
  const [playing, setPlaying] = useState(true);
  const [phase, setPhase] = useState(0.25);

  // Week 1: Confounding toggle
  const [showConfounder, setShowConfounder] = useState(false);

  // Week 2: Outlier slider (Dr. Tan's exact travel times: 10,12,15,18,20,22,25,28,30, maxVal)
  const [maxTravel, setMaxTravel] = useState(60);

  // Week 3: Sampling method
  const [sampleMethod, setSampleMethod] = useState<"srs" | "systematic" | "convenience">("srs");
  const [sysStart, setSysStart] = useState(2);

  // Week 4A: Discrete distribution
  const [distType, setDistType] = useState<"binomial" | "poisson">("binomial");
  const [binN, setBinN] = useState(12);
  const [binP, setBinP] = useState(0.35);
  const [poisLambda, setPoisLambda] = useState(3.5);
  const [cutoffK, setCutoffK] = useState(4);

  // Week 4B: Normal Z-score
  const [normMu, setNormMu] = useState(60);
  const [normSigma, setNormSigma] = useState(10);
  const [normX, setNormX] = useState(75);
  const [normTail, setNormTail] = useState<"left" | "right" | "between">("left");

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
      setPhase((p) => (p + dt * 0.22) % 1);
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

    if (kind === "stats-data-variation") {
      // Dr. Tan Week 1: Travel Time vs Distance (Confounding variable: Bus users live farther!)
      const vp: Viewport = { xMin: 0, xMax: 12, yMin: 0, yMax: 55 };
      const m = createMetrics(size.w, size.h, vp);
      drawCoordinateGrid(ctx, m, vp, {
        xLabel: showConfounder ? "Distance (km)" : "Student Index",
        yLabel: "Travel Time (min)",
      });

      const students = [
        { idx: 1.5, dist: 1.0, time: 11, mode: "Walk" },
        { idx: 2.5, dist: 1.4, time: 15, mode: "Walk" },
        { idx: 3.5, dist: 1.8, time: 18, mode: "Walk" },
        { idx: 4.5, dist: 2.2, time: 21, mode: "Walk" },
        { idx: 6.5, dist: 5.5, time: 28, mode: "Bus" },
        { idx: 7.5, dist: 7.2, time: 34, mode: "Bus" },
        { idx: 8.5, dist: 8.6, time: 40, mode: "Bus" },
        { idx: 9.5, dist: 10.4, time: 48, mode: "Bus" },
      ];

      const walkMean = 16.25;
      const busMean = 37.5;

      // Group mean lines
      drawDashedLine(ctx, m.plotLeft, m.toY(walkMean), m.plotRight, m.toY(walkMean), "rgba(131,193,103,0.45)", 1.4);
      drawDashedLine(ctx, m.plotLeft, m.toY(busMean), m.plotRight, m.toY(busMean), "rgba(252,98,85,0.45)", 1.4);

      if (showConfounder) {
        // Trend line explaining BOTH groups via distance!
        plotCurve(ctx, m, vp, (d) => 7.5 + 3.85 * d, { color: C3B.yellow, lineWidth: 2, dashed: [6, 5] });
      }

      students.forEach((s, i) => {
        const pulse = playing ? 0.9 + 0.1 * Math.sin(phase * Math.PI * 2 + i * 0.7) : 1;
        const xVal = showConfounder ? s.dist : s.idx;
        const col = s.mode === "Walk" ? C3B.green : C3B.red;
        drawPoint(ctx, m.toX(xVal), m.toY(s.time), { color: col, radius: 6 * pulse });
      });

      drawTag(ctx, `Walk mean = ${walkMean.toFixed(1)} min`, m.plotLeft + 12, m.plotTop + 18, C3B.green);
      drawTag(ctx, `Bus mean = ${busMean.toFixed(1)} min`, m.plotLeft + 12, m.plotTop + 44, C3B.red);
      drawTag(
        ctx,
        showConfounder
          ? "Confounder Revealed: Distance explains why Bus trips take longer!"
          : "Naive view: Bus looks 21 min slower (missing Distance confounder)",
        m.plotLeft + 12,
        m.plotTop + 72,
        showConfounder ? C3B.yellow : C3B.blue,
      );
      return;
    }

    if (kind === "stats-descriptive-boxplot") {
      // Dr. Tan Week 2 exact dataset: 10, 12, 15, 18, 20, 22, 25, 28, 30, maxVal (60 -> 120!)
      const activeMax = playing ? 35 + 85 * (0.5 - 0.5 * Math.cos(phase * Math.PI * 2)) : maxTravel;
      const data = [10, 12, 15, 18, 20, 22, 25, 28, 30, activeMax].sort((a, b) => a - b);
      const n = data.length;
      const mean = data.reduce((s, v) => s + v, 0) / n;
      const median = (data[4] + data[5]) / 2; // 21
      const q1 = data[2]; // 15 (median of lower 5)
      const q3 = data[7]; // 28 (median of upper 5)
      const iqr = q3 - q1; // 13
      const upperFence = q3 + 1.5 * iqr; // 47.5
      const variance = data.reduce((s, v) => s + (v - mean) ** 2, 0) / (n - 1);
      const sd = Math.sqrt(variance);

      ctx.fillStyle = C3B.bg;
      ctx.fillRect(0, 0, size.w, size.h);

      const vp: Viewport = { xMin: 0, xMax: 130, yMin: 0, yMax: 5.5, padBottom: 42, padTop: 22 };
      const m = createMetrics(size.w, size.h, vp);
      drawCoordinateGrid(ctx, m, vp, { xLabel: "Travel Time (min)", yLabel: "Freq", clear: false });

      // Histogram bins of width 15
      for (let binStart = 0; binStart < 125; binStart += 15) {
        const count = data.filter((v) => v >= binStart && v < binStart + 15).length;
        if (count === 0) continue;
        const px = m.toX(binStart);
        const pw = m.toX(binStart + 15) - px - 2;
        const py = m.toY(count);
        const py0 = m.toY(0);
        ctx.fillStyle = binStart >= upperFence ? "rgba(252,98,85,0.30)" : "rgba(88,196,221,0.22)";
        ctx.strokeStyle = binStart >= upperFence ? C3B.red : C3B.blue;
        ctx.lineWidth = 1.6;
        ctx.fillRect(px + 1, py, pw, py0 - py);
        ctx.strokeRect(px + 1, py, pw, py0 - py);
      }

      // Modified Box Plot floating neatly above y = 3.8
      const boxY = m.toY(4.1);
      const boxH = 34;
      const rightWhiskerVal = Math.max(...data.filter((v) => v <= upperFence));

      // Outlier Fence U = Q3 + 1.5*IQR
      drawDashedLine(ctx, m.toX(upperFence), m.plotTop, m.toX(upperFence), m.plotBottom, C3B.red, 1.5);

      // Whiskers
      ctx.strokeStyle = C3B.blueLight;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(m.toX(data[0]), boxY);
      ctx.lineTo(m.toX(q1), boxY);
      ctx.moveTo(m.toX(q3), boxY);
      ctx.lineTo(m.toX(rightWhiskerVal), boxY);
      // Whisker caps
      ctx.moveTo(m.toX(data[0]), boxY - 10);
      ctx.lineTo(m.toX(data[0]), boxY + 10);
      ctx.moveTo(m.toX(rightWhiskerVal), boxY - 10);
      ctx.lineTo(m.toX(rightWhiskerVal), boxY + 10);
      ctx.stroke();

      // IQR Box
      ctx.fillStyle = "rgba(88, 196, 221, 0.25)";
      ctx.strokeStyle = C3B.blue;
      ctx.lineWidth = 2.4;
      ctx.fillRect(m.toX(q1), boxY - boxH / 2, m.toX(q3) - m.toX(q1), boxH);
      ctx.strokeRect(m.toX(q1), boxY - boxH / 2, m.toX(q3) - m.toX(q1), boxH);

      // Median line (green — stays ROCK SOLID at 21!)
      ctx.strokeStyle = C3B.green;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(m.toX(median), boxY - boxH / 2 - 4);
      ctx.lineTo(m.toX(median), boxY + boxH / 2 + 4);
      ctx.stroke();

      // Mean diamond marker (yellow — gets dragged RIGHT by outlier!)
      drawPoint(ctx, m.toX(mean), boxY, { color: C3B.yellow, radius: 6.5 });

      // Flagged outlier dot if activeMax > upperFence
      if (activeMax > upperFence) {
        drawPoint(ctx, m.toX(activeMax), boxY, { color: C3B.red, radius: 6.5 });
      }

      drawTag(ctx, `Median = ${median.toFixed(1)} | IQR = ${iqr} (RESISTANT)`, m.plotLeft + 12, m.plotTop + 16, C3B.green);
      drawTag(ctx, `Mean = ${mean.toFixed(1)} | SD = ${sd.toFixed(1)} (PULLED BY OUTLIER)`, m.plotLeft + 12, m.plotTop + 42, C3B.yellow);
      drawTag(
        ctx,
        `Upper Fence U = 47.5 | Max = ${activeMax.toFixed(0)} ${activeMax > upperFence ? "→ OUTLIER!" : "(within fence)"}`,
        m.plotRight - 10,
        m.plotTop + 16,
        activeMax > upperFence ? C3B.red : C3B.muted,
        "right",
      );
      return;
    }

    if (kind === "stats-sampling-methods") {
      // 40-unit population arranged in 4 rows × 10 cols; rows have periodic roles (Supervisor/Asst/Tech/Clerk)
      ctx.fillStyle = C3B.bg;
      ctx.fillRect(0, 0, size.w, size.h);

      const cols = 10;
      const rows = 4;
      const N = 40;
      // Ages vary systematically by column + role to illustrate periodic bias & convenience bias
      const ages = Array.from({ length: N }, (_, idx) => {
        const col = idx % cols;
        const role = idx % 4; // repeating pattern every 4!
        return 22 + role * 9 + (col % 3) * 2;
      });
      const popMean = ages.reduce((a, b) => a + b, 0) / N;

      let selected = new Set<number>();
      if (sampleMethod === "srs") {
        // Deterministic pseudo-random sample shifting with phase
        const seed = Math.floor(phase * 10);
        const ids = [1, 6, 11, 17, 22, 27, 30, 35, 38, 14].map((v) => (v + seed * 3) % N);
        selected = new Set(ids);
      } else if (sampleMethod === "systematic") {
        // k = 4 (matches repeating period 4 -> hits ONLY one role!)
        const start = playing ? Math.floor(phase * 4) % 4 : sysStart % 4;
        for (let i = start; i < N; i += 4) selected.add(i);
      } else {
        // Convenience: first 10 units (front row / easiest to reach)
        for (let i = 0; i < 10; i++) selected.add(i);
      }

      const selAges = Array.from(selected).map((i) => ages[i]);
      const sampleMean = selAges.reduce((a, b) => a + b, 0) / selAges.length;

      const padX = 36;
      const padTop = 92;
      const cellW = (size.w - padX * 2) / cols;
      const cellH = (size.h - padTop - 36) / rows;
      const roleColors = [C3B.blue, C3B.green, C3B.purple, C3B.gold];

      for (let i = 0; i < N; i++) {
        const r = Math.floor(i / cols);
        const c = i % cols;
        const cx = padX + c * cellW + cellW / 2;
        const cy = padTop + r * cellH + cellH / 2;
        const isSel = selected.has(i);
        const roleCol = roleColors[i % 4];

        ctx.beginPath();
        ctx.roundRect(cx - cellW * 0.38, cy - cellH * 0.36, cellW * 0.76, cellH * 0.72, 7);
        ctx.fillStyle = isSel ? "rgba(247, 224, 67, 0.22)" : "rgba(22, 29, 43, 0.85)";
        ctx.fill();
        ctx.strokeStyle = isSel ? C3B.yellow : roleCol;
        ctx.lineWidth = isSel ? 2.6 : 1.1;
        ctx.stroke();

        ctx.fillStyle = isSel ? C3B.yellow : C3B.axisLabel;
        ctx.font = '600 11px "JetBrains Mono", ui-monospace, monospace';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(`#${i + 1}`, cx, cy - 7);
        ctx.fillStyle = isSel ? C3B.white : C3B.muted;
        ctx.font = '10px "JetBrains Mono", ui-monospace, monospace';
        ctx.fillText(`${ages[i]}y`, cx, cy + 8);
      }

      drawTag(ctx, `Population Mean μ = ${popMean.toFixed(2)} yrs (N = 40, 4 repeating roles)`, 20, 24, C3B.blue);
      drawTag(
        ctx,
        `Sample Mean x̄ = ${sampleMean.toFixed(2)} yrs (n = ${selected.size}) | Error = ${(sampleMean - popMean).toFixed(2)}`,
        20,
        54,
        Math.abs(sampleMean - popMean) > 5 ? C3B.red : C3B.green,
      );
      if (sampleMethod === "systematic") {
        drawTag(ctx, "Periodic Trap! k=4 hits ONLY 1 role!", size.w - 20, 24, C3B.red, "right");
      } else if (sampleMethod === "convenience") {
        drawTag(ctx, "Selection Bias: Only front row sampled", size.w - 20, 24, C3B.red, "right");
      } else {
        drawTag(ctx, "Unbiased: Every subset equally likely", size.w - 20, 24, C3B.green, "right");
      }
      return;
    }

    if (kind === "stats-probability-discrete") {
      const maxX = distType === "binomial" ? binN : Math.max(12, Math.ceil(poisLambda * 2.8));
      const probs: number[] = [];
      let maxP = 0.05;
      for (let x = 0; x <= maxX; x++) {
        const p =
          distType === "binomial"
            ? comb(binN, x) * Math.pow(binP, x) * Math.pow(1 - binP, binN - x)
            : (Math.exp(-poisLambda) * Math.pow(poisLambda, x)) / factorial(x);
        probs.push(p);
        if (p > maxP) maxP = p;
      }

      const vp: Viewport = { xMin: -0.7, xMax: maxX + 0.7, yMin: 0, yMax: maxP * 1.28 };
      const m = createMetrics(size.w, size.h, vp);
      drawCoordinateGrid(ctx, m, vp, { xLabel: "x", yLabel: "P(X = x)" });

      const activeK = playing ? Math.floor(phase * (maxX + 1)) : Math.min(cutoffK, maxX);
      let cumProb = 0;

      for (let x = 0; x <= maxX; x++) {
        const p = probs[x];
        const inRange = x <= activeK;
        if (inRange) cumProb += p;
        const barW = Math.max(6, Math.min(28, m.scaleX * 0.65));
        const px = m.toX(x) - barW / 2;
        const py = m.toY(p);
        const py0 = m.toY(0);

        ctx.fillStyle = inRange ? "rgba(131,193,103,0.38)" : "rgba(88,196,221,0.22)";
        ctx.strokeStyle = inRange ? C3B.green : C3B.blue;
        ctx.lineWidth = 1.8;
        ctx.fillRect(px, py, barW, py0 - py);
        ctx.strokeRect(px, py, barW, py0 - py);
      }

      const mu = distType === "binomial" ? binN * binP : poisLambda;
      const sd = distType === "binomial" ? Math.sqrt(binN * binP * (1 - binP)) : Math.sqrt(poisLambda);
      drawDashedLine(ctx, m.toX(mu), m.plotTop, m.toX(mu), m.plotBottom, C3B.yellow, 1.8);

      drawTag(
        ctx,
        distType === "binomial"
          ? `X ~ Bin(n=${binN}, p=${binP.toFixed(2)})  |  E(X)=${mu.toFixed(2)}, σ=${sd.toFixed(2)}`
          : `X ~ Poisson(λ=${poisLambda.toFixed(1)})  |  E(X)=Var(X)=${mu.toFixed(2)}, σ=${sd.toFixed(2)}`,
        m.plotLeft + 12,
        m.plotTop + 18,
        C3B.blue,
      );
      drawTag(
        ctx,
        `P(X ≤ ${activeK}) = ${cumProb.toFixed(4)}  |  P(X = ${activeK}) = ${(probs[activeK] ?? 0).toFixed(4)}`,
        m.plotLeft + 12,
        m.plotTop + 44,
        C3B.green,
      );
      return;
    }

    if (kind === "stats-normal-zscore") {
      const vp: Viewport = {
        xMin: normMu - 3.6 * normSigma,
        xMax: normMu + 3.6 * normSigma,
        yMin: 0,
        yMax: normalPdf(normMu, normMu, normSigma) * 1.28,
      };
      const m = createMetrics(size.w, size.h, vp);
      drawCoordinateGrid(ctx, m, vp, { xLabel: "X", yLabel: "Density" });

      const xCur = playing
        ? normMu - 2.6 * normSigma + phase * 5.2 * normSigma
        : normX;
      const zVal = (xCur - normMu) / normSigma;
      const phi = normalCdf(zVal);

      // Shade target region
      const lo = normTail === "left" ? vp.xMin : normTail === "right" ? xCur : normMu - Math.abs(xCur - normMu);
      const hi = normTail === "left" ? xCur : normTail === "right" ? vp.xMax : normMu + Math.abs(xCur - normMu);
      const area =
        normTail === "left"
          ? phi
          : normTail === "right"
            ? 1 - phi
            : normalCdf(Math.abs(zVal)) - normalCdf(-Math.abs(zVal));

      ctx.save();
      ctx.fillStyle = "rgba(88, 196, 221, 0.28)";
      ctx.beginPath();
      ctx.moveTo(m.toX(lo), m.toY(0));
      const steps = 120;
      for (let i = 0; i <= steps; i++) {
        const xv = lo + (i / steps) * (hi - lo);
        ctx.lineTo(m.toX(xv), m.toY(normalPdf(xv, normMu, normSigma)));
      }
      ctx.lineTo(m.toX(hi), m.toY(0));
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      plotCurve(ctx, m, vp, (x) => normalPdf(x, normMu, normSigma), { color: C3B.blue, lineWidth: 3 });

      // Mean & Z marker
      drawDashedLine(ctx, m.toX(normMu), m.plotTop, m.toX(normMu), m.plotBottom, "rgba(240,172,95,0.45)", 1.3);
      drawDashedLine(ctx, m.toX(xCur), m.toY(0), m.toX(xCur), m.toY(normalPdf(xCur, normMu, normSigma)), C3B.yellow, 2);
      drawPoint(ctx, m.toX(xCur), m.toY(normalPdf(xCur, normMu, normSigma)), { color: C3B.yellow, radius: 5.5 });

      drawTag(ctx, `X ~ N(μ=${normMu}, σ=${normSigma})  |  x = ${xCur.toFixed(1)} ⇒ z = ${zVal.toFixed(2)}`, m.plotLeft + 12, m.plotTop + 18, C3B.yellow);
      drawTag(
        ctx,
        normTail === "left"
          ? `Φ(z) = P(X ≤ ${xCur.toFixed(1)}) = ${area.toFixed(4)}`
          : normTail === "right"
            ? `1 - Φ(z) = P(X > ${xCur.toFixed(1)}) = ${area.toFixed(4)}`
            : `Central P(|Z| ≤ ${Math.abs(zVal).toFixed(2)}) = ${area.toFixed(4)}`,
        m.plotLeft + 12,
        m.plotTop + 44,
        C3B.green,
      );
    }
  }, [
    kind,
    size,
    phase,
    playing,
    showConfounder,
    maxTravel,
    sampleMethod,
    sysStart,
    distType,
    binN,
    binP,
    poisLambda,
    cutoffK,
    normMu,
    normSigma,
    normX,
    normTail,
  ]);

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
              setMaxTravel(60);
              setNormX(75);
              setCutoffK(4);
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md subtle-surface text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>

          {kind === "stats-data-variation" && (
            <button
              type="button"
              onClick={() => setShowConfounder((s) => !s)}
              className={`px-3 py-1.5 rounded-md border font-medium transition ${
                showConfounder
                  ? "border-[var(--math-yellow)] bg-[rgba(247,224,67,0.14)] text-[var(--math-yellow)]"
                  : "border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              {showConfounder ? "Hide Confounder (Distance)" : "Reveal Confounder (Distance)"}
            </button>
          )}

          {kind === "stats-sampling-methods" && (
            <div className="flex items-center gap-1.5 ml-1">
              {(
                [
                  { id: "srs", label: "Simple Random" },
                  { id: "systematic", label: "Systematic (k=4)" },
                  { id: "convenience", label: "Convenience" },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSampleMethod(m.id)}
                  className={`px-2.5 py-1 rounded-md border transition ${
                    sampleMethod === m.id
                      ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                      : "border-[var(--border-subtle)] text-[var(--text-secondary)]"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          )}

          {kind === "stats-probability-discrete" && (
            <div className="flex items-center gap-1.5 ml-1">
              {(["binomial", "poisson"] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDistType(d)}
                  className={`px-2.5 py-1 rounded-md border capitalize transition ${
                    distType === d
                      ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                      : "border-[var(--border-subtle)] text-[var(--text-secondary)]"
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          )}

          {kind === "stats-normal-zscore" && (
            <div className="flex items-center gap-1.5 ml-1">
              {(
                [
                  { id: "left", label: "Left Tail Φ(z)" },
                  { id: "right", label: "Right Tail" },
                  { id: "between", label: "Central Band" },
                ] as const
              ).map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setNormTail(mode.id)}
                  className={`px-2.5 py-1 rounded-md border transition ${
                    normTail === mode.id
                      ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                      : "border-[var(--border-subtle)] text-[var(--text-secondary)]"
                  }`}
                >
                  {mode.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {kind === "stats-descriptive-boxplot" && (
          <label className="flex items-center gap-2 font-data text-[var(--text-secondary)]">
            <span>Max Student Time = {maxTravel}m</span>
            <input
              type="range"
              min={32}
              max={120}
              step={1}
              value={maxTravel}
              onChange={(e) => {
                setPlaying(false);
                setMaxTravel(parseInt(e.target.value, 10));
              }}
              className="math-slider w-36"
            />
          </label>
        )}

        {kind === "stats-sampling-methods" && sampleMethod === "systematic" && (
          <label className="flex items-center gap-2 font-data text-[var(--text-secondary)]">
            <span>Start r = {(sysStart % 4) + 1}</span>
            <input
              type="range"
              min={0}
              max={3}
              step={1}
              value={sysStart}
              onChange={(e) => {
                setPlaying(false);
                setSysStart(parseInt(e.target.value, 10));
              }}
              className="math-slider w-24"
            />
          </label>
        )}

        {kind === "stats-normal-zscore" && (
          <label className="flex items-center gap-2 font-data text-[var(--text-secondary)]">
            <span>Value x = {normX.toFixed(0)}</span>
            <input
              type="range"
              min={normMu - 3 * normSigma}
              max={normMu + 3 * normSigma}
              step={1}
              value={normX}
              onChange={(e) => {
                setPlaying(false);
                setNormX(parseFloat(e.target.value));
              }}
              className="math-slider w-32"
            />
          </label>
        )}
      </div>

      {kind === "stats-probability-discrete" && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs font-data text-[var(--text-secondary)] pt-1">
          {distType === "binomial" ? (
            <>
              <label className="flex flex-col gap-1">
                <span>Trials n = {binN}</span>
                <input type="range" min={5} max={20} step={1} value={binN} onChange={(e) => setBinN(parseInt(e.target.value, 10))} className="math-slider" />
              </label>
              <label className="flex flex-col gap-1">
                <span>Success p = {binP.toFixed(2)}</span>
                <input type="range" min={0.1} max={0.9} step={0.05} value={binP} onChange={(e) => setBinP(parseFloat(e.target.value))} className="math-slider" />
              </label>
            </>
          ) : (
            <label className="flex flex-col gap-1">
              <span>Rate λ = {poisLambda.toFixed(1)}</span>
              <input type="range" min={0.5} max={8.0} step={0.5} value={poisLambda} onChange={(e) => setPoisLambda(parseFloat(e.target.value))} className="math-slider" />
            </label>
          )}
          <label className="flex flex-col gap-1">
            <span>Cumulative cutoff k = {cutoffK}</span>
            <input
              type="range"
              min={0}
              max={12}
              step={1}
              value={cutoffK}
              onChange={(e) => {
                setPlaying(false);
                setCutoffK(parseInt(e.target.value, 10));
              }}
              className="math-slider"
            />
          </label>
        </div>
      )}
    </div>
  );
}
