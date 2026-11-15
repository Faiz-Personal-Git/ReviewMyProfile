import { useEffect, useState } from "react";
import { apiRequest } from "../../api/client.js";
import { useAuth } from "../../auth/AuthContext.jsx";

const chartBounds = { left: 42, right: 982, top: 26, bottom: 260 };
const seriesColors = { scans: "#19834a", feedback: "#d59b32", rating: "#6f69c8" };
const deviceColors = ["#19834a", "#d59b32", "#6f69c8", "#4e90a7", "#d47262"];

function xFor(index, count) {
  return count <= 1 ? (chartBounds.left + chartBounds.right) / 2 : chartBounds.left + (index / (count - 1)) * (chartBounds.right - chartBounds.left);
}

function yFor(value, max, useRatingScale = false) {
  const ratio = useRatingScale ? Math.max(0, Math.min(5, value)) / 5 : Math.max(0, value) / Math.max(1, max);
  return chartBounds.bottom - ratio * (chartBounds.bottom - chartBounds.top);
}

function linePath(points, field, max, rating = false) {
  const plotted = points.map((point, index) => ({ point, index })).filter(({ point }) => !rating || point[field] > 0);
  return plotted.map(({ point, index }, plottedIndex) => `${plottedIndex ? "L" : "M"} ${xFor(index, points.length)} ${yFor(point[field], max, rating)}`).join(" ");
}

function areaPath(points, field, max) {
  if (!points.length) return "";
  const line = linePath(points, field, max);
  return `${line} L ${xFor(points.length - 1, points.length)} ${chartBounds.bottom} L ${xFor(0, points.length)} ${chartBounds.bottom} Z`;
}

function formatChange(value) {
  if (value === null || value === undefined) return "New this period";
  if (value === 0) return "No change";
  return `${value > 0 ? "↑" : "↓"} ${Math.abs(value)}% vs previous`;
}

function formatDate(value) {
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }).format(new Date(value));
}

function SummaryCard({ icon, label, value, detail, change, tint }) {
  return <article className={`gr-pro-kpi ${tint || ""}`}><span className="gr-pro-kpi__icon">{icon}</span><small>{label}</small><b>{value}</b><span className={`gr-pro-kpi__change ${change > 0 ? "is-up" : change < 0 ? "is-down" : ""}`}>{change === undefined ? detail : formatChange(change)}</span><em>{detail}</em></article>;
}

