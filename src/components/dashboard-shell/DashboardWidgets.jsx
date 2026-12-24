import { useEffect, useId, useMemo, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, Box, ChevronLeft, ChevronRight, Sun, TrendingUp } from "lucide-react";
import { apiAssetUrl } from "../../api/client.js";

export function formatINR(value) {
  const num = Number(value || 0);
  return `₹${num.toLocaleString("en-IN", { maximumFractionDigits: num % 1 === 0 ? 0 : 1 })}`;
}

export function BentoCard({ className = "", children }) {
  return <article className={`bq-bento p-5 ${className}`}>{children}</article>;
}

const GREETING_TONES = {
  mint: {
    bg: "bg-[#e6f8ef]",
    text: "text-[#059669]",
    dot: "bg-[#10b981]",
  },
  butter: {
    bg: "bg-[#fef4d1]",
    text: "text-[#c47a00]",
    dot: "bg-[#d98a00]",
  },
  peach: {
    bg: "bg-[#fdeae6]",
    text: "text-[#d14334]",
    dot: "bg-[#e05a47]",
  },
};

/**
 * Veylix top greeting strip divided into two crisp halves.
 */
export function GreetingBar({
  greetingTitle,
  greetingSubtitle,
  statusTitle,
  statusSubtitle,
  statusTone = "mint",
  statusIcon: StatusIcon = Box,
  onStatusClick,
  slideCount = 0,
  activeSlide = 0,
}) {
  const tone = GREETING_TONES[statusTone] || GREETING_TONES.mint;
  return (
    <div className="bq-bento relative z-10 flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:gap-6">
      <div className="flex min-w-0 flex-1 items-center gap-3.5">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#fef4d1] text-[#d98a00]">
          <Sun size={20} strokeWidth={2} />
        </span>
        <div className="min-w-0 leading-snug">
          <p className="truncate text-[14.5px] font-bold text-[#1e1d1a]">
            {greetingTitle}
          </p>
          <p className="truncate text-[12.5px] text-[#767062]">
            {greetingSubtitle}
          </p>
        </div>
      </div>

      <span className="hidden h-9 w-px shrink-0 bg-[#e6dec9] sm:block" />

      <button
        type="button"
        onClick={onStatusClick}
        className={`flex min-w-0 flex-1 items-center gap-3.5 rounded-2xl border-0 bg-transparent p-1 -m-1 text-left transition ${
          onStatusClick ? "cursor-pointer hover:bg-white/45" : "cursor-default"
        }`}
      >
        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${tone.bg} ${tone.text}`}>
          <StatusIcon size={19} strokeWidth={2} />
        </span>
        <div className="min-w-0 flex-1 leading-snug">
          <p className="truncate text-[14.5px] font-bold text-[#1e1d1a]">
            {statusTitle}
          </p>
          <p className="truncate text-[12.5px] text-[#767062]">
            {statusSubtitle}
          </p>
        </div>
        {slideCount > 1 && (
          <span className="hidden shrink-0 items-center gap-1 pr-1 sm:flex" aria-hidden="true">
            {Array.from({ length: slideCount }, (_, idx) => (
              <span
                key={idx}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  idx === activeSlide ? `w-4 ${tone.dot}` : "w-1.5 bg-[#d7cebc]"
                }`}
              />
            ))}
          </span>
        )}
      </button>
    </div>
  );
}

/**
 * Veylix "Total Sales (GMV)" style Hero Stat Card with amber rounded bar sparkline.
 */
