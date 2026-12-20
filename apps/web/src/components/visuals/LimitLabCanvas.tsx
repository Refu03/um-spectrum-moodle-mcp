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

interface Props {
  kind:
    | "limit-approaching"
    | "squeeze-theorem"
    | "epsilon-delta-game"
    | "continuity-ivt"
    | "limits-at-infinity";
}

export function LimitLabCanvas({ kind }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState({ w: 720, h: 380 });
  const [playing, setPlaying] = useState(true);
  const [phase, setPhase] = useState(0.2);

  // Limit modes
  const [limitCase, setLimitCase] = useState<"hole" | "jump" | "osc">("hole");
  const [squeezeCase, setSqueezeCase] = useState<"x2sin" | "sinc">("x2sin");
  const [epsilon, setEpsilon] = useState(0.75);
  const [delta, setDelta] = useState(0.45);
  const [ivtLevel, setIvtLevel] = useState(1.2);
  const [infZoom, setInfZoom] = useState(10);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (rect && rect.width > 120) {
        setSize({ w: Math.floor(rect.width), h: rect.width < 520 ? 310 : 390 });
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
      setPhase((p) => (p + dt * 0.35) % 1);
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

    if (kind === "limit-approaching") {
      const vp: Viewport = { xMin: -3.5, xMax: 4.5, yMin: -2.5, yMax: 4.5 };
      const m = createMetrics(size.w, size.h, vp);
      drawCoordinateGrid(ctx, m, vp, { xLabel: "x", yLabel: "f(x)" });

      // Gap approaches 0 smoothly
      const dist = Math.max(0.06, 1.8 * Math.pow(1 - phase, 1.8));

      if (limitCase === "hole") {
        // (x^2 - 1)/(x - 1) = x + 1 with hole at x = 1, and rogue point f(1) = 3.5
        const c = 1;
        plotCurve(ctx, m, vp, (x) => (Math.abs(x - 1) < 0.01 ? NaN : x + 1), { color: C3B.blue, lineWidth: 3 });
        drawPoint(ctx, m.toX(c), m.toY(2), { color: C3B.blue, radius: 6, hollow: true });
        drawPoint(ctx, m.toX(c), m.toY(3.5), { color: C3B.red, radius: 5.5 });

        const xL = c - dist;
        const xR = c + dist;
        drawPoint(ctx, m.toX(xL), m.toY(xL + 1), { color: C3B.green, radius: 5.5 });
        drawPoint(ctx, m.toX(xR), m.toY(xR + 1), { color: C3B.yellow, radius: 5.5 });
        drawDashedLine(ctx, m.toX(c), m.toY(2), m.toX(0), m.toY(2), "rgba(88,196,221,0.5)");

        drawTag(ctx, `Left x→1⁻ : f(x) = ${(xL + 1).toFixed(3)}`, m.plotLeft + 12, m.plotTop + 18, C3B.green);
        drawTag(ctx, `Right x→1⁺ : f(x) = ${(xR + 1).toFixed(3)}`, m.plotLeft + 12, m.plotTop + 44, C3B.yellow);
        drawTag(ctx, `Limit = 2 even though f(1) = 3.5!`, m.plotLeft + 12, m.plotTop + 70, C3B.blue);
      } else if (limitCase === "jump") {
        // |x|/x (SIM1002 W4 Example)
        const c = 0;
        plotCurve(ctx, m, vp, (x) => (x < 0 ? -1 : NaN), { color: C3B.green, lineWidth: 3, xMax: -0.01 });
        plotCurve(ctx, m, vp, (x) => (x > 0 ? 1 : NaN), { color: C3B.yellow, lineWidth: 3, xMin: 0.01 });
        drawPoint(ctx, m.toX(0), m.toY(-1), { color: C3B.green, radius: 5.5, hollow: true });
        drawPoint(ctx, m.toX(0), m.toY(1), { color: C3B.yellow, radius: 5.5, hollow: true });

        drawPoint(ctx, m.toX(c - dist), m.toY(-1), { color: C3B.green, radius: 5.5 });
        drawPoint(ctx, m.toX(c + dist), m.toY(1), { color: C3B.yellow, radius: 5.5 });
        drawTag(ctx, "lim x→0⁻ |x|/x = -1", m.plotLeft + 12, m.plotTop + 18, C3B.green);
        drawTag(ctx, "lim x→0⁺ |x|/x = +1", m.plotLeft + 12, m.plotTop + 44, C3B.yellow);
        drawTag(ctx, "Left ≠ Right ⇒ Two-sided limit DNE", m.plotLeft + 12, m.plotTop + 70, C3B.red);
      } else {
        // sin(1/x) wild oscillation
        plotCurve(ctx, m, vp, (x) => (Math.abs(x) < 0.015 ? NaN : Math.sin(1 / x)), {
          color: C3B.purple,
          lineWidth: 2,
          samples: 1100,
        });
        const xR = Math.max(0.04, dist * 0.6);
        drawPoint(ctx, m.toX(xR), m.toY(Math.sin(1 / xR)), { color: C3B.yellow, radius: 5 });
        drawTag(ctx, "f(x) = sin(1/x) oscillates infinitely between -1 and 1", m.plotLeft + 12, m.plotTop + 18, C3B.red);
        drawTag(ctx, "No single target L ⇒ Limit DNE", m.plotLeft + 12, m.plotTop + 44, C3B.purple);
      }
      return;
    }

    if (kind === "squeeze-theorem") {
      if (squeezeCase === "x2sin") {
        const vp: Viewport = { xMin: -1.4, xMax: 1.4, yMin: -1.3, yMax: 1.3 };
        const m = createMetrics(size.w, size.h, vp);
        drawCoordinateGrid(ctx, m, vp, { xLabel: "x", yLabel: "y" });

        // Shaded squeeze corridor between -x^2 and +x^2
        ctx.save();
        ctx.fillStyle = "rgba(131, 193, 103, 0.10)";
        ctx.beginPath();
        for (let i = 0; i <= 120; i++) {
          const x = vp.xMin + (i / 120) * (vp.xMax - vp.xMin);
          const px = m.toX(x);
          const py = m.toY(x * x);
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        for (let i = 120; i >= 0; i--) {
          const x = vp.xMin + (i / 120) * (vp.xMax - vp.xMin);
          ctx.lineTo(m.toX(x), m.toY(-x * x));
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        plotCurve(ctx, m, vp, (x) => x * x, { color: C3B.green, lineWidth: 2.3, dashed: [5, 4] });
        plotCurve(ctx, m, vp, (x) => -x * x, { color: C3B.gold, lineWidth: 2.3, dashed: [5, 4] });
        plotCurve(ctx, m, vp, (x) => (Math.abs(x) < 1e-4 ? 0 : x * x * Math.sin(1 / x)), {
          color: C3B.blue,
          lineWidth: 2.4,
          samples: 900,
        });

        const probeX = Math.max(0.03, 1.1 * (1 - phase));
        drawPoint(ctx, m.toX(probeX), m.toY(probeX * probeX), { color: C3B.green, radius: 4.5 });
        drawPoint(ctx, m.toX(probeX), m.toY(-probeX * probeX), { color: C3B.gold, radius: 4.5 });
        drawPoint(ctx, m.toX(probeX), m.toY(probeX * probeX * Math.sin(1 / probeX)), { color: C3B.yellow, radius: 5.5 });
        drawPoint(ctx, m.toX(0), m.toY(0), { color: C3B.white, radius: 5 });

        drawTag(ctx, "Upper: +x² → 0", m.plotLeft + 12, m.plotTop + 18, C3B.green);
        drawTag(ctx, "Trapped: x²·sin(1/x) → 0", m.plotLeft + 12, m.plotTop + 44, C3B.blue);
        drawTag(ctx, "Lower: -x² → 0", m.plotLeft + 12, m.plotTop + 70, C3B.gold);
      } else {
        const vp: Viewport = { xMin: -2.2, xMax: 2.2, yMin: -0.2, yMax: 1.35 };
        const m = createMetrics(size.w, size.h, vp);
        drawCoordinateGrid(ctx, m, vp, { xLabel: "θ", yLabel: "y" });

        plotCurve(ctx, m, vp, () => 1, { color: C3B.green, lineWidth: 2.2, dashed: [5, 4] });
        plotCurve(ctx, m, vp, (x) => Math.cos(x), { color: C3B.gold, lineWidth: 2.2, dashed: [5, 4] });
        plotCurve(ctx, m, vp, (x) => (Math.abs(x) < 1e-4 ? 1 : Math.sin(x) / x), { color: C3B.blue, lineWidth: 3 });
        drawPoint(ctx, m.toX(0), m.toY(1), { color: C3B.yellow, radius: 6, hollow: true });
        drawTag(ctx, "cos(θ) ≤ sin(θ)/θ ≤ 1  ⇒  lim θ→0 sin(θ)/θ = 1", m.plotLeft + 12, m.plotTop + 18, C3B.yellow);
      }
      return;
    }

    if (kind === "epsilon-delta-game") {
      // f(x) = 0.5*x^2 + 0.5 at c = 1.5, L = 1.625
      const fn = (x: number) => 0.5 * x * x + 0.5;
      const c = 1.5;
      const L = fn(c);
      const vp: Viewport = { xMin: -0.5, xMax: 3.5, yMin: 0, yMax: 4.5 };
      const m = createMetrics(size.w, size.h, vp);
      drawCoordinateGrid(ctx, m, vp, { xLabel: "x", yLabel: "f(x)" });

      // Check if EVERY x in (c - delta, c + delta) stays inside (L - eps, L + eps)
      const yRight = fn(c + delta);
      const yLeft = fn(c - delta);
      const passed = Math.abs(yRight - L) <= epsilon && Math.abs(yLeft - L) <= epsilon;

      // Yellow horizontal epsilon band
      ctx.fillStyle = "rgba(247, 224, 67, 0.13)";
      ctx.fillRect(m.plotLeft, m.toY(L + epsilon), m.plotW, m.toY(L - epsilon) - m.toY(L + epsilon));
      drawDashedLine(ctx, m.plotLeft, m.toY(L + epsilon), m.plotRight, m.toY(L + epsilon), C3B.yellow, 1.3);
      drawDashedLine(ctx, m.plotLeft, m.toY(L - epsilon), m.plotRight, m.toY(L - epsilon), C3B.yellow, 1.3);

      // Vertical delta corridor (green if passes, red if leaks outside epsilon band!)
      ctx.fillStyle = passed ? "rgba(131, 193, 103, 0.17)" : "rgba(252, 98, 85, 0.17)";
      ctx.fillRect(m.toX(c - delta), m.plotTop, m.toX(c + delta) - m.toX(c - delta), m.plotH);
      drawDashedLine(ctx, m.toX(c - delta), m.plotTop, m.toX(c - delta), m.plotBottom, passed ? C3B.green : C3B.red, 1.5);
      drawDashedLine(ctx, m.toX(c + delta), m.plotTop, m.toX(c + delta), m.plotBottom, passed ? C3B.green : C3B.red, 1.5);

      plotCurve(ctx, m, vp, fn, { color: C3B.blue, lineWidth: 3 });

      // Highlight curve segment inside delta corridor
      plotCurve(ctx, m, vp, fn, {
        color: passed ? C3B.green : C3B.red,
        lineWidth: 4,
        xMin: c - delta,
        xMax: c + delta,
      });

      drawPoint(ctx, m.toX(c), m.toY(L), { color: C3B.yellow, radius: 5.5 });
      drawTag(
        ctx,
        passed
          ? `TRAPPED! All x in (c-δ, c+δ) stay inside L ± ε`
          : `ESCAPED! Shrink δ smaller so the curve stays inside the yellow band`,
        m.plotLeft + 12,
        m.plotTop + 18,
        passed ? C3B.green : C3B.red,
      );
      drawTag(ctx, `c = ${c.toFixed(1)}, L = ${L.toFixed(3)}`, m.plotLeft + 12, m.plotTop + 44, C3B.blue);
      return;
    }

    if (kind === "continuity-ivt") {
      const vp: Viewport = { xMin: -0.5, xMax: 4.5, yMin: -1.5, yMax: 4.0 };
      const m = createMetrics(size.w, size.h, vp);
      drawCoordinateGrid(ctx, m, vp, { xLabel: "x", yLabel: "f(x)" });

      // Continuous monotonic-ish cubic on [0.5, 3.8]
      const fn = (x: number) => 0.18 * Math.pow(x - 1.8, 3) + 0.65 * (x - 1.8) + 1.2;
      const a = 0.5;
      const b = 3.8;
      const fa = fn(a);
      const fb = fn(b);
      const N = playing ? fa + (fb - fa) * (0.15 + 0.7 * (0.5 - 0.5 * Math.cos(phase * Math.PI * 2))) : ivtLevel;

      // Binary search for c where f(c) = N
      let lo = a;
      let hi = b;
      for (let i = 0; i < 30; i++) {
        const mid = (lo + hi) / 2;
        if (fn(mid) < N) lo = mid;
        else hi = mid;
      }
      const c = (lo + hi) / 2;

      plotCurve(ctx, m, vp, fn, { color: C3B.blue, lineWidth: 3, xMin: a, xMax: b });
      drawPoint(ctx, m.toX(a), m.toY(fa), { color: C3B.purple, radius: 5 });
      drawPoint(ctx, m.toX(b), m.toY(fb), { color: C3B.purple, radius: 5 });

      // Horizontal sweep line y = N
      drawDashedLine(ctx, m.plotLeft, m.toY(N), m.plotRight, m.toY(N), C3B.yellow, 1.8);
      drawDashedLine(ctx, m.toX(c), m.toY(N), m.toX(c), m.toY(0), C3B.green, 1.6);
      drawPoint(ctx, m.toX(c), m.toY(N), { color: C3B.green, radius: 6 });

      drawTag(ctx, `Target y = N = ${N.toFixed(2)}`, m.plotLeft + 12, m.plotTop + 18, C3B.yellow);
      drawTag(ctx, `Guaranteed root c = ${c.toFixed(2)} ∈ [a, b]`, m.plotLeft + 12, m.plotTop + 44, C3B.green);
      return;
    }

    if (kind === "limits-at-infinity") {
      const span = playing ? 6 + 34 * (0.5 - 0.5 * Math.cos(phase * Math.PI * 2)) : infZoom;
      const vp: Viewport = { xMin: -span, xMax: span, yMin: -2.5, yMax: 4.5 };
      const m = createMetrics(size.w, size.h, vp);
      drawCoordinateGrid(ctx, m, vp, { xLabel: "x", yLabel: "f(x)" });

      // f(x) = (2x^2 - 1) / (x^2 + 1) -> Horizontal asymptote y = 2
      const fn = (x: number) => (2 * x * x - 1) / (x * x + 1);
      drawDashedLine(ctx, m.plotLeft, m.toY(2), m.plotRight, m.toY(2), C3B.gold, 1.7, [7, 5]);
      plotCurve(ctx, m, vp, fn, { color: C3B.blue, lineWidth: 3 });

      const xProbe = span * 0.82;
      drawPoint(ctx, m.toX(xProbe), m.toY(fn(xProbe)), { color: C3B.yellow, radius: 5.5 });
      drawTag(ctx, `Horizontal Asymptote: y = 2`, m.plotLeft + 12, m.plotTop + 18, C3B.gold);
      drawTag(ctx, `At x = ${xProbe.toFixed(1)}, f(x) = ${fn(xProbe).toFixed(4)} → 2`, m.plotLeft + 12, m.plotTop + 44, C3B.yellow);
    }
  }, [kind, size, phase, limitCase, squeezeCase, epsilon, delta, ivtLevel, infZoom, playing]);

  return (
    <div className="space-y-3">
      <div ref={containerRef} className="w-full rounded-lg overflow-hidden border border-[var(--border-subtle)] bg-[#0B0F17]">
        <canvas ref={canvasRef} style={{ width: size.w, height: size.h, display: "block" }} />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          {kind !== "epsilon-delta-game" && (
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[var(--accent-soft)] text-[var(--accent)] font-medium hover:brightness-110 transition"
            >
              {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {playing ? "Pause" : "Animate"}
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setPhase(0.15);
              setEpsilon(0.75);
              setDelta(0.45);
              setInfZoom(12);
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md subtle-surface text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>

          {kind === "limit-approaching" && (
            <div className="flex items-center gap-1.5 ml-1">
              {(
                [
                  { id: "hole", label: "Removable Hole" },
                  { id: "jump", label: "Jump (|x|/x)" },
                  { id: "osc", label: "Oscillation sin(1/x)" },
                ] as const
              ).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setLimitCase(c.id)}
                  className={`px-2.5 py-1 rounded-md border transition ${
                    limitCase === c.id
                      ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                      : "border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          )}

          {kind === "squeeze-theorem" && (
            <div className="flex items-center gap-1.5 ml-1">
              {(
                [
                  { id: "x2sin", label: "x²·sin(1/x)" },
                  { id: "sinc", label: "sin(θ)/θ → 1" },
                ] as const
              ).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSqueezeCase(c.id)}
                  className={`px-2.5 py-1 rounded-md border transition ${
                    squeezeCase === c.id
                      ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                      : "border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {kind === "epsilon-delta-game" && (
          <div className="flex flex-wrap items-center gap-4 font-data text-[var(--text-secondary)]">
            <label className="flex items-center gap-2">
              <span className="text-[var(--math-yellow)]">ε = {epsilon.toFixed(2)}</span>
              <input
                type="range"
                min={0.15}
                max={1.2}
                step={0.05}
                value={epsilon}
                onChange={(e) => setEpsilon(parseFloat(e.target.value))}
                className="math-slider w-28"
              />
            </label>
            <label className="flex items-center gap-2">
              <span className="text-[var(--math-green)]">δ = {delta.toFixed(2)}</span>
              <input
                type="range"
                min={0.05}
                max={0.9}
                step={0.02}
                value={delta}
                onChange={(e) => setDelta(parseFloat(e.target.value))}
                className="math-slider w-28"
              />
            </label>
          </div>
        )}

        {kind === "continuity-ivt" && (
          <label className="flex items-center gap-2 font-data text-[var(--text-secondary)]">
            <span>Target N = {ivtLevel.toFixed(2)}</span>
            <input
              type="range"
              min={0.0}
              max={3.5}
              step={0.05}
              value={ivtLevel}
              onChange={(e) => {
                setPlaying(false);
                setIvtLevel(parseFloat(e.target.value));
              }}
              className="math-slider w-32"
            />
          </label>
        )}

        {kind === "limits-at-infinity" && (
          <label className="flex items-center gap-2 font-data text-[var(--text-secondary)]">
            <span>Zoom Range ±{infZoom.toFixed(0)}</span>
            <input
              type="range"
              min={4}
              max={60}
              step={1}
              value={infZoom}
              onChange={(e) => {
                setPlaying(false);
                setInfZoom(parseFloat(e.target.value));
              }}
              className="math-slider w-32"
            />
          </label>
        )}
      </div>
    </div>
  );
}