function ActivityChart({ points }) {
  const [hoverIndex, setHoverIndex] = useState(null);
  const maxCount = Math.max(1, ...points.map((point) => point.scans), ...points.map((point) => point.feedback));
  const selected = hoverIndex === null ? null : points[hoverIndex];
  const markers = points.length <= 7 ? points.map((_, index) => index) : [0, Math.round((points.length - 1) / 4), Math.round((points.length - 1) / 2), Math.round(((points.length - 1) * 3) / 4), points.length - 1];
  function handleMove(event) {
    if (points.length < 2) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
    setHoverIndex(Math.round(ratio * (points.length - 1)));
  }

  return <section className="gr-panel gr-pro-chart-panel">
    <header className="gr-pro-chart-header"><div><p className="gr-eyebrow">ENGAGEMENT TIMELINE</p><h3>Scans, feedback & rating</h3><p>Move over the chart to inspect each date. Rating uses its own 5-star scale.</p></div>
      <div className="gr-pro-legend"><span><i className="legend-scans" /> Scans</span><span><i className="legend-feedback" /> Feedback</span><span><i className="legend-rating" /> Avg. rating</span></div>
    </header>
    <div className="gr-pro-chart-area" onMouseMove={handleMove} onMouseLeave={() => setHoverIndex(null)}>
      <svg className="gr-pro-chart" viewBox="0 0 1000 310" preserveAspectRatio="none" role="img" aria-label="Interactive chart of scans, feedback submissions, and average rating">
        <defs><linearGradient id="scan-area-gradient" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#19834a" stopOpacity=".23" /><stop offset="100%" stopColor="#19834a" stopOpacity=".01" /></linearGradient></defs>
        {[0, 1, 2, 3, 4].map((line) => <g key={line}><line x1={chartBounds.left} x2={chartBounds.right} y1={chartBounds.top + line * ((chartBounds.bottom - chartBounds.top) / 4)} y2={chartBounds.top + line * ((chartBounds.bottom - chartBounds.top) / 4)} className="gr-pro-gridline" /><text x="3" y={chartBounds.top + line * ((chartBounds.bottom - chartBounds.top) / 4) + 3} className="gr-pro-axis-label">{Math.round(maxCount * (4 - line) / 4)}</text></g>)}
        {points.length > 0 && <>
          <path d={areaPath(points, "scans", maxCount)} className="gr-pro-area" />
          <path d={linePath(points, "scans", maxCount)} className="gr-pro-line gr-pro-line--scans" />
          <path d={linePath(points, "feedback", maxCount)} className="gr-pro-line gr-pro-line--feedback" />
          <path d={linePath(points, "averageRating", 5, true)} className="gr-pro-line gr-pro-line--rating" />
          {points.map((point, index) => <g key={point.key} className="gr-pro-point">
            <circle cx={xFor(index, points.length)} cy={yFor(point.scans, maxCount)} r={hoverIndex === index ? 6 : 3.5} className="gr-pro-dot gr-pro-dot--scans" />
            <circle cx={xFor(index, points.length)} cy={yFor(point.feedback, maxCount)} r={hoverIndex === index ? 5 : 3} className="gr-pro-dot gr-pro-dot--feedback" />
            {point.averageRating > 0 && <circle cx={xFor(index, points.length)} cy={yFor(point.averageRating, 5, true)} r={hoverIndex === index ? 5 : 3} className="gr-pro-dot gr-pro-dot--rating" />}
          </g>)}
          {selected && <line x1={xFor(hoverIndex, points.length)} x2={xFor(hoverIndex, points.length)} y1={chartBounds.top} y2={chartBounds.bottom} className="gr-pro-crosshair" />}
        </>}
      </svg>
      {selected && <div className="gr-pro-tooltip" style={{ left: `${Math.max(7, Math.min(82, (hoverIndex / Math.max(points.length - 1, 1)) * 100))}%` }}><b>{selected.label}</b><span><i className="legend-scans" /> {selected.scans} scans</span><span><i className="legend-feedback" /> {selected.feedback} feedback</span><span><i className="legend-rating" /> {selected.averageRating ? `${selected.averageRating.toFixed(1)} / 5` : "No ratings"}</span></div>}
      <div className="gr-pro-xlabels">{markers.map((index) => <span key={points[index]?.key}>{points[index]?.label}</span>)}</div>
      {!points.some((point) => point.scans || point.feedback) && <div className="gr-pro-no-data">No activity in this date range yet</div>}
    </div>
  </section>;
}

function DeviceBreakdown({ devices }) {
  const total = devices.reduce((sum, item) => sum + item.count, 0);
  let accumulated = 0;
  const stops = devices.map((item, index) => {
    const start = accumulated;
    accumulated += total ? (item.count / total) * 100 : 0;
    return `${deviceColors[index % deviceColors.length]} ${start}% ${accumulated}%`;
  });
  return <section className="gr-panel gr-pro-panel">
    <header className="gr-pro-panel-heading"><div><p className="gr-eyebrow">AUDIENCE</p><h3>Devices used to scan</h3></div><span className="gr-pro-total">{total} scans</span></header>
    {total ? <div className="gr-device-layout"><div className="gr-device-donut" style={{ background: `conic-gradient(${stops.join(",")})` }}><div><b>{total}</b><small>scans</small></div></div><div className="gr-device-legend">{devices.map((item, index) => <div key={item.name}><i style={{ background: deviceColors[index % deviceColors.length] }} /><span>{item.name}</span><b>{item.percent}%</b><small>{item.count}</small></div>)}</div></div> : <div className="gr-pro-empty">Scan data will appear here.</div>}
  </section>;
}

