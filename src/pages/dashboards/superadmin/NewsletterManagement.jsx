import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  Download,
  Mail,
  RefreshCw,
  RotateCcw,
  Search,
  Send,
  Users,
} from "lucide-react";
import { apiRequest } from "../../../api/client.js";
import {
  notifyError,
  notifySuccess,
  notifyWarning,
} from "../../../common/notifications.js";
import Loader from "../../../components/common/Loader.jsx";
import { richTextToPlainText } from "../../../components/common/RichTextContent.jsx";
import { useAuth } from "../../../auth/AuthContext.jsx";
import {
  PageHeader,
  PrimaryButton,
  SecondaryButton,
  StatusPill,
  SummaryStatCard,
} from "../../../components/dashboard-shell/index.js";

const RichTextEditor = lazy(() =>
  import("../../../components/common/RichTextEditor.jsx")
);

const ROW_TINTS = [
  "bg-[#eaf7f0]/75 hover:bg-[#dff2e7]",
  "bg-[#eef4fb]/75 hover:bg-[#e3eef9]",
  "bg-[#f5effa]/75 hover:bg-[#ece2f5]",
  "bg-[#fdf2eb]/75 hover:bg-[#f9e6da]",
  "bg-[#fcf7e4]/75 hover:bg-[#f7efcf]",
];

const inputClass =
  "w-full rounded-[14px] border border-[#e3dac6] bg-[#fffdf8] px-3.5 py-2.5 text-[14px] font-medium text-[#1e1d1a] placeholder-[#9c9485] outline-none transition focus:border-[#eab308] focus:bg-white focus:ring-2 focus:ring-[#fde68a]/40";