export function HeroStatCard({
  icon: Icon,
  title,
  subtitle,
  value,
  trendLabel,
  bars = [],
  footerStats = [],
  onAction,
}) {
  const [hoverIdx, setHoverIdx] = useState(null);
  const maxVal = Math.max(1, ...bars.map((b) => Number(b.value || 0)));
  const visibleBars = bars.slice(-14);

  return (
    <article className="bq-bento flex flex-col gap-4 p-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          {Icon && (
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#feeaa6] text-[#9a6700]">
              <Icon size={17} strokeWidth={2.1} />
            </span>
          )}
          <div className="leading-tight">
            <h2 className="text-[14.5px] font-bold text-[#1e1d1a]">
              {title}{" "}
              {subtitle && (
                <span className="font-medium text-[#7e7769]">{subtitle}</span>
              )}
            </h2>
          </div>
        </div>
        <button
          type="button"
          onClick={onAction}
          aria-label={`Open ${title}`}
          className="flex h-8 w-8 items-center justify-center rounded-xl border-0 bg-transparent text-[#6f6a5f] transition hover:bg-[#f4eddb] hover:text-[#1e1d1a]"
        >
          <TrendingUp size={16} />
        </button>
      </div>

      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-[36px] font-extrabold leading-none tracking-[-0.03em] text-[#1e1d1a] tabular-nums">
            {value}
          </p>
          {trendLabel && (
            <p className="mt-2.5 flex items-center gap-1.5 text-[12.5px] font-medium text-[#6f6a5f]">
              <span className="font-bold text-[#16a34a]">{trendLabel}</span>
            </p>
          )}
        </div>

        {/* Dynamic amber rounded bars */}
        <div
          className="relative flex h-[54px] items-end gap-[5px]"
          onMouseLeave={() => setHoverIdx(null)}
        >
          {visibleBars.map((bar, idx) => {
            const val = Number(bar.value || 0);
            const pct = val > 0 ? Math.max(16, Math.round((val / maxVal) * 100)) : 8;
            const active = hoverIdx === idx;
            return (
              <div
                key={bar.key || idx}
                onMouseEnter={() => setHoverIdx(idx)}
                title={bar.tooltip}
                className="w-[7px] rounded-full transition-all duration-200"
                style={{
                  height: `${pct}%`,
                  background: active
                    ? "linear-gradient(180deg, #f59e0b 0%, #d97706 100%)"
                    : "linear-gradient(180deg, #fcd34d 0%, #f5b301 100%)",
                  opacity: val > 0 ? (active ? 1 : 0.88) : 0.35,
                }}
              />
            );
          })}
          {hoverIdx !== null && visibleBars[hoverIdx]?.tooltip && (
            <div className="pointer-events-none absolute -top-9 right-0 whitespace-nowrap rounded-lg bg-[#1e1d1a] px-2.5 py-1 text-[11px] font-semibold text-[#fdfbf4] shadow-md">
              {visibleBars[hoverIdx].tooltip}
            </div>
          )}
        </div>
      </div>

      {footerStats.length > 0 && (
        <div className="grid grid-cols-3 gap-3 border-t border-[#ece5d3] pt-3.5">
          {footerStats.map((stat) => (
            <div key={stat.label} className="min-w-0">
              <strong className="block truncate text-[16px] font-bold text-[#1e1d1a] tabular-nums">
                {stat.value}
              </strong>
              <span className="mt-0.5 block truncate text-[11.5px] font-medium text-[#7e7769]">
                {stat.label}
              </span>
            </div>
          ))}
        </div>
      )}
    </article>
  );
}

/**
 * Smooth monotone cubic-spline SVG area chart matching Veylix "Revenue Trend"
 * with 1:1 pixel-ratio rendering via ResizeObserver (zero stretched dots/strokes).
 */
function buildMonotonePath(pts) {
  if (!pts.length) return "";
  if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;
  const n = pts.length;
  const dx = [];
  const dy = [];
  const slopes = [];
  for (let i = 0; i < n - 1; i += 1) {
    dx.push(pts[i + 1].x - pts[i].x || 1);
    dy.push(pts[i + 1].y - pts[i].y);
    slopes.push(dy[i] / dx[i]);
  }
  const tangents = [slopes[0]];
  for (let i = 1; i < n - 1; i += 1) {
    if (slopes[i - 1] * slopes[i] <= 0) {
      tangents.push(0);
    } else {
      tangents.push((slopes[i - 1] + slopes[i]) / 2);
    }
  }
  tangents.push(slopes[n - 2]);

  for (let i = 0; i < n - 1; i += 1) {
    if (Math.abs(slopes[i]) < 1e-6) {
      tangents[i] = 0;
      tangents[i + 1] = 0;
    } else {
      const a = tangents[i] / slopes[i];
      const b = tangents[i + 1] / slopes[i];
      const sumSq = a * a + b * b;
      if (sumSq > 9) {
        const t = 3 / Math.sqrt(sumSq);
        tangents[i] = t * a * slopes[i];
        tangents[i + 1] = t * b * slopes[i];
      }
    }
  }

  let d = `M ${pts[0].x.toFixed(2)} ${pts[0].y.toFixed(2)}`;
  for (let i = 0; i < n - 1; i += 1) {
    const seg = dx[i] / 3;
    const c1x = pts[i].x + seg;
    const c1y = pts[i].y + tangents[i] * seg;
    const c2x = pts[i + 1].x - seg;
    const c2y = pts[i + 1].y - tangents[i + 1] * seg;
    d += ` C ${c1x.toFixed(2)} ${c1y.toFixed(2)}, ${c2x.toFixed(2)} ${c2y.toFixed(2)}, ${pts[i + 1].x.toFixed(2)} ${pts[i + 1].y.toFixed(2)}`;
  }
  return d;
}

