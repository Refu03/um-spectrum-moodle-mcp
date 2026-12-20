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
} from "./canvasTheme";

export type BasicMathPart1Kind =
  | "bm-logic-truth-gates"
  | "bm-induction-dominoes"
  | "bm-sets-relations-functions"
  | "bm-complex-argand-roots"
  | "bm-polynomial-roots";

function drawArrow(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  width = 2.4,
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

function nCr(n: number, r: number): number {
  if (r < 0 || r > n) return 0;
  let res = 1;
  for (let i = 1; i <= Math.min(r, n - r); i++) {
    res = (res * (n - i + 1)) / i;
  }
  return Math.round(res);
}

// ============================================================================
// 1. LOGIC & TRUTH-REGION EXPLORER
// ============================================================================
type LogicOp = "impl" | "contra" | "converse" | "bicond" | "demorgan" | "and" | "or";

const LOGIC_OPS: Record<LogicOp, { label: string; sym: string; fn: (p: boolean, q: boolean) => boolean; note: string }> = {
  impl: { label: "Implication", sym: "p → q", fn: (p, q) => !p || q, note: "False ONLY when p = T and q = F (broken promise)." },
  contra: { label: "Contrapositive", sym: "¬q → ¬p", fn: (p, q) => q || !p, note: "100% logically equivalent to p → q!" },
  converse: { label: "Converse", sym: "q → p", fn: (p, q) => !q || p, note: "NOT equivalent to p → q — fails when p = F, q = T." },
  bicond: { label: "Biconditional", sym: "p ↔ q", fn: (p, q) => p === q, note: "True iff p and q have identical truth values." },
  demorgan: { label: "De Morgan", sym: "¬(p ∧ q) ≡ ¬p ∨ ¬q", fn: (p, q) => !(p && q), note: "Everything EXCEPT the overlap p ∧ q." },
  and: { label: "Conjunction", sym: "p ∧ q", fn: (p, q) => p && q, note: "True ONLY in the overlap where both hold." },
  or: { label: "Disjunction", sym: "p ∨ q", fn: (p, q) => p || q, note: "True whenever at least one of p or q holds." },
};

function LogicTruthCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(640);
  const [op, setOp] = useState<LogicOp>("impl");
  const [pVal, setPVal] = useState(true);
  const [qVal, setQVal] = useState(false);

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
    const h = 300;
    const ctx = setupHiDpiCanvas(canvas, width, h);
    if (!ctx) return;

    ctx.fillStyle = C3B.bg;
    ctx.fillRect(0, 0, width, h);

    const spec = LOGIC_OPS[op];
    // Left half: Venn truth-region lighting
    const leftW = Math.min(width * 0.56, 390);
    const cx = leftW * 0.5;
    const cy = h * 0.52;
    const r = Math.min(leftW * 0.25, 76);
    const dx = r * 0.56;
    const pCenter = { x: cx - dx, y: cy };
    const qCenter = { x: cx + dx, y: cy };

    // Pixel-grid shading for exact Venn truth regions (fast 4px blocks)
    const boxLeft = 18;
    const boxTop = 28;
    const boxW = leftW - 32;
    const boxH = h - 50;

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(boxLeft, boxTop, boxW, boxH, 10);
    ctx.clip();

    const step = 4;
    for (let y = boxTop; y < boxTop + boxH; y += step) {
      for (let x = boxLeft; x < boxLeft + boxW; x += step) {
        const inP = Math.hypot(x - pCenter.x, y - pCenter.y) <= r;
        const inQ = Math.hypot(x - qCenter.x, y - qCenter.y) <= r;
        const isTrue = spec.fn(inP, inQ);
        const isSelected = inP === pVal && inQ === qVal;
        if (isSelected) {
          ctx.fillStyle = isTrue ? "rgba(247, 224, 67, 0.42)" : "rgba(252, 98, 85, 0.38)";
        } else if (isTrue) {
          ctx.fillStyle = "rgba(88, 196, 221, 0.19)";
        } else {
          ctx.fillStyle = "rgba(15, 21, 33, 0.9)";
        }
        ctx.fillRect(x, y, step, step);
      }
    }
    ctx.restore();

    // Universe box border
    ctx.strokeStyle = "rgba(176, 194, 218, 0.35)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(boxLeft, boxTop, boxW, boxH, 10);
    ctx.stroke();

    // Circle outlines
    ctx.save();
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = C3B.blue;
    ctx.shadowColor = C3B.blue;
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.arc(pCenter.x, pCenter.y, r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = C3B.green;
    ctx.shadowColor = C3B.green;
    ctx.beginPath();
    ctx.arc(qCenter.x, qCenter.y, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    drawTag(ctx, "p", pCenter.x - r * 0.55, pCenter.y - r * 0.72, C3B.blue, "center");
    drawTag(ctx, "q", qCenter.x + r * 0.55, qCenter.y - r * 0.72, C3B.green, "center");
    ctx.fillStyle = C3B.muted;
    ctx.font = '11px "JetBrains Mono", monospace';
    ctx.textAlign = "left";
    ctx.fillText("Universe U (Gold = active row, Cyan = True)", boxLeft + 8, boxTop - 8);

    // Right half: Live Truth Table
    const tx = leftW + 14;
    const tw = width - tx - 16;
    if (tw > 160) {
      const rows: Array<[boolean, boolean]> = [
        [true, true],
        [true, false],
        [false, true],
        [false, false],
      ];
      ctx.fillStyle = C3B.white;
      ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = "left";
      ctx.fillText(`Truth Table: ${spec.sym}`, tx, 42);

      const colX = [tx + 12, tx + 54, tx + 106];
      const headerY = 70;
      ctx.fillStyle = C3B.muted;
      ctx.font = '600 11px "JetBrains Mono", monospace';
      ctx.fillText("p", colX[0], headerY);
      ctx.fillText("q", colX[1], headerY);
      ctx.fillText(spec.sym, colX[2], headerY);

      ctx.strokeStyle = "rgba(176,194,218,0.22)";
      ctx.beginPath();
      ctx.moveTo(tx, headerY + 10);
      ctx.lineTo(tx + tw, headerY + 10);
      ctx.stroke();

      rows.forEach(([rp, rq], idx) => {
        const ry = headerY + 34 + idx * 36;
        const out = spec.fn(rp, rq);
        const active = rp === pVal && rq === qVal;
        if (active) {
          ctx.fillStyle = out ? "rgba(247, 224, 67, 0.16)" : "rgba(252, 98, 85, 0.18)";
          ctx.strokeStyle = out ? C3B.yellow : C3B.red;
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.roundRect(tx, ry - 15, tw, 28, 6);
          ctx.fill();
          ctx.stroke();
        }
        ctx.font = '600 12px "JetBrains Mono", monospace';
        ctx.fillStyle = rp ? C3B.blue : C3B.muted;
        ctx.fillText(rp ? "T" : "F", colX[0], ry + 3);
        ctx.fillStyle = rq ? C3B.green : C3B.muted;
        ctx.fillText(rq ? "T" : "F", colX[1], ry + 3);
        ctx.fillStyle = out ? (active ? C3B.yellow : C3B.teal) : C3B.red;
        ctx.fillText(out ? "TRUE" : "FALSE", colX[2], ry + 3);
      });

      const curOut = spec.fn(pVal, qVal);
      drawTag(
        ctx,
        `Active: (${pVal ? "T" : "F"}, ${qVal ? "T" : "F"}) ⇒ ${curOut ? "TRUE" : "FALSE"}`,
        tx,
        h - 32,
        curOut ? C3B.yellow : C3B.red,
        "left",
      );
    }
  }, [width, op, pVal, qVal]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(LOGIC_OPS) as LogicOp[]).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setOp(k)}
              className={`px-2.5 py-1 rounded-md border font-data transition ${
                op === k
                  ? "border-[var(--math-gold)] bg-[rgba(240,172,95,0.16)] text-[var(--math-gold)]"
                  : "border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              {LOGIC_OPS[k].label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 font-data">
          <button
            type="button"
            onClick={() => setPVal((v) => !v)}
            className={`px-2.5 py-1 rounded border ${
              pVal ? "border-[var(--math-blue)] text-[var(--math-blue)] bg-[rgba(88,196,221,0.14)]" : "border-[var(--border-subtle)] text-[var(--text-muted)]"
            }`}
          >
            p = {pVal ? "T" : "F"}
          </button>
          <button
            type="button"
            onClick={() => setQVal((v) => !v)}
            className={`px-2.5 py-1 rounded border ${
              qVal ? "border-[var(--math-green)] text-[var(--math-green)] bg-[rgba(131,193,103,0.14)]" : "border-[var(--border-subtle)] text-[var(--text-muted)]"
            }`}
          >
            q = {qVal ? "T" : "F"}
          </button>
        </div>
      </div>

      <div ref={wrapRef} className="w-full rounded-xl overflow-hidden border border-[var(--border-subtle)]">
        <canvas ref={canvasRef} style={{ width: "100%", height: 300, display: "block" }} />
      </div>

      <p className="text-xs font-data text-[var(--text-secondary)]">{LOGIC_OPS[op].note}</p>
    </div>
  );
}

// ============================================================================
// 2. MATHEMATICAL INDUCTION DOMINOES & BINOMIAL PASCAL EXPLORER
// ============================================================================
function InductionBinomialCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(640);
  const [tab, setTab] = useState<"domino" | "binomial">("domino");
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [breakBase, setBreakBase] = useState(false);
  const [breakGap, setBreakGap] = useState(false);
  const [binomN, setBinomN] = useState(5);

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
    if (!playing || tab !== "domino") return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setProgress((p) => {
        const next = p + dt * 2.2;
        if (next >= 9.5) {
          setPlaying(false);
          return 9.5;
        }
        return next;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, tab]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const h = 300;
    const ctx = setupHiDpiCanvas(canvas, width, h);
    if (!ctx) return;

    ctx.fillStyle = C3B.bg;
    ctx.fillRect(0, 0, width, h);

    if (tab === "domino") {
      const count = 9;
      const groundY = h - 62;
      ctx.strokeStyle = C3B.axis;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(24, groundY);
      ctx.lineTo(width - 24, groundY);
      ctx.stroke();

      const spacing = Math.min(62, (width - 100) / count);
      const startX = (width - spacing * (count - 1)) / 2;

      for (let i = 0; i < count; i++) {
        const n = i + 1;
        const extraGap = breakGap && i >= 4 ? 26 : 0;
        const bx = startX + i * spacing + extraGap - (breakGap ? 12 : 0);
        let tilt = 0;
        if (!breakBase) {
          const effectiveIdx = breakGap && i >= 4 ? 999 : i;
          const t = Math.max(0, Math.min(1, progress - effectiveIdx * 0.72));
          tilt = t * (Math.PI * 0.37);
        }
        const fallen = tilt > 0.2;
        const col = i === 0 ? (breakBase ? C3B.red : C3B.gold) : fallen ? C3B.blue : C3B.muted;

        ctx.save();
        ctx.translate(bx, groundY);
        ctx.rotate(tilt);
        ctx.fillStyle = fallen ? "rgba(88, 196, 221, 0.25)" : "rgba(255,255,255,0.06)";
        ctx.strokeStyle = col;
        ctx.lineWidth = 2.2;
        if (fallen || i === 0) {
          ctx.shadowColor = col;
          ctx.shadowBlur = 10;
        }
        ctx.beginPath();
        ctx.roundRect(-8, -76, 16, 76, 3);
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        ctx.fillStyle = fallen ? C3B.yellow : C3B.axisLabel;
        ctx.font = '600 11px "JetBrains Mono", monospace';
        ctx.textAlign = "center";
        ctx.fillText(`P(${n})`, bx, groundY + 18);
        const sumVal = (n * (n + 1)) / 2;
        ctx.fillStyle = C3B.muted;
        ctx.font = '10px "JetBrains Mono", monospace';
        ctx.fillText(`Σ=${sumVal}`, bx, groundY + 34);
      }

      if (breakGap) {
        const gx = startX + 3.5 * spacing;
        drawTag(ctx, "Broken Step P(4) ↛ P(5)!", gx, 62, C3B.red, "center");
      } else if (breakBase) {
        drawTag(ctx, "Base Case P(1) FALSE — Chain Never Starts!", width / 2, 62, C3B.red, "center");
      } else {
        drawTag(ctx, "Base P(1) ✓  +  Step P(k) ⇒ P(k+1) ✓  ⇒  ∀n ≥ 1!", width / 2, 42, C3B.green, "center");
      }
      ctx.fillStyle = C3B.axisLabel;
      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.textAlign = "center";
      ctx.fillText("Identity: 1 + 2 + … + n = n(n + 1)/2", width / 2, h - 10);
    } else {
      // Pascal's Triangle & Binomial Row bar chart
      const rows = 8;
      const topY = 30;
      const rowH = 27;
      for (let n = 0; n < rows; n++) {
        const active = n === binomN;
        const y = topY + n * rowH;
        const cellW = Math.min(48, (width - 80) / (rows + 1));
        const rowStartX = width / 2 - (n * cellW) / 2;
        for (let r = 0; r <= n; r++) {
          const val = nCr(n, r);
          const x = rowStartX + r * cellW;
          if (active) {
            ctx.fillStyle = "rgba(240, 172, 95, 0.22)";
            ctx.strokeStyle = C3B.gold;
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.roundRect(x - 17, y - 11, 34, 21, 5);
            ctx.fill();
            ctx.stroke();
          }
          ctx.fillStyle = active ? C3B.yellow : C3B.axisLabel;
          ctx.font = `${active ? "700" : "500"} 11px "JetBrains Mono", monospace`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(String(val), x, y);
        }
        ctx.fillStyle = active ? C3B.gold : C3B.muted;
        ctx.font = '10px "JetBrains Mono", monospace';
        ctx.textAlign = "left";
        ctx.fillText(`n=${n} (Σ=2^${n}=${Math.pow(2, n)})`, 14, y);
      }

      const terms = Array.from({ length: binomN + 1 }, (_, r) => {
        const c = nCr(binomN, r);
        const aPow = binomN - r;
        const bPow = r;
        const coeff = c === 1 && binomN > 0 ? "" : String(c);
        const aPart = aPow === 0 ? "" : aPow === 1 ? "a" : `a^${aPow}`;
        const bPart = bPow === 0 ? "" : bPow === 1 ? "b" : `b^${bPow}`;
        return `${coeff}${aPart}${bPart}`;
      }).join(" + ");

      drawTag(ctx, `(a + b)^${binomN} = ${terms}`, width / 2, h - 24, C3B.blue, "center");
    }
  }, [width, tab, progress, breakBase, breakGap, binomN]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => setTab("domino")}
            className={`px-3 py-1 rounded-md border font-data ${
              tab === "domino"
                ? "border-[var(--math-gold)] bg-[rgba(240,172,95,0.16)] text-[var(--math-gold)]"
                : "border-[var(--border-subtle)] text-[var(--text-secondary)]"
            }`}
          >
            Domino Induction
          </button>
          <button
            type="button"
            onClick={() => setTab("binomial")}
            className={`px-3 py-1 rounded-md border font-data ${
              tab === "binomial"
                ? "border-[var(--math-blue)] bg-[rgba(88,196,221,0.16)] text-[var(--math-blue)]"
                : "border-[var(--border-subtle)] text-[var(--text-secondary)]"
            }`}
          >
            Binomial &amp; Pascal
          </button>
        </div>

        {tab === "domino" ? (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (progress >= 9.4) setProgress(0);
                setPlaying((p) => !p);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[var(--math-gold)] text-[#0a0f18] font-semibold"
            >
              {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {playing ? "Pause" : "Push P(1)"}
            </button>
            <button
              type="button"
              onClick={() => { setPlaying(false); setProgress(0); }}
              className="inline-flex items-center gap-1 px-2 py-1 rounded border border-[var(--border-subtle)] text-[var(--text-secondary)]"
            >
              <RotateCcw className="w-3 h-3" /> Reset
            </button>
            <label className="inline-flex items-center gap-1 text-[var(--text-secondary)] cursor-pointer">
              <input type="checkbox" checked={breakBase} onChange={(e) => { setBreakBase(e.target.checked); setProgress(0); }} />
              Break Base
            </label>
            <label className="inline-flex items-center gap-1 text-[var(--text-secondary)] cursor-pointer">
              <input type="checkbox" checked={breakGap} onChange={(e) => { setBreakGap(e.target.checked); setProgress(0); }} />
              Break Step k=4
            </label>
          </div>
        ) : (
          <label className="flex items-center gap-2 font-data text-[var(--text-secondary)]">
            <span>Power n = {binomN}</span>
            <input type="range" min={0} max={7} step={1} value={binomN} onChange={(e) => setBinomN(Number(e.target.value))} />
          </label>
        )}
      </div>

      <div ref={wrapRef} className="w-full rounded-xl overflow-hidden border border-[var(--border-subtle)]">
        <canvas ref={canvasRef} style={{ width: "100%", height: 300, display: "block" }} />
      </div>
    </div>
  );
}

// ============================================================================
// 3. SETS, RELATIONS & FUNCTIONS MULTI-LAB
// ============================================================================
function SetsRelationsFunctionsCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(640);
  const [mode, setMode] = useState<"sets" | "relations" | "functions">("sets");
  const [setOp, setSetOp] = useState<"union" | "inter" | "diff" | "symdiff" | "demorgan">("union");
  const [sizeA, setSizeA] = useState(28);
  const [sizeB, setSizeB] = useState(24);
  const [sizeAB, setSizeAB] = useState(10);
  const [relPreset, setRelPreset] = useState<"equiv" | "poset" | "nontrans">("equiv");
  const [fnPreset, setFnPreset] = useState<"bijective" | "injective" | "surjective" | "neither">("bijective");
  const [reverseFn, setReverseFn] = useState(false);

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
    const h = 300;
    const ctx = setupHiDpiCanvas(canvas, width, h);
    if (!ctx) return;

    ctx.fillStyle = C3B.bg;
    ctx.fillRect(0, 0, width, h);

    if (mode === "sets") {
      const cx = width * 0.42;
      const cy = h * 0.52;
      const r = 74;
      const dx = 44;
      const aC = { x: cx - dx, y: cy };
      const bC = { x: cx + dx, y: cy };

      const boxL = 24;
      const boxT = 26;
      const boxW = Math.min(width - 48, width * 0.78);
      const boxH = h - 52;

      ctx.save();
      ctx.beginPath();
      ctx.roundRect(boxL, boxT, boxW, boxH, 10);
      ctx.clip();
      const step = 4;
      for (let y = boxT; y < boxT + boxH; y += step) {
        for (let x = boxL; x < boxL + boxW; x += step) {
          const inA = Math.hypot(x - aC.x, y - aC.y) <= r;
          const inB = Math.hypot(x - bC.x, y - bC.y) <= r;
          let lit = false;
          if (setOp === "union") lit = inA || inB;
          else if (setOp === "inter") lit = inA && inB;
          else if (setOp === "diff") lit = inA && !inB;
          else if (setOp === "symdiff") lit = inA !== inB;
          else if (setOp === "demorgan") lit = !inA && !inB;
          ctx.fillStyle = lit ? "rgba(88, 196, 221, 0.28)" : "rgba(11, 15, 23, 0.9)";
          ctx.fillRect(x, y, step, step);
        }
      }
      ctx.restore();

      ctx.strokeStyle = "rgba(176,194,218,0.35)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(boxL, boxT, boxW, boxH, 10);
      ctx.stroke();

      ctx.lineWidth = 2.4;
      ctx.strokeStyle = C3B.blue;
      ctx.beginPath(); ctx.arc(aC.x, aC.y, r, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = C3B.green;
      ctx.beginPath(); ctx.arc(bC.x, bC.y, r, 0, Math.PI * 2); ctx.stroke();

      const onlyA = Math.max(0, sizeA - sizeAB);
      const onlyB = Math.max(0, sizeB - sizeAB);
      const unionSize = sizeA + sizeB - sizeAB;
      drawTag(ctx, `A\\B = ${onlyA}`, aC.x - 32, cy, C3B.blue, "center");
      drawTag(ctx, `${sizeAB}`, cx, cy, C3B.yellow, "center");
      drawTag(ctx, `B\\A = ${onlyB}`, bC.x + 32, cy, C3B.green, "center");
      drawTag(ctx, `|A ∪ B| = ${sizeA} + ${sizeB} − ${sizeAB} = ${unionSize}`, width - 20, h - 18, C3B.gold, "right");
    } else if (mode === "relations") {
      // 6 nodes representing {0,1,2,3,4,5}
      const nodes =
        relPreset === "equiv"
          ? [
              { id: "0", x: width * 0.22, y: 105, cls: 0 },
              { id: "3", x: width * 0.22, y: 205, cls: 0 },
              { id: "1", x: width * 0.5, y: 105, cls: 1 },
              { id: "4", x: width * 0.5, y: 205, cls: 1 },
              { id: "2", x: width * 0.78, y: 105, cls: 2 },
              { id: "5", x: width * 0.78, y: 205, cls: 2 },
            ]
          : [
              { id: "1", x: width * 0.18, y: 165, cls: 0 },
              { id: "2", x: width * 0.42, y: 95, cls: 1 },
              { id: "3", x: width * 0.42, y: 230, cls: 1 },
              { id: "6", x: width * 0.72, y: 165, cls: 2 },
            ];

      const colors = [C3B.blue, C3B.green, C3B.purple];

      if (relPreset === "equiv") {
        // Partition boxes
        [0, 1, 2].forEach((c) => {
          const cx = width * (0.22 + c * 0.28);
          ctx.fillStyle = "rgba(88,196,221,0.06)";
          ctx.strokeStyle = colors[c];
          ctx.setLineDash([5, 4]);
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.roundRect(cx - 56, 56, 112, 192, 14);
          ctx.fill();
          ctx.stroke();
          ctx.setLineDash([]);
          drawTag(ctx, `[${c}] mod 3`, cx, 42, colors[c], "center");
        });
        // Two-way edges inside each class
        [[0, 1], [2, 3], [4, 5]].forEach(([a, b], idx) => {
          drawArrow(ctx, nodes[a].x - 7, nodes[a].y + 18, nodes[b].x - 7, nodes[b].y - 18, colors[idx], 2);
          drawArrow(ctx, nodes[b].x + 7, nodes[b].y - 18, nodes[a].x + 7, nodes[a].y + 18, colors[idx], 2);
        });
      } else if (relPreset === "poset") {
        // Divisibility on {1,2,3,6}
        const pairs = [[0, 1], [0, 2], [0, 3], [1, 3], [2, 3]];
        pairs.forEach(([a, b]) => {
          const ang = Math.atan2(nodes[b].y - nodes[a].y, nodes[b].x - nodes[a].x);
          drawArrow(
            ctx,
            nodes[a].x + Math.cos(ang) * 20,
            nodes[a].y + Math.sin(ang) * 20,
            nodes[b].x - Math.cos(ang) * 20,
            nodes[b].y - Math.sin(ang) * 20,
            C3B.blue,
            2,
          );
        });
      } else {
        // Non-transitive: 1<->2, 2<->6, missing 1->6
        drawArrow(ctx, nodes[0].x + 18, nodes[0].y - 10, nodes[1].x - 18, nodes[1].y + 8, C3B.gold, 2.2);
        drawArrow(ctx, nodes[1].x + 18, nodes[1].y + 8, nodes[3].x - 18, nodes[3].y - 10, C3B.gold, 2.2);
        drawDashedLine(ctx, nodes[0].x + 20, nodes[0].y, nodes[3].x - 20, nodes[3].y, C3B.red, 1.8, [6, 5]);
        drawTag(ctx, "Missing (1,6) ⇒ NOT Transitive!", width * 0.45, 200, C3B.red, "center");
      }

      // Self-loops for equiv & poset
      nodes.forEach((nd, i) => {
        if (relPreset !== "nontrans") {
          ctx.strokeStyle = C3B.yellow;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(nd.x + 18, nd.y - 14, 11, -Math.PI * 0.8, Math.PI * 0.8);
          ctx.stroke();
        }
        ctx.fillStyle = C3B.bgSubtle;
        ctx.strokeStyle = colors[nd.cls % 3];
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(nd.x, nd.y, 17, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = C3B.white;
        ctx.font = '700 13px "JetBrains Mono", monospace';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(nd.id, nd.x, nd.y + 1);
        void i;
      });

      const badge =
        relPreset === "equiv"
          ? "Reflexive ✓ · Symmetric ✓ · Transitive ✓  ⇒  EQUIVALENCE PARTITION"
          : relPreset === "poset"
            ? "Reflexive ✓ · Antisymmetric ✓ · Transitive ✓  ⇒  PARTIAL ORDER (x | y)"
            : "Reflexive ✗ · Transitive ✗  ⇒  NOT an Equivalence Relation";
      drawTag(ctx, badge, width / 2, h - 20, relPreset === "equiv" ? C3B.green : relPreset === "poset" ? C3B.blue : C3B.red, "center");
    } else {
      // Functions arrow diagram
      const domX = width * 0.28;
      const codX = width * 0.72;
      const domItems = fnPreset === "surjective" ? ["1", "2", "3", "4"] : ["1", "2", "3"];
      const codItems = fnPreset === "injective" ? ["a", "b", "c", "d"] : ["a", "b", "c"];
      const mapping: Record<string, number[]> = {
        bijective: [0, 1, 2],
        injective: [0, 2, 3],
        surjective: [0, 1, 2, 2],
        neither: [0, 0, 2],
      };
      const map = mapping[fnPreset];

      // Ovals
      ctx.fillStyle = "rgba(88, 196, 221, 0.07)";
      ctx.strokeStyle = C3B.blue;
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.ellipse(domX, 148, 56, 102, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      ctx.fillStyle = "rgba(131, 193, 103, 0.07)";
      ctx.strokeStyle = C3B.green;
      ctx.beginPath(); ctx.ellipse(codX, 148, 56, 102, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      drawTag(ctx, reverseFn ? "Codomain B (now inputs)" : "Domain A", domX, 26, C3B.blue, "center");
      drawTag(ctx, reverseFn ? "Domain A (now outputs)" : "Codomain B", codX, 26, C3B.green, "center");

      const domPos = domItems.map((lbl, i) => ({
        lbl,
        x: domX,
        y: 85 + (i * 126) / Math.max(1, domItems.length - 1),
      }));
      const codPos = codItems.map((lbl, i) => ({
        lbl,
        x: codX,
        y: 85 + (i * 126) / Math.max(1, codItems.length - 1),
      }));

      map.forEach((targetIdx, i) => {
        const a = domPos[i];
        const b = codPos[targetIdx];
        const col = reverseFn ? (fnPreset === "bijective" ? C3B.green : C3B.red) : C3B.yellow;
        if (!reverseFn) {
          drawArrow(ctx, a.x + 18, a.y, b.x - 18, b.y, col, 2.2);
        } else {
          drawArrow(ctx, b.x - 18, b.y, a.x + 18, a.y, col, 2.2);
        }
      });

      domPos.forEach((p) => {
        drawPoint(ctx, p.x, p.y, { radius: 13, color: C3B.blue, glow: false });
        ctx.fillStyle = C3B.bg;
        ctx.font = '700 12px "JetBrains Mono", monospace';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(p.lbl, p.x, p.y + 1);
      });
      codPos.forEach((p) => {
        drawPoint(ctx, p.x, p.y, { radius: 13, color: C3B.green, glow: false });
        ctx.fillStyle = C3B.bg;
        ctx.font = '700 12px "JetBrains Mono", monospace';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(p.lbl, p.x, p.y + 1);
      });

      const status =
        fnPreset === "bijective"
          ? "1-to-1 ✓ · Onto ✓ ⇒ BIJECTIVE (Inverse f⁻¹ IS a valid function!)"
          : fnPreset === "injective"
            ? "1-to-1 ✓ · Onto ✗ (element 'b' missed ⇒ f⁻¹ undefined at 'b'!)"
            : fnPreset === "surjective"
              ? "1-to-1 ✗ (3,4 collide at 'c') · Onto ✓ ⇒ f⁻¹ splits at 'c'!"
              : "1-to-1 ✗ · Onto ✗ ⇒ NOT invertible";
      drawTag(ctx, status, width / 2, h - 20, fnPreset === "bijective" ? C3B.green : C3B.gold, "center");
    }
  }, [width, mode, setOp, sizeA, sizeB, sizeAB, relPreset, fnPreset, reverseFn]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex gap-1.5">
          {(["sets", "relations", "functions"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`px-3 py-1 rounded-md border font-data capitalize ${
                mode === m
                  ? "border-[var(--math-blue)] bg-[rgba(88,196,221,0.16)] text-[var(--math-blue)]"
                  : "border-[var(--border-subtle)] text-[var(--text-secondary)]"
              }`}
            >
              {m === "sets" ? "Set Algebra" : m === "relations" ? "Relations" : "Functions"}
            </button>
          ))}
        </div>

        {mode === "sets" && (
          <div className="flex flex-wrap gap-1.5 font-data">
            {([
              ["union", "A ∪ B"],
              ["inter", "A ∩ B"],
              ["diff", "A \\ B"],
              ["symdiff", "A Δ B"],
              ["demorgan", "(A ∪ B)'"],
            ] as const).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setSetOp(k)}
                className={`px-2 py-1 rounded border ${
                  setOp === k ? "border-[var(--math-gold)] text-[var(--math-gold)]" : "border-[var(--border-subtle)] text-[var(--text-secondary)]"
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        )}

        {mode === "relations" && (
          <div className="flex flex-wrap gap-1.5 font-data">
            {([
              ["equiv", "Equivalence (mod 3)"],
              ["poset", "Divisibility (x | y)"],
              ["nontrans", "Non-Transitive"],
            ] as const).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setRelPreset(k)}
                className={`px-2 py-1 rounded border ${
                  relPreset === k ? "border-[var(--math-green)] text-[var(--math-green)]" : "border-[var(--border-subtle)] text-[var(--text-secondary)]"
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        )}

        {mode === "functions" && (
          <div className="flex flex-wrap items-center gap-1.5 font-data">
            {(["bijective", "injective", "surjective", "neither"] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setFnPreset(k)}
                className={`px-2 py-1 rounded border capitalize ${
                  fnPreset === k ? "border-[var(--math-gold)] text-[var(--math-gold)]" : "border-[var(--border-subtle)] text-[var(--text-secondary)]"
                }`}
              >
                {k}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setReverseFn((v) => !v)}
              className={`px-2.5 py-1 rounded border ${
                reverseFn ? "border-[var(--math-red)] text-[var(--math-red)]" : "border-[var(--border-subtle)] text-[var(--text-secondary)]"
              }`}
            >
              {reverseFn ? "Showing f⁻¹" : "Reverse Arrows"}
            </button>
          </div>
        )}
      </div>

      {mode === "sets" && (
        <div className="grid grid-cols-3 gap-3 text-xs font-data text-[var(--text-secondary)]">
          <label className="flex flex-col gap-1">
            <span>|A| = {sizeA}</span>
            <input type="range" min={10} max={50} value={sizeA} onChange={(e) => { const v = Number(e.target.value); setSizeA(v); if (sizeAB > Math.min(v, sizeB)) setSizeAB(Math.min(v, sizeB)); }} />
          </label>
          <label className="flex flex-col gap-1">
            <span>|B| = {sizeB}</span>
            <input type="range" min={10} max={50} value={sizeB} onChange={(e) => { const v = Number(e.target.value); setSizeB(v); if (sizeAB > Math.min(sizeA, v)) setSizeAB(Math.min(sizeA, v)); }} />
          </label>
          <label className="flex flex-col gap-1">
            <span>|A ∩ B| = {sizeAB}</span>
            <input type="range" min={0} max={Math.min(sizeA, sizeB)} value={sizeAB} onChange={(e) => setSizeAB(Number(e.target.value))} />
          </label>
        </div>
      )}

      <div ref={wrapRef} className="w-full rounded-xl overflow-hidden border border-[var(--border-subtle)]">
        <canvas ref={canvasRef} style={{ width: "100%", height: 300, display: "block" }} />
      </div>
    </div>
  );
}

// ============================================================================
// 4. ARGAND PLANE, DE MOIVRE SPIRAL & N-TH ROOTS POLYGON
// ============================================================================
function ComplexArgandCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(640);
  const [mode, setMode] = useState<"powers" | "roots">("roots");
  const [radius, setRadius] = useState(1.6);
  const [deg, setDeg] = useState(60);
  const [nVal, setNVal] = useState(5);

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
    const h = 330;
    const ctx = setupHiDpiCanvas(canvas, width, h);
    if (!ctx) return;

    const bound = mode === "powers" ? Math.max(3.2, Math.min(8, Math.pow(radius, nVal) * 1.15)) : 3.0;
    const aspect = (width - 62) / (h - 54);
    const vp = { xMin: -bound * aspect, xMax: bound * aspect, yMin: -bound, yMax: bound };
    const m = createMetrics(width, h, vp);
    drawCoordinateGrid(ctx, m, vp, { xLabel: "Re(z)", yLabel: "Im(z)" });

    const theta = (deg * Math.PI) / 180;
    const zx = radius * Math.cos(theta);
    const zy = radius * Math.sin(theta);

    // Draw reference unit circle
    ctx.save();
    ctx.strokeStyle = "rgba(176,194,218,0.22)";
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(m.toX(0), m.toY(0), Math.abs(m.toX(1) - m.toX(0)), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    if (mode === "powers") {
      // Plot z, z̄, and powers z^2 .. z^n
      drawArrow(ctx, m.toX(0), m.toY(0), m.toX(zx), m.toY(-zy), "rgba(252,98,85,0.55)", 1.8, false);
      drawTag(ctx, "z̄", m.toX(zx) + 8, m.toY(-zy), C3B.red, "left");

      // Connect power spiral
      ctx.save();
      ctx.strokeStyle = "rgba(179, 136, 217, 0.5)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(m.toX(1), m.toY(0));
      for (let k = 1; k <= nVal; k++) {
        const rk = Math.pow(radius, k);
        const tk = k * theta;
        ctx.lineTo(m.toX(rk * Math.cos(tk)), m.toY(rk * Math.sin(tk)));
      }
      ctx.stroke();
      ctx.restore();

      for (let k = 1; k <= nVal; k++) {
        const rk = Math.pow(radius, k);
        const tk = k * theta;
        const px = m.toX(rk * Math.cos(tk));
        const py = m.toY(rk * Math.sin(tk));
        const col = k === 1 ? C3B.blue : k === nVal ? C3B.yellow : C3B.purple;
        drawArrow(ctx, m.toX(0), m.toY(0), px, py, col, k === nVal ? 2.6 : 1.8);
        drawPoint(ctx, px, py, { color: col, radius: k === nVal ? 6 : 4 });
        if (k === 1 || k === nVal) {
          drawTag(ctx, k === 1 ? "z" : `z^${nVal}`, px + 10, py - 8, col, "left");
        }
      }
      const rn = Math.pow(radius, nVal);
      drawTag(ctx, `z^${nVal} = ${rn.toFixed(2)}·e^(i·${(nVal * deg) % 360}°)`, width - 16, 26, C3B.yellow, "right");
    } else {
      // n-th roots regular polygon
      const rootR = Math.pow(radius, 1 / nVal);
      ctx.save();
      ctx.strokeStyle = "rgba(247, 224, 67, 0.28)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(m.toX(0), m.toY(0), Math.abs(m.toX(rootR) - m.toX(0)), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Original w = r e^{iθ}
      drawArrow(ctx, m.toX(0), m.toY(0), m.toX(zx), m.toY(zy), C3B.blue, 2.2);
      drawTag(ctx, `w = ${radius.toFixed(1)}∠${deg}°`, m.toX(zx) + 10, m.toY(zy) - 8, C3B.blue, "left");

      const pts: Array<{ px: number; py: number; angDeg: number }> = [];
      for (let k = 0; k < nVal; k++) {
        const ang = (theta + 2 * Math.PI * k) / nVal;
        pts.push({
          px: m.toX(rootR * Math.cos(ang)),
          py: m.toY(rootR * Math.sin(ang)),
          angDeg: Math.round((ang * 180) / Math.PI) % 360,
        });
      }

      // Draw regular n-gon
      ctx.save();
      ctx.fillStyle = "rgba(247, 224, 67, 0.11)";
      ctx.strokeStyle = C3B.yellow;
      ctx.lineWidth = 2;
      ctx.shadowColor = C3B.yellow;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      pts.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.px, pt.py) : ctx.lineTo(pt.px, pt.py)));
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      pts.forEach((pt, k) => {
        drawArrow(ctx, m.toX(0), m.toY(0), pt.px, pt.py, C3B.teal, 1.5, false);
        drawPoint(ctx, pt.px, pt.py, { color: C3B.yellow, radius: 5.5 });
        ctx.fillStyle = C3B.white;
        ctx.font = '600 10px "JetBrains Mono", monospace';
        ctx.textAlign = "center";
        ctx.fillText(`z${k}`, pt.px + (pt.px >= m.toX(0) ? 14 : -14), pt.py - 8);
      });

      drawTag(ctx, `${nVal} roots on r = ${rootR.toFixed(2)}, spacing ${(360 / nVal).toFixed(0)}°`, width - 16, 26, C3B.yellow, "right");
    }
  }, [width, mode, radius, deg, nVal]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex gap-1.5 font-data">
          <button
            type="button"
            onClick={() => setMode("roots")}
            className={`px-3 py-1 rounded-md border ${
              mode === "roots"
                ? "border-[var(--math-yellow)] bg-[rgba(247,224,67,0.14)] text-[var(--math-yellow)]"
                : "border-[var(--border-subtle)] text-[var(--text-secondary)]"
            }`}
          >
            n-th Roots (Regular n-gon)
          </button>
          <button
            type="button"
            onClick={() => setMode("powers")}
            className={`px-3 py-1 rounded-md border ${
              mode === "powers"
                ? "border-[var(--math-purple)] bg-[rgba(179,136,217,0.16)] text-[var(--math-purple)]"
                : "border-[var(--border-subtle)] text-[var(--text-secondary)]"
            }`}
          >
            De Moivre Spiral (zⁿ)
          </button>
        </div>
        <div className="flex flex-wrap gap-3 font-data text-[var(--text-secondary)]">
          <label className="flex items-center gap-1.5">
            <span>r={radius.toFixed(1)}</span>
            <input type="range" min={0.7} max={2.2} step={0.1} value={radius} onChange={(e) => setRadius(Number(e.target.value))} />
          </label>
          <label className="flex items-center gap-1.5">
            <span>θ={deg}°</span>
            <input type="range" min={0} max={360} step={5} value={deg} onChange={(e) => setDeg(Number(e.target.value))} />
          </label>
          <label className="flex items-center gap-1.5">
            <span>n={nVal}</span>
            <input type="range" min={2} max={8} step={1} value={nVal} onChange={(e) => setNVal(Number(e.target.value))} />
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
// 5. POLYNOMIAL REMAINDER, FACTOR & MULTIPLICITY LAB
// ============================================================================
type PolyPreset = "distinct" | "double" | "triple" | "complex";

const POLY_PRESETS: Record<
  PolyPreset,
  {
    label: string;
    formula: string;
    fn: (x: number) => number;
    df: (x: number) => number;
    roots: Array<{ re: number; im: number; mult: number }>;
  }
> = {
  distinct: {
    label: "3 Simple Roots",
    formula: "P(x) = (x+2)(x−1)(x−2.5)",
    fn: (x) => (x + 2) * (x - 1) * (x - 2.5),
    df: (x) => 3 * x * x - 3 * x - 4.5,
    roots: [
      { re: -2, im: 0, mult: 1 },
      { re: 1, im: 0, mult: 1 },
      { re: 2.5, im: 0, mult: 1 },
    ],
  },
  double: {
    label: "Double Root (m=2)",
    formula: "P(x) = (x−1)²(x+2)",
    fn: (x) => (x - 1) * (x - 1) * (x + 2),
    df: (x) => 2 * (x - 1) * (x + 2) + (x - 1) * (x - 1),
    roots: [
      { re: 1, im: 0, mult: 2 },
      { re: -2, im: 0, mult: 1 },
    ],
  },
  triple: {
    label: "Triple Root (m=3)",
    formula: "P(x) = 0.5(x−1)³",
    fn: (x) => 0.5 * Math.pow(x - 1, 3),
    df: (x) => 1.5 * Math.pow(x - 1, 2),
    roots: [{ re: 1, im: 0, mult: 3 }],
  },
  complex: {
    label: "Complex Conjugate Pair",
    formula: "P(x) = (x+1.5)(x²−2x+2)",
    fn: (x) => (x + 1.5) * (x * x - 2 * x + 2),
    df: (x) => 3 * x * x - x - 1,
    roots: [
      { re: -1.5, im: 0, mult: 1 },
      { re: 1, im: 1, mult: 1 },
      { re: 1, im: -1, mult: 1 },
    ],
  },
};

function PolynomialRootsCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(640);
  const [preset, setPreset] = useState<PolyPreset>("double");
  const [cVal, setCVal] = useState(1.0);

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

    const spec = POLY_PRESETS[preset];
    const vp = { xMin: -3.5, xMax: 4.0, yMin: -6, yMax: 8 };
    const m = createMetrics(width, h, vp);
    drawCoordinateGrid(ctx, m, vp, { xLabel: "x", yLabel: "P(x)" });

    plotCurve(ctx, m, vp, spec.fn, { color: C3B.blue, lineWidth: 2.8 });

    // Mark real roots
    spec.roots
      .filter((r) => r.im === 0)
      .forEach((r) => {
        drawPoint(ctx, m.toX(r.re), m.toY(0), { color: C3B.green, radius: 6 });
        drawTag(ctx, `m=${r.mult}`, m.toX(r.re), m.toY(0) + 20, C3B.green, "center");
      });

    // Test point c -> Remainder P(c) & tangent line
    const pc = spec.fn(cVal);
    const dpc = spec.df(cVal);
    const isFactor = Math.abs(pc) < 0.08;
    const col = isFactor ? C3B.green : C3B.gold;

    drawDashedLine(ctx, m.toX(cVal), m.toY(0), m.toX(cVal), m.toY(pc), col, 1.8);
    plotCurve(ctx, m, vp, (x) => pc + dpc * (x - cVal), {
      color: C3B.yellow,
      lineWidth: 1.5,
      dashed: [5, 4],
      glow: false,
      xMin: cVal - 1.2,
      xMax: cVal + 1.2,
    });
    drawPoint(ctx, m.toX(cVal), m.toY(pc), { color: col, radius: 6.5 });

    drawTag(
      ctx,
      isFactor
        ? `P(${cVal.toFixed(2)}) = 0 ⇒ (x − ${cVal.toFixed(2)}) IS A FACTOR!`
        : `Remainder P(${cVal.toFixed(2)}) = ${pc.toFixed(2)} | P'(${cVal.toFixed(2)}) = ${dpc.toFixed(2)}`,
      m.plotLeft + 10,
      26,
      col,
      "left",
    );

    // Inset Argand mini-plane showing ALL roots in C
    const boxSize = 104;
    const bx = width - boxSize - 18;
    const by = 18;
    ctx.fillStyle = "rgba(11, 15, 23, 0.92)";
    ctx.strokeStyle = C3B.purple;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(bx, by, boxSize, boxSize, 8);
    ctx.fill();
    ctx.stroke();

    const icx = bx + boxSize / 2;
    const icy = by + boxSize / 2 + 6;
    const sc = 13;
    ctx.strokeStyle = "rgba(176,194,218,0.35)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(bx + 8, icy); ctx.lineTo(bx + boxSize - 8, icy);
    ctx.moveTo(icx, by + 20); ctx.lineTo(icx, by + boxSize - 8);
    ctx.stroke();

    ctx.fillStyle = C3B.purple;
    ctx.font = '600 9.5px "JetBrains Mono", monospace';
    ctx.textAlign = "center";
    ctx.fillText("Roots in ℂ (FTA)", icx, by + 11);

    spec.roots.forEach((r) => {
      drawPoint(ctx, icx + r.re * sc, icy - r.im * sc, {
        color: r.im === 0 ? C3B.green : C3B.purple,
        radius: 4.5,
      });
    });
  }, [width, preset, cVal]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap gap-1.5 font-data">
          {(Object.keys(POLY_PRESETS) as PolyPreset[]).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setPreset(k)}
              className={`px-2.5 py-1 rounded-md border ${
                preset === k
                  ? "border-[var(--math-purple)] bg-[rgba(179,136,217,0.16)] text-[var(--math-purple)]"
                  : "border-[var(--border-subtle)] text-[var(--text-secondary)]"
              }`}
            >
              {POLY_PRESETS[k].label}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 font-data text-[var(--text-secondary)]">
          <span>Test c = {cVal.toFixed(2)}</span>
          <input type="range" min={-2.5} max={3.0} step={0.05} value={cVal} onChange={(e) => setCVal(Number(e.target.value))} />
        </label>
      </div>
      <div ref={wrapRef} className="w-full rounded-xl overflow-hidden border border-[var(--border-subtle)]">
        <canvas ref={canvasRef} style={{ width: "100%", height: 320, display: "block" }} />
      </div>
      <p className="text-xs font-data text-[var(--text-secondary)]">{POLY_PRESETS[preset].formula}</p>
    </div>
  );
}

export function BasicMathPart1Canvas({ kind }: { kind: BasicMathPart1Kind }) {
  switch (kind) {
    case "bm-logic-truth-gates":
      return <LogicTruthCanvas />;
    case "bm-induction-dominoes":
      return <InductionBinomialCanvas />;
    case "bm-sets-relations-functions":
      return <SetsRelationsFunctionsCanvas />;
    case "bm-complex-argand-roots":
      return <ComplexArgandCanvas />;
    case "bm-polynomial-roots":
      return <PolynomialRootsCanvas />;
  }
}
