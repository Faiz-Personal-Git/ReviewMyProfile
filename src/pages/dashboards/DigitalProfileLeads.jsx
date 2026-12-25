import { useEffect, useState } from "react";
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Globe,
  Inbox,
  Mail,
  Phone,
  RefreshCw,
} from "lucide-react";

import { apiRequest } from "../../api/client.js";
import { useAuth } from "../../auth/AuthContext.jsx";
import { notifyError } from "../../common/notifications.js";
import { toInternationalPhone } from "../../common/phoneCountries.js";
import Loader from "../../components/common/Loader.jsx";
import PaperCardScannerModal from "../../components/leads/PaperCardScannerModal.jsx";
import {
  PageHeader,
  PrimaryButton,
  SecondaryButton,
  StatusPill,
} from "../../components/dashboard-shell/index.js";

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
  const [refreshKey, setRefreshKey] = useState(0);
  const [scannerOpen, setScannerOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    apiRequest(
      `/profile-cards/${encodeURIComponent(productSlug)}/leads?page=${page}`,
      { token: session?.accessToken }
    )
      .then((result) => {
        if (!cancelled) setData(result.data);
      })
      .catch((requestError) => {
        if (!cancelled && !requestError.notificationShown) {
          notifyError(
            requestError.message || "Could not load profile leads."
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [page, productSlug, session?.accessToken, refreshKey]);

  const leads = data?.leads || [];
  const pagination = data?.pagination || { page, pages: 1, total: 0 };

  return (
    <section className="flex flex-col gap-5" aria-labelledby="dp-leads-title">
      <PageHeader
        breadcrumbs={["Workspace", "Leads"]}
        title="Leads"
        actions={
          <>
            <StatusPill tone="butter">
              {pagination.total} {pagination.total === 1 ? "lead" : "leads"}
            </StatusPill>
            <PrimaryButton onClick={() => setScannerOpen(true)}>
              <Camera size={15} />
              Scan Paper Card
            </PrimaryButton>
            <SecondaryButton
              onClick={() => setRefreshKey((k) => k + 1)}
              disabled={loading}
            >
              <RefreshCw
                size={15}
                className={loading ? "animate-spin" : ""}
              />
              {loading ? "Refreshing" : "Refresh"}
            </SecondaryButton>
          </>
        }
      />

      {loading && !data && (
        <div className="bq-bento py-10">
          <Loader variant="compact" label="Loading leads" />
        </div>
      )}

      {loading && data && (
        <div className="bq-bento py-3">
          <Loader variant="compact" label="Refreshing leads" />
        </div>
      )}

      {!loading && leads.length === 0 && (
        <article className="bq-bento flex flex-col items-center gap-3 px-6 py-16 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#fef0b8] text-[#92400e]">
            <Inbox size={26} />
          </span>
          <h3 className="text-[18px] font-bold text-[#1e1d1a]">No leads yet</h3>
          <p className="max-w-md text-[13.5px] text-[#6f6a5f]">
            New enquiries submitted through your public profile will appear here automatically.
          </p>
        </article>
      )}

      {leads.length > 0 && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {leads.map((lead) => {
            const phone = lead.phone
              ? toInternationalPhone(lead.phone, lead.phoneCountryCode)
              : "";
            return (
              <article
                key={lead._id}
                className="bq-bento flex flex-col gap-3.5 p-5"
              >
                <header className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bq-avatar-gold text-[15px] font-extrabold text-[#1e1d1a]">
                      {(lead.name || "L").charAt(0).toUpperCase()}
                    </span>
                    <div className="min-w-0 leading-tight">
                      <h3 className="truncate text-[15px] font-bold text-[#1e1d1a]">
                        {lead.name || "Visitor"}
                      </h3>
                      <time
                        dateTime={lead.createdAt}
                        className="mt-0.5 block text-[11.5px] text-[#7a7364]"
                      >
                        {formatLeadDate(lead.createdAt)}
                      </time>
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center justify-end gap-1.5">
                    {lead.leadType === 2 && (
                      <StatusPill tone="butter">Scanned card</StatusPill>
                    )}
                    {lead.leadType === 3 && (
                      <StatusPill tone="violet">Collab Deal</StatusPill>
                    )}
                    {lead.leadType === 4 && (
                      <StatusPill tone="mint">Exchange</StatusPill>
                    )}
                    {lead.country && (
                      <StatusPill tone="sky">
                        <span className="inline-flex items-center gap-1">
                          <Globe size={11} />
                          {lead.country}
                        </span>
                      </StatusPill>
                    )}
                  </div>
                </header>

                <div className="flex flex-wrap gap-2">
                  {lead.email && (
                    <a
                      href={`mailto:${lead.email}`}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#e3dac6] bg-[#fffdf8] px-3 py-1.5 text-[12.5px] font-semibold text-[#1e1d1a] no-underline transition hover:border-[#eab308]"
                    >
                      <Mail size={13} className="text-[#92400e]" />
                      {lead.email}
                    </a>
                  )}
                  {phone && (
                    <a
                      href={`tel:${phone}`}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#e3dac6] bg-[#fffdf8] px-3 py-1.5 text-[12.5px] font-semibold text-[#1e1d1a] no-underline transition hover:border-[#10b981]"
                    >
                      <Phone size={13} className="text-[#059669]" />
                      {phone}
                    </a>
                  )}
                </div>

                {lead.message && (
                  <p className="rounded-2xl border border-[#ece4d2] bg-[#f8f3e6]/75 px-3.5 py-2.5 text-[13px] leading-relaxed text-[#3c382f]">
                    {lead.message}
                  </p>
                )}
              </article>
            );
          })}
        </div>
      )}

      {pagination.pages > 1 && (
        <nav
          aria-label="Leads pages"
          className="bq-bento flex items-center justify-between gap-3 px-5 py-3.5"
        >
          <span className="text-[12.5px] font-semibold text-[#6f6a5f]">
            Page {pagination.page} of {pagination.pages}
          </span>
          <div className="flex items-center gap-2">
            <SecondaryButton
              disabled={loading || page <= 1}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
            >
              <ChevronLeft size={15} />
              Previous
            </SecondaryButton>
            <SecondaryButton
              disabled={loading || page >= pagination.pages}
              onClick={() =>
                setPage((current) => Math.min(pagination.pages, current + 1))
              }
            >
              Next
              <ChevronRight size={15} />
            </SecondaryButton>
          </div>
        </nav>
      )}
      <PaperCardScannerModal
        open={scannerOpen}
        onClose={() => setScannerOpen(false)}
        productSlug={productSlug}
        onSaved={() => {
          setPage(1);
          setRefreshKey((k) => k + 1);
        }}
      />
    </section>
  );
}
