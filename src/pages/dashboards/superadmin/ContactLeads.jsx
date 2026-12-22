import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Copy,
  Download,
  Eye,
  Inbox,
  Mail,
  Phone,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import { apiRequest } from "../../../api/client.js";
import { notifyError, notifySuccess } from "../../../common/notifications.js";
import { toInternationalPhone } from "../../../common/phoneCountries.js";
import Loader from "../../../components/common/Loader.jsx";
import { useAuth } from "../../../auth/AuthContext.jsx";
import {
  DataTable,
  FilterToolbar,
  PageHeader,
  PrimaryButton,
  SecondaryButton,
  StatusPill,
  SummaryStatCard,
} from "../../../components/dashboard-shell/index.js";

function formatDate(value) {
  if (!value) return "Date unavailable";
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}

function deliveryMeta(status) {
  if (status === "sent") return { label: "Email sent", tone: "mint" };
  if (status === "failed") return { label: "Email failed", tone: "peach" };
  return { label: "Email pending", tone: "butter" };
}

export default function ContactLeads() {
  const { session } = useAuth();
  const [leads, setLeads] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Filters
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Detail modal
  const [selectedLead, setSelectedLead] = useState(null);

  const fetchLeads = useCallback(async () => {
    const result = await apiRequest(`/admin/leads?page=${page}`, {
      token: session.accessToken,
    });
    return {
      leads: result.data?.leads || [],
      pages: result.data?.pages || 1,
      total: result.data?.total || 0,
    };
  }, [page, session.accessToken]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const data = await fetchLeads();
        if (!cancelled) {
          setLeads(data.leads);
          setPages(data.pages);
          setTotal(data.total);
        }
      } catch (error) {
        if (!cancelled && !error.notificationShown) {
          notifyError(error.message || "Contact leads could not be loaded.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [fetchLeads]);

  useEffect(() => {
    if (!selectedLead) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setSelectedLead(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedLead]);

  const refresh = async () => {
    setRefreshing(true);
    try {
      const data = await fetchLeads();
      setLeads(data.leads);
      setPages(data.pages);
      setTotal(data.total);
      notifySuccess("Contact leads refreshed.");
    } catch (error) {
      if (!error.notificationShown) {
        notifyError(error.message || "Contact leads could not be refreshed.");
      }
    } finally {
      setRefreshing(false);
    }
  };

  const stats = useMemo(() => {
    const sent = leads.filter((l) => l.notificationStatus === "sent").length;
    const failed = leads.filter((l) => l.notificationStatus === "failed").length;
    const pending = leads.length - sent - failed;
    return { total, sent, pending, failed };
  }, [leads, total]);

  const filteredLeads = useMemo(() => {
    const q = search.trim().toLowerCase();
    return leads.filter((lead) => {
      const status = lead.notificationStatus || "pending";
      if (statusFilter !== "all" && status !== statusFilter) return false;
      if (!q) return true;
      const phone = toInternationalPhone(lead.phone, lead.phoneCountryCode) || "";
      return `${lead.name || ""} ${lead.email || ""} ${phone} ${lead.message || ""}`
        .toLowerCase()
        .includes(q);
    });
  }, [leads, search, statusFilter]);

  const copyText = async (value, label) => {
    if (!value) {
      notifyError(`No ${label.toLowerCase()} available to copy.`);
      return;
    }
    try {
      await navigator.clipboard.writeText(value);
      notifySuccess(`${label} copied.`);
    } catch {
      notifyError(`Could not copy ${label.toLowerCase()}.`);
    }
  };

  const exportCsv = () => {
    if (!filteredLeads.length) {
      notifyError("No leads available to export.");
      return;
    }
    const header = ["Name", "Email", "Phone", "Message", "Delivery Status", "Submitted"];
    const esc = (v) => `"${String(v ?? "").replaceAll('"', '""')}"`;
    const rows = filteredLeads.map((lead) => [
      esc(lead.name || ""),
      esc(lead.email || ""),
      esc(toInternationalPhone(lead.phone, lead.phoneCountryCode) || ""),
      esc(lead.message || ""),
      esc(deliveryMeta(lead.notificationStatus).label),
      esc(formatDate(lead.createdAt)),
    ]);
    const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `blinq-leads-page-${page}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    notifySuccess(`Exported ${filteredLeads.length} leads.`);
  };

  const columns = [
    {
      key: "name",
      label: "Lead",
      widthClass: "flex-[1.2] min-w-[180px]",
      render: (row) => (
        <div className="flex min-w-0 items-center gap-3">
          <span
            aria-hidden="true"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#fef0b8] text-[14px] font-extrabold text-[#92400e] ring-1 ring-white/90"
          >
            {row.name?.trim()?.[0]?.toUpperCase() || "?"}
          </span>
          <div className="min-w-0 leading-tight">
            <button
              type="button"
              onClick={() => setSelectedLead(row)}
              className="block max-w-full truncate border-0 bg-transparent p-0 text-left text-[13.5px] font-bold text-[#1e1d1a] transition hover:text-[#b45309]"
            >
              {row.name || "Unnamed lead"}
            </button>
            <span className="mt-0.5 block truncate text-[11.5px] text-[#7a7364]">
              {formatDate(row.createdAt)}
            </span>
          </div>
        </div>
      ),
    },
    {
      key: "email",
      label: "Contact",
      widthClass: "flex-[1.35] min-w-[195px]",
      render: (row) => {
        const phone = toInternationalPhone(row.phone, row.phoneCountryCode);
        return (
          <div className="min-w-0 leading-tight">
            <a
              href={`mailto:${encodeURIComponent(row.email || "")}`}
              className="block truncate text-[13px] font-semibold text-[#1e1d1a] hover:text-[#b45309] hover:underline"
            >
              {row.email || "—"}
            </a>
            <span className="mt-0.5 block truncate text-[11.5px] text-[#7a7364]">
              {phone || "No phone provided"}
            </span>
          </div>
        );
      },
    },
    {
      key: "message",
      label: "Message",
      widthClass: "flex-[1.9] min-w-[230px]",
      sortable: false,
      render: (row) => (
        <button
          type="button"
          onClick={() => setSelectedLead(row)}
          className="line-clamp-2 max-w-full border-0 bg-transparent p-0 text-left text-[12.5px] font-medium leading-snug text-[#4f4b42] transition hover:text-[#1e1d1a]"
        >
          {row.message || "—"}
        </button>
      ),
    },
    {
      key: "notificationStatus",
      label: "Delivery",
      widthClass: "w-[132px] shrink-0",
      render: (row) => {
        const meta = deliveryMeta(row.notificationStatus);
        return <StatusPill tone={meta.tone}>{meta.label}</StatusPill>;
      },
    },
    {
      key: "createdAt",
      label: "Submitted",
      widthClass: "w-[138px] shrink-0",
      align: "right",
      sortValue: (row) => new Date(row.createdAt || 0).getTime(),
      render: (row) => (
        <span className="text-[12px] font-medium text-[#6f6a5f]">
          {row.createdAt
            ? new Date(row.createdAt).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })
            : "—"}
        </span>
      ),
    },
  ];

  const rowActions = [
    {
      label: "View enquiry",
      icon: Eye,
      onClick: (row) => setSelectedLead(row),
    },
    {
      label: "Copy email",
      icon: Copy,
      onClick: (row) => copyText(row.email, "Email"),
    },
    {
      label: "Send email",
      icon: Mail,
      onClick: (row) => {
        if (row.email) window.location.href = `mailto:${encodeURIComponent(row.email)}`;
      },
    },
    {
      label: "Copy phone",
      icon: Phone,
      onClick: (row) => {
        const phone = toInternationalPhone(row.phone, row.phoneCountryCode);
        copyText(phone, "Phone");
      },
    },
  ];

  const selectedPhone = selectedLead
    ? toInternationalPhone(selectedLead.phone, selectedLead.phoneCountryCode)
    : "";

  return (
    <section className="flex flex-col gap-5">
      <PageHeader
        breadcrumbs={["Workspace", "Leads"]}
        title="Leads"
        actions={
          <>
            <SecondaryButton onClick={refresh} disabled={refreshing || loading}>
              <RefreshCw
                size={15}
                className={refreshing ? "animate-spin" : ""}
              />
              {refreshing ? "Refreshing" : "Refresh"}
            </SecondaryButton>
            <SecondaryButton onClick={exportCsv}>
              <Download size={15} /> Export
            </SecondaryButton>
          </>
        }
      />

      {/* 4 Summary Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryStatCard
          icon={Inbox}
          label="Total leads"
          value={stats.total}
          meta="All enquiries"
          tone="mint"
        />
        <SummaryStatCard
          icon={CheckCircle2}
          label="Email sent"
          value={stats.sent}
          meta="On current page"
          tone="emerald"
        />
        <SummaryStatCard
          icon={Clock3}
          label="Email pending"
          value={stats.pending}
          meta="Awaiting dispatch"
          tone="butter"
        />
        <SummaryStatCard
          icon={AlertCircle}
          label="Email failed"
          value={stats.failed}
          meta="Needs attention"
          tone="peach"
        />
      </div>

      {/* Filter Toolbar */}
      <FilterToolbar
        right={
          <div className="flex h-10 w-full min-w-[220px] items-center gap-2 rounded-[13px] border border-[#e3dac6] bg-[#fffdf8] px-3 focus-within:border-[#eab308] md:w-[290px]">
            <Search size={15} className="shrink-0 text-[#7d7668]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email, message…"
              className="w-full border-0 bg-transparent text-[13px] font-medium text-[#1e1d1a] placeholder-[#9c9485] outline-none"
            />
          </div>
        }
      >
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by delivery status"
          className="h-10 rounded-[13px] border border-[#e3dac6] bg-[#fffdf8] px-3.5 text-[13px] font-semibold text-[#1e1d1a] outline-none focus:border-[#eab308]"
        >
          <option value="all">All delivery statuses</option>
          <option value="sent">Email sent</option>
          <option value="pending">Email pending</option>
          <option value="failed">Email failed</option>
        </select>
      </FilterToolbar>

      {/* Reusable DataTable */}
      {loading ? (
        <div className="bq-bento py-10">
          <Loader variant="compact" label="Loading contact leads" />
        </div>
      ) : (
        <DataTable
          eyebrow="ENQUIRIES"
          title="Contact leads"
          columns={columns}
          rows={filteredLeads}
          rowActions={rowActions}
          initialPageSize={12}
          pageSizeOptions={[8, 12, 20, 50]}
          itemLabel="leads"
          emptyState={
            <div className="flex flex-col items-center gap-2">
              <Inbox size={26} className="text-[#9a9282]" />
              <p className="text-[13.5px] font-medium text-[#6f6a5f]">
                {leads.length
                  ? "No matching leads on this page."
                  : "New Contact Us submissions will show up here."}
              </p>
            </div>
          }
        />
      )}

      {/* Server-side Pagination Bar (when backend spans multiple pages) */}
      {pages > 1 && (
        <nav
          aria-label="Contact leads server pages"
          className="bq-bento flex flex-wrap items-center justify-between gap-3 px-5 py-3 text-[12.5px] font-medium text-[#6f6a5f]"
        >
          <span>
            Server page <strong className="text-[#1e1d1a]">{page}</strong> of{" "}
            <strong className="text-[#1e1d1a]">{pages}</strong> · {total} total leads
          </span>
          <div className="inline-flex items-center gap-2">
            <SecondaryButton
              className="px-3 py-1.5 text-[12.5px]"
              disabled={page <= 1 || loading}
              onClick={() => setPage((curr) => Math.max(1, curr - 1))}
            >
              <ChevronLeft size={14} /> Previous page
            </SecondaryButton>
            <SecondaryButton
              className="px-3 py-1.5 text-[12.5px]"
              disabled={page >= pages || loading}
              onClick={() => setPage((curr) => Math.min(pages, curr + 1))}
            >
              Next page <ChevronRight size={14} />
            </SecondaryButton>
          </div>
        </nav>
      )}

      {/* Lead Detail Modal */}
      {selectedLead && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#3a3326]/30 p-3 backdrop-blur-[6px] sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelectedLead(null);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="bq-lead-modal-title"
            className="flex max-h-[90vh] w-full max-w-[620px] flex-col overflow-hidden rounded-[26px] border border-white/90 bg-[#fbf8f1] shadow-[0_32px_80px_-20px_rgba(42,34,18,0.3)]"
          >
            <header className="flex shrink-0 items-center justify-between gap-4 border-b border-[#ede5d4] px-6 py-4">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#fef0b8] text-[15px] font-extrabold text-[#92400e]">
                  {selectedLead.name?.trim()?.[0]?.toUpperCase() || "?"}
                </span>
                <div className="min-w-0 leading-tight">
                  <h2
                    id="bq-lead-modal-title"
                    className="truncate text-[17px] font-extrabold text-[#1e1d1a]"
                  >
                    {selectedLead.name || "Unnamed lead"}
                  </h2>
                  <span className="text-[12px] text-[#7a7364]">
                    {formatDate(selectedLead.createdAt)}
                  </span>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close enquiry"
                onClick={() => setSelectedLead(null)}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-0 bg-transparent text-[#4f4b42] transition hover:bg-[#f1eadb] hover:text-[#1e1d1a]"
              >
                <X size={18} />
              </button>
            </header>

            <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-6 py-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <StatusPill tone={deliveryMeta(selectedLead.notificationStatus).tone}>
                  {deliveryMeta(selectedLead.notificationStatus).label}
                </StatusPill>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div className="flex items-center justify-between gap-2 rounded-2xl border border-[#ece4d3] bg-[#fffdf8] px-3.5 py-2.5">
                  <a
                    href={`mailto:${encodeURIComponent(selectedLead.email || "")}`}
                    className="flex min-w-0 items-center gap-2 text-[13px] font-semibold text-[#1e1d1a] hover:text-[#b45309]"
                  >
                    <Mail size={15} className="shrink-0 text-[#8a8272]" />
                    <span className="truncate">{selectedLead.email || "—"}</span>
                    <ArrowUpRight size={13} className="shrink-0 text-[#a8a090]" />
                  </a>
                  <button
                    type="button"
                    aria-label="Copy email"
                    onClick={() => copyText(selectedLead.email, "Email")}
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-0 bg-transparent text-[#7a7364] hover:bg-[#f3ede0]"
                  >
                    <Copy size={13} />
                  </button>
                </div>

                {selectedPhone && (
                  <div className="flex items-center justify-between gap-2 rounded-2xl border border-[#ece4d3] bg-[#fffdf8] px-3.5 py-2.5">
                    <a
                      href={`tel:${encodeURIComponent(selectedPhone)}`}
                      className="flex min-w-0 items-center gap-2 text-[13px] font-semibold text-[#1e1d1a] hover:text-[#b45309]"
                    >
                      <Phone size={15} className="shrink-0 text-[#8a8272]" />
                      <span className="truncate">{selectedPhone}</span>
                      <ArrowUpRight size={13} className="shrink-0 text-[#a8a090]" />
                    </a>
                    <button
                      type="button"
                      aria-label="Copy phone"
                      onClick={() => copyText(selectedPhone, "Phone")}
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-0 bg-transparent text-[#7a7364] hover:bg-[#f3ede0]"
                    >
                      <Copy size={13} />
                    </button>
                  </div>
                )}
              </div>

              <div className="rounded-2xl border border-[#ece4d3] bg-[#fffdf8] p-4">
                <span className="mb-1.5 block text-[10.5px] font-bold tracking-[0.14em] text-[#a16207]">
                  MESSAGE
                </span>
                <p className="whitespace-pre-wrap text-[13.5px] leading-relaxed text-[#2c2a24]">
                  {selectedLead.message || "No message content."}
                </p>
              </div>

              {selectedLead.notificationStatus === "failed" &&
                selectedLead.notificationError && (
                  <div className="rounded-2xl border border-[#f2dcd7] bg-[#fdf3f1] px-4 py-3 text-[12.5px] font-medium text-[#a63d2d]">
                    {selectedLead.notificationError}
                  </div>
                )}
            </div>

            <footer className="flex shrink-0 items-center justify-end gap-2.5 border-t border-[#ede5d4] bg-[#fbf8f1] px-6 py-3.5">
              <SecondaryButton onClick={() => setSelectedLead(null)}>
                Close
              </SecondaryButton>
              {selectedLead.email && (
                <PrimaryButton
                  onClick={() => {
                    window.location.href = `mailto:${encodeURIComponent(selectedLead.email)}`;
                  }}
                >
                  <Mail size={15} /> Reply via email
                </PrimaryButton>
              )}
            </footer>
          </section>
        </div>
      )}
    </section>
  );
}
