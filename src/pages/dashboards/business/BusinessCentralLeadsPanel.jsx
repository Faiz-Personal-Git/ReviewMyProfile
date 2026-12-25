import { useCallback, useEffect, useState } from "react";
import {
  Check,
  Download,
  Inbox,
  Mail,
  MessageSquare,
  Phone,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { apiRequest } from "../../../api/client.js";
import { useAuth } from "../../../auth/AuthContext.jsx";
import {
  confirmAction,
  notifyError,
  notifySuccess,
} from "../../../common/notifications.js";
import { toInternationalPhone } from "../../../common/phoneCountries.js";
import Loader from "../../../components/common/Loader.jsx";
import {
  DashboardModal,
  DataTable,
  FilterToolbar,
  PageHeader,
  PrimaryButton,
  SecondaryButton,
  StatusPill,
  SummaryStatCard,
} from "../../../components/dashboard-shell/index.js";

const STATUS_OPTIONS = [
  { id: "new", label: "New", tone: "sky" },
  { id: "contacted", label: "Contacted", tone: "butter" },
  { id: "won", label: "Won", tone: "mint" },
  { id: "lost", label: "Lost", tone: "peach" },
];

function formatDate(value) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(d);
}

function csvCell(val) {
  const s = String(val ?? "").replace(/"/g, '""');
  return `"${s}"`;
}

export default function BusinessCentralLeadsPanel() {
  const { session } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [memberFilter, setMemberFilter] = useState("");
  const [eventFilter, setEventFilter] = useState("");

  const [editingLead, setEditingLead] = useState(null);
  const [noteDraft, setNoteDraft] = useState("");
  const [eventDraft, setEventDraft] = useState("");
  const [savingNote, setSavingNote] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (statusFilter) qs.set("status", statusFilter);
      if (memberFilter) qs.set("memberUserId", memberFilter);
      if (eventFilter) qs.set("eventTag", eventFilter);
      if (search.trim()) qs.set("q", search.trim());
      const res = await apiRequest(
        `/profile-cards/business/central-leads${qs.toString() ? `?${qs}` : ""}`,
        { token: session?.accessToken }
      );
      setData(res?.data || null);
    } catch (err) {
      if (!err?.notificationShown) {
        notifyError(err?.message || "Could not load central leads.");
      }
    } finally {
      setLoading(false);
    }
  }, [session?.accessToken, statusFilter, memberFilter, eventFilter, search]);

  useEffect(() => {
    load();
  }, [load]);

  const leads = data?.leads || [];
  const summary = data?.summary || { total: 0, new: 0, contacted: 0, won: 0, lost: 0 };
  const members = data?.members || [];
  const events = data?.events || [];

  const handleStatusChange = async (leadId, status) => {
    try {
      await apiRequest(`/profile-cards/business/central-leads/${leadId}`, {
        method: "PATCH",
        token: session?.accessToken,
        body: { status },
      });
      notifySuccess(`Lead marked ${status}.`);
      load();
    } catch (err) {
      notifyError(err?.message || "Could not update lead status.");
    }
  };

  const handleSaveNote = async (e) => {
    e.preventDefault();
    if (!editingLead) return;
    setSavingNote(true);
    try {
      await apiRequest(`/profile-cards/business/central-leads/${editingLead._id}`, {
        method: "PATCH",
        token: session?.accessToken,
        body: { notes: noteDraft, eventTag: eventDraft },
      });
      notifySuccess("Lead notes updated.");
      setEditingLead(null);
      load();
    } catch (err) {
      notifyError(err?.message || "Could not save note.");
    } finally {
      setSavingNote(false);
    }
  };

  const handleDelete = async (lead) => {
    const ok = await confirmAction({
      title: "Delete lead?",
      text: `Remove "${lead.name || "this lead"}" from the central inbox?`,
      confirmText: "Delete",
    });
    if (!ok) return;
    try {
      await apiRequest(`/profile-cards/business/central-leads/${lead._id}`, {
        method: "DELETE",
        token: session?.accessToken,
      });
      notifySuccess("Lead deleted.");
      load();
    } catch (err) {
      notifyError(err?.message || "Could not delete lead.");
    }
  };

  const exportCsv = () => {
    if (!leads.length) {
      notifyError("No leads to export.");
      return;
    }
    const headers = [
      "Name",
      "Phone",
      "Email",
      "Status",
      "Team Member",
      "Event Tag",
      "Message",
      "Notes",
      "Date",
    ];
    const rows = leads.map((l) => [
      csvCell(l.name),
      csvCell(l.phone ? toInternationalPhone(l.phone, l.phoneCountryCode) : ""),
      csvCell(l.email),
      csvCell(l.status),
      csvCell(l.ownerName),
      csvCell(l.eventTag),
      csvCell(l.message),
      csvCell(l.notes),
      csvCell(formatDate(l.createdAt)),
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `blinq-team-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    notifySuccess("Leads exported as CSV.");
  };

  const columns = [
    {
      key: "contact",
      label: "Lead",
      render: (lead) => (
        <div className="min-w-[160px]">
          <div className="font-bold text-[#1e1d1a]">{lead.name || "Visitor"}</div>
          <div className="mt-0.5 flex flex-wrap gap-2 text-[11.5px] text-[#6f6a5f]">
            {lead.phone && (
              <span className="inline-flex items-center gap-1">
                <Phone size={10} /> {toInternationalPhone(lead.phone, lead.phoneCountryCode)}
              </span>
            )}
            {lead.email && (
              <span className="inline-flex items-center gap-1">
                <Mail size={10} /> {lead.email}
              </span>
            )}
          </div>
          {lead.message && (
            <p className="mt-1 line-clamp-1 text-[11.5px] text-[#5e5645]">{lead.message}</p>
          )}
        </div>
      ),
    },
    {
      key: "owner",
      label: "Collected By",
      render: (lead) => (
        <div className="text-[12.5px]">
          <span className="font-semibold text-[#1e1d1a]">{lead.ownerName}</span>
          {lead.isOwner && (
            <span className="ml-1.5 rounded-full bg-[#fef0b8] px-1.5 py-0.5 text-[10px] font-bold text-[#92400e]">
              Owner
            </span>
          )}
        </div>
      ),
    },
    {
      key: "event",
      label: "Event / Tag",
      render: (lead) =>
        lead.eventTag ? (
          <StatusPill tone="sky">{lead.eventTag}</StatusPill>
        ) : (
          <span className="text-[11.5px] text-[#9b9384]">Direct</span>
        ),
    },
    {
      key: "status",
      label: "Pipeline",
      render: (lead) => (
        <select
          value={lead.status || "new"}
          onChange={(e) => handleStatusChange(lead._id, e.target.value)}
          className="cursor-pointer rounded-lg border border-solid border-[#e3dac6] bg-[#fffdf8] px-2.5 py-1 text-[12px] font-semibold text-[#1e1d1a] outline-none"
        >
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt.id} value={opt.id}>
              {opt.label}
            </option>
          ))}
        </select>
      ),
    },
    {
      key: "date",
      label: "Date",
      render: (lead) => (
        <span className="whitespace-nowrap text-[12px] text-[#6f6a5f]">
          {formatDate(lead.createdAt)}
        </span>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      align: "right",
      render: (lead) => (
        <div className="inline-flex items-center gap-1.5">
          <button
            type="button"
            title={lead.notes ? `Note: ${lead.notes}` : "Add note / tag event"}
            onClick={() => {
              setEditingLead(lead);
              setNoteDraft(lead.notes || "");
              setEventDraft(lead.eventTag || "");
            }}
            className={`inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-solid px-2.5 text-[11.5px] font-semibold ${
              lead.notes
                ? "border-[#eab308] bg-[#fef0b8] text-[#92400e]"
                : "border-[#e3dac6] bg-[#fffdf8] text-[#4b463d]"
            }`}
          >
            <MessageSquare size={12} />
            {lead.notes ? "Note" : "Add"}
          </button>
          <button
            type="button"
            title="Delete lead"
            onClick={() => handleDelete(lead)}
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-solid border-[#f3d2d2] bg-[#fff5f5] text-[#b91c1c]"
          >
            <Trash2 size={13} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <section className="flex flex-col gap-5">
      <PageHeader
        breadcrumbs={["Business", "Central Leads Inbox"]}
        title="Central Leads Inbox"
        actions={
          <>
            <SecondaryButton onClick={exportCsv} disabled={!leads.length}>
              <Download size={14} /> Export CSV
            </SecondaryButton>
            <SecondaryButton onClick={load} disabled={loading}>
              <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
              Refresh
            </SecondaryButton>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <SummaryStatCard label="Total Team Leads" value={summary.total} tone="butter" icon={Inbox} />
        <SummaryStatCard label="New" value={summary.new} tone="sky" icon={Mail} />
        <SummaryStatCard label="Contacted" value={summary.contacted} tone="peach" icon={Phone} />
        <SummaryStatCard label="Won" value={summary.won} tone="mint" icon={Check} />
      </div>

      <FilterToolbar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search lead name, phone, email, employee, event..."
      >
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-solid border-[#e3dac6] bg-[#fffdf8] px-3 py-2 text-[12.5px] font-semibold text-[#1e1d1a] outline-none"
        >
          <option value="">All statuses</option>
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt.id} value={opt.id}>
              {opt.label}
            </option>
          ))}
        </select>

        <select
          value={memberFilter}
          onChange={(e) => setMemberFilter(e.target.value)}
          className="rounded-xl border border-solid border-[#e3dac6] bg-[#fffdf8] px-3 py-2 text-[12.5px] font-semibold text-[#1e1d1a] outline-none"
        >
          <option value="">All team members</option>
          {members.map((m) => (
            <option key={m.userId} value={m.userId}>
              {m.name} {m.isOwner ? "(Owner)" : ""}
            </option>
          ))}
        </select>

        {events.length > 0 && (
          <select
            value={eventFilter}
            onChange={(e) => setEventFilter(e.target.value)}
            className="rounded-xl border border-solid border-[#e3dac6] bg-[#fffdf8] px-3 py-2 text-[12.5px] font-semibold text-[#1e1d1a] outline-none"
          >
            <option value="">All events</option>
            {events.map((ev) => (
              <option key={ev.tag} value={ev.tag}>
                {ev.name}
              </option>
            ))}
          </select>
        )}
      </FilterToolbar>

      {loading && !data ? (
        <div className="bq-bento py-12">
          <Loader variant="compact" label="Loading central leads..." />
        </div>
      ) : (
        <DataTable
          columns={columns}
          rows={leads}
          rowKey={(l) => l._id}
          emptyTitle="No team leads found"
          emptyMessage="Leads submitted on your company card or any employee card will appear here automatically."
        />
      )}

      <DashboardModal
        open={Boolean(editingLead)}
        title={`Lead notes — ${editingLead?.name || "Visitor"}`}
        subtitle="Track follow-up notes or assign this lead to an exhibition/event."
        onClose={() => setEditingLead(null)}
        maxWidth="max-w-[520px]"
        asForm
        onSubmit={handleSaveNote}
        footer={
          <>
            <SecondaryButton onClick={() => setEditingLead(null)}>Cancel</SecondaryButton>
            <PrimaryButton type="submit" disabled={savingNote}>
              {savingNote ? "Saving..." : "Save notes"}
            </PrimaryButton>
          </>
        }
      >
        <div className="flex flex-col gap-3.5">
          <label className="flex flex-col gap-1">
            <span className="text-[11.5px] font-bold uppercase tracking-wide text-[#6f6a5f]">
              Event / Exhibition Tag
            </span>
            <select
              value={eventDraft}
              onChange={(e) => setEventDraft(e.target.value)}
              className="rounded-xl border border-solid border-[#e3dac6] bg-[#ffffff] px-3 py-2 text-[13.5px] text-[#1e1d1a] outline-none"
            >
              <option value="">None (Direct lead)</option>
              {events.map((ev) => (
                <option key={ev.tag} value={ev.tag}>
                  {ev.name} ({ev.tag})
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-[11.5px] font-bold uppercase tracking-wide text-[#6f6a5f]">
              Internal Follow-up Notes
            </span>
            <textarea
              rows={4}
              value={noteDraft}
              onChange={(e) => setNoteDraft(e.target.value)}
              placeholder="e.g. Called on Tuesday, wants quote for 50 metal cards..."
              className="rounded-xl border border-solid border-[#e3dac6] bg-[#ffffff] px-3 py-2 text-[13.5px] text-[#1e1d1a] outline-none focus:border-[#1e1d1a]"
            />
          </label>
        </div>
      </DashboardModal>
    </section>
  );
}
