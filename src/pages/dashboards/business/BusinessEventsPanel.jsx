import { useCallback, useEffect, useRef, useState } from "react";
import { QRCodeCanvas } from "qrcode.react";
import {
  CalendarCheck,
  Copy,
  Download,
  Edit3,
  MapPin,
  MousePointerClick,
  Plus,
  QrCode,
  Trash2,
  TrendingUp,
  Users,
} from "lucide-react";
import { apiRequest } from "../../../api/client.js";
import { useAuth } from "../../../auth/AuthContext.jsx";
import {
  confirmAction,
  notifyError,
  notifySuccess,
} from "../../../common/notifications.js";
import Loader from "../../../components/common/Loader.jsx";
import {
  DashboardModal,
  PageHeader,
  PrimaryButton,
  SecondaryButton,
  StatusPill,
  SummaryStatCard,
} from "../../../components/dashboard-shell/index.js";

const EMPTY_FORM = {
  name: "",
  tag: "",
  location: "",
  startDate: "",
  endDate: "",
  budget: "",
  notes: "",
  isActive: true,
};

function EventQrCard({ url, name }) {
  const canvasWrapRef = useRef(null);
  const downloadPng = () => {
    const canvas = canvasWrapRef.current?.querySelector("canvas");
    if (!canvas) return;
    const pngUrl = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = pngUrl;
    a.download = `${String(name || "event").toLowerCase().replace(/[^a-z0-9]+/g, "-")}-qr.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    notifySuccess("Event QR downloaded.");
  };

  return (
    <div className="flex flex-col items-center gap-2 rounded-2xl border border-solid border-[#ece4d2] bg-[#faf7f0] p-3">
      <div ref={canvasWrapRef} className="rounded-xl bg-white p-2 shadow-sm">
        <QRCodeCanvas value={url} size={96} level="M" includeMargin={false} />
      </div>
      <button
        type="button"
        onClick={downloadPng}
        className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-solid border-[#e3dac6] bg-[#fffdf8] px-3 py-1 text-[11px] font-bold text-[#1e1d1a]"
      >
        <Download size={11} /> PNG QR
      </button>
    </div>
  );
}

export default function BusinessEventsPanel({ publicUrl = "" }) {
  const { session } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest("/profile-cards/business/events", {
        token: session?.accessToken,
      });
      setData(res?.data || null);
    } catch (err) {
      if (!err?.notificationShown) {
        notifyError(err?.message || "Could not load events.");
      }
    } finally {
      setLoading(false);
    }
  }, [session?.accessToken]);

  useEffect(() => {
    load();
  }, [load]);

  const events = data?.events || [];
  const companySlug = data?.companySlug || "";
  const ownerSlug = data?.ownerProfileSlug || "";
  const cleanBaseUrl = (() => {
    const trimmed = String(publicUrl || "").split("?")[0].replace(/\/+$/, "");
    if (trimmed) return trimmed;
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    if (companySlug && ownerSlug) return `${origin}/${companySlug}/${ownerSlug}`;
    if (companySlug) return `${origin}/${companySlug}`;
    if (ownerSlug) return `${origin}/${ownerSlug}`;
    return origin;
  })();

  const totalScans = events.reduce((sum, e) => sum + (e.stats?.scans || 0), 0);
  const totalLeads = events.reduce((sum, e) => sum + (e.stats?.leads || 0), 0);
  const activeCount = events.filter((e) => e.isActive !== false).length;
  const avgConv = totalScans > 0 ? `${Math.round((totalLeads / totalScans) * 100)}%` : "0%";

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (ev) => {
    setEditingId(ev._id);
    setForm({
      name: ev.name || "",
      tag: ev.tag || "",
      location: ev.location || "",
      startDate: ev.startDate || "",
      endDate: ev.endDate || "",
      budget: ev.budget || "",
      notes: ev.notes || "",
      isActive: ev.isActive !== false,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      notifyError("Enter an event name.");
      return;
    }
    setSaving(true);
    try {
      if (editingId) {
        await apiRequest(`/profile-cards/business/events/${editingId}`, {
          method: "PATCH",
          token: session?.accessToken,
          body: {
            name: form.name.trim(),
            location: form.location.trim(),
            startDate: form.startDate,
            endDate: form.endDate,
            budget: Number(form.budget) || 0,
            notes: form.notes.trim(),
            isActive: form.isActive,
          },
        });
        notifySuccess("Event updated.");
      } else {
        await apiRequest("/profile-cards/business/events", {
          method: "POST",
          token: session?.accessToken,
          body: {
            name: form.name.trim(),
            tag: form.tag.trim() || undefined,
            location: form.location.trim(),
            startDate: form.startDate,
            endDate: form.endDate,
            budget: Number(form.budget) || 0,
            notes: form.notes.trim(),
            isActive: form.isActive,
          },
        });
        notifySuccess("Event created with QR tracking link!");
      }
      setModalOpen(false);
      load();
    } catch (err) {
      notifyError(err?.message || "Could not save event.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (ev) => {
    const ok = await confirmAction({
      title: "Delete event?",
      text: `Remove "${ev.name}"? Existing leads will keep their event tag.`,
      confirmText: "Delete",
    });
    if (!ok) return;
    try {
      await apiRequest(`/profile-cards/business/events/${ev._id}`, {
        method: "DELETE",
        token: session?.accessToken,
      });
      notifySuccess("Event deleted.");
      load();
    } catch (err) {
      notifyError(err?.message || "Could not delete event.");
    }
  };

  const copyLink = async (url) => {
    try {
      await navigator.clipboard.writeText(url);
      notifySuccess("Tracked event link copied!");
    } catch {
      notifyError("Could not copy link.");
    }
  };

  return (
    <section className="flex flex-col gap-5">
      <PageHeader
        breadcrumbs={["Business", "Events & Exhibition Mode"]}
        title="Events & Exhibitions"
        actions={
          <PrimaryButton onClick={openCreate}>
            <Plus size={15} /> New Event
          </PrimaryButton>
        }
      />

      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <SummaryStatCard label="Active Events" value={activeCount} tone="butter" icon={CalendarCheck} />
        <SummaryStatCard label="Event Scans" value={totalScans} tone="sky" icon={MousePointerClick} />
        <SummaryStatCard label="Event Leads" value={totalLeads} tone="mint" icon={Users} />
        <SummaryStatCard label="Avg Conversion" value={avgConv} tone="violet" icon={TrendingUp} />
      </div>

      {loading && !data ? (
        <div className="bq-bento py-12">
          <Loader variant="compact" label="Loading events..." />
        </div>
      ) : events.length === 0 ? (
        <article className="bq-bento flex flex-col items-center gap-3 px-6 py-14 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#fef0b8] text-[#92400e]">
            <QrCode size={26} />
          </span>
          <h3 className="text-[18px] font-bold text-[#1e1d1a]">No events yet</h3>
          <p className="max-w-md text-[13.5px] text-[#6f6a5f]">
            Create an exhibition, trade show, or meetup to get a tracked QR code and measure scans, leads, and ROI automatically.
          </p>
          <PrimaryButton onClick={openCreate}>
            <Plus size={15} /> Create First Event
          </PrimaryButton>
        </article>
      ) : (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {events.map((ev) => {
            const eventUrl = `${cleanBaseUrl}?tag=${encodeURIComponent(ev.tag)}`;
            const stats = ev.stats || { scans: 0, leads: 0, won: 0, conversionRate: 0, topMember: "" };

            return (
              <article key={ev._id} className="bq-bento flex flex-col gap-4 p-5 sm:flex-row">
                <EventQrCard url={eventUrl} name={ev.name} />

                <div className="flex min-w-0 flex-1 flex-col gap-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="truncate text-[16px] font-bold text-[#1e1d1a]">
                          {ev.name}
                        </h3>
                        <StatusPill tone={ev.isActive !== false ? "mint" : "peach"}>
                          {ev.isActive !== false ? "Active" : "Ended"}
                        </StatusPill>
                      </div>
                      <div className="mt-1 flex flex-wrap gap-3 text-[12px] text-[#6f6a5f]">
                        {ev.location && (
                          <span className="inline-flex items-center gap-1">
                            <MapPin size={12} /> {ev.location}
                          </span>
                        )}
                        {(ev.startDate || ev.endDate) && (
                          <span>
                            {[ev.startDate, ev.endDate].filter(Boolean).join(" → ")}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex shrink-0 gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(ev)}
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-solid border-[#e3dac6] bg-[#fffdf8] text-[#4b463d]"
                        title="Edit event"
                      >
                        <Edit3 size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(ev)}
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-solid border-[#f3d2d2] bg-[#fff5f5] text-[#b91c1c]"
                        title="Delete event"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>

                  {/* Live ROI Stats Row */}
                  <div className="grid grid-cols-4 gap-2 rounded-xl border border-solid border-[#ece4d2] bg-[#faf7f0] p-2.5 text-center">
                    <div>
                      <div className="text-[15px] font-extrabold text-[#1e1d1a]">{stats.scans}</div>
                      <div className="text-[10.5px] font-semibold text-[#6f6a5f]">Scans</div>
                    </div>
                    <div>
                      <div className="text-[15px] font-extrabold text-[#1e1d1a]">{stats.leads}</div>
                      <div className="text-[10.5px] font-semibold text-[#6f6a5f]">Leads</div>
                    </div>
                    <div>
                      <div className="text-[15px] font-extrabold text-[#059669]">{stats.won}</div>
                      <div className="text-[10.5px] font-semibold text-[#6f6a5f]">Won</div>
                    </div>
                    <div>
                      <div className="text-[15px] font-extrabold text-[#7c3aed]">{stats.conversionRate}%</div>
                      <div className="text-[10.5px] font-semibold text-[#6f6a5f]">Conv.</div>
                    </div>
                  </div>

                  {(ev.budget > 0 || stats.topMember) && (
                    <div className="flex flex-wrap gap-3 text-[11.5px] text-[#5e5645]">
                      {ev.budget > 0 && (
                        <span>
                          Budget: <strong>₹{Number(ev.budget).toLocaleString("en-IN")}</strong>
                          {stats.leads > 0 && (
                            <> · Cost/Lead: <strong>₹{Math.round(ev.budget / stats.leads).toLocaleString("en-IN")}</strong></>
                          )}
                        </span>
                      )}
                      {stats.topMember && (
                        <span>
                          Top rep: <strong>{stats.topMember}</strong>
                        </span>
                      )}
                    </div>
                  )}

                  {/* Tracked Link Copy Row */}
                  <div className="flex items-center gap-2 rounded-xl border border-solid border-[#e3dac6] bg-[#ffffff] px-3 py-1.5">
                    <span className="min-w-0 flex-1 truncate font-mono text-[11.5px] text-[#4b463d]">
                      {eventUrl}
                    </span>
                    <button
                      type="button"
                      onClick={() => copyLink(eventUrl)}
                      className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border-0 bg-[#fef0b8] px-2.5 py-1 text-[11px] font-bold text-[#92400e]"
                    >
                      <Copy size={11} /> Copy
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <DashboardModal
        open={modalOpen}
        title={editingId ? "Edit Event" : "Create Event / Exhibition"}
        subtitle="Generates a tracked QR code & ?tag= link to measure event scans and leads."
        onClose={() => setModalOpen(false)}
        maxWidth="max-w-[540px]"
        asForm
        onSubmit={handleSave}
        footer={
          <>
            <SecondaryButton onClick={() => setModalOpen(false)}>Cancel</SecondaryButton>
            <PrimaryButton type="submit" disabled={saving}>
              {saving ? "Saving..." : editingId ? "Save Changes" : "Create Event"}
            </PrimaryButton>
          </>
        }
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="flex flex-col gap-1 sm:col-span-2">
            <span className="text-[11.5px] font-bold uppercase tracking-wide text-[#6f6a5f]">
              Event Name *
            </span>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="e.g. Jaipur Business Expo 2026"
              className="rounded-xl border border-solid border-[#e3dac6] bg-[#ffffff] px-3 py-2 text-[13.5px] text-[#1e1d1a] outline-none"
            />
          </label>

          {!editingId && (
            <label className="flex flex-col gap-1 sm:col-span-2">
              <span className="text-[11.5px] font-bold uppercase tracking-wide text-[#6f6a5f]">
                Tracking Tag (optional — auto-generated from name)
              </span>
              <input
                type="text"
                value={form.tag}
                onChange={(e) => setForm((f) => ({ ...f, tag: e.target.value }))}
                placeholder="jaipur-expo-2026"
                className="rounded-xl border border-solid border-[#e3dac6] bg-[#ffffff] px-3 py-2 font-mono text-[13px] text-[#1e1d1a] outline-none"
              />
            </label>
          )}

          <label className="flex flex-col gap-1">
            <span className="text-[11.5px] font-bold uppercase tracking-wide text-[#6f6a5f]">
              Location
            </span>
            <input
              type="text"
              value={form.location}
              onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
              placeholder="JECC, Jaipur"
              className="rounded-xl border border-solid border-[#e3dac6] bg-[#ffffff] px-3 py-2 text-[13.5px] text-[#1e1d1a] outline-none"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-[11.5px] font-bold uppercase tracking-wide text-[#6f6a5f]">
              Budget (₹, optional)
            </span>
            <input
              type="number"
              min="0"
              value={form.budget}
              onChange={(e) => setForm((f) => ({ ...f, budget: e.target.value }))}
              placeholder="25000"
              className="rounded-xl border border-solid border-[#e3dac6] bg-[#ffffff] px-3 py-2 text-[13.5px] text-[#1e1d1a] outline-none"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-[11.5px] font-bold uppercase tracking-wide text-[#6f6a5f]">
              Start Date
            </span>
            <input
              type="date"
              value={form.startDate}
              onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value }))}
              className="rounded-xl border border-solid border-[#e3dac6] bg-[#ffffff] px-3 py-2 text-[13.5px] text-[#1e1d1a] outline-none"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-[11.5px] font-bold uppercase tracking-wide text-[#6f6a5f]">
              End Date
            </span>
            <input
              type="date"
              value={form.endDate}
              onChange={(e) => setForm((f) => ({ ...f, endDate: e.target.value }))}
              className="rounded-xl border border-solid border-[#e3dac6] bg-[#ffffff] px-3 py-2 text-[13.5px] text-[#1e1d1a] outline-none"
            />
          </label>

          <label className="flex flex-col gap-1 sm:col-span-2">
            <span className="text-[11.5px] font-bold uppercase tracking-wide text-[#6f6a5f]">
              Notes
            </span>
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
              placeholder="Booth number, goal, team members attending..."
              className="rounded-xl border border-solid border-[#e3dac6] bg-[#ffffff] px-3 py-2 text-[13.5px] text-[#1e1d1a] outline-none"
            />
          </label>

          <label className="flex cursor-pointer items-center gap-2 text-[13px] font-semibold text-[#1e1d1a] sm:col-span-2">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
            />
            Event is active
          </label>
        </div>
      </DashboardModal>
    </section>
  );
}
