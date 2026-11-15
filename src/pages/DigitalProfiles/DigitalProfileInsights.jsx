import { useEffect, useMemo, useState } from "react";
import { apiRequest } from "../../api/client.js";
import { useAuth } from "../../auth/AuthContext.jsx";
import "./DigitalProfileInsights.css";

const windows = [["week", "7 days"], ["month", "30 days"], ["year", "12 months"]];
function pathFor(rows, field, max) { return rows.map((item, index) => { const x = rows.length === 1 ? 50 : 12 + index / (rows.length - 1) * 976; const y = 150 - (item[field] / max) * 126; return `${index ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`; }).join(" "); }

export default function DigitalProfileInsights({ productSlug }) {
  const { session } = useAuth();
  const [period, setPeriod] = useState("month");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    let cancelled = false; setLoading(true); setError("");
    apiRequest(`/profile-cards/${productSlug}/insights?period=${period}`, { token: session?.accessToken }).then((result) => { if (!cancelled) setData(result.data); }).catch((requestError) => { if (!cancelled) setError(requestError.message || "Could not load profile analytics."); }).finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [productSlug, period, session?.accessToken]);
  const chart = data?.chart || [];
  const max = Math.max(1, ...chart.map((row) => row.views));
  const viewLine = useMemo(() => pathFor(chart, "views", max), [chart, max]);
  const qrLine = useMemo(() => pathFor(chart, "qr", max), [chart, max]);
  const nfcLine = useMemo(() => pathFor(chart, "nfc", max), [chart, max]);
  const totals = data?.totals || {};
  return <div className={`dpi ${loading ? "is-refreshing" : ""}`}>
    <header className="dpi-heading"><div><p className="dp-eyebrow">PROFILE PERFORMANCE</p><h2>Analytics</h2><p>Views, engagement, saves, downloads, and visitor sources.</p></div><div className="gr-period-tabs" role="tablist" aria-label="Analytics time range">{windows.map(([key, label]) => <button type="button" role="tab" aria-selected={period === key} className={period === key ? "is-active" : ""} key={key} onClick={() => setPeriod(key)}>{label}</button>)}</div></header>
    {error && <p className="dp-alert dp-alert--error" role="alert">{error}</p>}
    <div className="dpi-kpis">{[["PROFILE VIEWS", totals.views, "◉"], ["UNIQUE VISITORS", totals.uniqueVisitors, "◎"], ["LINK & CTA CLICKS", (totals.linkClicks || 0) + (totals.ctaClicks || 0), "↗"], ["LEADS", totals.leads, "✉"], ["SAVES", totals.saves, "☆"], ["VCARD DOWNLOADS", totals.vcardDownloads, "▤"]].map(([label, value, icon]) => <article key={label}><span>{icon}</span><small>{label}</small><b>{value ?? "—"}</b></article>)}</div>
    <section className="dp-card dpi-chart"><header><div><h3>Views and QR / NFC split</h3><p>Activity over the selected period</p></div><div className="dpi-legend"><span><i /> Views</span><span><i className="is-qr" /> QR</span><span><i className="is-nfc" /> NFC</span></div></header><div className="dpi-chart__plot"><svg viewBox="0 0 1000 175" preserveAspectRatio="none" role="img" aria-label="Profile views and QR and NFC scan activity chart"><path className="dpi-grid" d="M12 24H988 M12 66H988 M12 108H988 M12 150H988" />{viewLine && <path className="dpi-line" d={viewLine} />}{qrLine && <path className="dpi-line dpi-line--qr" d={qrLine} />}{nfcLine && <path className="dpi-line dpi-line--nfc" d={nfcLine} />}{chart.map((row, index) => { const x = chart.length === 1 ? 500 : 12 + index / (chart.length - 1) * 976; const y = 150 - row.views / max * 126; return <circle key={row.key} cx={x} cy={y} r="3.5" className="dpi-dot"><title>{row.label}: {row.views} views</title></circle>; })}</svg>{!loading && !totals.views && <span className="dpi-empty">Your profile views will appear here</span>}</div><div className="dpi-labels">{chart.filter((_, i) => i === 0 || i === chart.length - 1 || (chart.length > 8 && i % (chart.length > 20 ? 5 : 4) === 0) || (chart.length <= 8 && i % 2 === 0)).map((row) => <span key={row.key}>{row.label}</span>)}</div></section>
    <section className="dp-card dpi-countries"><header><div><h3>Top visitor countries</h3><p>Based on country information made available by the hosting provider.</p></div></header>{data?.countries?.length ? data.countries.map((country) => <div className="dpi-country" key={country.name}><span>{country.name}</span><i><b style={{ width: `${(country.count / Math.max(1, ...data.countries.map((item) => item.count))) * 100}%` }} /></i><strong>{country.count}</strong></div>) : <p className="dpi-empty-text">Country breakdown will appear when requests include location headers.</p>}</section>
  </div>;
}
