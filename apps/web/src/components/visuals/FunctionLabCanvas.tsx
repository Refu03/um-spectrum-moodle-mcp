"use client";

import React, { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import type { VisualizerKind } from "@/lib/curriculum/types";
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
    | "function-domain-piecewise"
    | "trig-unit-circle"
    | "function-transformations"
    | "exponential-euler-e"
    | "inverse-reflection";
}

export function FunctionLabCanvas({ kind }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [playing, setPlaying] = useState(true);
  const [size, setSize] = useState({ w: 720, h: 380 });

  // Shared animation phase
  const [t, setT] = useState(0.35);

  // Mode-specific controls
  const [preset, setPreset] = useState("sqrt");
  const [paramA, setParamA] = useState(1.2);
  const [paramB, setParamB] = useState(1.0);
  const [paramH, setParamH] = useState(1.0);
  const [paramK, setParamK] = useState(0.5);
  const [expBase, setExpBase] = useState(2.71828);
  const [invPreset, setInvPreset] = useState<"exp" | "cubic" | "quad">("exp");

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
      setT((prev) => (prev + dt * 0.22) % 1);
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

    if (kind === "function-domain-piecewise") {
      const vp: Viewport = { xMin: -5, xMax: 5, yMin: -3.5, yMax: 4.5 };
      const m = createMetrics(size.w, size.h, vp);
      drawCoordinateGrid(ctx, m, vp, { xLabel: "x", yLabel: "f(x)" });

      const scanX = vp.xMin + 0.5 + t * (vp.xMax - vp.xMin - 1);

      if (preset === "sqrt") {
        // f(x) = sqrt(9 - x^2) / 1.2 -> semicircle domain [-3, 3], range [0, 3]
        const fn = (x: number) => (Math.abs(x) <= 3 ? Math.sqrt(Math.max(0, 9 - x * x)) : NaN);
        // Domain bar on x-axis
        ctx.save();
        ctx.strokeStyle = C3B.green;
        ctx.lineWidth = 6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(m.toX(-3), m.toY(0));
        ctx.lineTo(m.toX(3), m.toY(0));
        ctx.stroke();
        // Range bar on y-axis
        ctx.strokeStyle = C3B.gold;
        ctx.beginPath();
        ctx.moveTo(m.toX(0), m.toY(0));
        ctx.lineTo(m.toX(0), m.toY(3));
        ctx.stroke();
        ctx.restore();

        plotCurve(ctx, m, vp, fn, { color: C3B.blue, lineWidth: 3 });
        drawDashedLine(ctx, m.toX(scanX), m.plotTop, m.toX(scanX), m.plotBottom, "rgba(247,224,67,0.35)");
        const yVal = fn(scanX);
        if (Number.isFinite(yVal)) {
          drawDashedLine(ctx, m.toX(scanX), m.toY(yVal), m.toX(0), m.toY(yVal), C3B.gold, 1.3);
          drawPoint(ctx, m.toX(scanX), m.toY(yVal), { color: C3B.yellow, radius: 5.5 });
          drawTag(ctx, `(${scanX.toFixed(2)}, ${yVal.toFixed(2)})`, Math.min(m.plotRight - 125, m.toX(scanX) + 10), m.toY(yVal) - 18, C3B.yellow);
        } else {
          drawTag(ctx, `x = ${scanX.toFixed(2)} outside domain [-3, 3]`, m.plotLeft + 12, m.plotTop + 18, C3B.red);
        }
        drawTag(ctx, "Domain: [-3, 3]", m.toX(-2.8), m.toY(-0.55), C3B.green);
        drawTag(ctx, "Range: [0, 3]", m.toX(0.2), m.toY(3.4), C3B.gold);
      } else if (preset === "piecewise") {
        // SIM1002 T1 Q5(a): F(x) = 4 - x^2 for x <= 1, x^2 + 2x for x > 1 (scaled slightly for view)
        const f1 = (x: number) => (x <= 1 ? 3 - 0.5 * x * x : NaN);
        const f2 = (x: number) => (x > 1 ? 0.4 * x * x + 0.6 * x : NaN);
        plotCurve(ctx, m, vp, f1, { color: C3B.blue, lineWidth: 3, xMax: 1 });
        plotCurve(ctx, m, vp, f2, { color: C3B.purple, lineWidth: 3, xMin: 1.001 });
        drawPoint(ctx, m.toX(1), m.toY(2.5), { color: C3B.blue, radius: 5.5 });
        drawPoint(ctx, m.toX(1), m.toY(1.0), { color: C3B.purple, radius: 5.5, hollow: true });
        drawDashedLine(ctx, m.toX(scanX), m.plotTop, m.toX(scanX), m.plotBottom, "rgba(247,224,67,0.3)");
        const yVal = scanX <= 1 ? 3 - 0.5 * scanX * scanX : 0.4 * scanX * scanX + 0.6 * scanX;
        drawPoint(ctx, m.toX(scanX), m.toY(yVal), { color: C3B.yellow, radius: 5 });
        drawTag(ctx, scanX <= 1 ? "Left branch (x ≤ 1)" : "Right branch (x > 1)", m.plotLeft + 14, m.plotTop + 18, scanX <= 1 ? C3B.blue : C3B.purple);
      } else {
        // Circle x^2 + y^2 = 9 (FAILS Vertical Line Test)
        const top = (x: number) => (Math.abs(x) <= 3 ? Math.sqrt(Math.max(0, 9 - x * x)) : NaN);
        const bot = (x: number) => (Math.abs(x) <= 3 ? -Math.sqrt(Math.max(0, 9 - x * x)) : NaN);
        plotCurve(ctx, m, vp, top, { color: C3B.red, lineWidth: 2.8 });
        plotCurve(ctx, m, vp, bot, { color: C3B.red, lineWidth: 2.8 });
        drawDashedLine(ctx, m.toX(scanX), m.plotTop, m.toX(scanX), m.plotBottom, C3B.yellow, 1.6);
        if (Math.abs(scanX) < 3) {
          const y = Math.sqrt(9 - scanX * scanX);
          drawPoint(ctx, m.toX(scanX), m.toY(y), { color: C3B.yellow, radius: 5.5 });
          drawPoint(ctx, m.toX(scanX), m.toY(-y), { color: C3B.yellow, radius: 5.5 });
          drawTag(ctx, "2 outputs! Fails Vertical Line Test", m.plotLeft + 12, m.plotTop + 18, C3B.red);
        } else {
          drawTag(ctx, "x² + y² = 9 is NOT a function of x", m.plotLeft + 12, m.plotTop + 18, C3B.red);
        }
      }
      return;
    }

    if (kind === "trig-unit-circle") {
      // Split layout: Left = Unit Circle, Right = Sine & Cosine Unrolling Wave
      ctx.fillStyle = C3B.bg;
      ctx.fillRect(0, 0, size.w, size.h);
      const theta = t * Math.PI * 2;
      const splitX = Math.min(size.w * 0.36, 250);
      const cx = splitX * 0.52;
      const cy = size.h * 0.52;
      const R = Math.min(splitX * 0.36, size.h * 0.34);

      // Unit Circle axes
      ctx.strokeStyle = C3B.axis;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(cx - R - 20, cy);
      ctx.lineTo(cx + R + 20, cy);
      ctx.moveTo(cx, cy - R - 20);
      ctx.lineTo(cx, cy + R + 20);
      ctx.stroke();

      // Circle
      ctx.strokeStyle = "rgba(88, 196, 221, 0.45)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.stroke();

      // Angle arc
      ctx.strokeStyle = C3B.gold;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 0.28, 0, -theta, true);
      ctx.stroke();

      const px = cx + R * Math.cos(theta);
      const py = cy - R * Math.sin(theta);

      // cos(theta) horizontal leg (purple)
      ctx.strokeStyle = C3B.purple;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(px, cy);
      ctx.stroke();

      // sin(theta) vertical leg (green)
      ctx.strokeStyle = C3B.green;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(px, cy);
      ctx.lineTo(px, py);
      ctx.stroke();

      // Radius vector
      ctx.strokeStyle = C3B.yellow;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(px, py);
      ctx.stroke();
      drawPoint(ctx, px, py, { color: C3B.yellow, radius: 5.5 });

      // Right Wave Plot
      const vp: Viewport = {
        xMin: 0,
        xMax: Math.PI * 2,
        yMin: -1.4,
        yMax: 1.4,
        padLeft: splitX + 24,
        padRight: 20,
        padTop: 26,
        padBottom: 34,
      };
      const m = createMetrics(size.w, size.h, vp);
      drawCoordinateGrid(ctx, m, vp, { xLabel: "θ", yLabel: "y", piTicks: true, clear: false });

      // Faint full waves
      plotCurve(ctx, m, vp, Math.sin, { color: "rgba(131, 193, 103, 0.22)", lineWidth: 1.8, glow: false });
      plotCurve(ctx, m, vp, Math.cos, { color: "rgba(179, 136, 217, 0.22)", lineWidth: 1.8, glow: false });

      // Animated traced waves up to theta
      plotCurve(ctx, m, vp, Math.sin, { color: C3B.green, lineWidth: 3, xMax: theta });
      plotCurve(ctx, m, vp, Math.cos, { color: C3B.purple, lineWidth: 2.4, xMax: theta });

      // Horizontal link from circle point to sine wave
      const waveX = m.toX(theta);
      const waveSinY = m.toY(Math.sin(theta));
      const waveCosY = m.toY(Math.cos(theta));
      drawDashedLine(ctx, px, py, waveX, waveSinY, "rgba(131, 193, 103, 0.55)", 1.4);
      drawPoint(ctx, waveX, waveSinY, { color: C3B.green, radius: 5 });
      drawPoint(ctx, waveX, waveCosY, { color: C3B.purple, radius: 4.5 });

      drawTag(ctx, `θ = ${(theta / Math.PI).toFixed(2)}π`, 12, 22, C3B.gold);
      drawTag(ctx, `sin θ = ${Math.sin(theta).toFixed(2)}`, m.plotLeft + 8, 22, C3B.green);
      drawTag(ctx, `cos θ = ${Math.cos(theta).toFixed(2)}`, m.plotLeft + 145, 22, C3B.purple);
      return;
    }

    if (kind === "function-transformations") {
      const vp: Viewport = { xMin: -6, xMax: 6, yMin: -4.5, yMax: 5.5 };
      const m = createMetrics(size.w, size.h, vp);
      drawCoordinateGrid(ctx, m, vp, { xLabel: "x", yLabel: "y" });

      const baseFn = (x: number) => Math.sin(x);
      const transFn = (x: number) => paramA * baseFn(paramB * (x - paramH)) + paramK;

      plotCurve(ctx, m, vp, baseFn, {
        color: "rgba(176, 194, 218, 0.42)",
        lineWidth: 2,
        dashed: [6, 5],
        glow: false,
      });
      plotCurve(ctx, m, vp, transFn, { color: C3B.blue, lineWidth: 3 });

      // Anchor point movement (0, 0) -> (h, k)
      drawPoint(ctx, m.toX(0), m.toY(0), { color: C3B.muted, radius: 4.5 });
      drawDashedLine(ctx, m.toX(0), m.toY(0), m.toX(paramH), m.toY(paramK), C3B.yellow, 1.5);
      drawPoint(ctx, m.toX(paramH), m.toY(paramK), { color: C3B.yellow, radius: 5.5 });

      drawTag(ctx, "Base: sin(x)", m.plotLeft + 12, m.plotTop + 18, C3B.muted);
      drawTag(
        ctx,
        `y = ${paramA.toFixed(1)}·sin(${paramB.toFixed(1)}(x - ${paramH.toFixed(1)})) + ${paramK.toFixed(1)}`,
        m.plotLeft + 12,
        m.plotTop + 46,
        C3B.blue,
      );
      return;
    }

    if (kind === "exponential-euler-e") {
      const vp: Viewport = { xMin: -2.8, xMax: 3.2, yMin: -0.8, yMax: 6.5 };
      const m = createMetrics(size.w, size.h, vp);
      drawCoordinateGrid(ctx, m, vp, { xLabel: "x", yLabel: "y" });

      // Ghost curves for 2^x and 3^x
      plotCurve(ctx, m, vp, (x) => Math.pow(2, x), { color: "rgba(131,193,103,0.35)", lineWidth: 1.8, dashed: [4, 4], glow: false });
      plotCurve(ctx, m, vp, (x) => Math.pow(3, x), { color: "rgba(179,136,217,0.35)", lineWidth: 1.8, dashed: [4, 4], glow: false });

      const a = playing ? 1.5 + 2.0 * (0.5 - 0.5 * Math.cos(t * Math.PI * 2)) : expBase;
      const fn = (x: number) => Math.pow(a, x);
      const slopeAt0 = Math.log(a);
      const isEuler = Math.abs(a - Math.E) < 0.05;

      plotCurve(ctx, m, vp, fn, { color: isEuler ? C3B.green : C3B.blue, lineWidth: 3 });

      // Reference slope = 1 line y = x + 1
      plotCurve(ctx, m, vp, (x) => x + 1, { color: "rgba(131,193,103,0.45)", lineWidth: 1.5, dashed: [6, 4], glow: false });

      // Actual tangent line at (0, 1): y = 1 + ln(a)*x
      plotCurve(ctx, m, vp, (x) => 1 + slopeAt0 * x, { color: C3B.yellow, lineWidth: 2.3 });
      drawPoint(ctx, m.toX(0), m.toY(1), { color: C3B.yellow, radius: 5.5 });

      drawTag(ctx, `Base a = ${a.toFixed(4)}`, m.plotLeft + 12, m.plotTop + 18, isEuler ? C3B.green : C3B.blue);
      drawTag(
        ctx,
        `Slope at (0,1) = ln(a) = ${slopeAt0.toFixed(4)}${isEuler ? "  ≈ 1 (Euler's e!)" : ""}`,
        m.plotLeft + 12,
        m.plotTop + 46,
        isEuler ? C3B.green : C3B.yellow,
      );
      return;
    }

    if (kind === "inverse-reflection") {
      const vp: Viewport = { xMin: -3.5, xMax: 5.5, yMin: -3.5, yMax: 5.5 };
      const m = createMetrics(size.w, size.h, vp);
      drawCoordinateGrid(ctx, m, vp, { xLabel: "x", yLabel: "y" });

      // Mirror diagonal y = x
      plotCurve(ctx, m, vp, (x) => x, { color: "rgba(240,172,95,0.55)", lineWidth: 1.7, dashed: [6, 5], glow: false });

      let f: (x: number) => number;
      let fInv: (x: number) => number;
      let labelF = "";
      let labelInv = "";
      let aVal = 0;

      if (invPreset === "exp") {
        f = (x) => Math.exp(x);
        fInv = (x) => (x > 0.01 ? Math.log(x) : NaN);
        labelF = "f(x) = eˣ";
        labelInv = "f⁻¹(x) = ln(x)";
        aVal = -1.2 + t * 2.6;
      } else if (invPreset === "cubic") {
        f = (x) => 0.25 * x * x * x;
        fInv = (x) => Math.cbrt(4 * x);
        labelF = "f(x) = ¼x³";
        labelInv = "f⁻¹(x) = ∛(4x)";
        aVal = -2.2 + t * 4.4;
      } else {
        f = (x) => (x >= 0 ? x * x : NaN);
        fInv = (x) => (x >= 0 ? Math.sqrt(x) : NaN);
        labelF = "f(x) = x² (x ≥ 0)";
        labelInv = "f⁻¹(x) = √x";
        aVal = 0.2 + t * 2.0;
      }

      plotCurve(ctx, m, vp, f, { color: C3B.blue, lineWidth: 3 });
      plotCurve(ctx, m, vp, fInv, { color: C3B.green, lineWidth: 3 });

      const bVal = f(aVal);
      if (Number.isFinite(bVal)) {
        drawDashedLine(ctx, m.toX(aVal), m.toY(bVal), m.toX(bVal), m.toY(aVal), C3B.yellow, 1.5);
        drawPoint(ctx, m.toX(aVal), m.toY(bVal), { color: C3B.blue, radius: 5.5 });
        drawPoint(ctx, m.toX(bVal), m.toY(aVal), { color: C3B.green, radius: 5.5 });
        drawTag(ctx, `(${aVal.toFixed(1)}, ${bVal.toFixed(1)})`, m.toX(aVal) + 8, m.toY(bVal) - 16, C3B.blue);
        drawTag(ctx, `(${bVal.toFixed(1)}, ${aVal.toFixed(1)})`, m.toX(bVal) + 8, m.toY(aVal) + 18, C3B.green);
      }
      drawTag(ctx, labelF, m.plotLeft + 12, m.plotTop + 18, C3B.blue);
      drawTag(ctx, labelInv, m.plotLeft + 12, m.plotTop + 46, C3B.green);
      drawTag(ctx, "Mirror y = x", m.plotRight - 108, m.plotTop + 18, C3B.gold);
    }
  }, [kind, size, t, preset, paramA, paramB, paramH, paramK, expBase, invPreset, playing]);

  return (
    <div className="space-y-3">
      <div ref={containerRef} className="w-full rounded-lg overflow-hidden border border-[var(--border-subtle)] bg-[#0B0F17]">
        <canvas ref={canvasRef} style={{ width: size.w, height: size.h, display: "block" }} />
      </div>

      {/* Controls Bar */}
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
              setT(0.25);
              setParamA(1.2);
              setParamB(1.0);
              setParamH(1.0);
              setParamK(0.5);
              setExpBase(Math.E);
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md subtle-surface text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>

          {kind === "function-domain-piecewise" && (
            <div className="flex items-center gap-1.5 ml-1">
              {[
                { id: "sqrt", label: "√(9 - x²)" },
                { id: "piecewise", label: "Piecewise Jump" },
                { id: "circle", label: "x² + y² = 9 (Not a Function)" },
              ].map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPreset(p.id)}
                  className={`px-2.5 py-1 rounded-md border transition ${
                    preset === p.id
                      ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                      : "border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          )}

          {kind === "inverse-reflection" && (
            <div className="flex items-center gap-1.5 ml-1">
              {(
                [
                  { id: "exp", label: "eˣ ↔ ln(x)" },
                  { id: "cubic", label: "¼x³ ↔ ∛(4x)" },
                  { id: "quad", label: "x² (x≥0) ↔ √x" },
                ] as const
              ).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setInvPreset(p.id)}
                  className={`px-2.5 py-1 rounded-md border transition ${
                    invPreset === p.id
                      ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                      : "border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {kind === "exponential-euler-e" && (
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 font-data text-[var(--text-secondary)]">
              <span>a = {expBase.toFixed(3)}</span>
              <input
                type="range"
                min={1.2}
                max={4.0}
                step={0.01}
                value={expBase}
                onChange={(e) => {
                  setPlaying(false);
                  setExpBase(parseFloat(e.target.value));
                }}
                className="math-slider w-32"
              />
            </label>
            <button
              type="button"
              onClick={() => {
                setPlaying(false);
                setExpBase(Math.E);
              }}
              className="px-2.5 py-1 rounded-md border border-[var(--math-green)] text-[var(--math-green)] font-data"
            >
              Snap to e
            </button>
          </div>
        )}
      </div>

      {kind === "function-transformations" && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1 text-xs font-data text-[var(--text-secondary)]">
          <label className="flex flex-col gap-1">
            <span>Vertical Stretch a = {paramA.toFixed(1)}</span>
            <input type="range" min={-2.5} max={2.5} step={0.1} value={paramA} onChange={(e) => setParamA(parseFloat(e.target.value))} className="math-slider" />
          </label>
          <label className="flex flex-col gap-1">
            <span>Horizontal Scale b = {paramB.toFixed(1)}</span>
            <input type="range" min={0.4} max={3.0} step={0.1} value={paramB} onChange={(e) => setParamB(parseFloat(e.target.value))} className="math-slider" />
          </label>
          <label className="flex flex-col gap-1">
            <span>Shift Right h = {paramH.toFixed(1)}</span>
            <input type="range" min={-3} max={3} step={0.1} value={paramH} onChange={(e) => setParamH(parseFloat(e.target.value))} className="math-slider" />
          </label>
          <label className="flex flex-col gap-1">
            <span>Shift Up k = {paramK.toFixed(1)}</span>
            <input type="range" min={-2.5} max={2.5} step={0.1} value={paramK} onChange={(e) => setParamK(parseFloat(e.target.value))} className="math-slider" />
          </label>
        </div>
      )}
    </div>
  );
}
