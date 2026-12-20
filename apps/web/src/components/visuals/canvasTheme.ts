/**
 * 3Blue1Brown-inspired High-DPI Canvas 2D Math Plotting Primitives.
 * Uses canonical 3B1B dark slate surfaces and luminous high-contrast strokes.
 */

export const C3B = {
  bg: "#0B0F17",
  bgSubtle: "#101622",
  gridMinor: "rgba(88, 196, 221, 0.065)",
  gridMajor: "rgba(88, 196, 221, 0.14)",
  axis: "rgba(214, 228, 245, 0.52)",
  axisLabel: "rgba(176, 194, 218, 0.78)",
  blue: "#58C4DD",
  blueLight: "#9CDCEB",
  blueSoft: "rgba(88, 196, 221, 0.18)",
  green: "#83C167",
  greenSoft: "rgba(131, 193, 103, 0.24)",
  yellow: "#F7E043",
  yellowSoft: "rgba(247, 224, 67, 0.22)",
  gold: "#F0AC5F",
  red: "#FC6255",
  redSoft: "rgba(252, 98, 85, 0.22)",
  purple: "#B388D9",
  purpleSoft: "rgba(179, 136, 217, 0.22)",
  teal: "#5CD0B3",
  white: "#EEF3FA",
  muted: "#7D8DA8",
} as const;

export interface Viewport {
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
  padLeft?: number;
  padRight?: number;
  padTop?: number;
  padBottom?: number;
}

export interface CanvasMetrics {
  width: number;
  height: number;
  plotLeft: number;
  plotRight: number;
  plotTop: number;
  plotBottom: number;
  plotW: number;
  plotH: number;
  toX: (x: number) => number;
  toY: (y: number) => number;
  fromX: (px: number) => number;
  fromY: (py: number) => number;
  scaleX: number;
  scaleY: number;
}

