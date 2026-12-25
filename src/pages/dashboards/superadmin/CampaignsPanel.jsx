import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Archive,
  ArrowRight,
  Calendar,
  Copy,
  Edit3,
  Eye,
  Link2,
  Megaphone,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Wallet,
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
  DataTable,
  FilterToolbar,
  PageHeader,
  PrimaryButton,
  SecondaryButton,
  StatusPill,
  SummaryStatCard,
  formatINR,
} from "../../../components/dashboard-shell/index.js";

const selectClass =
  "h-10 rounded-[13px] border border-[#e3dac6] bg-[#fffdf8] px-3.5 text-[13px] font-semibold text-[#1e1d1a] outline-none transition focus:border-[#eab308]";

const inputClass =
  "w-full rounded-[13px] border border-[#e3dac6] bg-[#fffdf8] px-3.5 py-2.5 text-[13px] font-medium text-[#1e1d1a] outline-none transition focus:border-[#eab308] focus:bg-white";

const CHANNEL_LABELS = {
  instagram: "Instagram",
  whatsapp: "WhatsApp",
  email: "Email",
  facebook: "Facebook",
  google_ads: "Google Ads",
  social: "Social",
  other: "Other",
};

const AUDIENCE_LABELS = {
  all: "Everyone",
  vip: "VIP customers",
  returning: "Returning customers",
  new: "New visitors",
};

function statusTone(status) {
  if (status === "active") return "mint";
  if (status === "scheduled") return "butter";
  if (status === "ended") return "peach";
  return "neutral";
}

function buildTrackingUrl(c) {
  const origin = typeof window !== "undefined" ? window.location.origin : "https://blinq.in";
  const path = c.targetPath?.startsWith("/") ? c.targetPath : "/products";
  const qs = new URLSearchParams();
  if (c.utmSource) qs.set("utm_source", c.utmSource);
  if (c.utmMedium) qs.set("utm_medium", c.utmMedium);
  if (c.utmCampaign) qs.set("utm_campaign", c.utmCampaign);
  const query = qs.toString();
  return `${origin}${path}${query ? `?${query}` : ""}`;
}

const EMPTY_FORM = {
  name: "",
  channel: "instagram",
  audience: "all",
  linkedPromotion: "",
  budget: 0,
  targetPath: "/products",
  utmSource: "",
  utmMedium: "",
  utmCampaign: "",
  notes: "",
  status: "draft",
};

