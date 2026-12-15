import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { Mail, RefreshCw, Send, Users } from "lucide-react";
import { apiRequest } from "../../../api/client.js";
import { notifyError, notifySuccess, notifyWarning } from "../../../common/notifications.js";
import Loader from "../../../components/common/Loader.jsx";
import { richTextToPlainText } from "../../../components/common/RichTextContent.jsx";
import { useAuth } from "../../../auth/AuthContext.jsx";
import "./NewsletterManagement.css";

const RichTextEditor = lazy(() => import("../../../components/common/RichTextEditor.jsx"));

export default function NewsletterManagement() {
  const { session } = useAuth();
  const [subscribers, setSubscribers] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  const loadSubscribers = useCallback(async () => {
    setLoading(true);
    try {
      const result = await apiRequest("/newsletter/subscribers", { token: session.accessToken });
      setSubscribers(result.data || []);
      setSelectedIds((current) => current.filter((id) => (result.data || []).some((subscriber) => subscriber._id === id)));
    } catch (error) {
      if (!error.notificationShown) notifyError(error.message || "Newsletter emails could not be loaded.");
    } finally { setLoading(false); }
  }, [session.accessToken]);

  useEffect(() => { loadSubscribers(); }, [loadSubscribers]);

  const filteredSubscribers = useMemo(() => {
    const query = search.trim().toLowerCase();
    return query ? subscribers.filter((subscriber) => subscriber.email.toLowerCase().includes(query)) : subscribers;
  }, [search, subscribers]);
  const allFilteredSelected = filteredSubscribers.length > 0 && filteredSubscribers.every((subscriber) => selectedIds.includes(subscriber._id));

  function toggleSubscriber(id) {
    setSelectedIds((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  }

  function toggleAllFiltered() {
    const visibleIds = filteredSubscribers.map((subscriber) => subscriber._id);
    setSelectedIds((current) => allFilteredSelected ? current.filter((id) => !visibleIds.includes(id)) : [...new Set([...current, ...visibleIds])]);
  }

  async function uploadMessageImage(file) {
    const body = new FormData();
    body.append("image", file);
    const result = await apiRequest("/admin/blogs/images", { method: "POST", token: session.accessToken, body });
    return result.data.image;
  }

  async function send() {
    if (!title.trim()) { notifyError("Add a newsletter title before sending."); return; }
    if (!richTextToPlainText(message)) { notifyError("Write a newsletter message before sending."); return; }
    if (!selectedIds.length) { notifyError("Select at least one email address."); return; }
    setSending(true);
    try {
      const result = await apiRequest("/newsletter/send", { method: "POST", token: session.accessToken, body: { title, message, subscriberIds: selectedIds } });
      const { sent = 0, failed = 0, sentSubscriberIds = [], failedSubscriberIds = [] } = result.data || {};
      if (sent) {
        const sentAt = new Date().toISOString();
        setSubscribers((current) => current.map((subscriber) => sentSubscriberIds.includes(subscriber._id) ? { ...subscriber, lastSentAt: sentAt } : subscriber));
      }
      setSelectedIds(failedSubscriberIds);
      if (failed) notifyWarning(`Sent to ${sent}; ${failed} email${failed === 1 ? "" : "s"} failed. Failed addresses remain selected so you can retry.`);
      else notifySuccess(`Newsletter sent to ${sent} email${sent === 1 ? "" : "s"}.`);
    } catch (error) {
      if (!error.notificationShown) notifyError(error.message || "Newsletter could not be sent.");
    } finally { setSending(false); }
  }

  return <section className="sa-newsletter">
    <header className="sa-newsletter__header"><div><span>DIRECT AUDIENCE</span><h1>Newsletter</h1><p>Write an update and choose who should receive it.</p></div><div className="sa-newsletter__count"><Users size={17} /><b>{subscribers.length}</b><span>subscribed emails</span></div></header>
    <div className="sa-newsletter__layout">
      <section className="sa-newsletter__compose">
        <div className="sa-newsletter__section-title"><span>NEW CAMPAIGN</span><h2>Compose newsletter</h2></div>
        <label className="sa-newsletter__field">Title<input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={180} placeholder="What would you like to share?" /></label>
        <div className="sa-newsletter__editor"><Suspense fallback={<Loader variant="inline" label="Loading rich text editor" />}><RichTextEditor name="newsletter-message" label="Message" value={message} onChange={setMessage} onUploadImage={uploadMessageImage} height={350} /></Suspense></div>
        <footer className="sa-newsletter__send-row"><span>{selectedIds.length} recipient{selectedIds.length === 1 ? "" : "s"} selected</span><button type="button" onClick={send} disabled={sending || loading}>{sending ? <Loader variant="button" label="Sending…" /> : <><Send size={16} /> Send newsletter</>}</button></footer>
      </section>
      <section className="sa-newsletter__audience">
        <header className="sa-newsletter__audience-heading"><div><span>YOUR AUDIENCE</span><h2>Email list</h2></div><button type="button" onClick={loadSubscribers} disabled={loading} aria-label="Refresh newsletter emails"><RefreshCw size={16} /></button></header>
        <label className="sa-newsletter__search"><Mail size={15} /><input aria-label="Search email addresses" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search email" /></label>
        {loading ? <Loader variant="inline" label="Loading newsletter emails" /> : subscribers.length ? <>
          <label className="sa-newsletter__select-all"><input type="checkbox" checked={allFilteredSelected} onChange={toggleAllFiltered} /><span>{allFilteredSelected ? "Deselect visible emails" : "Select all visible emails"}</span><b>{selectedIds.length} selected</b></label>
          <div className="sa-newsletter__list">{filteredSubscribers.map((subscriber) => <label className="sa-newsletter__recipient" key={subscriber._id}><input type="checkbox" checked={selectedIds.includes(subscriber._id)} onChange={() => toggleSubscriber(subscriber._id)} /><span className="sa-newsletter__recipient-email">{subscriber.email}</span><small>{subscriber.lastSentAt ? `Last sent ${new Date(subscriber.lastSentAt).toLocaleDateString()}` : `Joined ${new Date(subscriber.createdAt).toLocaleDateString()}`}</small></label>)}{!filteredSubscribers.length && <p className="sa-newsletter__empty">No emails match your search.</p>}</div>
        </> : <div className="sa-newsletter__empty"><Mail size={22} /><b>No subscribers yet</b><span>Emails collected from the home page will appear here.</span></div>}
      </section>
    </div>
  </section>;
}
