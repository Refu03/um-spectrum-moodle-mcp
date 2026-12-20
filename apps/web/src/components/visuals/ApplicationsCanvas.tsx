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
    | "extrema-scanner"
    | "mean-value-theorem"
    | "first-derivative-test"
    | "concavity-triple-graph"
    | "optimization-and-antiderivative";
}

export function ApplicationsCanvas({ kind }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState({ w: 720, h: 390 });
  const [playing, setPlaying] = useState(true);
  const [phase, setPhase] = useState(0.35);
  const [slider, setSlider] = useState(0.35);
  const [optMode, setOptMode] = useState<"optimize" | "antideriv">("optimize");

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (rect && rect.width > 120) {
        const h = kind === "concavity-triple-graph" ? (rect.width < 520 ? 410 : 450) : rect.width < 520 ? 310 : 390;
        setSize({ w: Math.floor(rect.width), h });
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [kind]);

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

    const u = playing ? phase : slider;

    if (kind === "extrema-scanner") {
      // f(x) = x^3 - 3x^2 + 1 on [-0.8, 3.2]: local max at x=0 (y=1), local min at x=2 (y=-3), abs max at right endpoint x=3.2!
      const fn = (x: number) => x * x * x - 3 * x * x + 1;
      const vp: Viewport = { xMin: -1.4, xMax: 3.8, yMin: -4.2, yMax: 4.5 };
      const m = createMetrics(size.w, size.h, vp);
      drawCoordinateGrid(ctx, m, vp, { xLabel: "x", yLabel: "f(x)" });

      const a = -0.8;
      const b = 3.2;

      // Shaded domain [a, b]
      ctx.fillStyle = "rgba(88,196,221,0.06)";
      ctx.fillRect(m.toX(a), m.plotTop, m.toX(b) - m.toX(a), m.plotH);

      plotCurve(ctx, m, vp, fn, { color: "rgba(88,196,221,0.22)", lineWidth: 1.8, dashed: [4, 4], glow: false });
      plotCurve(ctx, m, vp, fn, { color: C3B.blue, lineWidth: 3.2, xMin: a, xMax: b });

      // Key candidates: endpoints + critical points
      const pts = [
        { x: a, label: "Left endpoint", color: C3B.purple },
        { x: 0, label: "Local Max (f'=0)", color: C3B.gold },
        { x: 2, label: "Abs Min (f'=0)", color: C3B.red },
        { x: b, label: "Abs Max (endpoint!)", color: C3B.green },
      ];
      pts.forEach((p) => {
        drawPoint(ctx, m.toX(p.x), m.toY(fn(p.x)), { color: p.color, radius: 6 });
      });

      const curX = a + u * (b - a);
      drawPoint(ctx, m.toX(curX), m.toY(fn(curX)), { color: C3B.yellow, radius: 5 });
      drawTag(ctx, `f(x) = x³ - 3x² + 1 on [-0.8, 3.2]`, m.plotLeft + 12, m.plotTop + 18, C3B.blue);
      drawTag(ctx, `Abs Max at endpoint x=3.2 (y=${fn(b).toFixed(2)})`, m.plotLeft + 12, m.plotTop + 44, C3B.green);
      drawTag(ctx, `Abs Min at critical pt x=2 (y=-3.00)`, m.plotLeft + 12, m.plotTop + 70, C3B.red);
      return;
    }

    if (kind === "mean-value-theorem") {
      // f(x) = 0.25 x^3 - 0.5 x + 1 on [-1.5, 2.5]
      const fn = (x: number) => 0.25 * x * x * x - 0.5 * x + 1;
      const df = (x: number) => 0.75 * x * x - 0.5;
      const a = -1.2;
      const b = 2.4;
      const fa = fn(a);
      const fb = fn(b);
      const secSlope = (fb - fa) / (b - a);
      // Solve 0.75 c^2 - 0.5 = secSlope -> c = sqrt((secSlope + 0.5)/0.75)
      const cTrue = Math.sqrt((secSlope + 0.5) / 0.75);

      const vp: Viewport = { xMin: -2.2, xMax: 3.2, yMin: -1.5, yMax: 4.5 };
      const m = createMetrics(size.w, size.h, vp);
      drawCoordinateGrid(ctx, m, vp, { xLabel: "x", yLabel: "f(x)" });

      plotCurve(ctx, m, vp, fn, { color: C3B.blue, lineWidth: 3 });

      // Secant line AB
      ctx.save();
      ctx.strokeStyle = C3B.purple;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(m.toX(a), m.toY(fa));
      ctx.lineTo(m.toX(b), m.toY(fb));
      ctx.stroke();
      ctx.restore();

      const xCur = a + u * (b - a);
      const yCur = fn(xCur);
      const sCur = df(xCur);
      const matched = Math.abs(xCur - cTrue) < 0.14;

      // Tangent at xCur
      plotCurve(ctx, m, vp, (x) => yCur + sCur * (x - xCur), {
        color: matched ? C3B.green : C3B.yellow,
        lineWidth: matched ? 3.2 : 2.2,
      });

      drawPoint(ctx, m.toX(a), m.toY(fa), { color: C3B.purple, radius: 5.5 });
      drawPoint(ctx, m.toX(b), m.toY(fb), { color: C3B.purple, radius: 5.5 });
      drawPoint(ctx, m.toX(cTrue), m.toY(fn(cTrue)), { color: C3B.green, radius: 6, hollow: !matched });
      drawPoint(ctx, m.toX(xCur), m.toY(yCur), { color: matched ? C3B.green : C3B.yellow, radius: 6 });

      drawTag(ctx, `Secant slope [f(b)-f(a)]/(b-a) = ${secSlope.toFixed(2)}`, m.plotLeft + 12, m.plotTop + 18, C3B.purple);
      drawTag(
        ctx,
        `Tangent f'(${xCur.toFixed(2)}) = ${sCur.toFixed(2)}${matched ? "  ≈ PARALLEL (MVT c!)" : ""}`,
        m.plotLeft + 12,
        m.plotTop + 44,
        matched ? C3B.green : C3B.yellow,
      );
      return;
    }

    if (kind === "first-derivative-test") {
      // f(x) = x^3/3 - x, color-coded green where increasing, red where decreasing!
      const fn = (x: number) => (x * x * x) / 3 - x;
      const df = (x: number) => x * x - 1;
      const vp: Viewport = { xMin: -2.6, xMax: 2.6, yMin: -2.4, yMax: 2.4 };
      const m = createMetrics(size.w, size.h, vp);
      drawCoordinateGrid(ctx, m, vp, { xLabel: "x", yLabel: "f(x)" });

      // Increasing (-inf, -1) green, Decreasing (-1, 1) red, Increasing (1, inf) green
      plotCurve(ctx, m, vp, fn, { color: C3B.green, lineWidth: 3.2, xMax: -1 });
      plotCurve(ctx, m, vp, fn, { color: C3B.red, lineWidth: 3.2, xMin: -1, xMax: 1 });
      plotCurve(ctx, m, vp, fn, { color: C3B.green, lineWidth: 3.2, xMin: 1 });

      drawPoint(ctx, m.toX(-1), m.toY(fn(-1)), { color: C3B.yellow, radius: 6 });
      drawPoint(ctx, m.toX(1), m.toY(fn(1)), { color: C3B.yellow, radius: 6 });

      const xCur = -2.3 + u * 4.6;
      const slope = df(xCur);
      const col = slope > 0 ? C3B.green : C3B.red;
      const seg = 0.65;
      ctx.strokeStyle = col;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(m.toX(xCur - seg), m.toY(fn(xCur) - slope * seg));
      ctx.lineTo(m.toX(xCur + seg), m.toY(fn(xCur) + slope * seg));
      ctx.stroke();
      drawPoint(ctx, m.toX(xCur), m.toY(fn(xCur)), { color: col, radius: 6 });

      drawTag(ctx, `Green: f'(x) > 0 (Increasing)  |  Red: f'(x) < 0 (Decreasing)`, m.plotLeft + 12, m.plotTop + 18, C3B.white);
      drawTag(
        ctx,
        `x = ${xCur.toFixed(2)} ⇒ f'(x) = ${slope.toFixed(2)} (${slope > 0 ? "Rising" : "Falling"})`,
        m.plotLeft + 12,
        m.plotTop + 44,
        col,
      );
      return;
    }

    if (kind === "concavity-triple-graph") {
      // Triple stacked synchronized f, f', f'' for f(x) = x^3/4 - 1.2x
      ctx.fillStyle = C3B.bg;
      ctx.fillRect(0, 0, size.w, size.h);

      const h3 = Math.floor(size.h / 3);
      const fn = (x: number) => 0.25 * x * x * x - 1.2 * x;
      const df = (x: number) => 0.75 * x * x - 1.2;
      const d2f = (x: number) => 1.5 * x;

      const vp1: Viewport = { xMin: -2.8, xMax: 2.8, yMin: -2.4, yMax: 2.4, padTop: 10, padBottom: 10 };
      const vp2: Viewport = { xMin: -2.8, xMax: 2.8, yMin: -2.4, yMax: 3.4, padTop: h3 + 10, padBottom: 10 };
      const vp3: Viewport = { xMin: -2.8, xMax: 2.8, yMin: -4.2, yMax: 4.2, padTop: 2 * h3 + 10, padBottom: 24 };

      const m1 = createMetrics(size.w, h3, vp1);
      const m2 = createMetrics(size.w, 2 * h3, vp2);
      const m3 = createMetrics(size.w, size.h, vp3);

      drawCoordinateGrid(ctx, m1, vp1, { yLabel: "f(x)", clear: false });
      drawCoordinateGrid(ctx, m2, vp2, { yLabel: "f'(x)", clear: false });
      drawCoordinateGrid(ctx, m3, vp3, { xLabel: "x", yLabel: "f''(x)", clear: false });

      // Concave down (x<0) purple, Concave up (x>0) teal on f(x)
      plotCurve(ctx, m1, vp1, fn, { color: C3B.purple, lineWidth: 3, xMax: 0 });
      plotCurve(ctx, m1, vp1, fn, { color: C3B.teal, lineWidth: 3, xMin: 0 });
      plotCurve(ctx, m2, vp2, df, { color: C3B.green, lineWidth: 2.6 });
      plotCurve(ctx, m3, vp3, d2f, { color: C3B.gold, lineWidth: 2.6 });

      // Inflection point at x = 0
      drawPoint(ctx, m1.toX(0), m1.toY(0), { color: C3B.yellow, radius: 6 });

      const xCur = -2.4 + u * 4.8;
      drawDashedLine(ctx, m1.toX(xCur), m1.plotTop, m3.toX(xCur), m3.plotBottom, "rgba(247,224,67,0.38)");
      drawPoint(ctx, m1.toX(xCur), m1.toY(fn(xCur)), { color: C3B.yellow, radius: 5 });
      drawPoint(ctx, m2.toX(xCur), m2.toY(df(xCur)), { color: C3B.green, radius: 5 });
      drawPoint(ctx, m3.toX(xCur), m3.toY(d2f(xCur)), { color: C3B.gold, radius: 5 });

      drawTag(ctx, xCur < 0 ? "Concave DOWN (f'' < 0)" : "Concave UP (f'' > 0)", m1.plotLeft + 10, m1.plotTop + 14, xCur < 0 ? C3B.purple : C3B.teal);
      drawTag(ctx, `f'(${xCur.toFixed(2)}) = ${df(xCur).toFixed(2)}`, m2.plotLeft + 10, m2.plotTop + 14, C3B.green);
      drawTag(ctx, `f''(${xCur.toFixed(2)}) = ${d2f(xCur).toFixed(2)}`, m3.plotLeft + 10, m3.plotTop + 14, C3B.gold);
      return;
    }

    if (kind === "optimization-and-antiderivative") {
      if (optMode === "optimize") {
        // Maximize fence area along a river: 2x + y = 20 => A(x) = x(20 - 2x), max at x = 5, A = 50!
        const vp: Viewport = { xMin: -0.5, xMax: 10.5, yMin: -5, yMax: 58 };
        const m = createMetrics(size.w, size.h, vp);
        drawCoordinateGrid(ctx, m, vp, { xLabel: "width x", yLabel: "Area A(x)" });

        const A = (x: number) => x * (20 - 2 * x);
        plotCurve(ctx, m, vp, A, { color: C3B.blue, lineWidth: 3, xMin: 0, xMax: 10 });

        const xCur = 0.6 + u * 8.8;
        const area = A(xCur);
        const atPeak = Math.abs(xCur - 5) < 0.25;

        drawPoint(ctx, m.toX(5), m.toY(50), { color: C3B.green, radius: 6, hollow: !atPeak });
        drawPoint(ctx, m.toX(xCur), m.toY(area), { color: atPeak ? C3B.green : C3B.yellow, radius: 6 });
        drawDashedLine(ctx, m.toX(xCur), m.toY(0), m.toX(xCur), m.toY(area), C3B.yellow, 1.4);

        // Mini rectangle preview in top-right corner
        const rw = xCur * 8;
        const rh = (20 - 2 * xCur) * 4.5;
        const bx = size.w - 170;
        const by = 115;
        ctx.fillStyle = atPeak ? "rgba(131,193,103,0.28)" : "rgba(88,196,221,0.22)";
        ctx.strokeStyle = atPeak ? C3B.green : C3B.blue;
        ctx.lineWidth = 2;
        ctx.fillRect(bx - rw / 2, by - rh / 2, rw, rh);
        ctx.strokeRect(bx - rw / 2, by - rh / 2, rw, rh);

        drawTag(ctx, `Fence 2x + y = 20 ⇒ A(x) = 20x - 2x²`, m.plotLeft + 12, m.plotTop + 18, C3B.blue);
        drawTag(
          ctx,
          `x = ${xCur.toFixed(2)}, y = ${(20 - 2 * xCur).toFixed(2)} ⇒ Area = ${area.toFixed(1)}${atPeak ? " (MAX!)" : ""}`,
          m.plotLeft + 12,
          m.plotTop + 44,
          atPeak ? C3B.green : C3B.yellow,
        );
      } else {
        // Family of Antiderivatives F(x) = x^2 + C for f(x) = 2x
        const vp: Viewport = { xMin: -3.5, xMax: 3.5, yMin: -3.5, yMax: 5.5 };
        const m = createMetrics(size.w, size.h, vp);
        drawCoordinateGrid(ctx, m, vp, { xLabel: "x", yLabel: "F(x) + C" });

        [-2, -1, 0, 1, 2].forEach((c) => {
          plotCurve(ctx, m, vp, (x) => 0.45 * x * x + c, {
            color: c === 0 ? C3B.blue : "rgba(88,196,221,0.38)",
            lineWidth: c === 0 ? 3 : 1.8,
            glow: c === 0,
          });
        });

        // Animated active C curve
        const activeC = -2.2 + u * 4.4;
        plotCurve(ctx, m, vp, (x) => 0.45 * x * x + activeC, { color: C3B.yellow, lineWidth: 3 });

        // Parallel tangents at x = 1.5 across all members
        [-2, 0, 2].forEach((c) => {
          const y0 = 0.45 * 2.25 + c;
          const sl = 0.9 * 1.5;
          ctx.strokeStyle = C3B.green;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(m.toX(1.5 - 0.5), m.toY(y0 - sl * 0.5));
          ctx.lineTo(m.toX(1.5 + 0.5), m.toY(y0 + sl * 0.5));
          ctx.stroke();
        });

        drawTag(ctx, `Every curve F(x) = 0.45x² + C has identical slope f'(x) = 0.9x`, m.plotLeft + 12, m.plotTop + 18, C3B.yellow);
        drawTag(ctx, `Active constant C = ${activeC.toFixed(2)}`, m.plotLeft + 12, m.plotTop + 44, C3B.green);
      }
    }
  }, [kind, size, phase, slider, optMode, playing]);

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
              setSlider(0.2);
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md subtle-surface text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>

          {kind === "optimization-and-antiderivative" && (
            <div className="flex items-center gap-1.5 ml-1">
              <button
                type="button"
                onClick={() => setOptMode("optimize")}
                className={`px-2.5 py-1 rounded-md border transition ${
                  optMode === "optimize"
                    ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                    : "border-[var(--border-subtle)] text-[var(--text-secondary)]"
                }`}
              >
                Optimization Peak
              </button>
              <button
                type="button"
                onClick={() => setOptMode("antideriv")}
                className={`px-2.5 py-1 rounded-md border transition ${
                  optMode === "antideriv"
                    ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                    : "border-[var(--border-subtle)] text-[var(--text-secondary)]"
                }`}
              >
                Antiderivatives (+C)
              </button>
            </div>
          )}
        </div>

        <label className="flex items-center gap-2 font-data text-[var(--text-secondary)]">
          <span>Scrub x</span>
          <input
            type="range"
            min={0.02}
            max={0.98}
            step={0.01}
            value={playing ? phase : slider}
            onChange={(e) => {
              setPlaying(false);
              setSlider(parseFloat(e.target.value));
            }}
            className="math-slider w-36"
          />
        </label>
      </div>
    </div>
  );
}
