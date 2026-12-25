import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Archive,
  ArrowRight,
  Calendar,
  Edit3,
  Globe,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Tag,
  Trash2,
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
  ToggleSwitch,
} from "../../../components/dashboard-shell/index.js";

const selectClass =
  "h-10 rounded-[13px] border border-[#e3dac6] bg-[#fffdf8] px-3.5 text-[13px] font-semibold text-[#1e1d1a] outline-none transition focus:border-[#eab308]";

const inputClass =
  "w-full rounded-[13px] border border-[#e3dac6] bg-[#fffdf8] px-3.5 py-2.5 text-[13px] font-medium text-[#1e1d1a] outline-none transition focus:border-[#eab308] focus:bg-white";

const OFFER_LABELS = {
  seasonal: "Seasonal offer",
  flash_sale: "Flash sale",
  bundle: "Bundle deal",
  first_order: "First order",
  festive: "Festive sale",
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

function formatOffer(row) {
  if (row.discountType === "flat") return `₹${row.discountValue} off`;
  return `${row.discountValue}% off`;
}

function toDateInput(value) {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 10);
}

const EMPTY_FORM = {
  name: "",
  offerType: "seasonal",
  discountType: "percentage",
  discountValue: 15,
  minOrderAmount: 0,
  targetScope: "all",
  audience: "all",
  channel: "website",
  bannerText: "",
  showBanner: true,
  startDate: "",
  endDate: "",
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

function PromotionModal({ open, initial, saving, onClose, onSave }) {
  const [form, setForm] = useState(EMPTY_FORM);

  useEffect(() => {
    if (!open) return;
    if (initial) {
      setForm({
        name: initial.name || "",
        offerType: initial.offerType || "seasonal",
        discountType: initial.discountType || "percentage",
        discountValue: initial.discountValue ?? 15,
        minOrderAmount: initial.minOrderAmount ?? 0,
        targetScope: initial.targetScope || "all",
        audience: initial.audience || "all",
        channel: initial.channel || "website",
        bannerText: initial.bannerText || "",
        showBanner: initial.showBanner !== false,
        startDate: toDateInput(initial.startDate),
        endDate: toDateInput(initial.endDate),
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
      notifyError("Please enter a promotion name.");
      return;
    }
    onSave(form);
  };

  return (
    <DashboardModal
      open={open}
      asForm
      onSubmit={submit}
      onClose={onClose}
      title={initial ? "Edit promotion" : "Add promotion"}
      footer={
        <>
          <SecondaryButton type="button" onClick={onClose}>
            Cancel
          </SecondaryButton>
          <PrimaryButton type="submit" disabled={saving}>
            {saving ? "Saving..." : initial ? "Save changes" : "Create promotion"}
          </PrimaryButton>
        </>
      }
    >
        <div className="space-y-4">
          <label className="block space-y-1 text-[12px] font-bold text-[#3c382f]">
            <span>Promotion name *</span>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="e.g. Diwali Sale 20% Off"
              className={inputClass}
            />
          </label>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block space-y-1 text-[12px] font-bold text-[#3c382f]">
              <span>Offer type</span>
              <select
                value={form.offerType}
                onChange={(e) => setForm((f) => ({ ...f, offerType: e.target.value }))}
                className={`${selectClass} w-full`}
              >
                {Object.entries(OFFER_LABELS).map(([k, v]) => (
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
                <option value="active">Active (Live on site)</option>
                <option value="ended">Ended</option>
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <label className="block space-y-1 text-[12px] font-bold text-[#3c382f]">
              <span>Discount type</span>
              <select
                value={form.discountType}
                onChange={(e) => setForm((f) => ({ ...f, discountType: e.target.value }))}
                className={`${selectClass} w-full`}
              >
                <option value="percentage">Percentage (%)</option>
                <option value="flat">Flat (₹)</option>
              </select>
            </label>
            <label className="block space-y-1 text-[12px] font-bold text-[#3c382f]">
              <span>Discount value</span>
              <input
                type="number"
                min="0"
                max={form.discountType === "percentage" ? 100 : 100000}
                value={form.discountValue}
                onChange={(e) => setForm((f) => ({ ...f, discountValue: Number(e.target.value) }))}
                className={inputClass}
              />
            </label>
            <label className="block space-y-1 text-[12px] font-bold text-[#3c382f]">
              <span>Min order (₹)</span>
              <input
                type="number"
                min="0"
                value={form.minOrderAmount}
                onChange={(e) => setForm((f) => ({ ...f, minOrderAmount: Number(e.target.value) }))}
                className={inputClass}
              />
            </label>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block space-y-1 text-[12px] font-bold text-[#3c382f]">
              <span>Audience</span>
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
            <label className="block space-y-1 text-[12px] font-bold text-[#3c382f]">
              <span>Applies to</span>
              <select
                value={form.targetScope}
                onChange={(e) => setForm((f) => ({ ...f, targetScope: e.target.value }))}
                className={`${selectClass} w-full`}
              >
                <option value="all">Everything (Cards & Plans)</option>
                <option value="products">Physical NFC Cards & Tags</option>
                <option value="plans">₹99 Monthly Plans</option>
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block space-y-1 text-[12px] font-bold text-[#3c382f]">
              <span>Start date (optional)</span>
              <input
                type="date"
                value={form.startDate}
                onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value }))}
                className={inputClass}
              />
            </label>
            <label className="block space-y-1 text-[12px] font-bold text-[#3c382f]">
              <span>End date (optional)</span>
              <input
                type="date"
                value={form.endDate}
                onChange={(e) => setForm((f) => ({ ...f, endDate: e.target.value }))}
                className={inputClass}
              />
            </label>
          </div>

          <label className="block space-y-1 text-[12px] font-bold text-[#3c382f]">
            <span>Website announcement banner text</span>
            <input
              type="text"
              value={form.bannerText}
              onChange={(e) => setForm((f) => ({ ...f, bannerText: e.target.value }))}
              placeholder="e.g. Festive Sale is live — flat 20% OFF on all smart NFC cards!"
              className={inputClass}
            />
          </label>

          <div className="flex items-center justify-between rounded-[14px] bg-[#fbf8f1] px-3.5 py-2.5">
            <div>
              <div className="text-[12.5px] font-bold text-[#1e1d1a]">
                Show top banner on website
              </div>
              <div className="text-[11px] text-[#6f6a5f]">
                Displays automatically when status is Active
              </div>
            </div>
            <ToggleSwitch
              checked={form.showBanner}
              onChange={(val) => setForm((f) => ({ ...f, showBanner: val }))}
              label="Show announcement banner"
            />
          </div>
        </div>
    </DashboardModal>
  );
}

export default function PromotionsPanel({ onNavigateTab }) {
  const { session } = useAuth();
  const token = session?.accessToken;
  const [items, setItems] = useState([]);
  const [summary, setSummary] = useState({ total: 0, active: 0, scheduled: 0, draft: 0 });
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [showArchived, setShowArchived] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadPromotions = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const qs = new URLSearchParams({
        archived: String(showArchived),
        status: statusFilter,
        search: search.trim(),
      });
      const res = await apiRequest(`/admin/promotions?${qs}`, { token });
      setItems(res?.data?.items || []);
      setSummary(res?.data?.summary || { total: 0, active: 0, scheduled: 0, draft: 0 });
    } catch (err) {
      notifyError(err?.message || "Could not load promotions.");
    } finally {
      setLoading(false);
    }
  }, [token, showArchived, statusFilter, search]);

  useEffect(() => {
    loadPromotions();
  }, [loadPromotions]);

  const handleSave = async (form) => {
    setSaving(true);
    try {
      if (editing) {
        await apiRequest(`/admin/promotions/${editing._id}`, {
          method: "PATCH",
          token,
          body: form,
        });
        notifySuccess("Promotion updated.");
      } else {
        await apiRequest("/admin/promotions", {
          method: "POST",
          token,
          body: form,
        });
        notifySuccess("Promotion created.");
      }
      setModalOpen(false);
      setEditing(null);
      await loadPromotions();
    } catch (err) {
      notifyError(err?.message || "Could not save promotion.");
    } finally {
      setSaving(false);
    }
  };

  const toggleArchive = async (row) => {
    try {
      await apiRequest(`/admin/promotions/${row._id}`, {
        method: "PATCH",
        token,
        body: { isArchived: !row.isArchived },
      });
      notifySuccess(row.isArchived ? "Promotion restored." : "Promotion archived.");
      await loadPromotions();
    } catch (err) {
      notifyError(err?.message || "Could not update promotion.");
    }
  };

  const handleDelete = async (row) => {
    const ok = await confirmAction({
      heading: "Delete promotion",
      title: `Delete "${row.name}"?`,
      message: "Linked campaigns will remain saved but unlinked from this offer.",
      confirmLabel: "Delete",
      cancelLabel: "Cancel",
      tone: "danger",
    });
    if (!ok) return;
    try {
      await apiRequest(`/admin/promotions/${row._id}`, { method: "DELETE", token });
      notifySuccess("Promotion deleted.");
      await loadPromotions();
    } catch (err) {
      notifyError(err?.message || "Could not delete promotion.");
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
            {row.bannerText && (
              <div className="truncate text-[11px] text-[#6f6a5f] max-w-[240px]">
                Banner: {row.bannerText}
              </div>
            )}
          </div>
        ),
      },
      {
        key: "offerType",
        label: "Offer type",
        render: (row) => (
          <span className="text-[#46433c]">{OFFER_LABELS[row.offerType] || row.offerType}</span>
        ),
      },
      {
        key: "discountValue",
        label: "Offer",
        sortable: true,
        render: (row) => (
          <strong className="text-[#1e1d1a]">{formatOffer(row)}</strong>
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
        key: "channel",
        label: "Channel",
        render: (row) => (
          <span className="text-[#46433c]">
            {row.channel === "all_channels" ? "All channels" : "Website"}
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
        breadcrumbs={["Workspace", "Commerce", "Promotions"]}
        title="Promotions"
        actions={
          <>
            <SecondaryButton onClick={loadPromotions}>
              <RefreshCw size={14} /> Refresh
            </SecondaryButton>
            <PrimaryButton
              onClick={() => {
                setEditing(null);
                setModalOpen(true);
              }}
            >
              <Plus size={15} /> Add promotion
            </PrimaryButton>
          </>
        }
      />

      <CommerceQuickNav current="promotions" onNavigateTab={onNavigateTab} />

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <SummaryStatCard icon={Tag} label="Promotions" value={summary.total} meta="Offer calendar" tone="sky" />
        <SummaryStatCard icon={Sparkles} label="Active live" value={summary.active} meta="Running on site" tone="mint" />
        <SummaryStatCard icon={Calendar} label="Scheduled" value={summary.scheduled} meta="Upcoming offers" tone="butter" />
        <SummaryStatCard icon={Globe} label="Drafts" value={summary.draft} meta="Being prepared" tone="peach" />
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
            placeholder="Search promotions..."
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
          <Loader label="Loading promotions..." />
        </div>
      ) : (
        <DataTable
          eyebrow="STOREFRONT OFFERS"
          title={showArchived ? "Archived Promotions" : "Active & Planned Promotions"}
          columns={columns}
          rows={items}
          getRowId={(row) => row._id}
          selectable={false}
          initialPageSize={10}
          itemLabel="promotions"
          rowActions={[
            {
              label: "Edit promotion",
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
              No promotions yet. Click “Add promotion” to launch your first offer!
            </p>
          }
        />
      )}

      <PromotionModal
        open={modalOpen}
        initial={editing}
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
