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
  kind: "secant-to-tangent" | "local-linearity" | "lhopital-zoom";
}

export function SecantTangentCanvas({ kind }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState({ w: 720, h: 380 });
  const [playing, setPlaying] = useState(true);
  const [phase, setPhase] = useState(0.25);

  // Manual sliders
  const [hManual, setHManual] = useState(1.2);
  const [zoomManual, setZoomManual] = useState(1.0);
  const [curvePreset, setCurvePreset] = useState<"parabola" | "galileo" | "sine">("parabola");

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

    if (kind === "secant-to-tangent") {
      // Smoothly shrink h from 2.2 down to 0.02 and pause briefly at tangent
      const h = playing
        ? Math.max(0.015, 2.2 * Math.pow(1 - Math.min(1, phase * 1.18), 2.1))
        : Math.max(0.015, hManual);

      let fn: (x: number) => number;
      let df: (x: number) => number;
      let x0 = 1.0;
      let vp: Viewport;
      let xLabel = "x";
      let yLabel = "f(x)";

      if (curvePreset === "galileo") {
        // y(t) = 4.9 t^2 (SIM1002 W3 Galileo free-fall!)
        fn = (t) => 4.9 * t * t;
        df = (t) => 9.8 * t;
        x0 = 1.0;
        vp = { xMin: -0.4, xMax: 3.6, yMin: -4, yMax: 45 };
        xLabel = "t (s)";
        yLabel = "y (m)";
      } else if (curvePreset === "sine") {
        fn = (x) => 2.2 * Math.sin(x) + 1.5;
        df = (x) => 2.2 * Math.cos(x);
        x0 = 0.7;
        vp = { xMin: -1, xMax: 4.5, yMin: -1.5, yMax: 4.5 };
      } else {
        fn = (x) => 0.45 * x * x + 0.5;
        df = (x) => 0.9 * x;
        x0 = 1.0;
        vp = { xMin: -1.5, xMax: 4.5, yMin: -0.5, yMax: 5.5 };
      }

      const m = createMetrics(size.w, size.h, vp);
      drawCoordinateGrid(ctx, m, vp, { xLabel, yLabel });

      const y0 = fn(x0);
      const x1 = x0 + h;
      const y1 = fn(x1);
      const secSlope = (y1 - y0) / h;
      const tanSlope = df(x0);

      // Base curve
      plotCurve(ctx, m, vp, fn, { color: C3B.blue, lineWidth: 3 });

      // True tangent line (dashed yellow background guide)
      plotCurve(ctx, m, vp, (x) => y0 + tanSlope * (x - x0), {
        color: h < 0.08 ? C3B.yellow : "rgba(247, 224, 67, 0.35)",
        lineWidth: h < 0.08 ? 3 : 1.8,
        dashed: h < 0.08 ? undefined : [6, 5],
      });

      // Secant line PQ
      plotCurve(ctx, m, vp, (x) => y0 + secSlope * (x - x0), {
        color: C3B.green,
        lineWidth: 2.5,
      });

      // Rise / Run Triangle (dx and dy)
      ctx.save();
      ctx.strokeStyle = C3B.gold;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(m.toX(x0), m.toY(y0));
      ctx.lineTo(m.toX(x1), m.toY(y0));
      ctx.lineTo(m.toX(x1), m.toY(y1));
      ctx.stroke();
      ctx.restore();

      drawPoint(ctx, m.toX(x0), m.toY(y0), { color: C3B.yellow, radius: 6 });
      drawPoint(ctx, m.toX(x1), m.toY(y1), { color: C3B.green, radius: 5.5 });

      drawTag(ctx, `h = Δx = ${h.toFixed(3)}`, m.plotLeft + 12, m.plotTop + 18, C3B.gold);
      drawTag(ctx, `Secant slope Δy/Δx = ${secSlope.toFixed(3)}`, m.plotLeft + 12, m.plotTop + 44, C3B.green);
      drawTag(ctx, `Tangent slope f'(${x0}) = ${tanSlope.toFixed(3)}`, m.plotLeft + 12, m.plotTop + 70, C3B.yellow);
      return;
    }

    if (kind === "local-linearity") {
      // Smooth exponential microscope zoom into x = 1 on f(x) = x^3 - 2x + 2
      const zoomPower = playing ? 0.5 + 3.8 * (0.5 - 0.5 * Math.cos(phase * Math.PI * 2)) : zoomManual;
      const halfSpan = 3.2 / Math.pow(2.4, zoomPower);
      const x0 = 1.0;
      const fn = (x: number) => 0.5 * x * x * x - 0.8 * x + 1.5;
      const y0 = fn(x0);
      const slope = 1.5 * x0 * x0 - 0.8; // 0.7

      const vp: Viewport = {
        xMin: x0 - halfSpan,
        xMax: x0 + halfSpan,
        yMin: y0 - halfSpan * 0.7,
        yMax: y0 + halfSpan * 0.7,
      };
      const m = createMetrics(size.w, size.h, vp);
      drawCoordinateGrid(ctx, m, vp, { xLabel: "x", yLabel: "y" });

      plotCurve(ctx, m, vp, (x) => y0 + slope * (x - x0), { color: C3B.yellow, lineWidth: 2.3, dashed: [6, 4] });
      plotCurve(ctx, m, vp, fn, { color: C3B.blue, lineWidth: 3 });
      drawPoint(ctx, m.toX(x0), m.toY(y0), { color: C3B.yellow, radius: 6 });

      const mag = Math.pow(2.4, zoomPower);
      drawTag(ctx, `Microscope Zoom: ${mag.toFixed(1)}×`, m.plotLeft + 12, m.plotTop + 18, C3B.gold);
      drawTag(ctx, `Curve flattens into tangent L(x) = ${y0.toFixed(2)} + ${slope.toFixed(2)}(x - 1)`, m.plotLeft + 12, m.plotTop + 44, C3B.yellow);
      return;
    }

    if (kind === "lhopital-zoom") {
      // 3B1B L'Hopital zoom into 0/0 at x = 0: f(x) = e^x - 1 (slope 1) vs g(x) = sin(2x) (slope 2) -> ratio 1/2
      const zoomPower = playing ? 0.2 + 3.6 * (0.5 - 0.5 * Math.cos(phase * Math.PI * 2)) : zoomManual;
      const halfSpan = 1.8 / Math.pow(2.2, zoomPower);
      const vp: Viewport = {
        xMin: -halfSpan,
        xMax: halfSpan,
        yMin: -halfSpan * 1.1,
        yMax: halfSpan * 1.1,
      };
      const m = createMetrics(size.w, size.h, vp);
      drawCoordinateGrid(ctx, m, vp, { xLabel: "x", yLabel: "y" });

      const f = (x: number) => Math.exp(x) - 1;
      const g = (x: number) => Math.sin(2 * x);

      // Tangents at 0: y = x and y = 2x
      plotCurve(ctx, m, vp, (x) => x, { color: "rgba(88,196,221,0.35)", lineWidth: 1.6, dashed: [5, 4], glow: false });
      plotCurve(ctx, m, vp, (x) => 2 * x, { color: "rgba(179,136,217,0.35)", lineWidth: 1.6, dashed: [5, 4], glow: false });

      plotCurve(ctx, m, vp, f, { color: C3B.blue, lineWidth: 3 });
      plotCurve(ctx, m, vp, g, { color: C3B.purple, lineWidth: 3 });

      const probeX = halfSpan * 0.45;
      const fx = f(probeX);
      const gx = g(probeX);
      drawDashedLine(ctx, m.toX(probeX), m.toY(0), m.toX(probeX), m.toY(gx), C3B.yellow, 1.4);
      drawPoint(ctx, m.toX(probeX), m.toY(fx), { color: C3B.blue, radius: 5 });
      drawPoint(ctx, m.toX(probeX), m.toY(gx), { color: C3B.purple, radius: 5 });
      drawPoint(ctx, m.toX(0), m.toY(0), { color: C3B.yellow, radius: 5.5, hollow: true });

      drawTag(ctx, `f(x) = eˣ - 1  (f'(0) = 1)`, m.plotLeft + 12, m.plotTop + 18, C3B.blue);
      drawTag(ctx, `g(x) = sin(2x) (g'(0) = 2)`, m.plotLeft + 12, m.plotTop + 44, C3B.purple);
      drawTag(ctx, `f(${probeX.toFixed(3)}) / g(${probeX.toFixed(3)}) = ${(fx / gx).toFixed(4)} → 0.5000`, m.plotLeft + 12, m.plotTop + 70, C3B.yellow);
    }
  }, [kind, size, phase, hManual, zoomManual, curvePreset, playing]);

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
              setPhase(0);
              setHManual(1.5);
              setZoomManual(0.5);
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md subtle-surface text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>

          {kind === "secant-to-tangent" && (
            <div className="flex items-center gap-1.5 ml-1">
              {(
                [
                  { id: "parabola", label: "0.45x² + 0.5" },
                  { id: "galileo", label: "Galileo 4.9t²" },
                  { id: "sine", label: "2.2 sin(x) + 1.5" },
                ] as const
              ).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCurvePreset(c.id)}
                  className={`px-2.5 py-1 rounded-md border transition ${
                    curvePreset === c.id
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

        {kind === "secant-to-tangent" ? (
          <label className="flex items-center gap-2 font-data text-[var(--text-secondary)]">
            <span>Step h = {hManual.toFixed(2)}</span>
            <input
              type="range"
              min={0.02}
              max={2.2}
              step={0.02}
              value={hManual}
              onChange={(e) => {
                setPlaying(false);
                setHManual(parseFloat(e.target.value));
              }}
              className="math-slider w-36"
            />
          </label>
        ) : (
          <label className="flex items-center gap-2 font-data text-[var(--text-secondary)]">
            <span>Zoom Level</span>
            <input
              type="range"
              min={0.2}
              max={4.5}
              step={0.05}
              value={zoomManual}
              onChange={(e) => {
                setPlaying(false);
                setZoomManual(parseFloat(e.target.value));
              }}
              className="math-slider w-36"
            />
          </label>
        )}
      </div>
    </div>
  );
}