function formatShortDate(value) {
  if (!value) return "";
  return new Date(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function NewsletterManagement() {
  const { session } = useAuth();
  const [subscribers, setSubscribers] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [sending, setSending] = useState(false);

  const fetchSubscribers = useCallback(async () => {
    const result = await apiRequest("/newsletter/subscribers", {
      token: session.accessToken,
    });
    return result.data || [];
  }, [session.accessToken]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const list = await fetchSubscribers();
        if (!cancelled) {
          setSubscribers(list);
          setSelectedIds((current) =>
            current.filter((id) => list.some((s) => s._id === id))
          );
        }
      } catch (error) {
        if (!cancelled && !error.notificationShown) {
          notifyError(
            error.message || "Newsletter emails could not be loaded."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [fetchSubscribers]);

  const refresh = async () => {
    setRefreshing(true);
    try {
      const list = await fetchSubscribers();
      setSubscribers(list);
      setSelectedIds((current) =>
        current.filter((id) => list.some((s) => s._id === id))
      );
      notifySuccess("Subscribers refreshed.");
    } catch (error) {
      if (!error.notificationShown) {
        notifyError(error.message || "Newsletter emails could not be loaded.");
      }
    } finally {
      setRefreshing(false);
    }
  };

  const filteredSubscribers = useMemo(() => {
    const query = search.trim().toLowerCase();
    return query
      ? subscribers.filter((s) =>
          (s.email || "").toLowerCase().includes(query)
        )
      : subscribers;
  }, [search, subscribers]);

  const stats = useMemo(() => {
    const sentBefore = subscribers.filter((s) => Boolean(s.lastSentAt)).length;
    return {
      total: subscribers.length,
      selected: selectedIds.length,
      sentBefore,
      fresh: subscribers.length - sentBefore,
    };
  }, [subscribers, selectedIds]);

  const allFilteredSelected =
    filteredSubscribers.length > 0 &&
    filteredSubscribers.every((s) => selectedIds.includes(s._id));

  function toggleSubscriber(id) {
    setSelectedIds((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  }

  function toggleAllFiltered() {
    const visibleIds = filteredSubscribers.map((s) => s._id);
    setSelectedIds((current) =>
      allFilteredSelected
        ? current.filter((id) => !visibleIds.includes(id))
        : [...new Set([...current, ...visibleIds])]
    );
  }

  async function uploadMessageImage(file) {
    const body = new FormData();
    body.append("image", file);
    const result = await apiRequest("/admin/blogs/images", {
      method: "POST",
      token: session.accessToken,
      body,
    });
    return result.data.image;
  }

  async function send() {
    if (!title.trim()) {
      notifyError("Add a newsletter title before sending.");
      return;
    }
    if (!richTextToPlainText(message)) {
      notifyError("Write a newsletter message before sending.");
      return;
    }
    if (!selectedIds.length) {
      notifyError("Select at least one email address.");
      return;
    }
    setSending(true);
    try {
      const result = await apiRequest("/newsletter/send", {
        method: "POST",
        token: session.accessToken,
        body: { title, message, subscriberIds: selectedIds },
      });
      const {
        sent = 0,
        failed = 0,
        sentSubscriberIds = [],
        failedSubscriberIds = [],
      } = result.data || {};
      if (sent) {
        const sentAt = new Date().toISOString();
        setSubscribers((current) =>
          current.map((s) =>
            sentSubscriberIds.includes(s._id) ? { ...s, lastSentAt: sentAt } : s
          )
        );
      }
      setSelectedIds(failedSubscriberIds);
      if (failed) {
        notifyWarning(
          `Sent to ${sent}; ${failed} email${failed === 1 ? "" : "s"} failed. Failed addresses remain selected so you can retry.`
        );
      } else {
        notifySuccess(
          `Newsletter sent to ${sent} email${sent === 1 ? "" : "s"}.`
        );
      }
    } catch (error) {
      if (!error.notificationShown) {
        notifyError(error.message || "Newsletter could not be sent.");
      }
    } finally {
      setSending(false);
    }
  }

  function exportCsv() {
    if (!filteredSubscribers.length) {
      notifyError("No subscribers available to export.");
      return;
    }
    const header = ["Email", "Joined", "Last Sent"];
    const esc = (v) => `"${String(v ?? "").replaceAll('"', '""')}"`;
    const rows = filteredSubscribers.map((s) => [
      esc(s.email),
      esc(formatShortDate(s.createdAt)),
      esc(s.lastSentAt ? formatShortDate(s.lastSentAt) : "Never"),
    ]);
    const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "blinq-newsletter-subscribers.csv";
    link.click();
    URL.revokeObjectURL(url);
    notifySuccess(`Exported ${filteredSubscribers.length} subscribers.`);
  }

  return (
    <section className="flex flex-col gap-5">
      <PageHeader
        breadcrumbs={["Workspace", "Newsletter"]}
        title="Newsletter"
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
              <Download size={15} /> Export CSV
            </SecondaryButton>
            <PrimaryButton onClick={send} disabled={sending || loading}>
              {sending ? (
                <Loader variant="button" label="Sending…" />
              ) : (
                <>
                  <Send size={15} /> Send newsletter
                </>
              )}
            </PrimaryButton>
          </>
        }
      />

      {/* 4 Summary Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryStatCard
          icon={Users}
          label="Subscribers"
          value={stats.total}
          meta="Direct audience"
          tone="mint"
        />
        <SummaryStatCard
          icon={CheckCircle2}
          label="Selected"
          value={stats.selected}
          meta="Queued to send"
          tone="sky"
        />
        <SummaryStatCard
          icon={Send}
          label="Previously sent"
          value={stats.sentBefore}
          meta="Reached earlier"
          tone="butter"
        />
        <SummaryStatCard
          icon={Mail}
          label="Never contacted"
          value={stats.fresh}
          meta="Fresh signups"
          tone="peach"
        />
      </div>

      {/* 2-Column Campaign Studio */}
      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-12">
        {/* Composer */}
        <article className="bq-bento flex flex-col gap-5 p-6 xl:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className="block text-[10.5px] font-bold tracking-[0.14em] text-[#a16207]">
                NEW CAMPAIGN
              </span>
              <h2 className="mt-0.5 text-[18px] font-bold tracking-[-0.015em] text-[#1e1d1a]">
                Compose newsletter
              </h2>
              <p className="text-[12.5px] text-[#6f6a5f]">
                Write an update and send it to selected subscribers.
              </p>
            </div>
            <StatusPill tone={selectedIds.length ? "mint" : "neutral"}>
              {selectedIds.length} recipient{selectedIds.length === 1 ? "" : "s"}
            </StatusPill>
          </div>

          <label className="flex flex-col gap-1.5 text-[12.5px] font-semibold text-[#3c382f]">
            Campaign title *
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={180}
              placeholder="What would you like to share?"
              className={inputClass}
            />
          </label>

          <div className="flex flex-col gap-1.5">
            <span className="text-[12.5px] font-semibold text-[#3c382f]">
              Message *
            </span>
            <Suspense
              fallback={
                <div className="rounded-2xl border border-[#e3dac6] bg-white py-10">
                  <Loader
                    variant="compact"
                    label="Loading rich text editor"
                  />
                </div>
              }
            >
              <RichTextEditor
                name="newsletter-message"
                label=""
                statusText="Ready to send to selected recipients"
                value={message}
                onChange={setMessage}
                onUploadImage={uploadMessageImage}
                height={360}
              />
            </Suspense>
          </div>

          <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[#ece4d2] pt-4">
            <span className="text-[12.5px] font-medium text-[#6f6a5f]">
              <strong className="text-[#1e1d1a] tabular-nums">
                {selectedIds.length}
              </strong>{" "}
              recipient{selectedIds.length === 1 ? "" : "s"} selected
            </span>
            <div className="flex flex-wrap items-center gap-2.5">
              {(title || message) && (
                <SecondaryButton
                  onClick={() => {
                    setTitle("");
                    setMessage("");
                  }}
                >
                  <RotateCcw size={14} /> Clear draft
                </SecondaryButton>
              )}
              <PrimaryButton onClick={send} disabled={sending || loading}>
                {sending ? (
                  <Loader variant="button" label="Sending…" />
                ) : (
                  <>
                    <Send size={15} /> Send newsletter
                  </>
                )}
              </PrimaryButton>
            </div>
          </footer>
        </article>

        {/* Audience List (Sticky on desktop) */}
        <article className="bq-bento flex flex-col gap-4 p-5 xl:sticky xl:top-[96px] xl:col-span-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="block text-[10.5px] font-bold tracking-[0.14em] text-[#a16207]">
                YOUR AUDIENCE
              </span>
              <h2 className="mt-0.5 text-[18px] font-bold tracking-[-0.015em] text-[#1e1d1a]">
                Email list
              </h2>
            </div>
            <SecondaryButton
              className="px-3 py-1.5 text-[12.5px]"
              onClick={refresh}
              disabled={refreshing || loading}
            >
              <RefreshCw
                size={13.5}
                className={refreshing ? "animate-spin" : ""}
              />
              Refresh
            </SecondaryButton>
          </div>

          <div className="flex h-10 items-center gap-2 rounded-[13px] border border-[#e3dac6] bg-[#fffdf8] px-3 focus-within:border-[#eab308]">
            <Search size={15} className="shrink-0 text-[#7d7668]" />
            <input
              type="search"
              aria-label="Search email addresses"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search subscribers…"
              className="w-full border-0 bg-transparent text-[13px] font-medium text-[#1e1d1a] placeholder-[#9c9485] outline-none"
            />
          </div>

          {loading ? (
            <div className="py-10">
              <Loader variant="compact" label="Loading newsletter emails" />
            </div>
          ) : subscribers.length ? (
            <>
              <label className="flex cursor-pointer items-center justify-between gap-2 rounded-xl bg-[#f3ede0]/85 px-3.5 py-2.5 text-[12.5px] font-semibold text-[#3c382f]">
                <span className="inline-flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={allFilteredSelected}
                    onChange={toggleAllFiltered}
                    className="h-4 w-4 rounded border-[#cfc6b2] accent-[#1e1d1a]"
                  />
                  <span>
                    {allFilteredSelected
                      ? "Deselect visible"
                      : "Select all visible"}
                  </span>
                </span>
                <span className="rounded-full bg-white/85 px-2.5 py-0.5 text-[11px] font-bold text-[#1e1d1a] tabular-nums">
                  {selectedIds.length} / {filteredSubscribers.length}
                </span>
              </label>

              <div className="flex max-h-[430px] flex-col gap-2 overflow-y-auto pr-1">
                {filteredSubscribers.length ? (
                  filteredSubscribers.map((subscriber, idx) => {
                    const checked = selectedIds.includes(subscriber._id);
                    const tint = ROW_TINTS[idx % ROW_TINTS.length];
                    return (
                      <label
                        key={subscriber._id}
                        className={`flex cursor-pointer items-center gap-3 rounded-2xl border px-3.5 py-2.5 transition ${
                          checked
                            ? "border-[#eab308]/65 bg-[#fef4d1]/95"
                            : `border-white/85 ${tint}`
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleSubscriber(subscriber._id)}
                          className="h-4 w-4 shrink-0 rounded border-[#cfc6b2] accent-[#1e1d1a]"
                        />
                        <div className="min-w-0 flex-1 leading-tight">
                          <strong className="block truncate text-[13px] font-semibold text-[#1e1d1a]">
                            {subscriber.email}
                          </strong>
                          <span className="mt-0.5 block text-[11px] text-[#7a7364]">
                            {subscriber.lastSentAt
                              ? `Last sent ${formatShortDate(subscriber.lastSentAt)}`
                              : `Joined ${formatShortDate(subscriber.createdAt)}`}
                          </span>
                        </div>
                        {subscriber.lastSentAt && (
                          <StatusPill tone="butter" dot={false}>
                            Sent
                          </StatusPill>
                        )}
                      </label>
                    );
                  })
                ) : (
                  <p className="rounded-2xl bg-[#f7f2e4]/70 py-8 text-center text-[13px] font-medium text-[#7e7769]">
                    No emails match your search.
                  </p>
                )}
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center gap-2 rounded-2xl bg-[#f7f2e4]/70 py-10 text-center">
              <Mail size={24} className="text-[#9a9282]" />
              <strong className="text-[14px] font-bold text-[#1e1d1a]">
                No subscribers yet
              </strong>
              <span className="max-w-[240px] text-[12.5px] text-[#7a7364]">
                Emails collected from the home page will appear here.
              </span>
            </div>
          )}
        </article>
      </div>
    </section>
  );
}