function ActivityHeatmap({ hourly, weekdays, matrix }) {
  const max = Math.max(1, ...matrix.flatMap((day) => day.hours));
  const busiestDay = weekdays.reduce((top, item) => item.count > top.count ? item : top, { day: "—", count: 0 });
  const busiestHour = hourly.reduce((top, item) => item.count > top.count ? item : top, { hour: 0, count: 0 });
  return <section className="gr-panel gr-pro-panel gr-heatmap-panel">
    <header className="gr-pro-panel-heading"><div><p className="gr-eyebrow">WHEN CUSTOMERS SCAN</p><h3>Activity by hour & weekday</h3></div><span className="gr-pro-total">India time</span></header>
    <div className="gr-heatmap-scroll"><div className="gr-heatmap"><div className="gr-heatmap__hours"><span />{hourly.map((item) => <span key={item.hour}>{item.hour % 3 === 0 ? String(item.hour).padStart(2, "0") : ""}</span>)}</div>{weekdays.map((day, index) => <div className="gr-heatmap__row" key={day.day}><span>{day.day.slice(0, 3)}</span>{hourly.map((hour) => { const count = matrix[index]?.hours?.[hour.hour] || 0; return <i key={hour.hour} title={`${day.day}, ${String(hour.hour).padStart(2, "0")}:00 · ${count} scans`} style={{ "--heat": count ? .16 + (count / max) * .72 : 0 }} />; })}</div>)}</div></div>
    <div className="gr-peak-cards"><div><small>BUSIEST WEEKDAY</small><b>{busiestDay.count ? busiestDay.day : "No data yet"}</b><span>{busiestDay.count} scans</span></div><div><small>BUSIEST HOUR</small><b>{busiestHour.count ? `${String(busiestHour.hour).padStart(2, "0")}:00–${String((busiestHour.hour + 1) % 24).padStart(2, "0")}:00` : "No data yet"}</b><span>{busiestHour.count} scans</span></div></div>
  </section>;
}

function RatingBreakdown({ ratings, averageRating }) {
  const total = ratings.reduce((sum, item) => sum + item.count, 0);
  const max = Math.max(1, ...ratings.map((item) => item.count));
  return <section className="gr-panel gr-pro-panel">
    <header className="gr-pro-panel-heading"><div><p className="gr-eyebrow">CUSTOMER SENTIMENT</p><h3>Rating breakdown</h3></div><div className="gr-rating-average"><b>★ {averageRating.toFixed(1)}</b><small>{total} ratings</small></div></header>
    <div className="gr-pro-rating-list">{ratings.slice().reverse().map((item) => <div className="gr-pro-rating-row" key={item.rating}><span>{item.rating}<b>★</b></span><div><i style={{ width: `${(item.count / max) * 100}%` }} /></div><small>{item.count}</small></div>)}</div>
    <p className="gr-pro-rating-note">Ratings are collected on this feedback form. They are not imported from Google Reviews.</p>
  </section>;
}

function RecentFeedback({ items }) {
  return <section className="gr-panel gr-pro-panel gr-recent-feedback">
    <header className="gr-pro-panel-heading"><div><p className="gr-eyebrow">VOICE OF CUSTOMER</p><h3>Recent feedback</h3></div><span className="gr-pro-total">Latest 6</span></header>
    {items.length ? <div className="gr-feedback-list">{items.map((item) => <article key={item.id}><div className="gr-feedback-list__rating">{"★".repeat(item.rating)}<span>{"★".repeat(5 - item.rating)}</span></div><time>{formatDate(item.createdAt)}</time><p>{item.feedback}</p></article>)}</div> : <div className="gr-pro-empty">Customer feedback will appear here after a form is submitted.</div>}
  </section>;
}

