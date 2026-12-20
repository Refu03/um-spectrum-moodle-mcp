"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { compile, derivative } from "mathjs";
import { Pause, Play, Sparkles } from "lucide-react";
import {
  C3B,
  createMetrics,
  drawCoordinateGrid,
  drawPoint,
  drawTag,
  plotCurve,
  setupHiDpiCanvas,
  type Viewport,
} from "./canvasTheme";

const PRESETS = [
  { label: "x³ - 3x", expr: "x^3 - 3*x" },
  { label: "sin(x) + 0.5x", expr: "sin(x) + 0.5*x" },
  { label: "e^(-x²/2)", expr: "exp(-x^2 / 2)" },
  { label: "x² · cos(x)", expr: "x^2 * cos(x)" },
  { label: "ln(x² + 1)", expr: "log(x^2 + 1)" },
  { label: "2x / (x² + 1)", expr: "2*x / (x^2 + 1)" },
];

export function CustomFunctionSandbox() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState({ w: 760, h: 420 });
  const [expr, setExpr] = useState("sin(x) + 0.35*x^2 - 0.5");
  const [x0, setX0] = useState(1.2);
  const [intA, setIntA] = useState(-1.5);
  const [intB, setIntB] = useState(2.0);
  const [showDeriv, setShowDeriv] = useState(true);
  const [showTangent, setShowTangent] = useState(true);
  const [showIntegral, setShowIntegral] = useState(true);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (rect && rect.width > 140) {
        setSize({ w: Math.floor(rect.width), h: rect.width < 540 ? 320 : 420 });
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
      setX0((prev) => {
        const next = prev + dt * 1.1;
        return next > 3.6 ? -3.6 : next;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  const parsed = useMemo(() => {
    try {
      const compiledF = compile(expr);
      const derivNode = derivative(expr, "x");
      const compiledD = derivNode.compile();
      return {
        ok: true as const,
        derivText: derivNode.toString(),
        f: (x: number) => {
          try {
            const v = Number(compiledF.evaluate({ x }));
            return Number.isFinite(v) ? v : NaN;
          } catch {
            return NaN;
          }
        },
        df: (x: number) => {
          try {
            const v = Number(compiledD.evaluate({ x }));
            return Number.isFinite(v) ? v : NaN;
          } catch {
            return NaN;
          }
        },
      };
    } catch (e) {
      return {
        ok: false as const,
        error: e instanceof Error ? e.message : "Invalid expression",
      };
    }
  }, [expr]);

  const stats = useMemo(() => {
    if (!parsed.ok) return null;
    const y0 = parsed.f(x0);
    const dy0 = parsed.df(x0);
    // Simpson / midpoint numerical integral from intA to intB
    const steps = 240;
    const lo = Math.min(intA, intB);
    const hi = Math.max(intA, intB);
    const dx = (hi - lo) / steps;
    let area = 0;
    for (let i = 0; i < steps; i++) {
      const xm = lo + (i + 0.5) * dx;
      const ym = parsed.f(xm);
      if (Number.isFinite(ym)) area += ym * dx;
    }
    if (intB < intA) area = -area;
    return { y0, dy0, area };
  }, [parsed, x0, intA, intB]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = setupHiDpiCanvas(canvas, size.w, size.h);
    if (!ctx) return;

    const vp: Viewport = { xMin: -4.8, xMax: 4.8, yMin: -4.2, yMax: 4.8 };
    const m = createMetrics(size.w, size.h, vp);
    drawCoordinateGrid(ctx, m, vp, { xLabel: "x", yLabel: "y" });

    if (!parsed.ok) {
      drawTag(ctx, `Syntax error: ${parsed.error}`, m.plotLeft + 14, m.plotTop + 20, C3B.red);
      return;
    }

    // Integral shaded region
    if (showIntegral && Math.abs(intB - intA) > 0.02) {
      const lo = Math.min(intA, intB);
      const hi = Math.max(intA, intB);
      const steps = 160;
      const dx = (hi - lo) / steps;
      ctx.save();
      ctx.beginPath();
      ctx.rect(m.plotLeft, m.plotTop, m.plotW, m.plotH);
      ctx.clip();
      for (let i = 0; i < steps; i++) {
        const xl = lo + i * dx;
        const ym = parsed.f(xl + dx / 2);
        if (!Number.isFinite(ym) || Math.abs(ym) > 40) continue;
        const px = m.toX(xl);
        const pw = Math.max(1, m.toX(xl + dx) - px + 0.4);
        const py0 = m.toY(0);
        const py = m.toY(ym);
        ctx.fillStyle = ym >= 0 ? "rgba(131, 193, 103, 0.25)" : "rgba(252, 98, 85, 0.25)";
        ctx.fillRect(px, Math.min(py0, py), pw, Math.abs(py0 - py));
      }
      ctx.restore();
    }

    // Derivative curve
    if (showDeriv) {
      plotCurve(ctx, m, vp, parsed.df, { color: C3B.purple, lineWidth: 2.1, dashed: [5, 4] });
    }

    // Main curve f(x)
    plotCurve(ctx, m, vp, parsed.f, { color: C3B.blue, lineWidth: 3 });

    // Tangent line at x0
    if (showTangent && stats && Number.isFinite(stats.y0) && Number.isFinite(stats.dy0)) {
      plotCurve(ctx, m, vp, (x) => stats.y0 + stats.dy0 * (x - x0), {
        color: C3B.yellow,
        lineWidth: 2.3,
      });
      drawPoint(ctx, m.toX(x0), m.toY(stats.y0), { color: C3B.yellow, radius: 6 });
    }

    drawTag(ctx, `f(x) = ${expr}`, m.plotLeft + 12, m.plotTop + 18, C3B.blue);
    if (showDeriv) {
      drawTag(ctx, `f'(x) = ${parsed.derivText}`, m.plotLeft + 12, m.plotTop + 44, C3B.purple);
    }
  }, [parsed, size, expr, x0, intA, intB, showDeriv, showTangent, showIntegral, stats]);

  return (
    <div className="surface rounded-xl p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-[var(--text-primary)] flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[var(--math-blue)]" />
            3Blue1Brown Calculus Graph Sandbox
          </h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Type any expression in x to inspect its curve, symbolic derivative, live tangent line, and signed area.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-md bg-[var(--accent-soft)] text-[var(--accent)] font-medium"
        >
          {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          {playing ? "Pause Sweep" : "Sweep Tangent"}
        </button>
      </div>

      {/* Expression Input + Presets */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center flex-1 min-w-[220px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 focus-within:border-[var(--accent)]">
            <span className="font-data text-xs text-[var(--math-blue)] mr-2 select-none whitespace-nowrap shrink-0">f(x) =</span>
            <input
              value={expr}
              onChange={(e) => setExpr(e.target.value)}
              placeholder="e.g. sin(x) + 0.35*x^2"
              className="w-full bg-transparent font-data text-sm text-[var(--text-primary)] focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-2 text-xs">
            <label className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg subtle-surface cursor-pointer">
              <input type="checkbox" checked={showDeriv} onChange={(e) => setShowDeriv(e.target.checked)} className="accent-[var(--math-purple)]" />
              <span className="text-[var(--math-purple)]">f&apos;(x)</span>
            </label>
            <label className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg subtle-surface cursor-pointer">
              <input type="checkbox" checked={showTangent} onChange={(e) => setShowTangent(e.target.checked)} className="accent-[var(--math-yellow)]" />
              <span className="text-[var(--math-yellow)]">Tangent</span>
            </label>
            <label className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg subtle-surface cursor-pointer">
              <input type="checkbox" checked={showIntegral} onChange={(e) => setShowIntegral(e.target.checked)} className="accent-[var(--math-green)]" />
              <span className="text-[var(--math-green)]">Integral</span>
            </label>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 text-xs">
          {PRESETS.map((p) => (
            <button
              key={p.expr}
              type="button"
              onClick={() => setExpr(p.expr)}
              className={`px-2.5 py-1 rounded-md border font-data transition ${
                expr === p.expr
                  ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                  : "border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Canvas */}
      <div ref={containerRef} className="w-full rounded-lg overflow-hidden border border-[var(--border-subtle)] bg-[#0B0F17]">
        <canvas ref={canvasRef} style={{ width: size.w, height: size.h, display: "block" }} />
      </div>

      {/* Sliders & Live Readouts */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-data">
        <label className="subtle-surface rounded-lg p-3 flex flex-col gap-1.5">
          <div className="flex justify-between">
            <span className="text-[var(--math-yellow)]">Tangent x₀ = {x0.toFixed(2)}</span>
            <span className="text-[var(--text-primary)]">
              f&apos;(x₀) = {stats && Number.isFinite(stats.dy0) ? stats.dy0.toFixed(3) : "—"}
            </span>
          </div>
          <input
            type="range"
            min={-4}
            max={4}
            step={0.05}
            value={x0}
            onChange={(e) => {
              setPlaying(false);
              setX0(parseFloat(e.target.value));
            }}
            className="math-slider"
          />
        </label>

        <label className="subtle-surface rounded-lg p-3 flex flex-col gap-1.5">
          <div className="flex justify-between">
            <span className="text-[var(--math-green)]">Lower Bound a = {intA.toFixed(2)}</span>
            <span className="text-[var(--text-muted)]">∫ start</span>
          </div>
          <input
            type="range"
            min={-4}
            max={4}
            step={0.1}
            value={intA}
            onChange={(e) => setIntA(parseFloat(e.target.value))}
            className="math-slider"
          />
        </label>

        <label className="subtle-surface rounded-lg p-3 flex flex-col gap-1.5">
          <div className="flex justify-between">
            <span className="text-[var(--math-green)]">Upper Bound b = {intB.toFixed(2)}</span>
            <span className="text-[var(--math-green)] font-semibold">
              Area = {stats ? stats.area.toFixed(3) : "—"}
            </span>
          </div>
          <input
            type="range"
            min={-4}
            max={4}
            step={0.1}
            value={intB}
            onChange={(e) => setIntB(parseFloat(e.target.value))}
            className="math-slider"
          />
        </label>
      </div>
    </div>
  );
}
