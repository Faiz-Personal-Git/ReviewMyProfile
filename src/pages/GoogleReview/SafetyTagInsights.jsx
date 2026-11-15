import { useEffect, useMemo, useState } from "react";
import { apiRequest } from "../../api/client.js";
import { useAuth } from "../../auth/AuthContext.jsx";
import "./SafetyTagInsights.css";

const periods = [["week", "7 days"], ["month", "30 days"], ["year", "12 months"]];

function makeLine(rows, field, max) {
  if (!rows.length) return "";
  return rows.map((row, index) => {
    const x = rows.length === 1 ? 50 : 14 + (index / (rows.length - 1)) * 972;
    const y = 160 - ((row[field] || 0) / max) * 136;
    return `${index ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" ");
}

function Breakdown({ title, items, emptyLabel }) {
  const max = Math.max(1, ...items.map((item) => item.count));
  return <section className="gr-panel safety-insight-breakdown"><h3>{title}</h3>{items.length ? items.slice(0, 6).map((item) => <div className="safety-insight-breakdown__row" key={item.name}><span>{item.name || "Unknown"}</span><i><b style={{ width: `${(item.count / max) * 100}%` }} /></i><strong>{item.count}</strong></div>) : <p>{emptyLabel}</p>}</section>;
}

export default function SafetyTagInsights({ tagType }) {
  const { session } = useAuth();
  const [period, setPeriod] = useState("week");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setLoading(true); setError("");
    apiRequest(`/safety-tags/${tagType}/insights?period=${period}`, { token: session?.accessToken })
      .then((result) => { if (!cancelled) setData(result.data); })
      .catch((requestError) => { if (!cancelled) setError(requestError.message || "Could not load tag analytics."); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [tagType, period, session?.accessToken]);

  const max = Math.max(1, ...(data?.chart || []).flatMap((point) => [point.qr, point.nfc]));
  const chart = data?.chart || [];
  const qrPath = useMemo(() => makeLine(chart, "qr", max), [chart, max]);
  const nfcPath = useMemo(() => makeLine(chart, "nfc", max), [chart, max]);

  return <div className={`safety-insights ${loading ? "is-refreshing" : ""}`}>
    <div className="safety-insights__heading"><div><p className="gr-eyebrow">TAG PERFORMANCE</p><h2>Scan analytics</h2><p>Track when this safety profile is opened by QR scan or NFC tap.</p></div><div className="gr-period-tabs" role="tablist" aria-label="Analytics period">{periods.map(([key, label]) => <button key={key} type="button" role="tab" aria-selected={period === key} className={period === key ? "is-active" : ""} onClick={() => setPeriod(key)}>{label}</button>)}</div></div>
    {error && <p className="gr-alert gr-alert--error" role="alert">{error}</p>}
    <div className="safety-insights__kpis"><article><span>↗</span><small>TOTAL SCANS</small><b>{data?.totals?.scans ?? "—"}</b><em>Profile opens</em></article><article><span>◉</span><small>UNIQUE VISITORS</small><b>{data?.totals?.uniqueVisitors ?? "—"}</b><em>Distinct scan sessions</em></article><article><span>▦</span><small>QR SCANS</small><b>{data?.totals?.qr ?? "—"}</b><em>Camera scans</em></article><article><span>⌁</span><small>NFC TAPS</small><b>{data?.totals?.nfc ?? "—"}</b><em>Contactless opens</em></article></div>
    <section className="gr-panel safety-insight-chart"><div className="gr-panel-heading"><div><h3>Scan activity</h3><p>Daily or monthly QR and NFC activity</p></div><span className="safety-insight-legend"><i /> QR <i className="is-nfc" /> NFC</span></div>
      <div className="safety-insight-chart__plot"><svg viewBox="0 0 1000 190" preserveAspectRatio="none" role="img" aria-label="Line chart comparing QR scans and NFC taps"><path className="safety-insight-chart__grid" d="M14 24H986 M14 68H986 M14 114H986 M14 160H986" />{qrPath && <path className="safety-insight-chart__line" d={qrPath} />}{nfcPath && <path className="safety-insight-chart__line safety-insight-chart__line--nfc" d={nfcPath} />}{chart.map((point, index) => { const x = chart.length === 1 ? 500 : 14 + (index / (chart.length - 1)) * 972; const yQr = 160 - ((point.qr || 0) / max) * 136; const yNfc = 160 - ((point.nfc || 0) / max) * 136; return <g key={point.key}><circle className="safety-insight-chart__dot" cx={x} cy={yQr} r="4"><title>{point.label}: {point.qr} QR scans</title></circle><circle className="safety-insight-chart__dot safety-insight-chart__dot--nfc" cx={x} cy={yNfc} r="4"><title>{point.label}: {point.nfc} NFC taps</title></circle></g>; })}</svg>{!loading && !data?.totals?.scans && <span className="safety-insight-chart__empty">No scans in this period yet</span>}</div>
      <div className="safety-insight-chart__labels">{chart.filter((_, index) => index === 0 || index === chart.length - 1 || (chart.length > 8 && index % (chart.length > 20 ? 5 : 4) === 0) || (chart.length <= 8 && index % 2 === 0)).map((point) => <span key={point.key}>{point.label}</span>)}</div>
    </section>
    <div className="safety-insights__breakdowns"><Breakdown title="Device types" items={data?.devices || []} emptyLabel="Device details will appear as people scan this tag." /><Breakdown title="Browsers" items={data?.browsers || []} emptyLabel="Browser details will appear as people scan this tag." /></div>
    {loading && <p className="safety-insights__refresh" role="status">Updating analytics…</p>}
  </div>;
}
