import { useEffect, useState } from "react";
import { apiRequest } from "../../api/client.js";
import { useAuth } from "../../auth/AuthContext.jsx";
import { toInternationalPhone } from "../../common/phoneCountries.js";
import Loader from "../../components/common/Loader.jsx";

function formatLeadDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export default function DigitalProfileLeads({ productSlug }) {
  const { session } = useAuth();
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    apiRequest(`/profile-cards/${encodeURIComponent(productSlug)}/leads?page=${page}`, {
      token: session?.accessToken,
    })
      .then((result) => { if (!cancelled) setData(result.data); })
      .catch((requestError) => {
        if (!cancelled) setError(requestError.message || "Could not load profile leads.");
      })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [page, productSlug, session?.accessToken]);

  const leads = data?.leads || [];
  const pagination = data?.pagination || { page, pages: 1, total: 0 };

  return (
    <section className="dp-card dp-leads" aria-labelledby="dp-leads-title">
      <header className="dp-leads__heading">
        <div>
          <p className="dp-eyebrow">PROFILE INQUIRIES</p>
          <h2 id="dp-leads-title">Leads</h2>
          <p>Enquiries submitted through your public profile.</p>
        </div>
        <span className="dp-leads__count">{pagination.total} {pagination.total === 1 ? "lead" : "leads"}</span>
      </header>

      {loading && !data && <Loader variant="inline" label="Loading leads…" />}
      {loading && data && <Loader variant="compact" label="Refreshing leads…" />}
      {error && <p className="dp-alert dp-alert--error" role="alert">{error}</p>}

      {!loading && !error && leads.length === 0 && (
        <div className="dp-leads__empty">
          <span aria-hidden="true">✉</span>
          <h3>No leads yet</h3>
          <p>New enquiries from your public profile will appear here.</p>
        </div>
      )}

      {leads.length > 0 && (
        <div className="dp-leads__list">
          {leads.map((lead) => (
            <article className="dp-lead" key={lead._id}>
              <header className="dp-lead__header">
                <div><h3>{lead.name}</h3><time dateTime={lead.createdAt}>{formatLeadDate(lead.createdAt)}</time></div>
                {lead.country && <span className="dp-lead__country">{lead.country}</span>}
              </header>
              <div className="dp-lead__contacts">
                <a href={`mailto:${lead.email}`}>{lead.email}</a>
                <a href={`tel:${toInternationalPhone(lead.phone, lead.phoneCountryCode)}`}>{toInternationalPhone(lead.phone, lead.phoneCountryCode)}</a>
              </div>
              <p className="dp-lead__message">{lead.message}</p>
            </article>
          ))}
        </div>
      )}

      {pagination.pages > 1 && (
        <nav className="dp-leads__pagination" aria-label="Leads pages">
          <span>Page {pagination.page} of {pagination.pages}</span>
          <div>
            <button type="button" disabled={loading || page <= 1} onClick={() => setPage((current) => Math.max(1, current - 1))}>Previous</button>
            <button type="button" disabled={loading || page >= pagination.pages} onClick={() => setPage((current) => Math.min(pagination.pages, current + 1))}>Next</button>
          </div>
        </nav>
      )}
    </section>
  );
}
