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
    | "derivative-painter"
    | "power-rule-geometry"
    | "product-rule-rectangle"
    | "trig-derivative-circle"
    | "chain-rule-gears"
    | "implicit-curve"
    | "log-derivative-inverse"
    | "related-rates-ladder";
}

export function DerivativeDualCanvas({ kind }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState({ w: 720, h: 400 });
  const [playing, setPlaying] = useState(true);
  const [phase, setPhase] = useState(0.35);

  const [fnPreset, setFnPreset] = useState<"cubic" | "sine" | "abs">("cubic");
  const [dxSize, setDxSize] = useState(0.35);
  const [sliderVal, setSliderVal] = useState(0.35);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (rect && rect.width > 120) {
        const h = kind === "derivative-painter" ? (rect.width < 520 ? 390 : 440) : rect.width < 520 ? 310 : 390;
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

    const u = playing ? phase : sliderVal;

    if (kind === "derivative-painter") {
      ctx.fillStyle = C3B.bg;
      ctx.fillRect(0, 0, size.w, size.h);

      const midY = Math.floor(size.h / 2);
      const vpTop: Viewport = { xMin: -3.2, xMax: 3.2, yMin: -2.8, yMax: 2.8, padTop: 18, padBottom: 14 };
      const vpBot: Viewport = { xMin: -3.2, xMax: 3.2, yMin: -2.8, yMax: 2.8, padTop: midY + 14, padBottom: 28 };
      const mTop = createMetrics(size.w, midY, vpTop);
      const mBot = createMetrics(size.w, size.h, vpBot);

      drawCoordinateGrid(ctx, mTop, vpTop, { xLabel: "x", yLabel: "f(x)", clear: false });
      drawCoordinateGrid(ctx, mBot, vpBot, { xLabel: "x", yLabel: "f'(x)", clear: false });

      // Divider line
      ctx.strokeStyle = "rgba(88,196,221,0.22)";
      ctx.beginPath();
      ctx.moveTo(0, midY);
      ctx.lineTo(size.w, midY);
      ctx.stroke();

      let f: (x: number) => number;
      let df: (x: number) => number;
      if (fnPreset === "sine") {
        f = (x) => 1.8 * Math.sin(x);
        df = (x) => 1.8 * Math.cos(x);
      } else if (fnPreset === "abs") {
        f = (x) => Math.abs(x);
        df = (x) => (Math.abs(x) < 0.03 ? NaN : x > 0 ? 1 : -1);
      } else {
        f = (x) => 0.25 * x * x * x - 1.2 * x;
        df = (x) => 0.75 * x * x - 1.2;
      }

      const xCur = vpTop.xMin + 0.3 + u * (vpTop.xMax - vpTop.xMin - 0.6);
      const yCur = f(xCur);
      const slope = df(xCur);

      plotCurve(ctx, mTop, vpTop, f, { color: C3B.blue, lineWidth: 2.8 });
      // Faint full derivative, solid traced derivative up to xCur
      plotCurve(ctx, mBot, vpBot, df, { color: "rgba(131,193,103,0.18)", lineWidth: 1.8, glow: false });
      plotCurve(ctx, mBot, vpBot, df, { color: C3B.green, lineWidth: 3, xMax: xCur });

      // Vertical alignment beam
      drawDashedLine(ctx, mTop.toX(xCur), mTop.plotTop, mBot.toX(xCur), mBot.plotBottom, "rgba(247,224,67,0.35)");

      if (Number.isFinite(slope)) {
        // Short tangent segment on f(x)
        const seg = 0.85;
        ctx.save();
        ctx.strokeStyle = C3B.yellow;
        ctx.lineWidth = 2.6;
        ctx.shadowColor = C3B.yellow;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.moveTo(mTop.toX(xCur - seg), mTop.toY(yCur - slope * seg));
        ctx.lineTo(mTop.toX(xCur + seg), mTop.toY(yCur + slope * seg));
        ctx.stroke();
        ctx.restore();

        drawPoint(ctx, mBot.toX(xCur), mBot.toY(slope), { color: C3B.green, radius: 5.5 });
      }
      drawPoint(ctx, mTop.toX(xCur), mTop.toY(yCur), { color: C3B.yellow, radius: 5.5 });

      drawTag(ctx, `f(${xCur.toFixed(2)}) = ${yCur.toFixed(2)}`, mTop.plotLeft + 10, mTop.plotTop + 14, C3B.blue);
      drawTag(
        ctx,
        Number.isFinite(slope)
          ? `Slope f'(${xCur.toFixed(2)}) = ${slope.toFixed(2)}`
          : `Corner at x = 0: f'(0) DNE!`,
        mBot.plotLeft + 10,
        mBot.plotTop + 14,
        Number.isFinite(slope) ? C3B.green : C3B.red,
      );
      return;
    }

    if (kind === "power-rule-geometry" || kind === "product-rule-rectangle") {
      // Exact 3Blue1Brown expanding square d(x^2) = 2x dx + (dx)^2 OR expanding rectangle d(uv) = u dv + v du + du dv
      ctx.fillStyle = C3B.bg;
      ctx.fillRect(0, 0, size.w, size.h);

      const d = playing ? 0.05 + 0.55 * (0.5 - 0.5 * Math.cos(phase * Math.PI * 2)) : dxSize;
      const isSquare = kind === "power-rule-geometry";
      const baseW = isSquare ? 185 : 220;
      const baseH = isSquare ? 185 : 150;
      const addW = d * 115;
      const addH = isSquare ? addW : d * 90;

      const x0 = Math.max(40, size.w * 0.14);
      const y0 = size.h * 0.78;

      // Main original area (u * v or x^2)
      ctx.fillStyle = "rgba(88, 196, 221, 0.24)";
      ctx.strokeStyle = C3B.blue;
      ctx.lineWidth = 2.2;
      ctx.fillRect(x0, y0 - baseH, baseW, baseH);
      ctx.strokeRect(x0, y0 - baseH, baseW, baseH);

      // Right strip: v * du (or x * dx)
      ctx.fillStyle = "rgba(131, 193, 103, 0.30)";
      ctx.strokeStyle = C3B.green;
      ctx.fillRect(x0 + baseW, y0 - baseH, addW, baseH);
      ctx.strokeRect(x0 + baseW, y0 - baseH, addW, baseH);

      // Top strip: u * dv (or x * dx)
      ctx.fillStyle = "rgba(247, 224, 67, 0.25)";
      ctx.strokeStyle = C3B.yellow;
      ctx.fillRect(x0, y0 - baseH - addH, baseW, addH);
      ctx.strokeRect(x0, y0 - baseH - addH, baseW, addH);

      // Tiny corner: du * dv (or dx^2) — vanishes fastest!
      ctx.fillStyle = "rgba(252, 98, 85, 0.45)";
      ctx.strokeStyle = C3B.red;
      ctx.fillRect(x0 + baseW, y0 - baseH - addH, addW, addH);
      ctx.strokeRect(x0 + baseW, y0 - baseH - addH, addW, addH);

      // Dimension Labels
      ctx.font = '600 13px "JetBrains Mono", ui-monospace, monospace';
      ctx.textAlign = "center";
      ctx.fillStyle = C3B.blueLight;
      ctx.fillText(isSquare ? "Area = x²" : "Area = f(x)·g(x)", x0 + baseW / 2, y0 - baseH / 2);

      ctx.fillStyle = C3B.blue;
      ctx.fillText(isSquare ? "x" : "f(x)", x0 + baseW / 2, y0 + 20);
      ctx.fillText(isSquare ? "x" : "g(x)", x0 - 22, y0 - baseH / 2);

      if (addW > 18) {
        ctx.fillStyle = C3B.green;
        ctx.fillText(isSquare ? "dx" : "df", x0 + baseW + addW / 2, y0 + 20);
      }
      if (addH > 16) {
        ctx.fillStyle = C3B.yellow;
        ctx.fillText(isSquare ? "dx" : "dg", x0 - 22, y0 - baseH - addH / 2);
      }

      // Legend & Live Area Breakdown on right side
      const rx = Math.min(size.w - 235, x0 + baseW + 95);
      const ry = 42;
      drawTag(
        ctx,
        isSquare ? `d(x²) = 2x·dx + (dx)²` : `d(f·g) = g·df + f·dg + df·dg`,
        rx,
        ry,
        C3B.white,
      );
      drawTag(
        ctx,
        isSquare ? `Right strip: x·dx = ${(3 * d).toFixed(3)}` : `Right strip: g·df = ${(2.5 * d).toFixed(3)}`,
        rx,
        ry + 36,
        C3B.green,
      );
      drawTag(
        ctx,
        isSquare ? `Top strip:   x·dx = ${(3 * d).toFixed(3)}` : `Top strip:   f·dg = ${(3.5 * d).toFixed(3)}`,
        rx,
        ry + 68,
        C3B.yellow,
      );
      drawTag(
        ctx,
        isSquare
          ? `Red corner: (dx)² = ${(d * d).toFixed(4)} → 0!`
          : `Red corner: df·dg = ${(d * d).toFixed(4)} → 0!`,
        rx,
        ry + 100,
        C3B.red,
      );
      drawTag(ctx, `Shrink nudge d = ${d.toFixed(3)} to watch corner vanish`, rx, ry + 138, C3B.muted);
      return;
    }

    if (kind === "trig-derivative-circle") {
      // 3B1B Unit Circle tiny tangent triangle proving d(sin θ)/dθ = cos θ
      ctx.fillStyle = C3B.bg;
      ctx.fillRect(0, 0, size.w, size.h);
      const theta = 0.25 + u * 1.15; // Quadrant I for clear triangle
      const cx = size.w * 0.34;
      const cy = size.h * 0.72;
      const R = Math.min(size.w * 0.28, size.h * 0.54);

      // Axes & circle
      ctx.strokeStyle = C3B.axis;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(cx - 40, cy);
      ctx.lineTo(cx + R + 50, cy);
      ctx.moveTo(cx, cy + 30);
      ctx.lineTo(cx, cy - R - 40);
      ctx.stroke();

      ctx.strokeStyle = "rgba(88,196,221,0.45)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, R, -Math.PI / 2 - 0.25, 0.25);
      ctx.stroke();

      const px = cx + R * Math.cos(theta);
      const py = cy - R * Math.sin(theta);

      // Radius vector
      ctx.strokeStyle = C3B.blue;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(px, py);
      ctx.stroke();

      // Tiny tangent arc dθ perpendicular to radius
      const dTheta = 0.28;
      const tx = px - R * dTheta * Math.sin(theta);
      const ty = py - R * dTheta * Math.cos(theta);

      // Hypotenuse (dθ)
      ctx.strokeStyle = C3B.yellow;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(tx, ty);
      ctx.stroke();

      // Vertical rise d(sin θ) = cos θ · dθ
      ctx.strokeStyle = C3B.green;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px, ty);
      ctx.stroke();

      // Horizontal change d(cos θ) = -sin θ · dθ
      ctx.strokeStyle = C3B.red;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(px, ty);
      ctx.lineTo(tx, ty);
      ctx.stroke();

      drawPoint(ctx, px, py, { color: C3B.yellow, radius: 5.5 });

      const rx = Math.max(cx + R + 35, size.w * 0.56);
      drawTag(ctx, `θ = ${((theta * 180) / Math.PI).toFixed(0)}° (${theta.toFixed(2)} rad)`, rx, 44, C3B.white);
      drawTag(ctx, `Hypotenuse = arc step dθ`, rx, 82, C3B.yellow);
      drawTag(ctx, `Vertical rise d(sin θ) = +cos(θ) dθ`, rx, 118, C3B.green);
      drawTag(ctx, `cos(θ) = ${Math.cos(theta).toFixed(3)}`, rx, 148, C3B.green);
      drawTag(ctx, `Horizontal shift d(cos θ) = -sin(θ) dθ`, rx, 186, C3B.red);
      drawTag(ctx, `-sin(θ) = ${(-Math.sin(theta)).toFixed(3)}`, rx, 216, C3B.red);
      return;
    }

    if (kind === "chain-rule-gears") {
      // 3B1B Three Stacked Number Lines: x -> u = x^2 -> y = sin(u)
      ctx.fillStyle = C3B.bg;
      ctx.fillRect(0, 0, size.w, size.h);

      const xVal = 0.6 + u * 1.4;
      const dx = 0.12;
      const uVal = xVal * xVal;
      const du = 2 * xVal * dx;
      const yVal = Math.sin(uVal);
      const dy = Math.cos(uVal) * du;

      const lines = [
        { label: "Input x", val: xVal, delta: dx, min: 0, max: 2.5, y: size.h * 0.22, color: C3B.blue },
        { label: "Middle u = x²", val: uVal, delta: du, min: 0, max: 5.0, y: size.h * 0.52, color: C3B.purple },
        { label: "Output y = sin(u)", val: yVal, delta: dy, min: -1.3, max: 1.3, y: size.h * 0.82, color: C3B.green },
      ];

      const left = 165;
      const right = size.w - 36;

      lines.forEach((ln) => {
        ctx.strokeStyle = C3B.axis;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(left, ln.y);
        ctx.lineTo(right, ln.y);
        ctx.stroke();

        const mapX = (v: number) => left + ((v - ln.min) / (ln.max - ln.min)) * (right - left);
        const px = mapX(ln.val);
        const px2 = mapX(ln.val + ln.delta);

        // Nudge bar
        ctx.strokeStyle = C3B.yellow;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(px, ln.y);
        ctx.lineTo(px2, ln.y);
        ctx.stroke();

        drawPoint(ctx, px, ln.y, { color: ln.color, radius: 6 });
        drawTag(ctx, ln.label, 14, ln.y, ln.color);
        drawTag(ctx, `${ln.val.toFixed(2)}`, Math.min(right - 45, px), ln.y - 24, ln.color, "center");
      });

      // Connecting stretch labels
      drawTag(ctx, `× du/dx = 2x = ${(2 * xVal).toFixed(2)}`, size.w * 0.52, size.h * 0.37, C3B.gold, "center");
      drawTag(ctx, `× dy/du = cos(u) = ${Math.cos(uVal).toFixed(2)}`, size.w * 0.52, size.h * 0.67, C3B.gold, "center");
      drawTag(
        ctx,
        `Total dy/dx = (2x)·cos(x²) = ${(2 * xVal * Math.cos(uVal)).toFixed(3)}`,
        size.w - 16,
        22,
        C3B.yellow,
        "right",
      );
      return;
    }

    if (kind === "implicit-curve") {
      // Circle x^2 + y^2 = 9 with animated tangent point (x, y) & dy/dx = -x/y
      const vp: Viewport = { xMin: -5.2, xMax: 5.2, yMin: -3.8, yMax: 3.8 };
      const m = createMetrics(size.w, size.h, vp);
      drawCoordinateGrid(ctx, m, vp, { xLabel: "x", yLabel: "y" });

      const R = 3;
      plotCurve(ctx, m, vp, (x) => (Math.abs(x) <= R ? Math.sqrt(Math.max(0, R * R - x * x)) : NaN), { color: C3B.blue, lineWidth: 3 });
      plotCurve(ctx, m, vp, (x) => (Math.abs(x) <= R ? -Math.sqrt(Math.max(0, R * R - x * x)) : NaN), { color: C3B.blue, lineWidth: 3 });

      const ang = u * Math.PI * 2;
      const x0 = R * Math.cos(ang);
      const y0 = R * Math.sin(ang);

      // Tangent vector (-y0, x0) perpendicular to radius!
      const len = 1.6;
      const tx = (-y0 / R) * len;
      const ty = (x0 / R) * len;

      drawDashedLine(ctx, m.toX(0), m.toY(0), m.toX(x0), m.toY(y0), C3B.purple, 1.8);
      ctx.save();
      ctx.strokeStyle = C3B.yellow;
      ctx.lineWidth = 2.8;
      ctx.shadowColor = C3B.yellow;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.moveTo(m.toX(x0 - tx), m.toY(y0 - ty));
      ctx.lineTo(m.toX(x0 + tx), m.toY(y0 + ty));
      ctx.stroke();
      ctx.restore();

      drawPoint(ctx, m.toX(x0), m.toY(y0), { color: C3B.yellow, radius: 6 });

      const slopeStr = Math.abs(y0) < 0.08 ? "∞ (vertical tangent)" : (-x0 / y0).toFixed(2);
      drawTag(ctx, `Implicit curve: x² + y² = 9`, m.plotLeft + 12, m.plotTop + 18, C3B.blue);
      drawTag(ctx, `Point (${x0.toFixed(2)}, ${y0.toFixed(2)})`, m.plotLeft + 12, m.plotTop + 44, C3B.white);
      drawTag(ctx, `dy/dx = -x/y = ${slopeStr}`, m.plotLeft + 12, m.plotTop + 70, C3B.yellow);
      return;
    }

    if (kind === "log-derivative-inverse") {
      const vp: Viewport = { xMin: -2.2, xMax: 5.5, yMin: -2.2, yMax: 4.5 };
      const m = createMetrics(size.w, size.h, vp);
      drawCoordinateGrid(ctx, m, vp, { xLabel: "x", yLabel: "y" });

      plotCurve(ctx, m, vp, (x) => x, { color: "rgba(240,172,95,0.4)", lineWidth: 1.5, dashed: [5, 5], glow: false });
      plotCurve(ctx, m, vp, (x) => Math.exp(x), { color: C3B.purple, lineWidth: 2.4 });
      plotCurve(ctx, m, vp, (x) => (x > 0.02 ? Math.log(x) : NaN), { color: C3B.blue, lineWidth: 3 });

      const x0 = 0.4 + u * 4.2;
      const y0 = Math.log(x0);
      const slope = 1 / x0;

      plotCurve(ctx, m, vp, (x) => y0 + slope * (x - x0), { color: C3B.yellow, lineWidth: 2.2 });
      drawPoint(ctx, m.toX(x0), m.toY(y0), { color: C3B.yellow, radius: 5.5 });

      drawTag(ctx, `y = ln(x) at x = ${x0.toFixed(2)}`, m.plotLeft + 12, m.plotTop + 18, C3B.blue);
      drawTag(ctx, `Slope = 1/x = ${slope.toFixed(3)}`, m.plotLeft + 12, m.plotTop + 44, C3B.yellow);
      return;
    }

    if (kind === "related-rates-ladder") {
      // Classic Stewart §3.9 Sliding 10 ft Ladder: x^2 + y^2 = 100
      ctx.fillStyle = C3B.bg;
      ctx.fillRect(0, 0, size.w, size.h);

      const L = 10;
      const x = 1.6 + u * 7.8; // Base slides right at dx/dt = 1 ft/s
      const y = Math.sqrt(L * L - x * x);
      const dxdt = 1.0;
      const dydt = -(x / y) * dxdt;

      const ox = size.w * 0.22;
      const oy = size.h * 0.82;
      const scale = Math.min((size.w * 0.44) / L, (size.h * 0.65) / L);

      // Wall & Floor
      ctx.strokeStyle = C3B.axis;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(ox, oy - L * scale - 15);
      ctx.lineTo(ox, oy);
      ctx.lineTo(ox + L * scale + 25, oy);
      ctx.stroke();

      // Ladder
      ctx.strokeStyle = C3B.yellow;
      ctx.lineWidth = 4.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(ox, oy - y * scale);
      ctx.lineTo(ox + x * scale, oy);
      ctx.stroke();

      drawPoint(ctx, ox, oy - y * scale, { color: C3B.red, radius: 6 });
      drawPoint(ctx, ox + x * scale, oy, { color: C3B.green, radius: 6 });

      const rx = Math.max(ox + L * scale * 0.65, size.w * 0.58);
      drawTag(ctx, `Constraint: x² + y² = 10²`, rx, 40, C3B.blue);
      drawTag(ctx, `Base x = ${x.toFixed(2)} ft  (dx/dt = +1.00 ft/s)`, rx, 76, C3B.green);
      drawTag(ctx, `Top  y = ${y.toFixed(2)} ft`, rx, 112, C3B.white);
      drawTag(ctx, `dy/dt = -(x/y)·dx/dt = ${dydt.toFixed(2)} ft/s`, rx, 148, C3B.red);
      drawTag(ctx, `Notice top falls faster as y → 0!`, rx, 186, C3B.gold);
    }
  }, [kind, size, phase, fnPreset, dxSize, sliderVal, playing]);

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
              setSliderVal(0.2);
              setDxSize(0.35);
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md subtle-surface text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>

          {kind === "derivative-painter" && (
            <div className="flex items-center gap-1.5 ml-1">
              {(
                [
                  { id: "cubic", label: "¼x³ - 1.2x" },
                  { id: "sine", label: "1.8 sin(x)" },
                  { id: "abs", label: "|x| (Corner!)" },
                ] as const
              ).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setFnPreset(p.id)}
                  className={`px-2.5 py-1 rounded-md border transition ${
                    fnPreset === p.id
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

        {kind === "power-rule-geometry" || kind === "product-rule-rectangle" ? (
          <label className="flex items-center gap-2 font-data text-[var(--text-secondary)]">
            <span>Nudge dx = {dxSize.toFixed(2)}</span>
            <input
              type="range"
              min={0.04}
              max={0.65}
              step={0.01}
              value={dxSize}
              onChange={(e) => {
                setPlaying(false);
                setDxSize(parseFloat(e.target.value));
              }}
              className="math-slider w-36"
            />
          </label>
        ) : (
          <label className="flex items-center gap-2 font-data text-[var(--text-secondary)]">
            <span>Scrub Position</span>
            <input
              type="range"
              min={0.02}
              max={0.98}
              step={0.01}
              value={playing ? phase : sliderVal}
              onChange={(e) => {
                setPlaying(false);
                setSliderVal(parseFloat(e.target.value));
              }}
              className="math-slider w-36"
            />
          </label>
        )}
      </div>
    </div>
  );
}
