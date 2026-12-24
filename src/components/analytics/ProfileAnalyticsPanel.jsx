import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  Bookmark,
  Clock,
  Copy,
  Download,
  Eye,
  Globe,
  Link2,
  MapPin,
  Monitor,
  MousePointerClick,
  Nfc,
  QrCode,
  RefreshCw,
  Smartphone,
  Sparkles,
  Tablet,
  TrendingUp,
  UserCheck,
  Users,
} from "lucide-react";
import { apiRequest } from "../../api/client.js";
import { notifyError, notifyInfo, notifySuccess } from "../../common/notifications.js";
import Loader from "../common/Loader.jsx";
import {
  PageHeader,
  SecondaryButton,
  StatusPill,
} from "../dashboard-shell/index.js";

const DAY_OPTIONS = [
  { value: 7, label: "Last 7 days" },
  { value: 14, label: "Last 14 days" },
  { value: 30, label: "Last 30 days" },
  { value: 90, label: "Last 90 days" },
  { value: 365, label: "Last 12 months" },
];

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const HOURS = Array.from({ length: 24 }, (_, h) => h);

function DeltaBadge({ pct }) {
  if (pct === null) {
    return (
      <span className="inline-flex items-center gap-0.5 rounded-full bg-[#fef3c7] px-2 py-0.5 text-[10.5px] font-bold text-[#92400e]">
        <ArrowUpRight size={11} /> New
      </span>
    );
  }
  if (pct > 0) {
    return (
      <span className="inline-flex items-center gap-0.5 rounded-full bg-[#dcfce7] px-2 py-0.5 text-[10.5px] font-bold text-[#15803d]">
        <ArrowUpRight size={11} /> +{pct}%
      </span>
    );
  }
  if (pct < 0) {
    return (
      <span className="inline-flex items-center gap-0.5 rounded-full bg-[#fee2e2] px-2 py-0.5 text-[10.5px] font-bold text-[#b91c1c]">
        <ArrowDownRight size={11} /> {pct}%
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full bg-[#f1ecdf] px-2 py-0.5 text-[10.5px] font-bold text-[#746b59]">
      0% vs prev
    </span>
  );
}

function MiniSparkline({ values = [], color = "#eab308" }) {
  const pts = values.length > 1 ? values : [0, 0];
  const max = Math.max(1, ...pts);
  const w = 120;
  const h = 32;
  const path = pts
    .map((v, i) => {
      const x = (i / Math.max(1, pts.length - 1)) * w;
      const y = h - 3 - (v / max) * (h - 6);
      return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-8 w-full overflow-visible" aria-hidden="true">
      <path d={path} fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function DonutChart({ segments = [], centerValue = "0", centerLabel = "Total", size = 128 }) {
  const total = segments.reduce((sum, s) => sum + Number(s.value || 0), 0);
  const r = 48;
  const circ = 2 * Math.PI * r;
  let offset = 0;

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
        <circle cx="60" cy="60" r={r} fill="none" stroke="#f1ecdf" strokeWidth="14" />
        {total > 0 &&
          segments.map((seg) => {
            const val = Number(seg.value || 0);
            if (val <= 0) return null;
            const len = (val / total) * circ;
            const dashOffset = -offset;
            offset += len;
            return (
              <circle
                key={seg.label}
                cx="60"
                cy="60"
                r={r}
                fill="none"
                stroke={seg.color}
                strokeWidth="14"
                strokeDasharray={`${len} ${circ - len}`}
                strokeDashoffset={dashOffset}
                strokeLinecap="butt"
              />
            );
          })}
      </svg>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center leading-tight">
        <strong className="text-[19px] font-extrabold text-[#1e1d1a] tabular-nums">
          {centerValue}
        </strong>
        <span className="text-[10px] font-semibold uppercase tracking-wide text-[#8a8272]">
          {centerLabel}
        </span>
      </div>
    </div>
  );
}

function MainViewsChart({ chart = [], seriesKey = "views", mode = "line", showAvg = false }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const values = chart.map((pt) => Number(pt[seriesKey] || 0));
  const maxVal = Math.max(4, ...values);
  const avgVal = values.length ? values.reduce((a, b) => a + b, 0) / values.length : 0;

  const width = 760;
  const height = 220;
  const padL = 36;
  const padR = 16;
  const padT = 18;
  const padB = 34;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const xAt = (i) =>
    chart.length <= 1 ? padL + plotW / 2 : padL + (i / (chart.length - 1)) * plotW;
  const yAt = (v) => padT + plotH - (v / maxVal) * plotH;

  const linePath = chart
    .map((pt, i) => `${i === 0 ? "M" : "L"}${xAt(i).toFixed(1)},${yAt(Number(pt[seriesKey] || 0)).toFixed(1)}`)
    .join(" ");
  const areaPath = chart.length
    ? `${linePath} L${xAt(chart.length - 1).toFixed(1)},${(padT + plotH).toFixed(1)} L${xAt(0).toFixed(1)},${(padT + plotH).toFixed(1)} Z`
    : "";

  const yTicks = [0, Math.round(maxVal * 0.5), maxVal];
  const labelEvery = chart.length > 20 ? Math.ceil(chart.length / 8) : chart.length > 10 ? 2 : 1;
  const hovered = hoveredIdx !== null ? chart[hoveredIdx] : null;
  const hasAny = values.some((v) => v > 0);

  const seriesColor =
    seriesKey === "nfc"
      ? "#0d9488"
      : seriesKey === "qr"
        ? "#2563eb"
        : seriesKey === "unique"
          ? "#059669"
          : "#eab308";

  if (!hasAny) {
    return (
      <div className="flex h-[220px] flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-[#e3dac6] bg-[#fbf8f1] text-center">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#fef3c7] text-[#b45309]">
          <TrendingUp size={18} />
        </span>
        <strong className="text-[13.5px] font-bold text-[#1e1d1a]">
          No {seriesKey === "views" ? "views" : seriesKey} in this range yet
        </strong>
        <p className="m-0 max-w-[300px] text-[12px] text-[#7a7364]">
          Share your Blinq profile link, QR code, or tap your NFC card once — your live chart appears here.
        </p>
      </div>
    );
  }

  return (
    <div className="relative w-full">
      {hovered && (
        <div
          className="pointer-events-none absolute right-2 top-0 z-10 flex items-center gap-3 rounded-xl border border-solid border-[#e3dac6] bg-[#1e1d1a] px-3 py-1.5 text-[11.5px] font-semibold text-[#fdfbf4] shadow-lg"
        >
          <span className="text-[#fde047]">{hovered.label}</span>
          <span>Views: {hovered.views}</span>
          <span className="hidden sm:inline">Unique: {hovered.unique}</span>
          <span className="hidden md:inline">NFC: {hovered.nfc} · QR: {hovered.qr}</span>
        </div>
      )}

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-[220px] w-full overflow-visible"
        onMouseLeave={() => setHoveredIdx(null)}
      >
        <defs>
          <linearGradient id={`bqAnaFill-${seriesKey}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={seriesColor} stopOpacity="0.34" />
            <stop offset="100%" stopColor={seriesColor} stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {yTicks.map((tick) => {
          const y = yAt(tick);
          return (
            <g key={tick}>
              <line
                x1={padL}
                x2={width - padR}
                y1={y}
                y2={y}
                stroke="#ece4d3"
                strokeDasharray={tick === 0 ? "0" : "4 4"}
              />
              <text
                x={padL - 8}
                y={y + 4}
                textAnchor="end"
                fill="#8a8272"
                fontSize="10.5"
                fontWeight="600"
              >
                {tick}
              </text>
            </g>
          );
        })}

        {showAvg && avgVal > 0 && (
          <line
            x1={padL}
            x2={width - padR}
            y1={yAt(avgVal)}
            y2={yAt(avgVal)}
            stroke="#92400e"
            strokeWidth="1.4"
            strokeDasharray="6 4"
            opacity="0.7"
          />
        )}

        {mode === "line" ? (
          <>
            <path d={areaPath} fill={`url(#bqAnaFill-${seriesKey})`} />
            <path
              d={linePath}
              fill="none"
              stroke={seriesColor}
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {chart.map((pt, i) => {
              const x = xAt(i);
              const y = yAt(Number(pt[seriesKey] || 0));
              const active = hoveredIdx === i;
              return (
                <g key={pt.key} onMouseEnter={() => setHoveredIdx(i)}>
                  <rect
                    x={x - plotW / Math.max(2, chart.length * 2)}
                    y={padT}
                    width={plotW / Math.max(1, chart.length)}
                    height={plotH}
                    fill="transparent"
                  />
                  {active && (
                    <line
                      x1={x}
                      x2={x}
                      y1={padT}
                      y2={padT + plotH}
                      stroke={seriesColor}
                      strokeDasharray="3 3"
                    />
                  )}
                  <circle
                    cx={x}
                    cy={y}
                    r={active ? 5 : chart.length <= 16 ? 3.2 : 0}
                    fill="#fffdf8"
                    stroke={seriesColor}
                    strokeWidth="2.2"
                  />
                </g>
              );
            })}
          </>
        ) : (
          chart.map((pt, i) => {
            const val = Number(pt[seriesKey] || 0);
            const barW = Math.max(6, Math.min(34, (plotW / Math.max(1, chart.length)) * 0.64));
            const x = xAt(i) - barW / 2;
            const y = yAt(val);
            const barH = Math.max(2, padT + plotH - y);
            const active = hoveredIdx === i;
            return (
              <rect
                key={pt.key}
                x={x}
                y={val > 0 ? y : padT + plotH - 2}
                width={barW}
                height={val > 0 ? barH : 2}
                rx="5"
                fill={val > 0 ? seriesColor : "#ece4d3"}
                opacity={active ? 1 : 0.88}
                onMouseEnter={() => setHoveredIdx(i)}
                className="transition-opacity"
              />
            );
          })
        )}

        {chart.map((pt, i) => {
          if (i % labelEvery !== 0 && i !== chart.length - 1) return null;
          return (
            <text
              key={`lbl-${pt.key}`}
              x={xAt(i)}
              y={height - 10}
              textAnchor="middle"
              fill="#7a7364"
              fontSize="10.5"
              fontWeight="600"
            >
              {pt.label}
            </text>
          );
        })}
      </svg>
    </div>
  );
}

export default function ProfileAnalyticsPanel({
  productSlug,
  profileUrl = "",
  title = "Analytics.",
  subtitle = "Full real-time performance across taps, QR scans, locations, clicks & campaigns.",
}) {
  const [token] = useState(() => {
    try {
      const s = JSON.parse(sessionStorage.getItem("blinq.session") || "{}");
      return s?.accessToken || "";
    } catch {
      return "";
    }
  });

  const [days, setDays] = useState(30);
  const [granularity, setGranularity] = useState("day"); // hour | day | month
  const [seriesKey, setSeriesKey] = useState("views"); // views | unique | nfc | qr
  const [chartMode, setChartMode] = useState("line"); // line | bar
  const [showAvg, setShowAvg] = useState(false);
  const [locTab, setLocTab] = useState("countries"); // countries | cities

  // UTM Quick Link Builder
  const [utmOpen, setUtmOpen] = useState(false);
  const [utmSource, setUtmSource] = useState("instagram");
  const [utmMedium, setUtmMedium] = useState("bio");
  const [utmCampaign, setUtmCampaign] = useState("launch");

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadInsights = useCallback(
    async ({ silent = false } = {}) => {
      if (!token || !productSlug) return;
      if (silent) setRefreshing(true);
      else setLoading(true);
      try {
        const res = await apiRequest(
          `/profile-cards/${productSlug}/insights?days=${days}&granularity=${granularity}`,
          { token }
        );
        setData(res?.data || null);
      } catch (err) {
        if (!err.notificationShown) {
          notifyError(err.message || "Could not load analytics.");
        }
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [token, productSlug, days, granularity]
  );

  useEffect(() => {
    void loadInsights();
  }, [loadInsights]);

  const heatmapGrid = useMemo(() => {
    const map = new Map();
    let maxCount = 0;
    for (const row of data?.peakHours || []) {
      const k = `${row.dow}-${row.hour}`;
      map.set(k, row.count);
      if (row.count > maxCount) maxCount = row.count;
    }
    return { map, maxCount: Math.max(1, maxCount) };
  }, [data?.peakHours]);

  const builtUtmUrl = useMemo(() => {
    const base = String(profileUrl || "").split("?")[0];
    if (!base) return "";
    const params = new URLSearchParams();
    if (utmSource.trim()) params.set("utm_source", utmSource.trim().toLowerCase());
    if (utmMedium.trim()) params.set("utm_medium", utmMedium.trim().toLowerCase());
    if (utmCampaign.trim()) params.set("utm_campaign", utmCampaign.trim().toLowerCase());
    const qs = params.toString();
    return qs ? `${base}?${qs}` : base;
  }, [profileUrl, utmSource, utmMedium, utmCampaign]);

  const exportCsv = () => {
    if (!data?.chart?.length) {
      notifyInfo("No analytics data to export yet.");
      return;
    }
    const header = ["Period", "Views", "Unique Visitors", "NFC Taps", "QR Scans", "Direct Links"];
    const rows = data.chart.map((pt) => [pt.label, pt.views, pt.unique, pt.nfc, pt.qr, pt.link]);
    const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `blinq-analytics-${productSlug}-${days}d.csv`;
    link.click();
    URL.revokeObjectURL(url);
    notifySuccess("Analytics CSV exported.");
  };

  const copyUtm = async () => {
    if (!builtUtmUrl) return;
    try {
      await navigator.clipboard.writeText(builtUtmUrl);
      notifySuccess("Tracking link copied!");
    } catch {
      notifyError("Could not copy link.");
    }
  };

  const totals = data?.totals || {};
  const deltas = data?.deltas || {};
  const channels = data?.channels || { nfc: 0, qr: 0, link: 0 };
  const devices = data?.devices || { mobile: 0, tablet: 0, desktop: 0, unknown: 0 };
  const channelTotal = channels.nfc + channels.qr + channels.link;
  const deviceTotal = devices.mobile + devices.tablet + devices.desktop + devices.unknown;
  const locRows = locTab === "cities" ? data?.cities || [] : data?.countries || [];
  const locMax = Math.max(1, ...locRows.map((r) => Number(r.count || 0)));
  const linkRows = data?.topLinks || [];
  const linkMax = Math.max(1, ...linkRows.map((r) => Number(r.count || 0)));

  if (loading && !data) {
    return (
      <div className="bq-bento px-8 py-12">
        <Loader variant="compact" label="Loading analytics" />
      </div>
    );
  }

  return (
    <section className="flex flex-col gap-5">
      <PageHeader
        breadcrumbs={["Workspace", "Analytics"]}
        title={title}
        subtitle={subtitle}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={days}
              onChange={(e) => {
                const v = Number(e.target.value);
                setDays(v);
                if (v >= 180) setGranularity("month");
                else if (granularity === "month") setGranularity("day");
              }}
              aria-label="Date range"
              className="h-9 rounded-xl border border-solid border-[#e3dac6] bg-[#fffdf8] px-3 text-[12.5px] font-bold text-[#1e1d1a] outline-none focus:border-[#eab308]"
            >
              {DAY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            <div className="inline-flex rounded-xl bg-[#f1ead8] p-0.5">
              {["hour", "day", "month"].map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGranularity(g)}
                  className={`cursor-pointer rounded-[10px] border-0 px-3 py-1.5 text-[12px] font-bold capitalize transition ${
                    granularity === g
                      ? "bg-[#fffdf8] text-[#1e1d1a] shadow-2xs"
                      : "bg-transparent text-[#6f6a5f] hover:text-[#1e1d1a]"
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>

            <SecondaryButton onClick={() => void loadInsights({ silent: true })} disabled={refreshing}>
              <RefreshCw size={14} className={refreshing ? "animate-spin" : ""} />
              Refresh
            </SecondaryButton>

            <SecondaryButton onClick={exportCsv}>
              <Download size={14} /> Export
            </SecondaryButton>
          </div>
        }
      />

      {/* BAND 1: 4 KPI Cards + Channel Split Donut */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:col-span-8">
          <article className="bq-bento flex flex-col justify-between gap-3 p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-[12.5px] font-bold text-[#5e5645]">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#fef3c7] text-[#92400e]">
                  <Eye size={16} />
                </span>
                Profile Views
              </span>
              <DeltaBadge pct={deltas.viewsPct} />
            </div>
            <div className="flex items-end justify-between gap-3">
              <div>
                <strong className="block text-[30px] font-extrabold leading-none tracking-[-0.03em] text-[#1e1d1a] tabular-nums">
                  {Number(totals.views || 0).toLocaleString("en-IN")}
                </strong>
                <span className="mt-1.5 block text-[11.5px] text-[#7a7364]">
                  Prev: {Number(data?.previous?.views || 0).toLocaleString("en-IN")}
                </span>
              </div>
              <div className="w-[110px]">
                <MiniSparkline values={(data?.chart || []).map((c) => c.views)} color="#eab308" />
              </div>
            </div>
          </article>

          <article className="bq-bento flex flex-col justify-between gap-3 p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-[12.5px] font-bold text-[#5e5645]">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#dcfce7] text-[#047857]">
                  <Users size={16} />
                </span>
                Unique Visitors
              </span>
              <DeltaBadge pct={deltas.uniquePct} />
            </div>
            <div className="flex items-end justify-between gap-3">
              <div>
                <strong className="block text-[30px] font-extrabold leading-none tracking-[-0.03em] text-[#1e1d1a] tabular-nums">
                  {Number(totals.uniqueVisitors || 0).toLocaleString("en-IN")}
                </strong>
                <span className="mt-1.5 block text-[11.5px] text-[#7a7364]">
                  Prev: {Number(data?.previous?.uniqueVisitors || 0).toLocaleString("en-IN")}
                </span>
              </div>
              <div className="w-[110px]">
                <MiniSparkline values={(data?.chart || []).map((c) => c.unique)} color="#10b981" />
              </div>
            </div>
          </article>

          <article className="bq-bento flex flex-col justify-between gap-3 p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-[12.5px] font-bold text-[#5e5645]">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#dbeafe] text-[#1d4ed8]">
                  <Bookmark size={16} />
                </span>
                Contact Saves
              </span>
              <DeltaBadge pct={deltas.savesPct} />
            </div>
            <div>
              <strong className="block text-[30px] font-extrabold leading-none tracking-[-0.03em] text-[#1e1d1a] tabular-nums">
                {Number(totals.totalSaves || 0).toLocaleString("en-IN")}
              </strong>
              <span className="mt-1.5 block text-[11.5px] text-[#7a7364]">
                {totals.vcardDownloads || 0} vCards · {totals.saves || 0} shares
              </span>
            </div>
          </article>

          <article className="bq-bento flex flex-col justify-between gap-3 p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-[12.5px] font-bold text-[#5e5645]">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#fce7f3] text-[#be185d]">
                  <UserCheck size={16} />
                </span>
                Leads Captured
              </span>
              <DeltaBadge pct={deltas.leadsPct} />
            </div>
            <div>
              <strong className="block text-[30px] font-extrabold leading-none tracking-[-0.03em] text-[#1e1d1a] tabular-nums">
                {Number(totals.leads || 0).toLocaleString("en-IN")}
              </strong>
              <span className="mt-1.5 block text-[11.5px] text-[#7a7364]">
                {totals.conversionRate || 0}% view-to-lead conversion
              </span>
            </div>
          </article>
        </div>

        {/* Channel Split Card (NFC vs QR vs Link) */}
        <article className="bq-bento flex flex-col justify-between gap-4 p-5 xl:col-span-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="m-0 text-[15.5px] font-extrabold text-[#1e1d1a]">
                Channel Split
              </h2>
              <span className="text-[11.5px] text-[#7a7364]">
                NFC tap, QR scan or direct link
              </span>
            </div>
            <StatusPill tone="butter" dot={false}>Live</StatusPill>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-5 sm:flex-nowrap">
            <DonutChart
              centerValue={channelTotal.toLocaleString("en-IN")}
              centerLabel="Visits"
              segments={[
                { label: "NFC Tap", value: channels.nfc, color: "#eab308" },
                { label: "QR Scan", value: channels.qr, color: "#0d9488" },
                { label: "Direct Link", value: channels.link, color: "#3b82f6" },
              ]}
            />
            <div className="flex min-w-[130px] flex-1 flex-col gap-2.5 text-[12.5px]">
              {[
                { label: "NFC Tap", value: channels.nfc, color: "#eab308", icon: Nfc },
                { label: "QR Scan", value: channels.qr, color: "#0d9488", icon: QrCode },
                { label: "Direct Link", value: channels.link, color: "#3b82f6", icon: Link2 },
              ].map((ch) => {
                const Icon = ch.icon;
                const pct = channelTotal > 0 ? Math.round((ch.value / channelTotal) * 100) : 0;
                return (
                  <div key={ch.label} className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#3c382f]">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ background: ch.color }} />
                      <Icon size={13} className="text-[#7a7364]" />
                      {ch.label}
                    </span>
                    <strong className="tabular-nums text-[#1e1d1a]">
                      {ch.value} <span className="text-[11px] font-medium text-[#8a8272]">({pct}%)</span>
                    </strong>
                  </div>
                );
              })}
            </div>
          </div>
        </article>
      </div>

      {/* BAND 2: Interactive Views Over Time Chart */}
      <article className="bq-bento flex flex-col gap-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="m-0 text-[16.5px] font-extrabold text-[#1e1d1a]">
              Profile views over time
            </h2>
            <p className="m-0 mt-0.5 text-[12px] text-[#7a7364]">
              Every visit to your card grouped by {granularity}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: "views", label: "All" },
              { id: "unique", label: "Unique" },
              { id: "nfc", label: "NFC" },
              { id: "qr", label: "QR" },
            ].map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSeriesKey(s.id)}
                className={`cursor-pointer rounded-full border-0 px-3 py-1.5 text-[11.5px] font-bold transition ${
                  seriesKey === s.id
                    ? "bg-[#1e1d1a] text-[#fffdf8]"
                    : "bg-[#f1ead8] text-[#5e5645] hover:bg-[#e7dec7]"
                }`}
              >
                {s.label}
              </button>
            ))}

            <button
              type="button"
              onClick={() => setShowAvg((v) => !v)}
              className={`cursor-pointer rounded-full border border-solid px-3 py-1.5 text-[11.5px] font-bold transition ${
                showAvg
                  ? "border-[#eab308] bg-[#fef3c7] text-[#92400e]"
                  : "border-[#e3dac6] bg-white text-[#5e5645]"
              }`}
            >
              Avg
            </button>

            <div className="inline-flex rounded-full bg-[#f1ead8] p-0.5">
              {["line", "bar"].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setChartMode(m)}
                  className={`cursor-pointer rounded-full border-0 px-3 py-1 text-[11.5px] font-bold capitalize transition ${
                    chartMode === m
                      ? "bg-[#fde047] text-[#1e1d1a]"
                      : "bg-transparent text-[#6f6a5f]"
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>
        </div>

        <MainViewsChart
          chart={data?.chart || []}
          seriesKey={seriesKey}
          mode={chartMode}
          showAvg={showAvg}
        />
      </article>

      {/* BAND 3: Top Locations | Link Clicks | Devices */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Top Locations */}
        <article className="bq-bento flex flex-col gap-3.5 p-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="m-0 flex items-center gap-1.5 text-[15px] font-extrabold text-[#1e1d1a]">
                <MapPin size={15} className="text-[#b45309]" /> Top locations
              </h3>
              <span className="text-[11.5px] text-[#7a7364]">Where your taps come from</span>
            </div>
            <div className="inline-flex rounded-lg bg-[#f1ead8] p-0.5">
              {["countries", "cities"].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setLocTab(t)}
                  className={`cursor-pointer rounded-md border-0 px-2.5 py-1 text-[10.5px] font-bold capitalize ${
                    locTab === t ? "bg-white text-[#1e1d1a] shadow-2xs" : "bg-transparent text-[#6f6a5f]"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {locRows.length ? (
            <div className="flex flex-col gap-2.5">
              {locRows.slice(0, 6).map((item) => {
                const pct = Math.round((Number(item.count || 0) / locMax) * 100);
                return (
                  <div key={item.name} className="flex flex-col gap-1">
                    <div className="flex items-center justify-between text-[12.5px]">
                      <span className="inline-flex items-center gap-1.5 truncate font-semibold text-[#1e1d1a]">
                        <Globe size={12} className="shrink-0 text-[#926100]" />
                        {item.name}
                      </span>
                      <strong className="tabular-nums text-[#3c382f]">{item.count}</strong>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#f3ecdc]">
                      <div
                        style={{ width: `${Math.max(4, pct)}%` }}
                        className="h-full rounded-full bg-gradient-to-r from-[#eab308] to-[#fde047]"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="py-6 text-center text-[12.5px] text-[#7a7364]">
              Location stats will appear once visitors open your profile.
            </p>
          )}
        </article>

        {/* Link Clicks Breakdown */}
        <article className="bq-bento flex flex-col gap-3.5 p-5">
          <div>
            <h3 className="m-0 flex items-center gap-1.5 text-[15px] font-extrabold text-[#1e1d1a]">
              <MousePointerClick size={15} className="text-[#047857]" /> Link &amp; CTA clicks
            </h3>
            <span className="text-[11.5px] text-[#7a7364]">
              {totals.linkClicks || 0} link clicks · {totals.ctaClicks || 0} CTAs
            </span>
          </div>

          {linkRows.length ? (
            <div className="flex flex-col gap-2.5">
              {linkRows.slice(0, 6).map((item) => {
                const pct = Math.round((Number(item.count || 0) / linkMax) * 100);
                return (
                  <div key={item.key} className="flex flex-col gap-1">
                    <div className="flex items-center justify-between gap-2 text-[12.5px]">
                      <span className="truncate font-semibold capitalize text-[#1e1d1a]">
                        {item.label}
                      </span>
                      <strong className="shrink-0 tabular-nums text-[#047857]">
                        {item.count}
                      </strong>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#eaf7f0]">
                      <div
                        style={{ width: `${Math.max(4, pct)}%` }}
                        className="h-full rounded-full bg-gradient-to-r from-[#10b981] to-[#34d399]"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="py-6 text-center text-[12.5px] text-[#7a7364]">
              Clicks on your buttons, WhatsApp &amp; social icons will show here.
            </p>
          )}
        </article>

        {/* Device Breakdown */}
        <article className="bq-bento flex flex-col gap-4 p-5">
          <div>
            <h3 className="m-0 flex items-center gap-1.5 text-[15px] font-extrabold text-[#1e1d1a]">
              <Smartphone size={15} className="text-[#1d4ed8]" /> Devices
            </h3>
            <span className="text-[11.5px] text-[#7a7364]">How visitors open your card</span>
          </div>

          <div className="flex flex-col items-center gap-4">
            <DonutChart
              size={112}
              centerValue={deviceTotal.toLocaleString("en-IN")}
              centerLabel="Opens"
              segments={[
                { label: "Mobile", value: devices.mobile, color: "#10b981" },
                { label: "Desktop", value: devices.desktop, color: "#3b82f6" },
                { label: "Tablet", value: devices.tablet, color: "#eab308" },
                { label: "Other", value: devices.unknown, color: "#a8a29e" },
              ]}
            />
            <div className="grid w-full grid-cols-3 gap-2 text-center text-[11.5px]">
              {[
                { label: "Mobile", value: devices.mobile, icon: Smartphone, color: "text-[#047857] bg-[#ecfdf5]" },
                { label: "Desktop", value: devices.desktop, icon: Monitor, color: "text-[#1d4ed8] bg-[#eff6ff]" },
                { label: "Tablet", value: devices.tablet, icon: Tablet, color: "text-[#92400e] bg-[#fef3c7]" },
              ].map((d) => {
                const Icon = d.icon;
                const pct = deviceTotal > 0 ? Math.round((d.value / deviceTotal) * 100) : 0;
                return (
                  <div key={d.label} className="rounded-xl border border-solid border-[#ede5d4] bg-[#fbf8f1] p-2">
                    <span className={`mx-auto mb-1 flex h-6 w-6 items-center justify-center rounded-lg ${d.color}`}>
                      <Icon size={13} />
                    </span>
                    <strong className="block text-[13px] font-extrabold text-[#1e1d1a] tabular-nums">
                      {pct}%
                    </strong>
                    <span className="text-[10.5px] text-[#7a7364]">{d.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </article>
      </div>

      {/* BAND 4: Advance Insights — Peak Hours Heatmap + Campaigns & UTM */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        {/* Peak Hours Heatmap */}
        <article className="bq-bento flex flex-col gap-3.5 p-5 xl:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="m-0 flex items-center gap-1.5 text-[15.5px] font-extrabold text-[#1e1d1a]">
                <Clock size={15} className="text-[#b45309]" /> Peak hours heatmap
              </h3>
              <span className="text-[11.5px] text-[#7a7364]">
                Weekday × hour (UTC) — when people tap your card most
              </span>
            </div>
            <div className="flex items-center gap-1 text-[10px] font-semibold text-[#8a8272]">
              <span>Low</span>
              <span className="h-2.5 w-2.5 rounded-sm bg-[#f5efe0]" />
              <span className="h-2.5 w-2.5 rounded-sm bg-[#fde68a]" />
              <span className="h-2.5 w-2.5 rounded-sm bg-[#eab308]" />
              <span className="h-2.5 w-2.5 rounded-sm bg-[#92400e]" />
              <span>Peak</span>
            </div>
          </div>

          <div className="overflow-x-auto pb-1">
            <div className="min-w-[520px]">
              <div className="mb-1 flex items-center pl-9">
                {HOURS.map((h) => (
                  <span
                    key={h}
                    className="flex-1 text-center text-[9.5px] font-semibold text-[#8a8272]"
                  >
                    {h % 3 === 0 ? `${h}` : ""}
                  </span>
                ))}
              </div>
              <div className="flex flex-col gap-1">
                {WEEKDAYS.map((dayName, dow) => (
                  <div key={dayName} className="flex items-center gap-1">
                    <span className="w-8 shrink-0 text-[10.5px] font-bold text-[#6f6a5f]">
                      {dayName}
                    </span>
                    {HOURS.map((h) => {
                      const count = heatmapGrid.map.get(`${dow}-${h}`) || 0;
                      const ratio = count / heatmapGrid.maxCount;
                      const bg =
                        count === 0
                          ? "#f5efe0"
                          : ratio < 0.34
                            ? "#fde68a"
                            : ratio < 0.7
                              ? "#eab308"
                              : "#92400e";
                      return (
                        <div
                          key={h}
                          title={`${dayName} ${String(h).padStart(2, "0")}:00 — ${count} tap${count === 1 ? "" : "s"}`}
                          style={{ background: bg }}
                          className="h-5 flex-1 rounded-[4px] transition hover:ring-1 hover:ring-[#1e1d1a]"
                        />
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </article>

        {/* Campaigns & UTM Tracker + Quick Link Builder */}
        <article className="bq-bento flex flex-col gap-3.5 p-5 xl:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="m-0 flex items-center gap-1.5 text-[15.5px] font-extrabold text-[#1e1d1a]">
                <BarChart3 size={15} className="text-[#1d4ed8]" /> Campaigns &amp; UTM
              </h3>
              <span className="text-[11.5px] text-[#7a7364]">
                Which posts, ads &amp; links bring visitors
              </span>
            </div>
            {profileUrl && (
              <button
                type="button"
                onClick={() => setUtmOpen((v) => !v)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-solid border-[#e3dac6] bg-[#fef3c7] px-3 py-1 text-[11px] font-bold text-[#92400e] hover:bg-[#fde68a]"
              >
                <Sparkles size={11} /> {utmOpen ? "Hide builder" : "Build UTM link"}
              </button>
            )}
          </div>

          {utmOpen && profileUrl && (
            <div className="flex flex-col gap-2 rounded-2xl border border-solid border-[#ebe3d0] bg-[#fbf8f1] p-3">
              <div className="grid grid-cols-3 gap-2">
                <input
                  value={utmSource}
                  onChange={(e) => setUtmSource(e.target.value)}
                  placeholder="Source"
                  className="rounded-lg border border-solid border-[#e3dac6] bg-white px-2.5 py-1.5 text-[11.5px] outline-none focus:border-[#eab308]"
                />
                <input
                  value={utmMedium}
                  onChange={(e) => setUtmMedium(e.target.value)}
                  placeholder="Medium"
                  className="rounded-lg border border-solid border-[#e3dac6] bg-white px-2.5 py-1.5 text-[11.5px] outline-none focus:border-[#eab308]"
                />
                <input
                  value={utmCampaign}
                  onChange={(e) => setUtmCampaign(e.target.value)}
                  placeholder="Campaign"
                  className="rounded-lg border border-solid border-[#e3dac6] bg-white px-2.5 py-1.5 text-[11.5px] outline-none focus:border-[#eab308]"
                />
              </div>
              <div className="flex items-center gap-2 rounded-lg border border-solid border-[#e3dac6] bg-white px-2.5 py-1.5">
                <code className="min-w-0 flex-1 truncate text-[11px] text-[#3c382f]">
                  {builtUtmUrl}
                </code>
                <button
                  type="button"
                  onClick={() => void copyUtm()}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-md border-0 bg-[#eab308] px-2 py-1 text-[10.5px] font-bold text-[#1e1d1a]"
                >
                  <Copy size={11} /> Copy
                </button>
              </div>
            </div>
          )}

          {(data?.campaigns || []).length > 0 ? (
            <div className="flex flex-col gap-2">
              {data.campaigns.slice(0, 6).map((c, idx) => (
                <div
                  key={`${c.source}-${c.campaign}-${idx}`}
                  className="flex items-center justify-between gap-2 rounded-xl border border-solid border-[#ede5d4] bg-[#fbf8f1] px-3 py-2 text-[12px]"
                >
                  <div className="min-w-0">
                    <strong className="block truncate font-bold capitalize text-[#1e1d1a]">
                      {c.source}
                    </strong>
                    <span className="block truncate text-[11px] text-[#7a7364]">
                      {c.medium !== "—" ? c.medium : "direct"}
                      {c.campaign !== "—" ? ` · ${c.campaign}` : ""}
                    </span>
                  </div>
                  <div className="shrink-0 text-right leading-tight">
                    <strong className="block text-[13px] font-extrabold text-[#1e1d1a] tabular-nums">
                      {c.views}
                    </strong>
                    <span className="text-[10px] text-[#7a7364]">
                      {c.uniqueVisitors} unique
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="py-6 text-center text-[12.5px] text-[#7a7364]">
              Use the UTM builder above to track Instagram, WhatsApp, or LinkedIn campaigns.
            </p>
          )}
        </article>
      </div>
    </section>
  );
}
