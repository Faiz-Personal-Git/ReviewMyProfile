import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Archive,
  Calendar,
  Check,
  Copy,
  Download,
  Eye,
  Globe,
  ListFilter,
  MessageSquare,
  Pencil,
  Play,
  Plus,
  Search,
  ShoppingBag,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { apiRequest } from "../../../api/client.js";
import { useAuth } from "../../../auth/AuthContext.jsx";
import {
  confirmAction,
  notifyError,
  notifyInfo,
  notifySuccess,
} from "../../../common/notifications.js";
import Loader from "../../../components/common/Loader.jsx";
import {
  DataTable,
  FilterToolbar,
  PageHeader,
  PrimaryButton,
  SecondaryButton,
  StatusPill,
  SummaryStatCard,
  formatINR,
} from "../../../components/dashboard-shell/index.js";

const FIELD_OPTIONS = [
  { value: "ordersCount", label: "Orders", type: "number" },
  { value: "totalSpent", label: "Spend (₹)", type: "number" },
  { value: "aov", label: "AOV (₹)", type: "number" },
  { value: "lastOrderBefore", label: "Last order before", type: "date" },
  { value: "segment", label: "Segment", type: "select", options: ["VIP", "Returning", "Wholesale", "At risk", "Business Owner", "Team Member", "New"] },
  { value: "marketingStatus", label: "Marketing", type: "select", options: ["Subscribed", "Not subscribed", "Unsubscribed"] },
  { value: "status", label: "Status", type: "select", options: ["Active", "Inactive"] },
  { value: "accountType", label: "Account type", type: "select", options: ["standard", "business_owner", "business_employee"] },
  { value: "city", label: "City", type: "text" },
  { value: "country", label: "Country", type: "text" },
];

const OP_LABELS = {
  gt: "above",
  gte: "at least",
  lt: "below",
  lte: "at most",
  eq: "equals",
  contains: "contains",
  before: "before",
};

function getFieldMeta(field) {
  return FIELD_OPTIONS.find((f) => f.value === field) || FIELD_OPTIONS[0];
}

function defaultOperatorForField(field) {
  const meta = getFieldMeta(field);
  if (meta.type === "number") return "gt";
  if (meta.type === "date") return "before";
  return "eq";
}

function getInitials(name = "") {
  return String(name || "U")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0] || "")
    .join("")
    .toUpperCase();
}

const inputClass =
  "w-full rounded-[12px] border border-[#e3dac6] bg-[#fffdf8] px-3 py-2 text-[13px] font-medium text-[#1e1d1a] outline-none focus:border-[#eab308] focus:bg-white";

const emptyRule = () => ({ field: "ordersCount", operator: "gt", value: 1 });