export default function GoogleReviewInsights() {
  const { session } = useAuth();
  const [period, setPeriod] = useState("week");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    apiRequest(`/google-review/insights?period=${period}`, { token: session?.accessToken })
      .then((result) => { if (!cancelled) setData(result.data); })
      .catch((requestError) => { if (!cancelled) setError(requestError.message || "Could not load insights."); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [period, session?.accessToken]);

  if (loading && !data) return <div className="gr-analytics-loading">Preparing your insights…</div>;
  if (!data) return <div className="gr-analytics-page">{error && <p className="gr-alert gr-alert--error">{error}</p>}</div>;

  const ratingComparison = data.comparison.averageRatingDelta === null
    ? "New rating data"
    : `Rating ${data.comparison.averageRatingDelta > 0 ? "+" : ""}${data.comparison.averageRatingDelta.toFixed(1)} stars`;

  return <div className={`gr-analytics-page ${loading ? "is-refreshing" : ""}`}>
    <div className="gr-pro-overview"><div><p className="gr-eyebrow">PERFORMANCE INTELLIGENCE</p><h2>Google Review insights</h2><p>Track how customers discover your card, share feedback, and rate their experience.</p></div>
      <div className="gr-period-tabs" role="tablist" aria-label="Insights date range">{[["week", "7 days"], ["month", "30 days"], ["year", "12 months"]].map(([key, label]) => <button type="button" role="tab" aria-selected={period === key} className={period === key ? "is-active" : ""} onClick={() => setPeriod(key)} key={key}>{label}</button>)}</div>
    </div>
    {error && <p className="gr-alert gr-alert--error">{error}</p>}
    {data && <>
      <div className="gr-pro-kpis">
        <SummaryCard icon="↗" label="CARD SCANS" value={data.totals.scans.toLocaleString("en-IN")} detail={`${data.totals.uniqueVisitors.toLocaleString("en-IN")} unique scan sessions`} change={data.comparison.scansPercent} />
        <SummaryCard icon="✎" label="FEEDBACK SUBMITTED" value={data.totals.feedback.toLocaleString("en-IN")} detail={`${data.totals.completionRate}% scan-to-feedback rate`} change={data.comparison.feedbackPercent} tint="gold" />
        <SummaryCard icon="★" label="AVERAGE RATING" value={`${data.totals.averageRating.toFixed(1)} / 5`} detail={`${data.totals.starsReceived.toLocaleString("en-IN")} total stars`} change={undefined} tint="violet" />
        <SummaryCard icon="✓" label="SCAN CONVERSION" value={`${data.totals.completionRate}%`} detail={`${data.totals.convertedScans} scans led to feedback`} change={undefined} tint="blue" />
      </div>
      <div className="gr-pro-comparison"><span>Compared with the previous {period === "week" ? "7 days" : period === "month" ? "30 days" : "12 months"}</span><b className={data.comparison.averageRatingDelta > 0 ? "is-up" : data.comparison.averageRatingDelta < 0 ? "is-down" : ""}>{ratingComparison}</b><i>·</i><span>{data.scansByType.qr} QR scans</span><i>·</i><span>{data.scansByType.nfc} NFC taps</span></div>

      <ActivityChart points={data.chart} />

      <div className="gr-pro-grid gr-pro-grid--two">
        <RatingBreakdown ratings={data.ratings} averageRating={data.totals.averageRating} />
        <DeviceBreakdown devices={data.devices} />
      </div>
      <div className="gr-pro-grid gr-pro-grid--wide-left">
        <ActivityHeatmap hourly={data.hourlyActivity} weekdays={data.weekdayActivity} matrix={data.activityMatrix} />
        <section className="gr-panel gr-pro-panel gr-source-panel"><header className="gr-pro-panel-heading"><div><p className="gr-eyebrow">SCAN CHANNELS</p><h3>QR vs NFC</h3></div></header>
          <div className="gr-source-comparison"><article><span className="gr-source-icon is-qr">▦</span><small>QR CODE</small><b>{data.scansByType.qr.toLocaleString("en-IN")}</b><em>{data.totals.scans ? Math.round((data.scansByType.qr / data.totals.scans) * 100) : 0}% of scans</em></article><article><span className="gr-source-icon is-nfc">⌁</span><small>NFC TAP</small><b>{data.scansByType.nfc.toLocaleString("en-IN")}</b><em>{data.totals.scans ? Math.round((data.scansByType.nfc / data.totals.scans) * 100) : 0}% of scans</em></article></div>
          <div className="gr-browser-list"><b>Top browsers</b>{data.browsers.length ? data.browsers.map((browser) => <div key={browser.name}><span>{browser.name}</span><i><em style={{ width: `${browser.percent}%` }} /></i><small>{browser.percent}%</small></div>) : <p>No browser data yet.</p>}</div>
        </section>
      </div>
      <RecentFeedback items={data.recentFeedback} />
    </>}
    {loading && data && <span className="gr-refresh-indicator">Updating…</span>}
  </div>;
}
