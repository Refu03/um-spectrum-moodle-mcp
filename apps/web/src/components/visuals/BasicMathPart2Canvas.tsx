"use client";

import React, { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import {
  C3B,
  createMetrics,
  drawCoordinateGrid,
  drawDashedLine,
  drawPoint,
  drawTag,
  plotCurve,
  setupHiDpiCanvas,
} from "./canvasTheme";

export type BasicMathPart2Kind =
  | "bm-linear-systems-rref"
  | "bm-matrix-transform-2d"
  | "bm-determinant-cramer"
  | "bm-linear-independence"
  | "bm-eigen-diagonalization";

function drawVec(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  width = 2.6,
  glow = true,
) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 2) return;
  const ux = dx / len;
  const uy = dy / len;
  const head = Math.min(11, len * 0.35);

  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  if (glow) {
    ctx.shadowColor = color;
    ctx.shadowBlur = 10;
  }
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2 - ux * head * 0.65, y2 - uy * head * 0.65);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - ux * head - uy * head * 0.45, y2 - uy * head + ux * head * 0.45);
  ctx.lineTo(x2 - ux * head + uy * head * 0.45, y2 - uy * head - ux * head * 0.45);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// ============================================================================
// 1. 2D LINEAR SYSTEMS & LIVE RREF PIVOT EXPLORER
// ============================================================================
type SysPreset = "unique" | "infinite" | "inconsistent";

function LinearSystemsRrefCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(640);
  const [preset, setPreset] = useState<SysPreset>("unique");
  const [b2, setB2] = useState(4);

  const sys =
    preset === "unique"
      ? { a1: 1, b1: 1, c1: 3, a2: 2, b2: -1, c2: b2 }
      : preset === "infinite"
        ? { a1: 1, b1: -1, c1: 1, a2: 2, b2: -2, c2: 2 }
        : { a1: 1, b1: -1, c1: 1, a2: 2, b2: -2, c2: 5 };

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const w = Math.floor(entries[0].contentRect.width);
      if (w > 220) setWidth(w);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const h = 310;
    const ctx = setupHiDpiCanvas(canvas, width, h);
    if (!ctx) return;

    const plotW = Math.max(260, width * 0.56);
    const vp = { xMin: -4, xMax: 6, yMin: -4, yMax: 6, padRight: width - plotW };
    const m = createMetrics(width, h, vp);
    drawCoordinateGrid(ctx, m, vp, { xLabel: "x", yLabel: "y" });

    // Line 1: a1 x + b1 y = c1
    plotCurve(ctx, m, vp, (x) => (sys.c1 - sys.a1 * x) / sys.b1, { color: C3B.blue, lineWidth: 2.6 });
    // Line 2: a2 x + b2 y = c2
    plotCurve(ctx, m, vp, (x) => (sys.c2 - sys.a2 * x) / sys.b2, {
      color: C3B.green,
      lineWidth: 2.6,
      dashed: preset === "infinite" ? [8, 6] : undefined,
    });

    const det = sys.a1 * sys.b2 - sys.a2 * sys.b1;
    if (Math.abs(det) > 1e-6) {
      const sx = (sys.c1 * sys.b2 - sys.c2 * sys.b1) / det;
      const sy = (sys.a1 * sys.c2 - sys.a2 * sys.c1) / det;
      drawPoint(ctx, m.toX(sx), m.toY(sy), { color: C3B.yellow, radius: 6.5 });
      drawTag(ctx, `(${sx.toFixed(2)}, ${sy.toFixed(2)})`, m.toX(sx) + 10, m.toY(sy) - 10, C3B.yellow, "left");
    }

    // Right panel: Augmented Matrix -> RREF
    const rx = plotW + 18;
    const rw = width - rx - 14;
    if (rw > 150) {
      ctx.fillStyle = C3B.white;
      ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = "left";
      ctx.fillText("Augmented Matrix [A | b]", rx, 34);

      ctx.font = '600 12.5px "JetBrains Mono", monospace';
      ctx.fillStyle = C3B.blue;
      ctx.fillText(`[ ${sys.a1.toString().padStart(2)}  ${sys.b1.toString().padStart(2)} | ${sys.c1.toString().padStart(2)} ]`, rx + 4, 62);
      ctx.fillStyle = C3B.green;
      ctx.fillText(`[ ${sys.a2.toString().padStart(2)}  ${sys.b2.toString().padStart(2)} | ${sys.c2.toString().padStart(2)} ]`, rx + 4, 84);

      ctx.fillStyle = C3B.gold;
      ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
      ctx.fillText("↓  RREF (Gauss–Jordan)", rx, 120);

      ctx.font = '600 12.5px "JetBrains Mono", monospace';
      if (Math.abs(det) > 1e-6) {
        const sx = (sys.c1 * sys.b2 - sys.c2 * sys.b1) / det;
        const sy = (sys.a1 * sys.c2 - sys.a2 * sys.c1) / det;
        ctx.fillStyle = C3B.yellow;
        ctx.fillText(`[  1   0 | ${sx.toFixed(2)} ]`, rx + 4, 150);
        ctx.fillText(`[  0   1 | ${sy.toFixed(2)} ]`, rx + 4, 174);
        drawTag(ctx, "2 Pivots ⇒ UNIQUE", rx, 224, C3B.green, "left");
      } else if (preset === "infinite") {
        ctx.fillStyle = C3B.blue;
        ctx.fillText(`[  1  -1 |  1 ]`, rx + 4, 150);
        ctx.fillStyle = C3B.teal;
        ctx.fillText(`[  0   0 |  0 ]`, rx + 4, 174);
        drawTag(ctx, "Free y=t ⇒ ∞ SOLS", rx, 224, C3B.blue, "left");
        ctx.fillStyle = C3B.axisLabel;
        ctx.font = '11px "JetBrains Mono", monospace';
        ctx.fillText("x = 1 + t, y = t", rx, 256);
      } else {
        ctx.fillStyle = C3B.blue;
        ctx.fillText(`[  1  -1 |  1 ]`, rx + 4, 150);
        ctx.fillStyle = C3B.red;
        ctx.fillText(`[  0   0 |  3 ] ← 0=3!`, rx + 4, 174);
        drawTag(ctx, "0 = 3 ⇒ INCONSISTENT", rx, 224, C3B.red, "left");
      }
    }
  }, [width, preset, b2, sys.a1, sys.a2, sys.b1, sys.b2, sys.c1, sys.c2]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap gap-1.5 font-data">
          {([
            ["unique", "Unique Solution"],
            ["infinite", "Infinitely Many (y = t)"],
            ["inconsistent", "Inconsistent (Parallel)"],
          ] as const).map(([k, lbl]) => (
            <button
              key={k}
              type="button"
              onClick={() => setPreset(k)}
              className={`px-2.5 py-1 rounded-md border ${
                preset === k
                  ? "border-[var(--math-green)] bg-[rgba(131,193,103,0.16)] text-[var(--math-green)]"
                  : "border-[var(--border-subtle)] text-[var(--text-secondary)]"
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>
        {preset === "unique" && (
          <label className="flex items-center gap-2 font-data text-[var(--text-secondary)]">
            <span>RHS c₂ = {b2}</span>
            <input type="range" min={-3} max={6} step={1} value={b2} onChange={(e) => setB2(Number(e.target.value))} />
          </label>
        )}
      </div>

      <div ref={wrapRef} className="w-full rounded-xl overflow-hidden border border-[var(--border-subtle)]">
        <canvas ref={canvasRef} style={{ width: "100%", height: 310, display: "block" }} />
      </div>
    </div>
  );
}

// ============================================================================
// 2. 3BLUE1BROWN 2D LINEAR TRANSFORMATION & INVERSE GRID WARPER
// ============================================================================
function MatrixTransform2DCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(640);
  const [mat, setMat] = useState({ a: 1, b: 1, c: 0, d: 1 });
  const [tVal, setTVal] = useState(1.0);
  const [showInverse, setShowInverse] = useState(false);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const w = Math.floor(entries[0].contentRect.width);
      if (w > 220) setWidth(w);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const det = mat.a * mat.d - mat.b * mat.c;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const h = 330;
    const ctx = setupHiDpiCanvas(canvas, width, h);
    if (!ctx) return;

    const bound = 3.5;
    const aspect = (width - 62) / (h - 54);
    const vp = { xMin: -bound * aspect, xMax: bound * aspect, yMin: -bound, yMax: bound };
    const m = createMetrics(width, h, vp);
    drawCoordinateGrid(ctx, m, vp, { xLabel: "x", yLabel: "y" });

    // Effective target matrix (A or A^-1)
    let ta = mat.a, tb = mat.b, tc = mat.c, td = mat.d;
    if (showInverse && Math.abs(det) > 1e-5) {
      ta = mat.d / det;
      tb = -mat.b / det;
      tc = -mat.c / det;
      td = mat.a / det;
    }

    // Interpolate I -> target
    const ma = 1 + (ta - 1) * tVal;
    const mb = tb * tVal;
    const mc = tc * tVal;
    const md = 1 + (td - 1) * tVal;
    const tx = (x: number, y: number) => ma * x + mb * y;
    const ty = (x: number, y: number) => mc * x + md * y;

    // Draw warped cyan grid lines
    ctx.save();
    ctx.beginPath();
    ctx.rect(m.plotLeft, m.plotTop, m.plotW, m.plotH);
    ctx.clip();

    ctx.strokeStyle = showInverse ? "rgba(179, 136, 217, 0.45)" : "rgba(88, 196, 221, 0.42)";
    ctx.lineWidth = 1.25;
    for (let k = -6; k <= 6; k++) {
      ctx.beginPath();
      ctx.moveTo(m.toX(tx(k, -6)), m.toY(ty(k, -6)));
      ctx.lineTo(m.toX(tx(k, 6)), m.toY(ty(k, 6)));
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(m.toX(tx(-6, k)), m.toY(ty(-6, k)));
      ctx.lineTo(m.toX(tx(6, k)), m.toY(ty(6, k)));
      ctx.stroke();
    }

    // Unit square image shaded
    ctx.fillStyle = Math.abs(ma * md - mb * mc) < 0.05 ? "rgba(252,98,85,0.28)" : "rgba(247,224,67,0.17)";
    ctx.beginPath();
    ctx.moveTo(m.toX(0), m.toY(0));
    ctx.lineTo(m.toX(ma), m.toY(mc));
    ctx.lineTo(m.toX(ma + mb), m.toY(mc + md));
    ctx.lineTo(m.toX(mb), m.toY(md));
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Basis vectors î and ĵ
    drawVec(ctx, m.toX(0), m.toY(0), m.toX(ma), m.toY(mc), C3B.green, 3);
    drawVec(ctx, m.toX(0), m.toY(0), m.toX(mb), m.toY(md), C3B.red, 3);
    drawTag(ctx, `î→(${ma.toFixed(1)},${mc.toFixed(1)})`, m.toX(ma) + 8, m.toY(mc) - 10, C3B.green, "left");
    drawTag(ctx, `ĵ→(${mb.toFixed(1)},${md.toFixed(1)})`, m.toX(mb) + 8, m.toY(md) - 10, C3B.red, "left");

    const curDet = ma * md - mb * mc;
    drawTag(
      ctx,
      Math.abs(det) < 1e-5
        ? "det(A) = 0 ⇒ SINGULAR (Plane Collapsed — No A⁻¹!)"
        : `${showInverse ? "Showing A⁻¹" : "Showing A"} | det = ${curDet.toFixed(2)}`,
      width - 16,
      26,
      Math.abs(det) < 1e-5 ? C3B.red : C3B.yellow,
      "right",
    );
  }, [width, mat, tVal, showInverse, det]);

  const presets = [
    { name: "Shear [E3]", m: { a: 1, b: 1, c: 0, d: 1 } },
    { name: "Swap [E1]", m: { a: 0, b: 1, c: 1, d: 0 } },
    { name: "Rotate 45°", m: { a: 0.71, b: -0.71, c: 0.71, d: 0.71 } },
    { name: "Stretch", m: { a: 2, b: 0.5, c: 0, d: 1.5 } },
    { name: "Singular (det=0)", m: { a: 2, b: 1, c: 1, d: 0.5 } },
  ];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-data">
        <div className="flex flex-wrap gap-1.5">
          {presets.map((p) => (
            <button
              key={p.name}
              type="button"
              onClick={() => { setMat(p.m); setShowInverse(false); setTVal(1); }}
              className="px-2.5 py-1 rounded border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--math-blue)] hover:text-[var(--math-blue)] transition"
            >
              {p.name}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={Math.abs(det) < 1e-5}
            onClick={() => setShowInverse((v) => !v)}
            className={`px-2.5 py-1 rounded border transition ${
              Math.abs(det) < 1e-5
                ? "opacity-40 cursor-not-allowed border-[var(--border-subtle)]"
                : showInverse
                  ? "border-[var(--math-purple)] bg-[rgba(179,136,217,0.18)] text-[var(--math-purple)]"
                  : "border-[var(--math-gold)] text-[var(--math-gold)]"
            }`}
          >
            {showInverse ? "Back to A" : "Apply A⁻¹"}
          </button>
          <label className="flex items-center gap-1.5 text-[var(--text-secondary)]">
            <span>t={tVal.toFixed(2)}</span>
            <input type="range" min={0} max={1} step={0.02} value={tVal} onChange={(e) => setTVal(Number(e.target.value))} />
          </label>
        </div>
      </div>

      <div ref={wrapRef} className="w-full rounded-xl overflow-hidden border border-[var(--border-subtle)]">
        <canvas ref={canvasRef} style={{ width: "100%", height: 330, display: "block" }} />
      </div>
    </div>
  );
}

// ============================================================================
// 3. SIGNED AREA DETERMINANT & CRAMER'S RULE PARALLELOGRAM LAB
// ============================================================================
function DeterminantCramerCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(640);
  const [tab, setTab] = useState<"det" | "cramer">("det");
  const [a1x, setA1x] = useState(2.2);
  const [a1y, setA1y] = useState(0.6);
  const [a2x, setA2x] = useState(0.8);
  const [a2y, setA2y] = useState(2.0);
  const [bx, setBx] = useState(3.2);
  const [by, setBy] = useState(2.4);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const w = Math.floor(entries[0].contentRect.width);
      if (w > 220) setWidth(w);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const h = 320;
    const ctx = setupHiDpiCanvas(canvas, width, h);
    if (!ctx) return;

    const vp = { xMin: -2.5, xMax: 5.5, yMin: -2.0, yMax: 4.5 };
    const m = createMetrics(width, h, vp);
    drawCoordinateGrid(ctx, m, vp, { xLabel: "x", yLabel: "y" });

    const detA = a1x * a2y - a2x * a1y;
    const detA1 = bx * a2y - a2x * by;
    const detA2 = a1x * by - bx * a1y;

    // Draw base parallelogram Area(a1, a2)
    ctx.save();
    ctx.fillStyle = detA >= 0 ? "rgba(88, 196, 221, 0.22)" : "rgba(252, 98, 85, 0.25)";
    ctx.strokeStyle = detA >= 0 ? C3B.blue : C3B.red;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(m.toX(0), m.toY(0));
    ctx.lineTo(m.toX(a1x), m.toY(a1y));
    ctx.lineTo(m.toX(a1x + a2x), m.toY(a1y + a2y));
    ctx.lineTo(m.toX(a2x), m.toY(a2y));
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (tab === "cramer") {
      // Overlay Area(b, a2) = det(A1) in gold!
      ctx.fillStyle = "rgba(247, 224, 67, 0.18)";
      ctx.strokeStyle = C3B.yellow;
      ctx.setLineDash([6, 4]);
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(m.toX(0), m.toY(0));
      ctx.lineTo(m.toX(bx), m.toY(by));
      ctx.lineTo(m.toX(bx + a2x), m.toY(by + a2y));
      ctx.lineTo(m.toX(a2x), m.toY(a2y));
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();

    drawVec(ctx, m.toX(0), m.toY(0), m.toX(a1x), m.toY(a1y), C3B.green, 2.8);
    drawVec(ctx, m.toX(0), m.toY(0), m.toX(a2x), m.toY(a2y), C3B.blue, 2.8);
    drawTag(ctx, "a₁", m.toX(a1x) + 8, m.toY(a1y), C3B.green, "left");
    drawTag(ctx, "a₂", m.toX(a2x) - 8, m.toY(a2y), C3B.blue, "right");

    if (tab === "cramer") {
      drawVec(ctx, m.toX(0), m.toY(0), m.toX(bx), m.toY(by), C3B.yellow, 3);
      drawTag(ctx, "b", m.toX(bx) + 8, m.toY(by), C3B.yellow, "left");
      if (Math.abs(detA) > 0.05) {
        drawTag(
          ctx,
          `x₁ = det(A₁)/det(A) = ${detA1.toFixed(2)}/${detA.toFixed(2)} = ${(detA1 / detA).toFixed(2)} | x₂ = ${(detA2 / detA).toFixed(2)}`,
          width - 14,
          26,
          C3B.yellow,
          "right",
        );
      } else {
        drawTag(ctx, "det(A) = 0 ⇒ Cramer's Rule Fails!", width - 14, 26, C3B.red, "right");
      }
    } else {
      drawTag(
        ctx,
        `det(A) = ${detA.toFixed(2)} (${detA > 0.05 ? "CCW +" : detA < -0.05 ? "CW − Flip!" : "ZERO AREA"})`,
        width - 14,
        26,
        detA >= 0 ? C3B.blue : C3B.red,
        "right",
      );
    }
  }, [width, tab, a1x, a1y, a2x, a2y, bx, by]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-data">
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => setTab("det")}
            className={`px-3 py-1 rounded border ${tab === "det" ? "border-[var(--math-blue)] text-[var(--math-blue)] bg-[rgba(88,196,221,0.14)]" : "border-[var(--border-subtle)] text-[var(--text-secondary)]"}`}
          >
            Signed Area det(A)
          </button>
          <button
            type="button"
            onClick={() => setTab("cramer")}
            className={`px-3 py-1 rounded border ${tab === "cramer" ? "border-[var(--math-yellow)] text-[var(--math-yellow)] bg-[rgba(247,224,67,0.14)]" : "border-[var(--border-subtle)] text-[var(--text-secondary)]"}`}
          >
            Cramer&apos;s Rule Proof
          </button>
        </div>
        {tab === "det" ? (
          <div className="flex flex-wrap gap-3 text-[var(--text-secondary)]">
            <label className="flex items-center gap-1">a₂x={a2x.toFixed(1)}<input type="range" min={-2} max={3.5} step={0.2} value={a2x} onChange={(e) => setA2x(Number(e.target.value))} /></label>
            <label className="flex items-center gap-1">a₂y={a2y.toFixed(1)}<input type="range" min={-1.5} max={3.5} step={0.2} value={a2y} onChange={(e) => setA2y(Number(e.target.value))} /></label>
          </div>
        ) : (
          <div className="flex flex-wrap gap-3 text-[var(--text-secondary)]">
            <label className="flex items-center gap-1">bₓ={bx.toFixed(1)}<input type="range" min={-1} max={4.5} step={0.2} value={bx} onChange={(e) => setBx(Number(e.target.value))} /></label>
            <label className="flex items-center gap-1">bᵧ={by.toFixed(1)}<input type="range" min={-1} max={4} step={0.2} value={by} onChange={(e) => setBy(Number(e.target.value))} /></label>
          </div>
        )}
      </div>

      <div ref={wrapRef} className="w-full rounded-xl overflow-hidden border border-[var(--border-subtle)]">
        <canvas ref={canvasRef} style={{ width: "100%", height: 320, display: "block" }} />
      </div>
    </div>
  );
}

// ============================================================================
// 4. LINEAR COMBINATIONS, SPAN & LINEAR INDEPENDENCE
// ============================================================================
function LinearIndependenceCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(640);
  const [dependent, setDependent] = useState(false);
  const [c1, setC1] = useState(1.5);
  const [c2, setC2] = useState(1.0);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const w = Math.floor(entries[0].contentRect.width);
      if (w > 220) setWidth(w);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const h = 310;
    const ctx = setupHiDpiCanvas(canvas, width, h);
    if (!ctx) return;

    const vp = { xMin: -5, xMax: 6, yMin: -4, yMax: 5 };
    const m = createMetrics(width, h, vp);
    drawCoordinateGrid(ctx, m, vp, { xLabel: "x", yLabel: "y" });

    const u1 = { x: 1.5, y: 0.75 };
    const u2 = dependent ? { x: 3.0, y: 1.5 } : { x: -0.5, y: 1.8 };

    // Span visualization
    if (dependent) {
      plotCurve(ctx, m, vp, (x) => 0.5 * x, { color: "rgba(252,98,85,0.45)", lineWidth: 6, glow: true });
    } else {
      ctx.save();
      ctx.fillStyle = "rgba(88, 196, 221, 0.06)";
      ctx.fillRect(m.plotLeft, m.plotTop, m.plotW, m.plotH);
      ctx.restore();
    }

    const v1 = { x: c1 * u1.x, y: c1 * u1.y };
    const w = { x: v1.x + c2 * u2.x, y: v1.y + c2 * u2.y };

    // Base vectors u1, u2
    drawVec(ctx, m.toX(0), m.toY(0), m.toX(u1.x), m.toY(u1.y), "rgba(88,196,221,0.5)", 2, false);
    drawVec(ctx, m.toX(0), m.toY(0), m.toX(u2.x), m.toY(u2.y), "rgba(131,193,103,0.5)", 2, false);

    // Tip-to-tail c1*u1 + c2*u2
    drawVec(ctx, m.toX(0), m.toY(0), m.toX(v1.x), m.toY(v1.y), C3B.blue, 2.4);
    drawVec(ctx, m.toX(v1.x), m.toY(v1.y), m.toX(w.x), m.toY(w.y), C3B.green, 2.4);
    drawVec(ctx, m.toX(0), m.toY(0), m.toX(w.x), m.toY(w.y), C3B.yellow, 3);
    drawPoint(ctx, m.toX(w.x), m.toY(w.y), { color: C3B.yellow, radius: 5.5 });

    const hitZero = Math.hypot(w.x, w.y) < 0.08 && (Math.abs(c1) > 0.05 || Math.abs(c2) > 0.05);
    drawTag(
      ctx,
      hitZero
        ? "NONTRIVIAL ZERO! c₁u₁ + c₂u₂ = 0 ⇒ DEPENDENT"
        : dependent
          ? `DEPENDENT: Span collapsed to 1D line! w = (${w.x.toFixed(1)}, ${w.y.toFixed(1)})`
          : `INDEPENDENT: Span = all ℝ² | w = (${w.x.toFixed(1)}, ${w.y.toFixed(1)})`,
      width - 14,
      26,
      hitZero || dependent ? C3B.red : C3B.teal,
      "right",
    );
  }, [width, dependent, c1, c2]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-data">
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => { setDependent(false); setC1(1.5); setC2(1.0); }}
            className={`px-3 py-1 rounded border ${!dependent ? "border-[var(--math-teal)] text-[var(--math-teal)] bg-[rgba(92,208,179,0.14)]" : "border-[var(--border-subtle)] text-[var(--text-secondary)]"}`}
          >
            Independent (Span = ℝ²)
          </button>
          <button
            type="button"
            onClick={() => { setDependent(true); setC1(-2.0); setC2(1.0); }}
            className={`px-3 py-1 rounded border ${dependent ? "border-[var(--math-red)] text-[var(--math-red)] bg-[rgba(252,98,85,0.14)]" : "border-[var(--border-subtle)] text-[var(--text-secondary)]"}`}
          >
            Dependent (u₂ = 2u₁)
          </button>
        </div>
        <div className="flex gap-3 text-[var(--text-secondary)]">
          <label className="flex items-center gap-1">c₁={c1.toFixed(1)}<input type="range" min={-3} max={3} step={0.25} value={c1} onChange={(e) => setC1(Number(e.target.value))} /></label>
          <label className="flex items-center gap-1">c₂={c2.toFixed(1)}<input type="range" min={-3} max={3} step={0.25} value={c2} onChange={(e) => setC2(Number(e.target.value))} /></label>
        </div>
      </div>
      <div ref={wrapRef} className="w-full rounded-xl overflow-hidden border border-[var(--border-subtle)]">
        <canvas ref={canvasRef} style={{ width: "100%", height: 310, display: "block" }} />
      </div>
    </div>
  );
}

// ============================================================================
// 5. EIGENVECTOR SPAN-LOCK & DIAGONALIZATION EXPLORER
// ============================================================================
type EigenPreset = "diag" | "sym" | "shear";

const EIGEN_PRESETS: Record<
  EigenPreset,
  { label: string; a: number; b: number; c: number; d: number; eigenInfo: string; lines: Array<{ ang: number; lam: number }> }
> = {
  diag: {
    label: "Diagonalizable [[3,1],[0,2]]",
    a: 3, b: 1, c: 0, d: 2,
    eigenInfo: "λ₁ = 3 along (1,0), λ₂ = 2 along (-1,1) ⇒ P⁻¹AP = diag(3,2)",
    lines: [
      { ang: 0, lam: 3 },
      { ang: (3 * Math.PI) / 4, lam: 2 },
    ],
  },
  sym: {
    label: "Symmetric [[2,1],[1,2]]",
    a: 2, b: 1, c: 1, d: 2,
    eigenInfo: "λ₁ = 3 along (1,1), λ₂ = 1 along (-1,1) (Orthogonal eigenbasis!)",
    lines: [
      { ang: Math.PI / 4, lam: 3 },
      { ang: (3 * Math.PI) / 4, lam: 1 },
    ],
  },
  shear: {
    label: "Defective Shear [[1,1],[0,1]]",
    a: 1, b: 1, c: 0, d: 1,
    eigenInfo: "ONLY ONE eigenline: λ = 1 along (1,0) ⇒ NOT diagonalizable!",
    lines: [{ ang: 0, lam: 1 }],
  },
};

function EigenDiagonalizationCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(640);
  const [preset, setPreset] = useState<EigenPreset>("sym");
  const [deg, setDeg] = useState(45);
  const [sweep, setSweep] = useState(false);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const w = Math.floor(entries[0].contentRect.width);
      if (w > 220) setWidth(w);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!sweep) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setDeg((d) => (d + dt * 42) % 360);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [sweep]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const h = 330;
    const ctx = setupHiDpiCanvas(canvas, width, h);
    if (!ctx) return;

    const spec = EIGEN_PRESETS[preset];
    const bound = 3.8;
    const aspect = (width - 62) / (h - 54);
    const vp = { xMin: -bound * aspect, xMax: bound * aspect, yMin: -bound, yMax: bound };
    const m = createMetrics(width, h, vp);
    drawCoordinateGrid(ctx, m, vp, { xLabel: "x", yLabel: "y" });

    // Unit circle
    ctx.save();
    ctx.strokeStyle = "rgba(176,194,218,0.2)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(m.toX(0), m.toY(0), Math.abs(m.toX(1) - m.toX(0)), 0, Math.PI * 2);
    ctx.stroke();

    // Eigenlines (subtle gold dashed)
    spec.lines.forEach((ln) => {
      const lx = Math.cos(ln.ang) * 6;
      const ly = Math.sin(ln.ang) * 6;
      drawDashedLine(ctx, m.toX(-lx), m.toY(-ly), m.toX(lx), m.toY(ly), "rgba(247,224,67,0.38)", 1.5, [6, 5]);
    });
    ctx.restore();

    const theta = (deg * Math.PI) / 180;
    const vx = Math.cos(theta);
    const vy = Math.sin(theta);
    const avx = spec.a * vx + spec.b * vy;
    const avy = spec.c * vx + spec.d * vy;

    // Cross product tests collinearity (Av || v)
    const cross = Math.abs(vx * avy - vy * avx);
    const isEigen = cross < 0.08;
    const dot = vx * avx + vy * avy;

    // Span line of current v
    drawDashedLine(ctx, m.toX(-vx * 5), m.toY(-vy * 5), m.toX(vx * 5), m.toY(vy * 5), isEigen ? C3B.yellow : "rgba(88,196,221,0.3)", isEigen ? 2.2 : 1.2);

    drawVec(ctx, m.toX(0), m.toY(0), m.toX(avx), m.toY(avy), isEigen ? C3B.yellow : C3B.purple, isEigen ? 3.4 : 2.6);
    drawVec(ctx, m.toX(0), m.toY(0), m.toX(vx), m.toY(vy), C3B.blue, 2.8);

    drawTag(ctx, "v", m.toX(vx) + 8, m.toY(vy) - 8, C3B.blue, "left");
    drawTag(ctx, isEigen ? `Av = ${dot.toFixed(2)}v ★` : "Av", m.toX(avx) + 8, m.toY(avy) - 8, isEigen ? C3B.yellow : C3B.purple, "left");

    drawTag(
      ctx,
      isEigen ? `EIGENVECTOR LOCKED! λ ≈ ${dot.toFixed(2)}` : `Off-span: |v × Av| = ${cross.toFixed(2)}`,
      width - 16,
      26,
      isEigen ? C3B.yellow : C3B.muted,
      "right",
    );
  }, [width, preset, deg]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-data">
        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(EIGEN_PRESETS) as EigenPreset[]).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setPreset(k)}
              className={`px-2.5 py-1 rounded border ${
                preset === k
                  ? "border-[var(--math-teal)] bg-[rgba(92,208,179,0.16)] text-[var(--math-teal)]"
                  : "border-[var(--border-subtle)] text-[var(--text-secondary)]"
              }`}
            >
              {EIGEN_PRESETS[k].label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSweep((s) => !s)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[var(--math-teal)] text-[#071412] font-semibold"
          >
            {sweep ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {sweep ? "Pause" : "Auto-Sweep θ"}
          </button>
          <label className="flex items-center gap-1 text-[var(--text-secondary)]">
            <span>θ={Math.round(deg)}°</span>
            <input type="range" min={0} max={360} step={1} value={deg} onChange={(e) => { setSweep(false); setDeg(Number(e.target.value)); }} />
          </label>
        </div>
      </div>

      <div ref={wrapRef} className="w-full rounded-xl overflow-hidden border border-[var(--border-subtle)]">
        <canvas ref={canvasRef} style={{ width: "100%", height: 330, display: "block" }} />
      </div>
      <p className="text-xs font-data text-[var(--text-secondary)]">{EIGEN_PRESETS[preset].eigenInfo}</p>
    </div>
  );
}

export function BasicMathPart2Canvas({ kind }: { kind: BasicMathPart2Kind }) {
  switch (kind) {
    case "bm-linear-systems-rref":
      return <LinearSystemsRrefCanvas />;
    case "bm-matrix-transform-2d":
      return <MatrixTransform2DCanvas />;
    case "bm-determinant-cramer":
      return <DeterminantCramerCanvas />;
    case "bm-linear-independence":
      return <LinearIndependenceCanvas />;
    case "bm-eigen-diagonalization":
      return <EigenDiagonalizationCanvas />;
  }
}
