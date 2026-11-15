import { useEffect, useState } from "react";
import { apiRequest } from "../../api/client.js";
import { useAuth } from "../../auth/AuthContext.jsx";

const bounds = { left: 44, right: 982, top: 24, bottom: 260 };
const x = (index, count) => count < 2 ? 513 : bounds.left + index / (count - 1) * (bounds.right - bounds.left);
const y = (value, max) => bounds.bottom - Math.max(0, value) / Math.max(1, max) * (bounds.bottom - bounds.top);

function SocialScanChart({ points }) {
  const [hover, setHover] = useState(null);
  const max = Math.max(1, ...points.flatMap((item) => [item.scans, item.clicks || 0]));
  const line = points.map((item, index) => `${index ? "L" : "M"} ${x(index, points.length)} ${y(item.scans, max)}`).join(" ");
  const area = points.length ? `${line} L ${x(points.length - 1, points.length)} ${bounds.bottom} L ${x(0, points.length)} ${bounds.bottom} Z` : "";
  const labels = points.length <= 7 ? points.map((_, index) => index) : [0, Math.round((points.length - 1) / 4), Math.round((points.length - 1) / 2), Math.round((points.length - 1) * .75), points.length - 1];
  function inspect(event) {
    const rect = event.currentTarget.getBoundingClientRect();
    setHover(Math.round(Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)) * Math.max(points.length - 1, 0)));
  }
  const selected = hover === null ? null : points[hover];
  return <section className="gr-panel gr-pro-chart-panel">
    <header className="gr-pro-chart-header"><div><p className="gr-eyebrow">PROFILE ENGAGEMENT</p><h3>Visits and link clicks</h3><p>Compare profile visits with taps on your social links.</p></div><div className="gr-pro-legend"><span><i className="legend-scans" /> Profile visits</span><span><i className="legend-clicks" /> Link clicks</span></div></header>
    <div className="gr-pro-chart-area" onMouseMove={inspect} onMouseLeave={() => setHover(null)}>
      <svg className="gr-pro-chart" viewBox="0 0 1000 310" preserveAspectRatio="none" role="img" aria-label="Interactive chart of social profile scans">
        <defs><linearGradient id="social-scan-gradient" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#7856c8" stopOpacity=".24" /><stop offset="100%" stopColor="#7856c8" stopOpacity=".01" /></linearGradient></defs>
        {[0, 1, 2, 3, 4].map((i) => <g key={i}><line x1={bounds.left} x2={bounds.right} y1={bounds.top + i * ((bounds.bottom - bounds.top) / 4)} y2={bounds.top + i * ((bounds.bottom - bounds.top) / 4)} className="gr-pro-gridline" /><text x="3" y={bounds.top + i * ((bounds.bottom - bounds.top) / 4) + 3} className="gr-pro-axis-label">{Math.round(max * (4 - i) / 4)}</text></g>)}
        {points.length > 0 && <><path d={area} fill="url(#social-scan-gradient)" /><path d={line} className="gr-pro-line gr-social-line" /><path d={points.map((item, index) => `${index ? "L" : "M"} ${x(index, points.length)} ${y(item.clicks || 0, max)}`).join(" ")} className="gr-pro-line gr-social-click-line" />{points.map((item, index) => <circle key={item.key} cx={x(index, points.length)} cy={y(item.scans, max)} r={hover === index ? 6 : 3.5} className="gr-social-dot" />)}{selected && <line x1={x(hover, points.length)} x2={x(hover, points.length)} y1={bounds.top} y2={bounds.bottom} className="gr-pro-crosshair" />}</>}
      </svg>
      {selected && <div className="gr-pro-tooltip" style={{ left: `${Math.max(7, Math.min(82, hover / Math.max(points.length - 1, 1) * 100))}%` }}><b>{selected.label}</b><span>{selected.scans} profile visits · {selected.clicks || 0} link clicks</span><span>{selected.qr} QR · {selected.nfc} NFC</span></div>}
      <div className="gr-pro-xlabels">{labels.map((index) => <span key={points[index]?.key}>{points[index]?.label}</span>)}</div>
      {!points.some((item) => item.scans) && <div className="gr-pro-no-data">No profile scans in this date range yet</div>}
    </div>
  </section>;
}