export function setupHiDpiCanvas(
  canvas: HTMLCanvasElement,
  cssWidth: number,
  cssHeight: number,
): CanvasRenderingContext2D | null {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const targetW = Math.max(1, Math.round(cssWidth * dpr));
  const targetH = Math.max(1, Math.round(cssHeight * dpr));
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

export function createMetrics(
  width: number,
  height: number,
  vp: Viewport,
): CanvasMetrics {
  const padLeft = vp.padLeft ?? 42;
  const padRight = vp.padRight ?? 20;
  const padTop = vp.padTop ?? 20;
  const padBottom = vp.padBottom ?? 34;

  const plotLeft = padLeft;
  const plotRight = width - padRight;
  const plotTop = padTop;
  const plotBottom = height - padBottom;
  const plotW = Math.max(10, plotRight - plotLeft);
  const plotH = Math.max(10, plotBottom - plotTop);

  const scaleX = plotW / (vp.xMax - vp.xMin);
  const scaleY = plotH / (vp.yMax - vp.yMin);

  return {
    width,
    height,
    plotLeft,
    plotRight,
    plotTop,
    plotBottom,
    plotW,
    plotH,
    scaleX,
    scaleY,
    toX: (x: number) => plotLeft + (x - vp.xMin) * scaleX,
    toY: (y: number) => plotBottom - (y - vp.yMin) * scaleY,
    fromX: (px: number) => vp.xMin + (px - plotLeft) / scaleX,
    fromY: (py: number) => vp.yMin + (plotBottom - py) / scaleY,
  };
}

function niceStep(range: number, targetTicks: number): number {
  const raw = range / Math.max(1, targetTicks);
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const norm = raw / mag;
  if (norm < 1.5) return mag;
  if (norm < 3) return 2 * mag;
  if (norm < 7) return 5 * mag;
  return 10 * mag;
}

export function drawCoordinateGrid(
  ctx: CanvasRenderingContext2D,
  m: CanvasMetrics,
  vp: Viewport,
  opts?: {
    xLabel?: string;
    yLabel?: string;
    piTicks?: boolean;
    clear?: boolean;
  },
) {
  if (opts?.clear !== false) {
    ctx.fillStyle = C3B.bg;
    ctx.fillRect(0, 0, m.width, m.height);
  }

  ctx.save();
  ctx.beginPath();
  ctx.rect(m.plotLeft, m.plotTop, m.plotW, m.plotH);
  ctx.clip();

  const xStep = opts?.piTicks ? Math.PI / 2 : niceStep(vp.xMax - vp.xMin, 8);
  const yStep = niceStep(vp.yMax - vp.yMin, 6);

  // Minor grid (half steps)
  ctx.strokeStyle = C3B.gridMinor;
  ctx.lineWidth = 1;
  const xMinorStart = Math.floor(vp.xMin / (xStep / 2)) * (xStep / 2);
  for (let x = xMinorStart; x <= vp.xMax; x += xStep / 2) {
    const px = Math.round(m.toX(x)) + 0.5;
    ctx.beginPath();
    ctx.moveTo(px, m.plotTop);
    ctx.lineTo(px, m.plotBottom);
    ctx.stroke();
  }
  const yMinorStart = Math.floor(vp.yMin / (yStep / 2)) * (yStep / 2);
  for (let y = yMinorStart; y <= vp.yMax; y += yStep / 2) {
    const py = Math.round(m.toY(y)) + 0.5;
    ctx.beginPath();
    ctx.moveTo(m.plotLeft, py);
    ctx.lineTo(m.plotRight, py);
    ctx.stroke();
  }

  // Major grid
  ctx.strokeStyle = C3B.gridMajor;
  ctx.lineWidth = 1;
  const xMajorStart = Math.floor(vp.xMin / xStep) * xStep;
  for (let x = xMajorStart; x <= vp.xMax; x += xStep) {
    const px = Math.round(m.toX(x)) + 0.5;
    ctx.beginPath();
    ctx.moveTo(px, m.plotTop);
    ctx.lineTo(px, m.plotBottom);
    ctx.stroke();
  }
  const yMajorStart = Math.floor(vp.yMin / yStep) * yStep;
  for (let y = yMajorStart; y <= vp.yMax; y += yStep) {
    const py = Math.round(m.toY(y)) + 0.5;
    ctx.beginPath();
    ctx.moveTo(m.plotLeft, py);
    ctx.lineTo(m.plotRight, py);
    ctx.stroke();
  }

  // Axes
  const zeroX = m.toX(0);
  const zeroY = m.toY(0);
  ctx.strokeStyle = C3B.axis;
  ctx.lineWidth = 1.5;

  if (zeroY >= m.plotTop && zeroY <= m.plotBottom) {
    ctx.beginPath();
    ctx.moveTo(m.plotLeft, zeroY);
    ctx.lineTo(m.plotRight, zeroY);
    ctx.stroke();
    // x-axis arrowhead
    ctx.fillStyle = C3B.axis;
    ctx.beginPath();
    ctx.moveTo(m.plotRight, zeroY);
    ctx.lineTo(m.plotRight - 7, zeroY - 3.5);
    ctx.lineTo(m.plotRight - 7, zeroY + 3.5);
    ctx.closePath();
    ctx.fill();
  }

  if (zeroX >= m.plotLeft && zeroX <= m.plotRight) {
    ctx.beginPath();
    ctx.moveTo(zeroX, m.plotBottom);
    ctx.lineTo(zeroX, m.plotTop);
    ctx.stroke();
    // y-axis arrowhead
    ctx.fillStyle = C3B.axis;
    ctx.beginPath();
    ctx.moveTo(zeroX, m.plotTop);
    ctx.lineTo(zeroX - 3.5, m.plotTop + 7);
    ctx.lineTo(zeroX + 3.5, m.plotTop + 7);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Tick labels outside or near axes
  ctx.fillStyle = C3B.axisLabel;
  ctx.font = '11px "JetBrains Mono", ui-monospace, monospace';

  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  const xLabelY = Math.min(m.plotBottom + 6, Math.max(m.plotTop + 4, zeroY + 6));
  const drawXOutside = zeroY < m.plotTop + 14 || zeroY > m.plotBottom - 18;
  for (let x = xMajorStart; x <= vp.xMax + 1e-9; x += xStep) {
    if (Math.abs(x) < 1e-6) continue;
    const px = m.toX(x);
    if (px < m.plotLeft + 14 || px > m.plotRight - 14) continue;
    const lbl = opts?.piTicks ? formatPiTick(x) : formatNumTick(x);
    ctx.fillText(lbl, px, drawXOutside ? m.plotBottom + 6 : xLabelY);
  }

  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  const drawYOutside = zeroX < m.plotLeft + 26 || zeroX > m.plotRight - 20;
  for (let y = yMajorStart; y <= vp.yMax + 1e-9; y += yStep) {
    if (Math.abs(y) < 1e-6) continue;
    const py = m.toY(y);
    if (py < m.plotTop + 10 || py > m.plotBottom - 10) continue;
    const lbl = formatNumTick(y);
    ctx.fillText(lbl, drawYOutside ? m.plotLeft - 6 : zeroX - 7, py);
  }

  // Axis names
  if (opts?.xLabel) {
    ctx.fillStyle = C3B.white;
    ctx.font = '600 12px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = "right";
    ctx.textBaseline = "bottom";
    ctx.fillText(opts.xLabel, m.plotRight - 4, Math.min(m.plotBottom - 4, Math.max(m.plotTop + 18, zeroY - 6)));
  }
  if (opts?.yLabel) {
    ctx.fillStyle = C3B.white;
    ctx.font = '600 12px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillText(opts.yLabel, Math.max(m.plotLeft + 6, Math.min(m.plotRight - 36, zeroX + 8)), m.plotTop + 4);
  }
}

function formatNumTick(v: number): string {
  if (Math.abs(v) < 1e-9) return "0";
  if (Math.abs(v - Math.round(v)) < 1e-5) return String(Math.round(v));
  return v.toFixed(1);
}

function formatPiTick(v: number): string {
  const halfPis = Math.round(v / (Math.PI / 2));
  if (halfPis === 0) return "0";
  const sign = halfPis < 0 ? "-" : "";
  const abs = Math.abs(halfPis);
  if (abs === 1) return `${sign}π/2`;
  if (abs === 2) return `${sign}π`;
  if (abs % 2 === 0) return `${sign}${abs / 2}π`;
  return `${sign}${abs}π/2`;
}

export function plotCurve(
  ctx: CanvasRenderingContext2D,
  m: CanvasMetrics,
  vp: Viewport,
  fn: (x: number) => number,
  opts?: {
    color?: string;
    lineWidth?: number;
    glow?: boolean;
    dashed?: number[];
    samples?: number;
    xMin?: number;
    xMax?: number;
  },
) {
  const samples = opts?.samples ?? 420;
  const xStart = opts?.xMin ?? vp.xMin;
  const xEnd = opts?.xMax ?? vp.xMax;
  const ySpan = vp.yMax - vp.yMin;

  ctx.save();
  ctx.beginPath();
  ctx.rect(m.plotLeft, m.plotTop, m.plotW, m.plotH);
  ctx.clip();

  ctx.strokeStyle = opts?.color ?? C3B.blue;
  ctx.lineWidth = opts?.lineWidth ?? 2.6;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  if (opts?.dashed) ctx.setLineDash(opts.dashed);
  if (opts?.glow !== false) {
    ctx.shadowColor = opts?.color ?? C3B.blue;
    ctx.shadowBlur = 10;
  }

  ctx.beginPath();
  let penDown = false;
  let prevY = 0;

  for (let i = 0; i <= samples; i++) {
    const x = xStart + (i / samples) * (xEnd - xStart);
    const y = fn(x);
    if (!Number.isFinite(y) || Math.abs(y) > Math.max(500, ySpan * 25)) {
      penDown = false;
      continue;
    }
    const px = m.toX(x);
    const py = m.toY(y);
    if (penDown && Math.abs(y - prevY) > ySpan * 0.7) {
      penDown = false;
    }
    if (!penDown) {
      ctx.moveTo(px, py);
      penDown = true;
    } else {
      ctx.lineTo(px, py);
    }
    prevY = y;
  }
  ctx.stroke();
  ctx.restore();
}

export function drawPoint(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  opts?: {
    radius?: number;
    color?: string;
    hollow?: boolean;
    glow?: boolean;
  },
) {
  const r = opts?.radius ?? 5;
  const color = opts?.color ?? C3B.yellow;
  ctx.save();
  if (opts?.glow !== false) {
    ctx.shadowColor = color;
    ctx.shadowBlur = 10;
  }
  ctx.beginPath();
  ctx.arc(px, py, r, 0, Math.PI * 2);
  if (opts?.hollow) {
    ctx.fillStyle = C3B.bg;
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.4;
    ctx.stroke();
  } else {
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = C3B.bg;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  ctx.restore();
}

export function drawDashedLine(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  width = 1.4,
  dash: number[] = [5, 4],
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.setLineDash(dash);
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.restore();
}

export function drawTag(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  color: string = C3B.white,
  align: CanvasTextAlign = "left",
) {
  ctx.save();
  ctx.font = '600 12px "JetBrains Mono", ui-monospace, monospace';
  const metrics = ctx.measureText(text);
  const padX = 7;
  const h = 22;
  const w = metrics.width + padX * 2;
  let rx = x;
  if (align === "center") rx = x - w / 2;
  else if (align === "right") rx = x - w;
  const ry = y - h / 2;

  ctx.fillStyle = "rgba(11, 15, 23, 0.86)";
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(rx, ry, w, h, 5);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(text, rx + padX, y + 0.5);
  ctx.restore();
}

export function numericDerivative(fn: (x: number) => number, x: number, h = 1e-4): number {
  return (fn(x + h) - fn(x - h)) / (2 * h);
}
