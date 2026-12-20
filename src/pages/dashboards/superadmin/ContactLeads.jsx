import { useCallback, useEffect, useState } from "react";
import { ArrowUpRight, Inbox, Mail, Phone, RefreshCw } from "lucide-react";
import { apiRequest } from "../../../api/client.js";
import { notifyError } from "../../../common/notifications.js";
import { toInternationalPhone } from "../../../common/phoneCountries.js";
import Loader from "../../../components/common/Loader.jsx";
import { useAuth } from "../../../auth/AuthContext.jsx";
import "./ContactLeads.css";

function formatDate(value) {
  if (!value) return "Date unavailable";
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

export default function ContactLeads() {
  const { session } = useAuth();
  const [leads, setLeads] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  const loadLeads = useCallback(async () => {
    setLoading(true);
    try {
      const result = await apiRequest(`/admin/leads?page=${page}`, { token: session.accessToken });
      setLeads(result.data?.leads || []);
      setPages(result.data?.pages || 1);
      setTotal(result.data?.total || 0);
    } catch (error) {
      if (!error.notificationShown) notifyError(error.message || "Contact leads could not be loaded.");
    } finally { setLoading(false); }
  }, [page, session.accessToken]);

  useEffect(() => { loadLeads(); }, [loadLeads]);

  return <section className="sa-contact-leads">
    <header className="sa-contact-leads__header">
      <div><span>INCOMING ENQUIRIES</span><h1>Contact leads</h1><p>Messages submitted through the public Contact Us form.</p></div>
      <div className="sa-contact-leads__header-actions"><div className="sa-contact-leads__total"><Inbox size={17} /><b>{total}</b><span>total leads</span></div><button type="button" onClick={loadLeads} disabled={loading} aria-label="Refresh contact leads"><RefreshCw size={16} /></button></div>
    </header>

    {loading ? <Loader variant="inline" label="Loading contact leads" /> : leads.length ? <>
      <div className="sa-contact-leads__list">{leads.map((lead) => {
        const phone = toInternationalPhone(lead.phone, lead.phoneCountryCode);
        return <article className="sa-contact-leads__card" key={lead._id}>
          <header className="sa-contact-leads__card-header"><div className="sa-contact-leads__avatar" aria-hidden="true">{lead.name?.trim()?.[0]?.toUpperCase() || "?"}</div><div className="sa-contact-leads__identity"><h2>{lead.name}</h2><time dateTime={lead.createdAt}>{formatDate(lead.createdAt)}</time></div><span className={`sa-contact-leads__delivery sa-contact-leads__delivery--${lead.notificationStatus || "pending"}`}>{lead.notificationStatus === "sent" ? "Email sent" : lead.notificationStatus === "failed" ? "Email failed" : "Email pending"}</span></header>
          <div className="sa-contact-leads__contacts"><a href={`mailto:${encodeURIComponent(lead.email || "")}`}><Mail size={15} /><span>{lead.email}</span><ArrowUpRight size={13} /></a>{phone && <a href={`tel:${encodeURIComponent(phone)}`}><Phone size={15} /><span>{phone}</span><ArrowUpRight size={13} /></a>}</div>
          <div className="sa-contact-leads__message"><span>MESSAGE</span><p>{lead.message}</p></div>
          {lead.notificationStatus === "failed" && lead.notificationError && <p className="sa-contact-leads__delivery-note">{lead.notificationError}</p>}
        </article>;
      })}</div>
      <nav className="sa-contact-leads__pagination" aria-label="Contact leads pages"><span>Page {page} of {pages}</span><div><button type="button" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={page <= 1}>Previous</button><button type="button" onClick={() => setPage((current) => Math.min(pages, current + 1))} disabled={page >= pages}>Next</button></div></nav>
    </> : <div className="sa-contact-leads__empty"><Inbox size={25} /><b>No contact leads yet</b><span>New Contact Us submissions will show up here.</span></div>}
  </section>;
}