function Metric({ label, value, detail, tone }) {
  return <article className={`gr-pro-kpi ${tone || ""}`}><span className="gr-pro-kpi__icon">↗</span><small>{label}</small><b>{value.toLocaleString("en-IN")}</b><em>{detail}</em></article>;
}

export default function SocialMediaInsights() {
  const { session } = useAuth();
  const [period, setPeriod] = useState("week");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    let cancelled = false; setLoading(true); setError("");
    apiRequest(`/social-media/insights?period=${period}`, { token: session?.accessToken })
      .then((result) => { if (!cancelled) setData(result.data); })
      .catch((requestError) => { if (!cancelled) setError(requestError.message || "Could not load profile insights."); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [period, session?.accessToken]);
  if (loading && !data) return <div className="gr-analytics-loading">Preparing your profile insights…</div>;
  return <div className={`gr-analytics-page ${loading ? "is-refreshing" : ""}`}>
    <div className="gr-pro-overview"><div><p className="gr-eyebrow">PROFILE PERFORMANCE</p><h2>Social Media insights</h2><p>See how often people open your profile from a scan or NFC tap.</p></div><div className="gr-period-tabs" role="tablist" aria-label="Insights date range">{[["week", "7 days"], ["month", "30 days"], ["year", "12 months"]].map(([key, label]) => <button type="button" role="tab" aria-selected={period === key} className={period === key ? "is-active" : ""} onClick={() => setPeriod(key)} key={key}>{label}</button>)}</div></div>
    {error && <p className="gr-alert gr-alert--error">{error}</p>}
    {data && <><div className="gr-pro-kpis"><Metric label="PROFILE VISITS" value={data.total} detail={`${data.unique.toLocaleString("en-IN")} unique scan sessions`} /><Metric label="SOCIAL LINK CLICKS" value={data.linkClicks || 0} detail={`${data.clickThroughRate || 0}% visit-to-click rate`} tone="gold" /><Metric label="QR SCANS" value={data.qr} detail={`${data.total ? Math.round(data.qr / data.total * 100) : 0}% of profile visits`} tone="violet" /><Metric label="NFC TAPS" value={data.nfc} detail={`${data.total ? Math.round(data.nfc / data.total * 100) : 0}% of profile visits`} tone="blue" /></div>
      <div className="gr-pro-comparison"><span>Scans are recorded when a QR or NFC profile link is opened.</span><b>{period === "week" ? "Last 7 days" : period === "month" ? "Last 30 days" : "Last 12 months"}</b></div>
      <SocialScanChart points={data.chart} />
      <div className="gr-pro-grid gr-pro-grid--two"><section className="gr-panel gr-pro-panel"><header className="gr-pro-panel-heading"><div><p className="gr-eyebrow">CONTENT PERFORMANCE</p><h3>Most opened social links</h3></div></header>{data.popularLinks?.length ? <div className="gr-browser-list">{data.popularLinks.map((link) => <div key={`${link.platform}-${link.url}`}><span>{link.platform}</span><i><em style={{ width: `${data.linkClicks ? link.clicks / data.linkClicks * 100 : 0}%` }} /></i><small>{link.clicks}</small></div>)}</div> : <div className="gr-pro-empty">Link click data will appear after visitors open a social link.</div>}</section><section className="gr-panel gr-pro-panel"><header className="gr-pro-panel-heading"><div><p className="gr-eyebrow">AUDIENCE</p><h3>Devices and browsers</h3></div></header>{data.devices.length ? <div className="gr-browser-list">{[...data.devices, ...(data.browsers || []).slice(0, 3).map((item) => ({ name: item.name, count: item.count }))].map((device, index) => <div key={`${device.name}-${index}`}><span>{device.name}</span><i><em style={{ width: `${data.total ? device.count / data.total * 100 : 0}%` }} /></i><small>{device.count}</small></div>)}</div> : <div className="gr-pro-empty">Audience information will show after profile visits.</div>}</section></div>
    </>}
  </div>;
}