export function TrendAreaCard({
  title = "Revenue Trend",
  primaryLabel = "This period",
  secondaryLabel = "Last period",
  data = [],
  primaryKey = "value",
  secondaryKey = "compare",
  formatValue = (v) => String(v),
  onAction,
}) {
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const [chartW, setChartW] = useState(640);
  const containerRef = useRef(null);
  const rawId = useId();
  const gradId = `bqArea_${rawId.replaceAll(":", "")}`;
  const secGradId = `bqSecArea_${rawId.replaceAll(":", "")}`;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return undefined;
    const measure = () => {
      const next = Math.max(220, Math.round(el.getBoundingClientRect().width));
      setChartW(next);
    };
    measure();
    if (typeof ResizeObserver === "undefined") return undefined;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const chartH = chartW > 560 ? 210 : 148;
  const padTop = 14;
  const padBottom = 10;
  const plotH = chartH - padTop - padBottom;
  const baselineY = chartH - padBottom;

  const { maxY, midY, primaryPts, secondaryPts, linePath, areaPath, secLinePath, secAreaPath, primaryTotal, secondaryTotal } =
    useMemo(() => {
      const vals = data.flatMap((d) => [
        Number(d[primaryKey] || 0),
        secondaryLabel ? Number(d[secondaryKey] || 0) : 0,
      ]);
      const rawPeak = Math.max(1, ...vals);
      // Clean rounded top tick so grid feels intentional
      const step = rawPeak <= 10 ? 2 : rawPeak <= 50 ? 10 : rawPeak <= 200 ? 40 : Math.pow(10, Math.floor(Math.log10(rawPeak))) / 2;
      const peak = Math.ceil(rawPeak / step) * step;

      const padX = 6;
      const innerW = Math.max(10, chartW - padX * 2);
      const makePts = (key) =>
        data.map((d, i) => ({
          label: d.label || "",
          val: Number(d[key] || 0),
          x: data.length <= 1 ? chartW / 2 : padX + (i / (data.length - 1)) * innerW,
          y: baselineY - (Math.max(0, Number(d[key] || 0)) / peak) * plotH,
        }));

      const pPts = makePts(primaryKey);
      const sPts = makePts(secondaryKey);
      const pLine = buildMonotonePath(pPts);
      const pArea = pPts.length
        ? `${pLine} L ${pPts[pPts.length - 1].x.toFixed(2)} ${baselineY} L ${pPts[0].x.toFixed(2)} ${baselineY} Z`
        : "";
      const sLine = secondaryLabel ? buildMonotonePath(sPts) : "";
      const sArea = secondaryLabel && sPts.length
        ? `${sLine} L ${sPts[sPts.length - 1].x.toFixed(2)} ${baselineY} L ${sPts[0].x.toFixed(2)} ${baselineY} Z`
        : "";

      return {
        maxY: peak,
        midY: Math.round(peak / 2),
        primaryPts: pPts,
        secondaryPts: sPts,
        linePath: pLine,
        areaPath: pArea,
        secLinePath: sLine,
        secAreaPath: sArea,
        primaryTotal: pPts.reduce((sum, pt) => sum + pt.val, 0),
        secondaryTotal: sPts.reduce((sum, pt) => sum + pt.val, 0),
      };
    }, [data, primaryKey, secondaryKey, secondaryLabel, chartW, baselineY, plotH]);

  const xTicks = useMemo(() => {
    if (data.length <= 1) return primaryPts;
    const maxLabels = chartW > 640 ? 6 : 4;
    if (data.length <= maxLabels) return primaryPts;
    const indices = new Set();
    for (let i = 0; i < maxLabels; i += 1) {
      indices.add(Math.round((i / (maxLabels - 1)) * (data.length - 1)));
    }
    return [...indices].sort((a, b) => a - b).map((idx) => primaryPts[idx]);
  }, [data.length, primaryPts, chartW]);

  const hoveredPrimary = hoveredIdx !== null ? primaryPts[hoveredIdx] : null;
  const hoveredSecondary = hoveredIdx !== null ? secondaryPts[hoveredIdx] : null;

  function handlePointerMove(event) {
    if (!primaryPts.length) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const relX = event.clientX - rect.left;
    let best = 0;
    let bestDist = Infinity;
    for (let i = 0; i < primaryPts.length; i += 1) {
      const dist = Math.abs(primaryPts[i].x - relX);
      if (dist < bestDist) {
        bestDist = dist;
        best = i;
      }
    }
    setHoveredIdx(best);
  }

  return (
    <article className="bq-bento flex flex-col gap-4 p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-[16px] font-bold tracking-[-0.015em] text-[#1e1d1a]">
            {title}
          </h2>
          <div className="mt-2 flex flex-wrap items-center gap-3 text-[12px] font-medium text-[#6f6a5f]">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fef4d1]/85 px-2.5 py-0.5 text-[#7a5200]">
              <span className="h-2 w-2 rounded-full bg-[#eab308]" />
              <span>{primaryLabel}</span>
              <strong className="ml-0.5 font-bold text-[#1e1d1a] tabular-nums">
                {formatValue(primaryTotal)}
              </strong>
            </span>
            {secondaryLabel && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eaf7f0]/85 px-2.5 py-0.5 text-[#047857]">
                <span className="h-2 w-2 rounded-full bg-[#10b981]" />
                <span>{secondaryLabel}</span>
                <strong className="ml-0.5 font-bold text-[#1e1d1a] tabular-nums">
                  {formatValue(secondaryTotal)}
                </strong>
              </span>
            )}
          </div>
        </div>
        {onAction && (
          <button
            type="button"
            onClick={onAction}
            aria-label={`Expand ${title}`}
            className="flex h-8 w-8 items-center justify-center rounded-xl border-0 bg-transparent text-[#6f6a5f] transition hover:bg-[#f4eddb] hover:text-[#1e1d1a]"
          >
            <ArrowUpRight size={15} />
          </button>
        )}
      </div>

      <div className="relative flex gap-3 pt-1">
        {/* Y-Axis Labels */}
        <div
          className="flex shrink-0 flex-col justify-between text-right text-[11px] font-medium text-[#8a8272] tabular-nums"
          style={{ height: chartH, paddingTop: padTop - 6, paddingBottom: padBottom - 4 }}
        >
          <span>{formatValue(maxY)}</span>
          <span>{formatValue(midY)}</span>
          <span>0</span>
        </div>

        {/* Crisp 1:1 Pixel-Ratio SVG Canvas */}
        <div className="min-w-0 flex-1" ref={containerRef}>
          <div className="relative w-full" style={{ height: chartH }}>
            <svg
              width={chartW}
              height={chartH}
              viewBox={`0 0 ${chartW} ${chartH}`}
              className="block h-full w-full cursor-crosshair overflow-visible"
              role="img"
              aria-label={title}
              onMouseMove={handlePointerMove}
              onMouseLeave={() => setHoveredIdx(null)}
            >
              <defs>
                <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f5b301" stopOpacity="0.28" />
                  <stop offset="75%" stopColor="#f5b301" stopOpacity="0.06" />
                  <stop offset="100%" stopColor="#f5b301" stopOpacity="0" />
                </linearGradient>
                <linearGradient id={secGradId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="0.16" />
                  <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
                </linearGradient>
              </defs>

              {/* Dashed horizontal grid lines */}
              {[padTop, padTop + plotH / 2, baselineY].map((yPos, idx) => (
                <line
                  key={yPos}
                  x1="0"
                  y1={yPos}
                  x2={chartW}
                  y2={yPos}
                  stroke={idx === 2 ? "#e2d9c5" : "#ece4d2"}
                  strokeWidth="1"
                  strokeDasharray={idx === 2 ? undefined : "4 5"}
                />
              ))}

              {/* Secondary series (emerald) */}
              {secAreaPath && <path d={secAreaPath} fill={`url(#${secGradId})`} />}
              {secLinePath && (
                <path
                  d={secLinePath}
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              {/* Primary series (warm amber gold) */}
              {areaPath && <path d={areaPath} fill={`url(#${gradId})`} />}
              {linePath && (
                <path
                  d={linePath}
                  fill="none"
                  stroke="#e8a400"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              {/* Hover crosshair + crisp circular dots */}
              {hoveredPrimary && (
                <>
                  <line
                    x1={hoveredPrimary.x}
                    y1={padTop}
                    x2={hoveredPrimary.x}
                    y2={baselineY}
                    stroke="#c9bfa8"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                  />
                  {secondaryLabel && hoveredSecondary && (
                    <circle
                      cx={hoveredSecondary.x}
                      cy={hoveredSecondary.y}
                      r="4.5"
                      fill="#fffdf8"
                      stroke="#10b981"
                      strokeWidth="2.2"
                    />
                  )}
                  <circle
                    cx={hoveredPrimary.x}
                    cy={hoveredPrimary.y}
                    r="5.2"
                    fill="#fffdf8"
                    stroke="#e8a400"
                    strokeWidth="2.5"
                  />
                </>
              )}
            </svg>

            {/* Pure-white floating hover tooltip matching theme */}
            {hoveredPrimary && (
              <div
                className="pointer-events-none absolute top-0 z-10 min-w-[146px] -translate-y-2 rounded-2xl border border-[#ece4d2] bg-[#fffdf8]/98 px-3.5 py-2.5 shadow-[0_14px_30px_-10px_rgba(42,34,18,0.22)]"
                style={{
                  left:
                    hoveredPrimary.x > chartW * 0.72
                      ? undefined
                      : `${Math.max(0, hoveredPrimary.x + 14)}px`,
                  right:
                    hoveredPrimary.x > chartW * 0.72
                      ? `${Math.max(0, chartW - hoveredPrimary.x + 14)}px`
                      : undefined,
                }}
              >
                <span className="mb-1.5 block text-[11px] font-bold text-[#7a7364]">
                  {hoveredPrimary.label}
                </span>
                <div className="flex items-center justify-between gap-4 text-[12px]">
                  <span className="inline-flex items-center gap-1.5 font-medium text-[#4f4b42]">
                    <span className="h-2 w-2 rounded-full bg-[#e8a400]" />
                    {primaryLabel}
                  </span>
                  <strong className="font-extrabold text-[#1e1d1a] tabular-nums">
                    {formatValue(hoveredPrimary.val)}
                  </strong>
                </div>
                {secondaryLabel && hoveredSecondary && (
                  <div className="mt-1 flex items-center justify-between gap-4 text-[12px]">
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#4f4b42]">
                      <span className="h-2 w-2 rounded-full bg-[#10b981]" />
                      {secondaryLabel}
                    </span>
                    <strong className="font-extrabold text-[#1e1d1a] tabular-nums">
                      {formatValue(hoveredSecondary.val)}
                    </strong>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* X-Axis labels aligned beneath actual points */}
          <div className="relative mt-2 h-4 text-[11px] font-medium text-[#8a8272]">
            {xTicks.map((pt, i) => (
              <span
                key={`${pt.label}-${i}`}
                style={{
                  left: `${(pt.x / chartW) * 100}%`,
                  transform:
                    i === 0
                      ? "translateX(0%)"
                      : i === xTicks.length - 1
                        ? "translateX(-100%)"
                        : "translateX(-50%)",
                }}
                className="absolute top-0 whitespace-nowrap"
              >
                {pt.label}
              </span>
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}

const MINI_ICON_TONES = {
  butter: "bg-[#fef4d1] text-[#b45309]",
  mint: "bg-[#e6f8ef] text-[#059669]",
  neutral: "bg-[#f2ede0] text-[#595449]",
  sky: "bg-[#e8f3fe] text-[#2563eb]",
  peach: "bg-[#fcebe6] text-[#c2410c]",
  violet: "bg-[#f2edfe] text-[#7c3aed]",
};

export function MiniKpiTile({ icon: Icon, label, value, meta, tone = "neutral" }) {
  return (
    <article className="bq-bento flex items-center gap-3.5 px-4 py-3.5">
      {Icon && (
        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${
            MINI_ICON_TONES[tone] || MINI_ICON_TONES.neutral
          }`}
        >
          <Icon size={18} strokeWidth={2} />
        </span>
      )}
      <div className="min-w-0 leading-tight">
        <span className="block truncate text-[12px] font-medium text-[#6f6a5f]">
          {label}
        </span>
        <div className="mt-1 flex items-baseline gap-2">
          <strong className="text-[20px] font-extrabold tracking-[-0.02em] text-[#1e1d1a] tabular-nums">
            {value}
          </strong>
          {meta && (
            <span className="truncate text-[11px] font-semibold text-[#16a34a]">
              {meta}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}

const ROW_PASTEL = [
  { bg: "bg-[#eef9f3]", icon: "bg-[#d4f2e2] text-[#0b8a55]", bar: "linear-gradient(90deg, #34d399 0%, #10b981 100%)" },
  { bg: "bg-[#fef7dd]", icon: "bg-[#fde8a3] text-[#b45309]", bar: "linear-gradient(90deg, #fcd34d 0%, #f59e0b 100%)" },
  { bg: "bg-[#eff6ff]", icon: "bg-[#d8eafe] text-[#1d4ed8]", bar: "linear-gradient(90deg, #60a5fa 0%, #2563eb 100%)" },
  { bg: "bg-[#f6f1fe]", icon: "bg-[#e7dafd] text-[#6d28d9]", bar: "linear-gradient(90deg, #a78bfa 0%, #7c3aed 100%)" },
  { bg: "bg-[#fdf1ec]", icon: "bg-[#fadacf] text-[#c2410c]", bar: "linear-gradient(90deg, #fb923c 0%, #ea580c 100%)" },
];

export function ProgressListCard({
  title,
  actionLabel = "View all",
  onAction,
  items = [],
  emptyText = "No data yet.",
}) {
  const maxVal = Math.max(1, ...items.map((i) => Number(i.value || 0)));

  return (
    <article className="bq-bento flex flex-col gap-3.5 p-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-[15.5px] font-bold text-[#1e1d1a]">{title}</h2>
        {onAction && (
          <button
            type="button"
            onClick={onAction}
            className="inline-flex items-center gap-1 border-0 bg-transparent text-[12px] font-semibold text-[#6f6a5f] transition hover:text-[#1e1d1a]"
          >
            {actionLabel} <ArrowRight size={13} />
          </button>
        )}
      </div>

      {items.length ? (
        <div className="flex flex-col gap-2.5">
          {items.map((item, idx) => {
            const palette = ROW_PASTEL[idx % ROW_PASTEL.length];
            const Icon = item.icon;
            const pct = Math.max(
              6,
              Math.round((Number(item.value || 0) / maxVal) * 100)
            );
            return (
              <div
                key={item.key || idx}
                className={`rounded-2xl border border-white/80 px-3.5 py-2.5 ${palette.bg}`}
              >
                <div className="mb-2 flex items-center gap-2.5">
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold ${palette.icon}`}
                  >
                    {Icon ? <Icon size={14} /> : item.badge || idx + 1}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-[13px] font-semibold text-[#1e1d1a]">
                    {item.label}
                  </span>
                  <strong className="text-[13px] font-bold text-[#1e1d1a] tabular-nums">
                    {item.valueLabel ?? item.value}
                  </strong>
                </div>
                <div className="h-[5px] w-full overflow-hidden rounded-full bg-white/80">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${pct}%`, background: palette.bar }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <p className="rounded-2xl bg-[#f7f2e4] px-4 py-6 text-center text-[13px] text-[#7e7769]">
          {emptyText}
        </p>
      )}
    </article>
  );
}

const BADGE_TONES = {
  mint: "bg-[#d4f2e2] text-[#047857]",
  sky: "bg-[#dbeafe] text-[#1d4ed8]",
  butter: "bg-[#fde8a3] text-[#92400e]",
  peach: "bg-[#fadacf] text-[#b91c1c]",
  neutral: "bg-[#ebe5d5] text-[#46433c]",
};

export function StatusFeedCard({
  title,
  actionLabel = "View all",
  onAction,
  items = [],
  emptyText = "No activity recorded yet.",
}) {
  return (
    <article className="bq-bento flex flex-col gap-3.5 p-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-[15.5px] font-bold text-[#1e1d1a]">{title}</h2>
        {onAction && (
          <button
            type="button"
            onClick={onAction}
            className="inline-flex items-center gap-1 border-0 bg-transparent text-[12px] font-semibold text-[#6f6a5f] transition hover:text-[#1e1d1a]"
          >
            {actionLabel} <ArrowRight size={13} />
          </button>
        )}
      </div>

      {items.length ? (
        <div className="flex flex-col gap-2.5">
          {items.map((item, idx) => {
            const palette = ROW_PASTEL[idx % ROW_PASTEL.length];
            const Icon = item.icon;
            const badgeCls =
              BADGE_TONES[item.statusTone] || BADGE_TONES.neutral;
            return (
              <div
                key={item.key || idx}
                className={`flex items-start justify-between gap-3 rounded-2xl border border-white/80 px-3.5 py-2.5 ${palette.bg}`}
              >
                <div className="flex min-w-0 items-start gap-2.5">
                  {item.avatar ? (
                    item.avatar
                  ) : (
                    <span
                      className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${palette.icon}`}
                    >
                      {Icon ? <Icon size={14} /> : idx + 1}
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-bold text-[#1e1d1a]">
                      {item.title}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                      {item.badgeLabel && (
                        <span
                          className={`inline-flex rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${badgeCls}`}
                        >
                          {item.badgeLabel}
                        </span>
                      )}
                      {item.meta && (
                        <span className="truncate text-[11px] text-[#6f6a5f]">
                          {item.meta}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                {item.time && (
                  <time className="shrink-0 text-[11px] font-medium text-[#7e7769]">
                    {item.time}
                  </time>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <p className="rounded-2xl bg-[#f7f2e4] px-4 py-6 text-center text-[13px] text-[#7e7769]">
          {emptyText}
        </p>
      )}
    </article>
  );
}

/**
 * Dynamic multi-segment SVG Donut Chart matching Veylix "Inventory Status" / "Payment Methods"
 * with interactive pure-white hover tooltip matching the reference screenshot.
 */
export function DonutStatusCard({
  title,
  actionLabel = "View all",
  onAction,
  centerValue,
  centerLabel,
  segments = [],
  totalLabel,
  totalValue,
  unitLabel = "items",
  showPercentColumn = false,
  showCounts = true,
}) {
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const size = 152;
  const stroke = 19;
  const radius = (size - stroke) / 2;
  const circ = 2 * Math.PI * radius;
  const total = Math.max(
    1,
    segments.reduce((sum, s) => sum + Number(s.value || 0), 0)
  );

  const computedSegments = segments.reduce((list, seg, idx) => {
    const prevEnd = idx === 0 ? 0 : list[idx - 1].end;
    const frac = Number(seg.value || 0) / total;
    list.push({
      ...seg,
      frac,
      pct: (frac * 100).toFixed(1),
      dash: frac * circ,
      offset: -prevEnd * circ,
      end: prevEnd + frac,
    });
    return list;
  }, []);

  const hoveredSeg = hoveredIdx !== null ? computedSegments[hoveredIdx] : null;

  return (
    <article className="bq-bento flex h-full flex-col gap-4 p-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-[16px] font-bold tracking-[-0.015em] text-[#1e1d1a]">{title}</h2>
        {onAction && (
          <button
            type="button"
            onClick={onAction}
            className="inline-flex items-center gap-1 border-0 bg-transparent text-[12.5px] font-medium text-[#6f6a5f] transition hover:text-[#1e1d1a]"
          >
            {actionLabel} <ArrowRight size={13} />
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col items-center gap-6 sm:flex-row sm:items-center">
        <div
          className="relative h-[152px] w-[152px] shrink-0"
          onMouseLeave={() => setHoveredIdx(null)}
        >
          <svg
            width={size}
            height={size}
            viewBox={`0 0 ${size} ${size}`}
            className="-rotate-90 overflow-visible"
            role="img"
            aria-label={title}
          >
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke="#ede6d4"
              strokeWidth={stroke}
            />
            {computedSegments.map((seg, idx) => {
              if (seg.dash <= 0) return null;
              const isActive = hoveredIdx === idx;
              return (
                <circle
                  key={seg.label}
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth={isActive ? stroke + 4 : stroke}
                  strokeDasharray={`${seg.dash} ${circ}`}
                  strokeDashoffset={seg.offset}
                  className="cursor-pointer transition-all duration-200"
                  style={{ opacity: hoveredIdx === null || isActive ? 1 : 0.45 }}
                  onMouseEnter={() => setHoveredIdx(idx)}
                />
              );
            })}
          </svg>

          {/* Center readout */}
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center leading-tight">
            <strong className="text-[28px] font-extrabold tracking-[-0.03em] text-[#1e1d1a] tabular-nums">
              {hoveredSeg ? `${Math.round(hoveredSeg.frac * 100)}%` : centerValue}
            </strong>
            <span className="mt-0.5 text-[12px] font-medium text-[#767062]">
              {hoveredSeg ? hoveredSeg.label : centerLabel}
            </span>
          </div>

          {/* Pure-white floating hover tooltip matching reference screenshot */}
          {hoveredSeg && (
            <div
              className="pointer-events-none absolute -top-3 left-1/2 z-30 min-w-[168px] -translate-x-1/2 -translate-y-full rounded-2xl border border-[#ece5d5] bg-white px-4 py-2.5 shadow-[0_14px_32px_-8px_rgba(40,32,16,0.22)]"
            >
              <strong className="block text-[13px] font-bold text-[#1e1d1a]">
                {hoveredSeg.label}
              </strong>
              <span className="mt-0.5 flex items-center gap-1.5 whitespace-nowrap text-[12px] font-medium text-[#5e594f]">
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: hoveredSeg.color }}
                />
                {hoveredSeg.tooltipText ||
                  `${Number(hoveredSeg.value || 0).toLocaleString("en-IN")} ${unitLabel} · ${hoveredSeg.pct}%`}
              </span>
            </div>
          )}
        </div>

        <div className="flex w-full min-w-0 flex-1 flex-col gap-3">
          {computedSegments.map((seg, idx) => {
            const isActive = hoveredIdx === idx;
            return (
              <div
                key={seg.label}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl px-2 py-1 text-[13.5px] transition ${
                  isActive ? "bg-[#f5eedc]/90" : "hover:bg-[#f7f2e4]/60"
                }`}
              >
                <span className="flex min-w-0 items-center gap-2.5 font-medium text-[#3c382f]">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-[3px]"
                    style={{ backgroundColor: seg.color }}
                  />
                  <span className="truncate">{seg.label}</span>
                </span>
                {showPercentColumn ? (
                  <strong className="font-bold text-[#1e1d1a] tabular-nums">
                    {seg.valueLabel ?? `${Math.round(seg.frac * 100)}%`}
                  </strong>
                ) : (
                  showCounts && (
                    <strong className="font-bold text-[#1e1d1a] tabular-nums">
                      {seg.valueLabel ?? Number(seg.value || 0).toLocaleString("en-IN")}
                    </strong>
                  )
                )}
              </div>
            );
          })}
          {totalLabel && (
            <div className="mt-1 flex items-center justify-between border-t border-[#e5dcc6] px-2 pt-2.5 text-[13px]">
              <span className="font-medium text-[#767062]">{totalLabel}</span>
              <strong className="font-bold text-[#1e1d1a] tabular-nums">
                {totalValue}
              </strong>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

/**
 * Ranked Top Products card with real product thumbnails + pagination.
 */
export function TopProductsCard({
  title = "Top Products",
  products = [],
  pageSize = 3,
  onViewAll,
  onSelectProduct,
}) {
  const [page, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(products.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const slice = products.slice((safePage - 1) * pageSize, safePage * pageSize);
  const rowColors = [
    { bg: "bg-[#eaf7f0]", rankBg: "bg-[#fdeaa6] text-[#8a5d00]" },
    { bg: "bg-[#eef4fb]", rankBg: "bg-[#e5e9f0] text-[#334155]" },
    { bg: "bg-[#f4eff9]", rankBg: "bg-[#f7d8b5] text-[#9a4a10]" },
  ];

  return (
    <article className="bq-bento flex h-full flex-col gap-3.5 p-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-[16px] font-bold tracking-[-0.015em] text-[#1e1d1a]">{title}</h2>
        <div className="flex items-center gap-2">
          {totalPages > 1 && (
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label="Previous products page"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="flex h-7 w-7 items-center justify-center rounded-full border border-[#e5dcc6] bg-white/80 text-[#3c382f] transition hover:bg-white disabled:opacity-35"
              >
                <ChevronLeft size={14} />
              </button>
              <span className="min-w-[34px] text-center text-[11.5px] font-semibold text-[#6f6a5f] tabular-nums">
                {safePage}/{totalPages}
              </span>
              <button
                type="button"
                aria-label="Next products page"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="flex h-7 w-7 items-center justify-center rounded-full border border-[#e5dcc6] bg-white/80 text-[#3c382f] transition hover:bg-white disabled:opacity-35"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          )}
          {onViewAll && (
            <button
              type="button"
              onClick={onViewAll}
              className="inline-flex items-center gap-1 border-0 bg-transparent text-[12.5px] font-medium text-[#6f6a5f] transition hover:text-[#1e1d1a]"
            >
              View all <ArrowRight size={13} />
            </button>
          )}
        </div>
      </div>

      {slice.length ? (
        <div className="flex flex-1 flex-col gap-2.5">
          {slice.map((product, idx) => {
            const globalRank = (safePage - 1) * pageSize + idx + 1;
            const style = rowColors[idx % rowColors.length];
            const imgSrc = product.image
              ? product.image.startsWith("/src/")
                ? product.image
                : apiAssetUrl(product.image)
              : "";
            return (
              <button
                key={product._id || product.slug || globalRank}
                type="button"
                onClick={() => onSelectProduct?.(product)}
                className={`flex w-full items-center gap-3 rounded-2xl border border-white/80 px-3.5 py-2.5 text-left transition hover:-translate-y-[1px] hover:shadow-sm ${style.bg}`}
              >
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[11.5px] font-bold ${style.rankBg}`}
                >
                  {globalRank}
                </span>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white/90 ring-1 ring-[#e6dec9]">
                  {imgSrc ? (
                    <img
                      src={imgSrc}
                      alt={product.name}
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <Box size={16} className="text-[#8a8272]" />
                  )}
                </span>
                <span className="min-w-0 flex-1 leading-tight">
                  <strong className="block truncate text-[13.5px] font-bold text-[#1e1d1a]">
                    {product.name}
                  </strong>
                  <span className="mt-0.5 block truncate text-[11.5px] font-medium text-[#6f6a5f]">
                    {product.category || "Blinq Product"}
                  </span>
                </span>
                <strong className="shrink-0 text-[14.5px] font-extrabold text-[#1e1d1a] tabular-nums">
                  {formatINR(product.price || 0)}
                </strong>
              </button>
            );
          })}
        </div>
      ) : (
        <p className="rounded-2xl bg-[#f7f2e4] px-4 py-8 text-center text-[13px] text-[#7e7769]">
          No products found yet.
        </p>
      )}
    </article>
  );
}

/**
 * Veylix "Quick Actions" pastel 3x2 bar.
 */
const QUICK_TONES = {
  mint: { bg: "bg-[#eaf7f0] hover:bg-[#ddf2e6]", icon: "bg-[#d4f2e2] text-[#059669]" },
  sky: { bg: "bg-[#eef4fb] hover:bg-[#e1ecf9]", icon: "bg-[#fef0b8] text-[#b45309]" },
  violet: { bg: "bg-[#f4eff9] hover:bg-[#ebe3f5]", icon: "bg-[#fef0b8] text-[#b45309]" },
  peach: { bg: "bg-[#fdf1eb] hover:bg-[#f9e6dc]", icon: "bg-[#f9dcd0] text-[#b91c1c]" },
  butter: { bg: "bg-[#fdf8e6] hover:bg-[#f8efd1]", icon: "bg-[#d4f2e2] text-[#059669]" },
  sage: { bg: "bg-[#eff7f1] hover:bg-[#e1f1e5]", icon: "bg-[#fef0b8] text-[#b45309]" },
};

export function QuickActionsCard({ title = "Quick Actions", actions = [] }) {
  return (
    <article className="bq-bento flex flex-col gap-3.5 p-5">
      <h2 className="text-[16px] font-bold tracking-[-0.015em] text-[#1e1d1a]">{title}</h2>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {actions.map((action) => {
          const Icon = action.icon;
          const tone = QUICK_TONES[action.tone] || QUICK_TONES.mint;
          return (
            <button
              key={action.label}
              type="button"
              onClick={action.onClick}
              className={`flex items-center gap-3 rounded-2xl border border-white/80 px-3.5 py-3 text-left transition hover:-translate-y-[1px] hover:shadow-sm ${tone.bg}`}
            >
              {Icon && (
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${tone.icon}`}
                >
                  <Icon size={16} strokeWidth={2.1} />
                </span>
              )}
              <span className="flex-1 truncate text-[13.5px] font-semibold text-[#1e1d1a]">
                {action.label}
              </span>
              <ChevronRight size={15} className="shrink-0 text-[#6f6a5f]" />
            </button>
          );
        })}
      </div>
    </article>
  );
}
