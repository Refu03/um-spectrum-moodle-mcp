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
  kind: "riemann-sums" | "ftc-area-accumulator" | "area-between-curves";
}

export function IntegralLabCanvas({ kind }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState({ w: 720, h: 390 });
  const [playing, setPlaying] = useState(true);
  const [phase, setPhase] = useState(0.35);

  const [nRects, setNRects] = useState(12);
  const [rule, setRule] = useState<"left" | "midpoint" | "right">("midpoint");
  const [ftcX, setFtcX] = useState(2.2);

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

    if (kind === "riemann-sums") {
      // f(x) = 0.5*x^2 + 0.5 on [0, 3], exact integral = [x^3/6 + 0.5x]_0^3 = 4.5 + 1.5 = 6.000
      const fn = (x: number) => 0.5 * x * x + 0.5;
      const a = 0;
      const b = 3;
      const exact = 6.0;
      const n = playing ? Math.max(2, Math.round(2 + 78 * Math.pow(phase, 2))) : nRects;
      const dx = (b - a) / n;

      const vp: Viewport = { xMin: -0.6, xMax: 3.6, yMin: -0.8, yMax: 5.8 };
      const m = createMetrics(size.w, size.h, vp);
      drawCoordinateGrid(ctx, m, vp, { xLabel: "x", yLabel: "f(x)" });

      let sum = 0;
      for (let i = 0; i < n; i++) {
        const xl = a + i * dx;
        const sampleX = rule === "left" ? xl : rule === "right" ? xl + dx : xl + dx / 2;
        const h = fn(sampleX);
        sum += h * dx;

        const px = m.toX(xl);
        const pw = m.toX(xl + dx) - px;
        const py = m.toY(h);
        const py0 = m.toY(0);

        ctx.fillStyle = "rgba(131, 193, 103, 0.28)";
        ctx.strokeStyle = n > 40 ? "rgba(131, 193, 103, 0.45)" : C3B.green;
        ctx.lineWidth = n > 40 ? 0.7 : 1.4;
        ctx.fillRect(px, py, pw, py0 - py);
        ctx.strokeRect(px, py, pw, py0 - py);
      }

      plotCurve(ctx, m, vp, fn, { color: C3B.blue, lineWidth: 3 });

      drawTag(ctx, `n = ${n} rectangles (${rule})`, m.plotLeft + 12, m.plotTop + 18, C3B.green);
      drawTag(ctx, `Riemann Sum ≈ ${sum.toFixed(4)}`, m.plotLeft + 12, m.plotTop + 44, C3B.yellow);
      drawTag(ctx, `Exact ∫₀³ (0.5x² + 0.5) dx = ${exact.toFixed(4)}`, m.plotLeft + 12, m.plotTop + 70, C3B.blue);
      return;
    }

    if (kind === "ftc-area-accumulator") {
      // Exact 3B1B FTC Visual: Shaded area A(x) = ∫_0^x f(t) dt + glowing yellow thin sliver dA = f(x) dx
      const fn = (t: number) => 1.6 + Math.sin(t * 1.1) + 0.25 * t;
      const a = 0;
      const xCur = playing ? 0.4 + phase * 3.8 : ftcX;
      const dx = 0.14;

      const vp: Viewport = { xMin: -0.5, xMax: 4.8, yMin: -0.6, yMax: 4.2 };
      const m = createMetrics(size.w, size.h, vp);
      drawCoordinateGrid(ctx, m, vp, { xLabel: "t", yLabel: "f(t)" });

      // Accumulated area up to xCur (blue/teal fill)
      ctx.save();
      ctx.fillStyle = "rgba(88, 196, 221, 0.22)";
      ctx.beginPath();
      ctx.moveTo(m.toX(a), m.toY(0));
      const steps = 120;
      let area = 0;
      for (let i = 0; i <= steps; i++) {
        const t = a + (i / steps) * (xCur - a);
        const y = fn(t);
        if (i > 0) area += ((fn(a + ((i - 1) / steps) * (xCur - a)) + y) / 2) * ((xCur - a) / steps);
        ctx.lineTo(m.toX(t), m.toY(y));
      }
      ctx.lineTo(m.toX(xCur), m.toY(0));
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Thin yellow sliver dA = f(x) * dx
      const fx = fn(xCur);
      ctx.fillStyle = "rgba(247, 224, 67, 0.45)";
      ctx.strokeStyle = C3B.yellow;
      ctx.lineWidth = 2;
      ctx.fillRect(m.toX(xCur), m.toY(fx), m.toX(xCur + dx) - m.toX(xCur), m.toY(0) - m.toY(fx));
      ctx.strokeRect(m.toX(xCur), m.toY(fx), m.toX(xCur + dx) - m.toX(xCur), m.toY(0) - m.toY(fx));

      plotCurve(ctx, m, vp, fn, { color: C3B.blue, lineWidth: 3 });
      drawPoint(ctx, m.toX(xCur), m.toY(fx), { color: C3B.yellow, radius: 5.5 });

      drawTag(ctx, `Accumulated Area A(${xCur.toFixed(2)}) = ${area.toFixed(2)}`, m.plotLeft + 12, m.plotTop + 18, C3B.blue);
      drawTag(ctx, `Sliver dA ≈ f(x)·dx  ⇒  dA/dx = f(${xCur.toFixed(2)}) = ${fx.toFixed(2)}`, m.plotLeft + 12, m.plotTop + 44, C3B.yellow);
      return;
    }

    if (kind === "area-between-curves") {
      // SIM1002 T10 Q8 classic: y = 3 - x^2 (top) and y = -1 (bottom) => intersections at x = -2, 2!
      const top = (x: number) => 3 - x * x;
      const bot = (x: number) => 0.35 * x - 1;
      // Intersections: 3 - x^2 = 0.35x - 1 => x^2 + 0.35x - 4 = 0
      const disc = Math.sqrt(0.35 * 0.35 + 16);
      const xL = (-0.35 - disc) / 2;
      const xR = (-0.35 + disc) / 2;

      const vp: Viewport = { xMin: -3.2, xMax: 3.2, yMin: -2.6, yMax: 4.0 };
      const m = createMetrics(size.w, size.h, vp);
      drawCoordinateGrid(ctx, m, vp, { xLabel: "x", yLabel: "y" });

      // Shaded area between curves
      ctx.save();
      ctx.fillStyle = "rgba(131, 193, 103, 0.22)";
      ctx.beginPath();
      for (let i = 0; i <= 100; i++) {
        const x = xL + (i / 100) * (xR - xL);
        if (i === 0) ctx.moveTo(m.toX(x), m.toY(top(x)));
        else ctx.lineTo(m.toX(x), m.toY(top(x)));
      }
      for (let i = 100; i >= 0; i--) {
        const x = xL + (i / 100) * (xR - xL);
        ctx.lineTo(m.toX(x), m.toY(bot(x)));
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      plotCurve(ctx, m, vp, top, { color: C3B.blue, lineWidth: 3 });
      plotCurve(ctx, m, vp, bot, { color: C3B.purple, lineWidth: 3 });

      // Animated vertical slice [top(x) - bot(x)] dx
      const xCur = xL + 0.15 + (playing ? phase : (ftcX - 0.4) / 3.8) * (xR - xL - 0.3);
      const h = top(xCur) - bot(xCur);
      const sw = 0.14;
      ctx.fillStyle = "rgba(247, 224, 67, 0.42)";
      ctx.strokeStyle = C3B.yellow;
      ctx.lineWidth = 2;
      ctx.fillRect(m.toX(xCur - sw / 2), m.toY(top(xCur)), m.toX(xCur + sw / 2) - m.toX(xCur - sw / 2), m.toY(bot(xCur)) - m.toY(top(xCur)));
      ctx.strokeRect(m.toX(xCur - sw / 2), m.toY(top(xCur)), m.toX(xCur + sw / 2) - m.toX(xCur - sw / 2), m.toY(bot(xCur)) - m.toY(top(xCur)));

      drawPoint(ctx, m.toX(xL), m.toY(top(xL)), { color: C3B.green, radius: 5.5 });
      drawPoint(ctx, m.toX(xR), m.toY(top(xR)), { color: C3B.green, radius: 5.5 });

      drawTag(ctx, `Top: f(x) = 3 - x²  |  Bottom: g(x) = 0.35x - 1`, m.plotLeft + 12, m.plotTop + 18, C3B.blue);
      drawTag(ctx, `Slice height [f(x) - g(x)] = ${h.toFixed(2)} at x = ${xCur.toFixed(2)}`, m.plotLeft + 12, m.plotTop + 44, C3B.yellow);
    }
  }, [kind, size, phase, nRects, rule, ftcX, playing]);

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
              setPhase(0.1);
              setNRects(8);
              setFtcX(1.5);
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md subtle-surface text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>

          {kind === "riemann-sums" && (
            <div className="flex items-center gap-1.5 ml-1">
              {(["left", "midpoint", "right"] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRule(r)}
                  className={`px-2.5 py-1 rounded-md border capitalize transition ${
                    rule === r
                      ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                      : "border-[var(--border-subtle)] text-[var(--text-secondary)]"
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          )}
        </div>

        {kind === "riemann-sums" ? (
          <label className="flex items-center gap-2 font-data text-[var(--text-secondary)]">
            <span>Rectangles n = {nRects}</span>
            <input
              type="range"
              min={2}
              max={120}
              step={1}
              value={nRects}
              onChange={(e) => {
                setPlaying(false);
                setNRects(parseInt(e.target.value, 10));
              }}
              className="math-slider w-36"
            />
          </label>
        ) : (
          <label className="flex items-center gap-2 font-data text-[var(--text-secondary)]">
            <span>Boundary x = {ftcX.toFixed(2)}</span>
            <input
              type="range"
              min={0.4}
              max={4.2}
              step={0.05}
              value={ftcX}
              onChange={(e) => {
                setPlaying(false);
                setFtcX(parseFloat(e.target.value));
              }}
              className="math-slider w-36"
            />
          </label>
        )}
      </div>
    </div>
  );
}