export default function CustomerSegmentsPanel({ onBack }) {
  const { session } = useAuth();
  const [segments, setSegments] = useState([]);
  const [summary, setSummary] = useState({
    activeSegments: 0,
    totalSaved: 0,
    customersCovered: 0,
    totalCustomers: 0,
    savedRules: 0,
    multiRuleSegments: 0,
  });
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showArchived, setShowArchived] = useState(false);

  // Modals
  const [editorModal, setEditorModal] = useState(null); // { mode: "create"|"edit", seg? }
  const [form, setForm] = useState({
    name: "",
    matchMode: "all",
    status: "active",
    rules: [emptyRule()],
  });
  const [saving, setSaving] = useState(false);
  const [previewSeg, setPreviewSeg] = useState(null);

  const fetchSegments = useCallback(async () => {
    const res = await apiRequest("/admin/users/segments", {
      token: session?.accessToken,
    });
    return res.data || { summary: {}, segments: [] };
  }, [session?.accessToken]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await fetchSegments();
        if (!cancelled) {
          setSegments(data.segments || []);
          if (data.summary) setSummary(data.summary);
        }
      } catch (err) {
        if (!cancelled && !err.notificationShown) {
          notifyError(err.message || "Could not load customer segments.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [fetchSegments]);

  const reload = useCallback(async () => {
    const data = await fetchSegments();
    setSegments(data.segments || []);
    if (data.summary) setSummary(data.summary);
  }, [fetchSegments]);

  const filteredSegments = useMemo(() => {
    const q = search.trim().toLowerCase();
    return segments.filter((seg) => {
      if (!showArchived && seg.status === "archived") return false;
      if (showArchived && seg.status !== "archived") return false;
      if (statusFilter !== "all" && seg.status !== statusFilter) return false;
      if (!q) return true;
      const rulesText = (seg.rules || [])
        .map((r) => `${getFieldMeta(r.field).label} ${OP_LABELS[r.operator] || r.operator} ${r.value}`)
        .join(" ");
      return `${seg.name || ""} ${rulesText}`.toLowerCase().includes(q);
    });
  }, [segments, search, statusFilter, showArchived]);

  const openCreate = () => {
    setForm({
      name: "",
      matchMode: "all",
      status: "active",
      rules: [emptyRule()],
    });
    setEditorModal({ mode: "create", seg: null });
  };

  const openEdit = (seg) => {
    setForm({
      name: seg.name || "",
      matchMode: seg.matchMode || "all",
      status: seg.status || "active",
      rules:
        Array.isArray(seg.rules) && seg.rules.length
          ? seg.rules.map((r) => ({ ...r }))
          : [emptyRule()],
    });
    setEditorModal({ mode: "edit", seg });
  };

  const submitSegment = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      notifyError("Enter a segment name.");
      return;
    }
    const validRules = form.rules.filter(
      (r) => r.field && r.operator && String(r.value ?? "").trim() !== ""
    );
    if (!validRules.length) {
      notifyError("Add at least one complete rule.");
      return;
    }
    setSaving(true);
    try {
      await apiRequest(
        editorModal?.mode === "edit"
          ? `/admin/users/segments/${editorModal.seg._id}`
          : "/admin/users/segments",
        {
          method: editorModal?.mode === "edit" ? "PATCH" : "POST",
          token: session?.accessToken,
          body: {
            name: form.name.trim(),
            matchMode: form.matchMode,
            status: form.status,
            rules: validRules,
          },
        }
      );
      notifySuccess(editorModal?.mode === "edit" ? "Segment updated." : "Segment created.");
      setEditorModal(null);
      await reload();
    } catch (err) {
      if (!err.notificationShown) {
        notifyError(err.message || "Could not save segment.");
      }
    } finally {
      setSaving(false);
    }
  };

  const duplicateSegment = async (seg) => {
    try {
      await apiRequest(`/admin/users/segments/${seg._id}/duplicate`, {
        method: "POST",
        token: session?.accessToken,
      });
      notifySuccess(`Duplicated "${seg.name}".`);
      await reload();
    } catch (err) {
      if (!err.notificationShown) {
        notifyError(err.message || "Could not duplicate segment.");
      }
    }
  };

  const setSegmentStatus = async (seg, nextStatus) => {
    try {
      await apiRequest(`/admin/users/segments/${seg._id}`, {
        method: "PATCH",
        token: session?.accessToken,
        body: { status: nextStatus },
      });
      notifySuccess(
        nextStatus === "active"
          ? "Segment activated."
          : nextStatus === "paused"
            ? "Segment paused."
            : "Segment archived."
      );
      await reload();
    } catch (err) {
      if (!err.notificationShown) {
        notifyError(err.message || "Could not update segment.");
      }
    }
  };

  const deleteSegment = async (seg) => {
    const ok = await confirmAction({
      heading: "Delete segment",
      title: `Delete ${seg.name}?`,
      message: "This saved rule group will be permanently removed. Your users are untouched.",
      confirmLabel: "Delete segment",
      cancelLabel: "Keep segment",
      tone: "danger",
    });
    if (!ok) return;
    try {
      await apiRequest(`/admin/users/segments/${seg._id}`, {
        method: "DELETE",
        token: session?.accessToken,
      });
      notifySuccess("Segment deleted.");
      await reload();
    } catch (err) {
      if (!err.notificationShown) {
        notifyError(err.message || "Could not delete segment.");
      }
    }
  };

  const exportCsv = (rowsToExport = filteredSegments, filename = "blinq-segments.csv") => {
    if (!rowsToExport.length) {
      notifyInfo("No records to export.");
      return;
    }
    const esc = (v) => `"${String(v ?? "").replaceAll('"', '""')}"`;
    const header = ["Segment", "Match mode", "Rules", "Matching customers", "Status"];
    const rows = rowsToExport.map((s) => [
      esc(s.name),
      esc(s.matchMode === "any" ? "Any rule" : "All rules"),
      esc(
        (s.rules || [])
          .map((r) => `${getFieldMeta(r.field).label} ${OP_LABELS[r.operator] || r.operator} ${r.value}`)
          .join("; ")
      ),
      s.matchingCount || 0,
      esc(s.status),
    ]);
    const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
    notifySuccess("Segments exported.");
  };

  const exportPreviewUsers = (seg) => {
    const list = seg?.matchingUsers || [];
    if (!list.length) {
      notifyInfo("No matching customers in this segment.");
      return;
    }
    const esc = (v) => `"${String(v ?? "").replaceAll('"', '""')}"`;
    const header = ["Name", "Email", "Segment", "Orders", "Total Spent", "Location", "Status"];
    const rows = list.map((u) => [
      esc(u.name),
      esc(u.email),
      esc(u.segment),
      u.ordersCount,
      u.totalSpent,
      esc(u.location),
      esc(u.isActive ? "Active" : "Inactive"),
    ]);
    const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `blinq-segment-${seg.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    notifySuccess(`Exported ${list.length} matching customers.`);
  };

  const columns = [
    {
      key: "name",
      label: "Segment",
      widthClass: "flex-[1.5] min-w-[200px]",
      render: (row) => (
        <div className="leading-tight">
          <button
            type="button"
            onClick={() => setPreviewSeg(row)}
            className="border-0 bg-transparent p-0 text-left text-[13.5px] font-bold text-[#1e1d1a] hover:text-[#b45309]"
          >
            {row.name}
          </button>
          <span className="mt-0.5 block text-[11.5px] text-[#7a7364]">
            {row.matchMode === "any" ? "Match any rule" : "Match all rules"}
          </span>
        </div>
      ),
    },
    {
      key: "rules",
      label: "Rules",
      sortable: false,
      widthClass: "flex-[2] min-w-[240px]",
      render: (row) => (
        <div className="flex flex-col gap-1">
          {(row.rules || []).map((rule, idx) => (
            <div key={idx} className="flex flex-wrap items-center gap-1.5 text-[12px]">
              <strong className="text-[#1e1d1a]">
                {getFieldMeta(rule.field).label} {OP_LABELS[rule.operator] || rule.operator}
              </strong>
              <span className="rounded-md border border-[#e6decb] bg-[#fffdf8] px-1.5 py-0.5 text-[11px] font-semibold text-[#5e584d]">
                {String(rule.value)}
              </span>
            </div>
          ))}
        </div>
      ),
    },
    {
      key: "matchingCount",
      label: "Customers",
      widthClass: "w-[125px] shrink-0",
      render: (row) => (
        <div className="leading-tight">
          <strong className="block text-[14px] font-extrabold text-[#1e1d1a] tabular-nums">
            {row.matchingCount || 0}
          </strong>
          <span className="text-[11px] text-[#7a7364]">matching now</span>
        </div>
      ),
    },
    {
      key: "sample",
      label: "Sample",
      sortable: false,
      widthClass: "w-[130px] shrink-0",
      render: (row) =>
        row.sampleUsers?.length ? (
          <div className="flex items-center">
            {row.sampleUsers.map((u, idx) => (
              <span
                key={u._id}
                title={u.name}
                className={`flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-[#dff2ec] text-[10px] font-extrabold text-[#145345] ${
                  idx > 0 ? "-ml-2" : ""
                }`}
              >
                {getInitials(u.name)}
              </span>
            ))}
          </div>
        ) : (
          <span className="text-[11.5px] text-[#9a9282]">—</span>
        ),
    },
    {
      key: "status",
      label: "Status",
      widthClass: "w-[105px] shrink-0",
      render: (row) => (
        <StatusPill
          tone={
            row.status === "active"
              ? "mint"
              : row.status === "paused"
                ? "sky"
                : "neutral"
          }
          dot={false}
        >
          {row.status === "active"
            ? "Active"
            : row.status === "paused"
              ? "Paused"
              : "Archived"}
        </StatusPill>
      ),
    },
  ];

  const rowActions = [
    { label: "Preview customers", icon: Eye, onClick: setPreviewSeg },
    { label: "Edit rules", icon: Pencil, onClick: openEdit },
    { label: "Duplicate segment", icon: Copy, onClick: duplicateSegment },
    {
      label: "Activate / Pause",
      icon: Play,
      onClick: (row) =>
        setSegmentStatus(row, row.status === "active" ? "paused" : "active"),
    },
    {
      label: "Archive / Restore",
      icon: Archive,
      dividerBefore: true,
      onClick: (row) =>
        setSegmentStatus(row, row.status === "archived" ? "active" : "archived"),
    },
    {
      label: "Delete segment",
      icon: Trash2,
      tone: "danger",
      onClick: deleteSegment,
    },
  ];

  return (
    <section className="flex flex-col gap-5">
      <PageHeader
        breadcrumbs={["Workspace", "Customer segments"]}
        backLabel="Back to users"
        onBack={onBack}
        title="Customer segments."
        actions={
          <>
            <SecondaryButton onClick={() => exportCsv()}>
              <Download size={15} /> Export
            </SecondaryButton>
            <PrimaryButton onClick={openCreate}>
              <Plus size={16} /> Create segment
            </PrimaryButton>
          </>
        }
      />

      {/* 4 Compact KPI Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryStatCard
          icon={Users}
          label="Active segments"
          value={summary.activeSegments}
          meta={`${summary.totalSaved} saved segments`}
          tone="mint"
        />
        <SummaryStatCard
          icon={Users}
          label="Customers covered"
          value={summary.customersCovered}
          meta={`${summary.totalCustomers} total customers`}
          tone="sky"
        />
        <SummaryStatCard
          icon={ListFilter}
          label="Saved rules"
          value={summary.savedRules}
          meta="Reusable dynamic conditions"
          tone="butter"
        />
        <SummaryStatCard
          icon={ListFilter}
          label="Multi-rule segments"
          value={summary.multiRuleSegments}
          meta="All / any rule logic"
          tone="peach"
        />
      </div>

      {/* Dynamic Audiences Banner (Matches Screenshot 1) */}
      <section className="bq-bento flex flex-col gap-4 p-5 xl:flex-row xl:items-center xl:justify-between">
        <div className="max-w-[420px]">
          <span className="block text-[10.5px] font-bold tracking-[0.14em] text-[#a16207]">
            DYNAMIC AUDIENCES
          </span>
          <h2 className="mt-1 text-[17px] font-extrabold text-[#1e1d1a]">
            Build segments from behavior + profile
          </h2>
          <p className="mt-1 text-[12.5px] leading-relaxed text-[#6f6a5f]">
            Combine customer spend, order frequency and profile fields. Matching recalculates live from current user and order records.
          </p>
        </div>

        <div className="grid flex-1 grid-cols-2 gap-2.5 lg:grid-cols-4">
          {[
            { icon: ShoppingBag, title: "Behavior", desc: "Orders, spend and AOV" },
            { icon: Calendar, title: "Recency", desc: "Last order before date" },
            { icon: Globe, title: "Profile", desc: "City, country & segment" },
            { icon: MessageSquare, title: "Account", desc: "Active / business role" },
          ].map((tile) => {
            const Icon = tile.icon;
            return (
              <div
                key={tile.title}
                className="flex items-start gap-2.5 rounded-2xl border border-[#ece4d2] bg-[#faf6eb]/80 p-3"
              >
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white text-[#5e584d] shadow-xs">
                  <Icon size={14} />
                </span>
                <div className="min-w-0 leading-tight">
                  <strong className="block text-[12.5px] font-bold text-[#1e1d1a]">
                    {tile.title}
                  </strong>
                  <span className="mt-0.5 block text-[11px] text-[#7a7364]">
                    {tile.desc}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Filter Toolbar */}
      <FilterToolbar
        right={
          <label className="inline-flex cursor-pointer items-center gap-2 text-[12.5px] font-semibold text-[#3c382f]">
            <input
              type="checkbox"
              checked={showArchived}
              onChange={(e) => setShowArchived(e.target.checked)}
              className="h-4 w-4 rounded border-[#cfc5b0] accent-[#eab308]"
            />
            Archived
          </label>
        }
      >
        <div className="flex h-10 w-full min-w-[220px] items-center gap-2 rounded-[13px] border border-[#e3dac6] bg-[#fffdf8] px-3 focus-within:border-[#eab308] sm:w-[270px]">
          <Search size={15} className="shrink-0 text-[#7d7668]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search segment or rule…"
            className="w-full border-0 bg-transparent text-[13px] font-medium text-[#1e1d1a] placeholder-[#9c9485] outline-none"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter segments by status"
          className="h-10 rounded-[13px] border border-[#e3dac6] bg-[#fffdf8] px-3.5 text-[13px] font-semibold text-[#1e1d1a] outline-none focus:border-[#eab308]"
        >
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="paused">Paused</option>
        </select>
      </FilterToolbar>

      {/* Dynamic Segments DataTable */}
      {loading ? (
        <div className="bq-bento py-10">
          <Loader variant="compact" label="Loading segments" />
        </div>
      ) : (
        <DataTable
          eyebrow="AUDIENCE BUILDER"
          title="Dynamic customer segments"
          columns={columns}
          rows={filteredSegments}
          rowActions={rowActions}
          selectable={false}
          initialPageSize={8}
          itemLabel="segments"
          emptyState={
            <div className="flex flex-col items-center gap-2">
              <Users size={26} className="text-[#9a9282]" />
              <p className="text-[13.5px] font-medium text-[#6f6a5f]">
                {showArchived ? "No archived segments." : "No matching segments found."}
              </p>
            </div>
          }
        />
      )}

      {/* Create / Edit Segment Modal */}
      {editorModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#3a3326]/45 p-3 sm:p-5"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setEditorModal(null);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            className="flex max-h-[90vh] w-full max-w-[640px] flex-col overflow-hidden rounded-[24px] border border-white/90 bg-[#fbf8f1] shadow-[0_32px_80px_-20px_rgba(42,34,18,0.3)]"
          >
            <header className="flex items-center justify-between gap-4 border-b border-[#ede5d4] px-6 py-4">
              <h2 className="text-[18px] font-extrabold text-[#1e1d1a]">
                {editorModal.mode === "create" ? "Create segment" : "Edit segment rules"}
              </h2>
              <button
                type="button"
                onClick={() => setEditorModal(null)}
                aria-label="Close"
                className="flex h-9 w-9 items-center justify-center rounded-xl border-0 bg-transparent text-[#4f4b42] hover:bg-[#f1eadb]"
              >
                <X size={18} />
              </button>
            </header>

            <form onSubmit={submitSegment} className="flex flex-1 flex-col gap-4 overflow-y-auto px-6 py-5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="flex flex-col gap-1.5 text-[12.5px] font-semibold text-[#3c382f] sm:col-span-2">
                  Segment name *
                  <input
                    required
                    maxLength={120}
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Repeat buyers in Delhi"
                    className={inputClass}
                  />
                </label>

                <label className="flex flex-col gap-1.5 text-[12.5px] font-semibold text-[#3c382f]">
                  Match logic
                  <select
                    value={form.matchMode}
                    onChange={(e) => setForm({ ...form, matchMode: e.target.value })}
                    className={inputClass}
                  >
                    <option value="all">Match all rules (AND)</option>
                    <option value="any">Match any rule (OR)</option>
                  </select>
                </label>

                <label className="flex flex-col gap-1.5 text-[12.5px] font-semibold text-[#3c382f]">
                  Status
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className={inputClass}
                  >
                    <option value="active">Active</option>
                    <option value="paused">Paused</option>
                  </select>
                </label>
              </div>

              <div className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[12.5px] font-bold text-[#1e1d1a]">Rules</span>
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, rules: [...form.rules, emptyRule()] })}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#e3dac6] bg-white px-2.5 py-1 text-[11.5px] font-semibold text-[#1e1d1a] hover:bg-[#faf5e7]"
                  >
                    <Plus size={12} /> Add rule
                  </button>
                </div>

                {form.rules.map((rule, idx) => {
                  const meta = getFieldMeta(rule.field);
                  return (
                    <div
                      key={idx}
                      className="grid grid-cols-1 items-center gap-2 rounded-xl border border-[#ece4d2] bg-[#fffdf8] p-2.5 sm:grid-cols-[1.2fr_0.9fr_1.2fr_auto]"
                    >
                      <select
                        value={rule.field}
                        onChange={(e) => {
                          const nextField = e.target.value;
                          const nextMeta = getFieldMeta(nextField);
                          setForm({
                            ...form,
                            rules: form.rules.map((r, i) =>
                              i === idx
                                ? {
                                    field: nextField,
                                    operator: defaultOperatorForField(nextField),
                                    value:
                                      nextMeta.type === "select"
                                        ? nextMeta.options[0]
                                        : nextMeta.type === "number"
                                          ? 0
                                          : "",
                                  }
                                : r
                            ),
                          });
                        }}
                        className={inputClass}
                      >
                        {FIELD_OPTIONS.map((f) => (
                          <option key={f.value} value={f.value}>
                            {f.label}
                          </option>
                        ))}
                      </select>

                      <select
                        value={rule.operator}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            rules: form.rules.map((r, i) =>
                              i === idx ? { ...r, operator: e.target.value } : r
                            ),
                          })
                        }
                        className={inputClass}
                      >
                        {meta.type === "number" ? (
                          <>
                            <option value="gt">Above (&gt;)</option>
                            <option value="gte">At least (≥)</option>
                            <option value="lt">Below (&lt;)</option>
                            <option value="eq">Equals (=)</option>
                          </>
                        ) : meta.type === "date" ? (
                          <option value="before">Before</option>
                        ) : (
                          <>
                            <option value="eq">Equals</option>
                            <option value="contains">Contains</option>
                          </>
                        )}
                      </select>

                      {meta.type === "select" ? (
                        <select
                          value={rule.value}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              rules: form.rules.map((r, i) =>
                                i === idx ? { ...r, value: e.target.value } : r
                              ),
                            })
                          }
                          className={inputClass}
                        >
                          {meta.options.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type={meta.type === "number" ? "number" : meta.type === "date" ? "date" : "text"}
                          value={rule.value}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              rules: form.rules.map((r, i) =>
                                i === idx ? { ...r, value: e.target.value } : r
                              ),
                            })
                          }
                          placeholder="Value"
                          className={inputClass}
                        />
                      )}

                      {form.rules.length > 1 && (
                        <button
                          type="button"
                          aria-label="Remove rule"
                          onClick={() =>
                            setForm({
                              ...form,
                              rules: form.rules.filter((_, i) => i !== idx),
                            })
                          }
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#f3c5c5] bg-[#fdf0f0] text-[#b91c1c]"
                        >
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="mt-1 flex items-center justify-end gap-2 border-t border-[#ede5d4] pt-3.5">
                <SecondaryButton onClick={() => setEditorModal(null)}>
                  Cancel
                </SecondaryButton>
                <PrimaryButton type="submit" disabled={saving}>
                  {saving ? (
                    <Loader variant="button" label="Saving…" />
                  ) : (
                    <>
                      <Check size={15} />
                      {editorModal.mode === "create" ? "Create segment" : "Save rules"}
                    </>
                  )}
                </PrimaryButton>
              </div>
            </form>
          </section>
        </div>
      )}

      {/* Preview Matching Customers Modal */}
      {previewSeg && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#3a3326]/45 p-3 sm:p-5"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setPreviewSeg(null);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            className="flex max-h-[88vh] w-full max-w-[660px] flex-col overflow-hidden rounded-[24px] border border-white/90 bg-[#fbf8f1] shadow-[0_32px_80px_-20px_rgba(42,34,18,0.3)]"
          >
            <header className="flex items-center justify-between gap-4 border-b border-[#ede5d4] px-6 py-4">
              <div>
                <h2 className="text-[18px] font-extrabold text-[#1e1d1a]">
                  {previewSeg.name}
                </h2>
                <p className="text-[12px] text-[#6f6a5f]">
                  {previewSeg.matchingCount || 0} matching customers right now
                </p>
              </div>
              <div className="flex items-center gap-2">
                <SecondaryButton onClick={() => exportPreviewUsers(previewSeg)}>
                  <Download size={14} /> Export CSV
                </SecondaryButton>
                <button
                  type="button"
                  onClick={() => setPreviewSeg(null)}
                  aria-label="Close"
                  className="flex h-9 w-9 items-center justify-center rounded-xl border-0 bg-transparent text-[#4f4b42] hover:bg-[#f1eadb]"
                >
                  <X size={18} />
                </button>
              </div>
            </header>

            <div className="flex flex-1 flex-col gap-2 overflow-y-auto px-6 py-4">
              {previewSeg.matchingUsers?.length ? (
                previewSeg.matchingUsers.map((u) => (
                  <div
                    key={u._id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[#ece4d2] bg-[#fffdf8] px-3.5 py-2.5"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#f5e19e] text-[11px] font-extrabold text-[#3c3214]">
                        {getInitials(u.name)}
                      </span>
                      <div className="min-w-0 leading-tight">
                        <strong className="block truncate text-[13px] font-bold text-[#1e1d1a]">
                          {u.name}
                        </strong>
                        <span className="block truncate text-[11.5px] text-[#7a7364]">
                          {u.email}
                        </span>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2.5">
                      <span className="text-[12px] font-semibold text-[#5e584d] tabular-nums">
                        {u.ordersCount} ord · {formatINR(u.totalSpent)}
                      </span>
                      <StatusPill tone={u.isActive ? "mint" : "peach"} dot={false}>
                        {u.segment}
                      </StatusPill>
                    </div>
                  </div>
                ))
              ) : (
                <p className="py-10 text-center text-[13px] font-medium text-[#7a7364]">
                  No customers currently match these rules.
                </p>
              )}
            </div>
          </section>
        </div>
      )}
    </section>
  );
}