function CommerceQuickNav({ current, onNavigateTab }) {
  if (!onNavigateTab) return null;
  const items = [
    { id: "coupons", label: "Coupons" },
    { id: "promotions", label: "Promotions" },
    { id: "campaigns", label: "Campaigns" },
  ];
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((item) => {
        const active = current === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onNavigateTab(item.id)}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[12.5px] font-bold transition ${
              active
                ? "border-[#1e1d1a] bg-[#1e1d1a] text-[#fffdf8]"
                : "border-[#e3dac6] bg-[#fffdf8] text-[#46433c] hover:border-[#eab308] hover:text-[#1e1d1a]"
            }`}
          >
            {item.label} <ArrowRight size={12} />
          </button>
        );
      })}
    </div>
  );
}

function CampaignModal({ open, initial, promotions, saving, onClose, onSave }) {
  const [form, setForm] = useState(EMPTY_FORM);

  useEffect(() => {
    if (!open) return;
    if (initial) {
      setForm({
        name: initial.name || "",
        channel: initial.channel || "instagram",
        audience: initial.audience || "all",
        linkedPromotion: initial.linkedPromotion?._id || initial.linkedPromotion || "",
        budget: initial.budget ?? 0,
        targetPath: initial.targetPath || "/products",
        utmSource: initial.utmSource || "",
        utmMedium: initial.utmMedium || "",
        utmCampaign: initial.utmCampaign || "",
        notes: initial.notes || "",
        status: initial.status || "draft",
      });
    } else {
      setForm(EMPTY_FORM);
    }
  }, [open, initial]);

  if (!open) return null;

  const submit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      notifyError("Please enter a campaign name.");
      return;
    }
    onSave(form);
  };

  const previewUrl = buildTrackingUrl({
    targetPath: form.targetPath,
    utmSource: (form.utmSource || form.channel).toLowerCase(),
    utmMedium:
      (form.utmMedium || (form.channel === "email" ? "email" : form.channel === "google_ads" ? "cpc" : "social")).toLowerCase(),
    utmCampaign: (form.utmCampaign || form.name).toLowerCase().replace(/[^a-z0-9]+/g, "_"),
  });

  return (
    <DashboardModal
      open={open}
      asForm
      onSubmit={submit}
      onClose={onClose}
      title={initial ? "Edit campaign" : "Add campaign"}
      footer={
        <>
          <SecondaryButton type="button" onClick={onClose}>
            Cancel
          </SecondaryButton>
          <PrimaryButton type="submit" disabled={saving}>
            {saving ? "Saving..." : initial ? "Save changes" : "Create campaign"}
          </PrimaryButton>
        </>
      }
    >
        <div className="space-y-4">
          <label className="block space-y-1 text-[12px] font-bold text-[#3c382f]">
            <span>Campaign name *</span>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="e.g. Diwali Instagram Story"
              className={inputClass}
            />
          </label>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block space-y-1 text-[12px] font-bold text-[#3c382f]">
              <span>Channel</span>
              <select
                value={form.channel}
                onChange={(e) => setForm((f) => ({ ...f, channel: e.target.value }))}
                className={`${selectClass} w-full`}
              >
                {Object.entries(CHANNEL_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </select>
            </label>

            <label className="block space-y-1 text-[12px] font-bold text-[#3c382f]">
              <span>Status</span>
              <select
                value={form.status}
                onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
                className={`${selectClass} w-full`}
              >
                <option value="draft">Draft</option>
                <option value="scheduled">Scheduled</option>
                <option value="active">Active</option>
                <option value="ended">Ended</option>
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block space-y-1 text-[12px] font-bold text-[#3c382f]">
              <span>Linked promotion</span>
              <select
                value={form.linkedPromotion}
                onChange={(e) => setForm((f) => ({ ...f, linkedPromotion: e.target.value }))}
                className={`${selectClass} w-full`}
              >
                <option value="">None (general campaign)</option>
                {promotions.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1 text-[12px] font-bold text-[#3c382f]">
              <span>Audience segment</span>
              <select
                value={form.audience}
                onChange={(e) => setForm((f) => ({ ...f, audience: e.target.value }))}
                className={`${selectClass} w-full`}
              >
                {Object.entries(AUDIENCE_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block space-y-1 text-[12px] font-bold text-[#3c382f]">
              <span>Planned budget note (₹) — optional</span>
              <input
                type="number"
                min="0"
                value={form.budget}
                onChange={(e) => setForm((f) => ({ ...f, budget: Number(e.target.value) }))}
                className={inputClass}
              />
              <span className="block text-[10.5px] font-medium text-[#7e7769]">
                Keep 0 for free organic posts/emails/WhatsApp.
              </span>
            </label>
            <label className="block space-y-1 text-[12px] font-bold text-[#3c382f]">
              <span>Landing page path</span>
              <input
                type="text"
                value={form.targetPath}
                onChange={(e) => setForm((f) => ({ ...f, targetPath: e.target.value }))}
                placeholder="/products"
                className={inputClass}
              />
            </label>
          </div>

          <div className="rounded-[14px] border border-[#e6decb] bg-[#fbf8f1] p-3">
            <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.06em] text-[#7e7769]">
              <Link2 size={12} /> Auto-generated tracking link
            </span>
            <p className="mt-1 break-all font-mono text-[11.5px] text-[#1e1d1a]">
              {previewUrl}
            </p>
          </div>

          <label className="block space-y-1 text-[12px] font-bold text-[#3c382f]">
            <span>Notes (optional)</span>
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
              placeholder="Internal notes about this campaign..."
              className={inputClass}
            />
          </label>
        </div>
    </DashboardModal>
  );
}

export default function CampaignsPanel({ onNavigateTab }) {
  const { session } = useAuth();
  const token = session?.accessToken;
  const [items, setItems] = useState([]);
  const [promotions, setPromotions] = useState([]);
  const [summary, setSummary] = useState({ total: 0, budgetPlanned: 0, active: 0, scheduled: 0, draft: 0 });
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [showArchived, setShowArchived] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const qs = new URLSearchParams({
        archived: String(showArchived),
        status: statusFilter,
        search: search.trim(),
      });
      const [campRes, promoRes] = await Promise.all([
        apiRequest(`/admin/campaigns?${qs}`, { token }),
        apiRequest("/admin/promotions?archived=false", { token }),
      ]);
      setItems(campRes?.data?.items || []);
      setSummary(campRes?.data?.summary || { total: 0, budgetPlanned: 0, active: 0, scheduled: 0, draft: 0 });
      setPromotions(promoRes?.data?.items || []);
    } catch (err) {
      notifyError(err?.message || "Could not load campaigns.");
    } finally {
      setLoading(false);
    }
  }, [token, showArchived, statusFilter, search]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const copyLink = async (row) => {
    const url = buildTrackingUrl(row);
    try {
      await navigator.clipboard.writeText(url);
      notifySuccess("Tracking link copied! Paste it in Instagram, Email, or WhatsApp.");
    } catch {
      notifyError("Could not copy tracking link.");
    }
  };

  const handleSave = async (form) => {
    setSaving(true);
    try {
      if (editing) {
        await apiRequest(`/admin/campaigns/${editing._id}`, {
          method: "PATCH",
          token,
          body: form,
        });
        notifySuccess("Campaign updated.");
      } else {
        await apiRequest("/admin/campaigns", {
          method: "POST",
          token,
          body: form,
        });
        notifySuccess("Campaign created with tracking link.");
      }
      setModalOpen(false);
      setEditing(null);
      await loadData();
    } catch (err) {
      notifyError(err?.message || "Could not save campaign.");
    } finally {
      setSaving(false);
    }
  };

  const toggleArchive = async (row) => {
    try {
      await apiRequest(`/admin/campaigns/${row._id}`, {
        method: "PATCH",
        token,
        body: { isArchived: !row.isArchived },
      });
      notifySuccess(row.isArchived ? "Campaign restored." : "Campaign archived.");
      await loadData();
    } catch (err) {
      notifyError(err?.message || "Could not update campaign.");
    }
  };

  const handleDelete = async (row) => {
    const ok = await confirmAction({
      heading: "Delete campaign",
      title: `Delete "${row.name}"?`,
      message: "This removes the campaign tracker entry.",
      confirmLabel: "Delete",
      cancelLabel: "Cancel",
      tone: "danger",
    });
    if (!ok) return;
    try {
      await apiRequest(`/admin/campaigns/${row._id}`, { method: "DELETE", token });
      notifySuccess("Campaign deleted.");
      await loadData();
    } catch (err) {
      notifyError(err?.message || "Could not delete campaign.");
    }
  };

  const columns = useMemo(
    () => [
      {
        key: "name",
        label: "Name",
        sortable: true,
        render: (row) => (
          <div>
            <div className="font-bold text-[#1e1d1a]">{row.name}</div>
            <div className="text-[11px] text-[#7e7769]">{row.targetPath || "/products"}</div>
          </div>
        ),
      },
      {
        key: "channel",
        label: "Channel",
        render: (row) => (
          <StatusPill tone="sky" dot={false}>
            {CHANNEL_LABELS[row.channel] || row.channel}
          </StatusPill>
        ),
      },
      {
        key: "audience",
        label: "Audience",
        render: (row) => (
          <span className="text-[#46433c]">{AUDIENCE_LABELS[row.audience] || row.audience}</span>
        ),
      },
      {
        key: "linkedPromotion",
        label: "Linked promotion",
        render: (row) =>
          row.linkedPromotion?.name ? (
            <span className="font-semibold text-[#1e1d1a]">{row.linkedPromotion.name}</span>
          ) : (
            <span className="text-[#9c9485]">—</span>
          ),
      },
      {
        key: "budget",
        label: "Budget note",
        sortable: true,
        render: (row) => (
          <span className="tabular-nums text-[#46433c]">
            {row.budget > 0 ? formatINR(row.budget) : "Free (₹0)"}
          </span>
        ),
      },
      {
        key: "liveVisits",
        label: "UTM visits",
        sortable: true,
        render: (row) => (
          <span className="inline-flex items-center gap-1 font-bold tabular-nums text-[#1e1d1a]">
            <Eye size={13} className="text-[#d99b06]" /> {row.liveVisits || 0}
          </span>
        ),
      },
      {
        key: "status",
        label: "Status",
        sortable: true,
        render: (row) => (
          <StatusPill tone={statusTone(row.status)}>
            {row.status.charAt(0).toUpperCase() + row.status.slice(1)}
          </StatusPill>
        ),
      },
    ],
    []
  );

  return (
    <div className="space-y-4">
      <PageHeader
        breadcrumbs={["Workspace", "Commerce", "Campaigns"]}
        title="Campaigns"
        actions={
          <>
            <SecondaryButton onClick={loadData}>
              <RefreshCw size={14} /> Refresh
            </SecondaryButton>
            <PrimaryButton
              onClick={() => {
                setEditing(null);
                setModalOpen(true);
              }}
            >
              <Plus size={15} /> Add campaign
            </PrimaryButton>
          </>
        }
      />

      <CommerceQuickNav current="campaigns" onNavigateTab={onNavigateTab} />

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <SummaryStatCard icon={Megaphone} label="Campaigns" value={summary.total} meta="Offer tracking" tone="sky" />
        <SummaryStatCard icon={Wallet} label="Budget planned" value={formatINR(summary.budgetPlanned)} meta="Note only (no charge)" tone="butter" />
        <SummaryStatCard icon={Calendar} label="Active / Scheduled" value={summary.active + summary.scheduled} meta="Ready or live" tone="mint" />
        <SummaryStatCard icon={Link2} label="Drafts" value={summary.draft} meta="Being prepared" tone="peach" />
      </section>

      <FilterToolbar
        right={
          <label className="inline-flex cursor-pointer items-center gap-2 text-[12.5px] font-semibold text-[#46433c]">
            <input
              type="checkbox"
              checked={showArchived}
              onChange={(e) => setShowArchived(e.target.checked)}
              className="h-4 w-4 accent-[#eab308]"
            />
            Archived
          </label>
        }
      >
        <div className="relative">
          <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#7e7769]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search campaigns..."
            className="h-10 w-56 rounded-[13px] border border-[#e3dac6] bg-[#fffdf8] pl-9 pr-3 text-[13px] text-[#1e1d1a] outline-none transition focus:border-[#eab308]"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className={selectClass}
        >
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="scheduled">Scheduled</option>
          <option value="draft">Draft</option>
          <option value="ended">Ended</option>
        </select>
      </FilterToolbar>

      {loading ? (
        <div className="bq-bento py-14">
          <Loader label="Loading campaigns..." />
        </div>
      ) : (
        <DataTable
          eyebrow="MARKETING TRACKER"
          title={showArchived ? "Archived Campaigns" : "All Campaigns"}
          columns={columns}
          rows={items}
          getRowId={(row) => row._id}
          selectable={false}
          initialPageSize={10}
          itemLabel="campaigns"
          rowActions={[
            {
              label: "Copy tracking link",
              icon: Copy,
              onClick: copyLink,
            },
            {
              label: "Edit campaign",
              icon: Edit3,
              onClick: (row) => {
                setEditing(row);
                setModalOpen(true);
              },
            },
            {
              label: (row) => (row.isArchived ? "Restore" : "Archive"),
              icon: Archive,
              onClick: toggleArchive,
            },
            {
              label: "Delete",
              icon: Trash2,
              tone: "danger",
              onClick: handleDelete,
            },
          ]}
          emptyState={
            <p className="py-8 text-[13px] text-[#6f6a5f]">
              No campaigns yet. Click “Add campaign” to generate your first tracking link!
            </p>
          }
        />
      )}

      <CampaignModal
        open={modalOpen}
        initial={editing}
        promotions={promotions}
        saving={saving}
        onClose={() => {
          setModalOpen(false);
          setEditing(null);
        }}
        onSave={handleSave}
      />
    </div>
  );
}
