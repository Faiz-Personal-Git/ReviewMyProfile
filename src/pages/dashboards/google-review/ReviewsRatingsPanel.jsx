import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Check,
  CheckCircle2,
  Download,
  Flag,
  Info,
  MessageSquare,
  Plus,
  Search,
  Star,
  X,
} from "lucide-react";
import { apiRequest } from "../../../api/client.js";
import { useAuth } from "../../../auth/AuthContext.jsx";
import {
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
} from "../../../components/dashboard-shell/index.js";

const formatDate = (v) =>
  v
    ? new Intl.DateTimeFormat("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(new Date(v))
    : "—";

const inputClass =
  "w-full rounded-[13px] border border-[#e3dac6] bg-[#fffdf8] px-3.5 py-2.5 text-[13.5px] font-medium text-[#1e1d1a] placeholder-[#9c9485] outline-none transition focus:border-[#eab308] focus:bg-white focus:ring-2 focus:ring-[#fde68a]/40";

function statusTone(status) {
  if (status === "published") return "mint";
  if (status === "flagged") return "peach";
  return "butter";
}

function statusLabel(status) {
  if (status === "published") return "Published";
  if (status === "flagged") return "Flagged";
  return "Pending";
}

export default function ReviewsRatingsPanel({ businessName = "Your business", onSwitchTab }) {
  const { session } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState("");
  const [ratingFilter, setRatingFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  // Reply/moderation modal & Add review modal
  const [activeReview, setActiveReview] = useState(null);
  const [replyDraft, setReplyDraft] = useState("");
  const [statusDraft, setStatusDraft] = useState("published");
  const [savingReply, setSavingReply] = useState(false);
  const [suggestingReply, setSuggestingReply] = useState(false);

  const [addOpen, setAddOpen] = useState(false);
  const [addForm, setAddForm] = useState({
    reviewerName: "",
    rating: 5,
    feedback: "",
    moderationStatus: "published",
  });
  const [adding, setAdding] = useState(false);

  const fetchReviews = useCallback(async () => {
    const res = await apiRequest("/google-review/reviews", {
      token: session?.accessToken,
    });
    return res.data || null;
  }, [session?.accessToken]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const result = await fetchReviews();
        if (!cancelled) setData(result);
      } catch (err) {
        if (!cancelled && !err.notificationShown) {
          notifyError(err.message || "Could not load reviews.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [fetchReviews]);

  const reload = useCallback(async () => {
    const result = await fetchReviews();
    setData(result);
  }, [fetchReviews]);

  const summary = data?.summary || {
    total: 0,
    publishedCount: 0,
    needsModerationCount: 0,
    responseRate: 0,
    averageRating: 0,
  };
  const distribution = useMemo(
    () =>
      data?.distribution || [5, 4, 3, 2, 1].map((rating) => ({ rating, count: 0 })),
    [data]
  );
  const reviews = useMemo(() => data?.reviews || [], [data]);
  const maxDistCount = Math.max(1, ...distribution.map((d) => d.count));

  const filteredReviews = useMemo(() => {
    const q = search.trim().toLowerCase();
    return reviews.filter((r) => {
      if (ratingFilter !== "all" && Number(r.rating) !== Number(ratingFilter)) return false;
      if (statusFilter !== "all" && (r.moderationStatus || "published") !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return [r.reviewerName, r.feedback, r.ownerReply]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q));
    });
  }, [reviews, search, ratingFilter, statusFilter]);

  const openReviewModal = (review) => {
    setActiveReview(review);
    setReplyDraft(review.ownerReply || "");
    setStatusDraft(review.moderationStatus || "published");
  };

  const quickUpdateStatus = async (review, nextStatus) => {
    try {
      await apiRequest(`/google-review/reviews/${review._id}`, {
        method: "PATCH",
        token: session?.accessToken,
        body: { moderationStatus: nextStatus },
      });
      notifySuccess(`Marked as ${statusLabel(nextStatus).toLowerCase()}.`);
      await reload();
    } catch (err) {
      if (!err.notificationShown) {
        notifyError(err.message || "Could not update review.");
      }
    }
  };

  const handleSuggestAiReply = async () => {
    if (!activeReview) return;
    setSuggestingReply(true);
    try {
      const res = await apiRequest("/google-review/reviews/suggest-reply", {
        method: "POST",
        token: session?.accessToken,
        body: {
          businessName,
          reviewerName: activeReview.reviewerName || "",
          feedback: activeReview.feedback || "",
          rating: activeReview.rating || 5,
        },
      });
      if (res?.data?.reply) {
        setReplyDraft(res.data.reply);
        notifySuccess(
          res.data.source === "gemini"
            ? "AI reply suggested!"
            : "Smart reply template applied!"
        );
      }
    } catch (err) {
      notifyError(err?.message || "Could not suggest a reply.");
    } finally {
      setSuggestingReply(false);
    }
  };

  const handleCopyReply = async () => {
    if (!replyDraft.trim()) return;
    try {
      await navigator.clipboard.writeText(replyDraft.trim());
      notifySuccess("Reply copied — paste it on Google Maps!");
    } catch {
      notifyError("Could not copy reply.");
    }
  };

  const submitReviewUpdate = async (e) => {
    e.preventDefault();
    if (!activeReview) return;
    setSavingReply(true);
    try {
      await apiRequest(`/google-review/reviews/${activeReview._id}`, {
        method: "PATCH",
        token: session?.accessToken,
        body: {
          moderationStatus: statusDraft,
          ownerReply: replyDraft.trim(),
        },
      });
      notifySuccess("Review response saved.");
      setActiveReview(null);
      await reload();
    } catch (err) {
      if (!err.notificationShown) {
        notifyError(err.message || "Could not save response.");
      }
    } finally {
      setSavingReply(false);
    }
  };

  const submitAddReview = async (e) => {
    e.preventDefault();
    setAdding(true);
    try {
      await apiRequest("/google-review/reviews", {
        method: "POST",
        token: session?.accessToken,
        body: addForm,
      });
      notifySuccess("Review added.");
      setAddOpen(false);
      setAddForm({
        reviewerName: "",
        rating: 5,
        feedback: "",
        moderationStatus: "published",
      });
      await reload();
    } catch (err) {
      if (!err.notificationShown) {
        notifyError(err.message || "Could not add review.");
      }
    } finally {
      setAdding(false);
    }
  };

  const exportCsv = () => {
    if (!filteredReviews.length) {
      notifyInfo("No reviews to export.");
      return;
    }
    const esc = (v) => `"${String(v ?? "").replaceAll('"', '""')}"`;
    const header = ["Date", "Reviewer", "Rating", "Feedback", "Reply", "Status", "Google Sync"];
    const rows = filteredReviews.map((r) => [
      esc(formatDate(r.createdAt)),
      esc(r.reviewerName || "Customer"),
      r.rating,
      esc(r.feedback || ""),
      esc(r.ownerReply || ""),
      esc(statusLabel(r.moderationStatus || "published")),
      esc(r.googleRedirectedAt ? "Redirected" : r.copyStatus === "success" ? "Copied" : "Pending"),
    ]);
    const csv = [header.join(","), ...rows.map((row) => row.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `blinq-reviews-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    notifySuccess(`Exported ${filteredReviews.length} reviews.`);
  };

  const columns = [
    {
      key: "rating",
      label: "Rating",
      widthClass: "w-[116px] shrink-0",
      render: (row) => (
        <div className="flex items-center gap-0.5 text-[#eab308]">
          {[1, 2, 3, 4, 5].map((n) => (
            <Star
              key={n}
              size={13}
              fill={n <= row.rating ? "#eab308" : "none"}
              className={n <= row.rating ? "text-[#eab308]" : "text-[#d5ccb8]"}
            />
          ))}
        </div>
      ),
    },
    {
      key: "feedback",
      label: "Feedback & reply",
      widthClass: "flex-[2.2] min-w-[260px]",
      render: (row) => (
        <div className="min-w-0 leading-snug">
          <button
            type="button"
            onClick={() => openReviewModal(row)}
            className="block max-w-full truncate border-0 bg-transparent p-0 text-left text-[13px] font-bold text-[#1e1d1a] hover:text-[#b45309]"
          >
            {row.reviewerName || "Customer"}
          </button>
          <p className="mt-0.5 line-clamp-2 text-[12px] font-medium text-[#5e584d]">
            {row.feedback || "Rated without written comment."}
          </p>
          {row.ownerReply && (
            <p className="mt-1 rounded-lg bg-white/75 px-2 py-1 text-[11px] font-medium text-[#047857]">
              Reply: {row.ownerReply}
            </p>
          )}
        </div>
      ),
    },
    {
      key: "sync",
      label: "Google sync",
      sortable: false,
      widthClass: "w-[120px] shrink-0",
      render: (row) => (
        <StatusPill
          tone={row.googleRedirectedAt ? "sky" : row.copyStatus === "success" ? "mint" : "neutral"}
          dot={false}
        >
          {row.googleRedirectedAt ? "Redirected" : row.copyStatus === "success" ? "Copied" : "Form only"}
        </StatusPill>
      ),
    },
    {
      key: "createdAt",
      label: "Date",
      widthClass: "w-[106px] shrink-0",
      sortValue: (row) => new Date(row.createdAt || 0).getTime(),
      render: (row) => (
        <span className="text-[12px] font-medium text-[#6f6a5f]">
          {formatDate(row.createdAt)}
        </span>
      ),
    },
    {
      key: "moderationStatus",
      label: "Status",
      widthClass: "w-[112px] shrink-0",
      render: (row) => (
        <StatusPill tone={statusTone(row.moderationStatus || "published")} dot={false}>
          {statusLabel(row.moderationStatus || "published")}
        </StatusPill>
      ),
    },
  ];

  const rowActions = [
    { label: "Reply & moderate", icon: MessageSquare, onClick: openReviewModal },
    {
      label: "Mark published",
      icon: CheckCircle2,
      onClick: (row) => quickUpdateStatus(row, "published"),
    },
    {
      label: "Flag concern",
      icon: Flag,
      tone: "danger",
      dividerBefore: true,
      onClick: (row) => quickUpdateStatus(row, "flagged"),
    },
  ];

  return (
    <section className="flex flex-col gap-5">
      <PageHeader
        breadcrumbs={["Workspace", "Reviews & ratings"]}
        title="Reviews & ratings."
        actions={
          <>
            <SecondaryButton onClick={exportCsv} disabled={loading}>
              <Download size={15} /> Export
            </SecondaryButton>
            <PrimaryButton onClick={() => setAddOpen(true)}>
              <Plus size={16} /> Add review
            </PrimaryButton>
          </>
        }
      />

      {/* Quick Workspace Switch Pills (Matches Screenshot) */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { id: "home", label: "Home" },
          { id: "overview", label: "Review Studio" },
          { id: "insights", label: "Insights" },
          { id: "reviews", label: "Reviews & ratings" },
        ].map((pill) => {
          const active = pill.id === "reviews";
          return (
            <button
              key={pill.id}
              type="button"
              onClick={() => pill.id !== "reviews" && onSwitchTab?.(pill.id)}
              className={`rounded-xl border px-3.5 py-1.5 text-[12.5px] font-semibold transition ${
                active
                  ? "border-[#f2d079] bg-[#fef4d1] text-[#1e1d1a] shadow-xs"
                  : "border-[#e6decb] bg-[#fffdf8]/80 text-[#5e584d] hover:bg-white hover:text-[#1e1d1a]"
              }`}
            >
              {pill.label}
            </button>
          );
        })}
      </div>

      {/* 4 Compact KPI Cards (Exact Match to Screenshot) */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryStatCard
          icon={Star}
          label="Average rating"
          value={summary.publishedCount ? summary.averageRating.toFixed(1) : "0.0"}
          meta={`${summary.publishedCount} published reviews`}
          tone="mint"
        />
        <SummaryStatCard
          icon={CheckCircle2}
          label="Published"
          value={summary.publishedCount}
          meta="Visible feedback"
          tone="mint"
        />
        <SummaryStatCard
          icon={Info}
          label="Needs moderation"
          value={summary.needsModerationCount}
          meta="Pending or flagged"
          tone="butter"
        />
        <SummaryStatCard
          icon={MessageSquare}
          label="Response rate"
          value={`${summary.responseRate}%`}
          meta="Published reviews answered"
          tone="mint"
        />
      </div>

      {/* 2-Column Sentiment Distribution + Moderation Flow (Matches Screenshot) */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <article className="bq-bento p-5 xl:col-span-7">
          <span className="block text-[10.5px] font-bold tracking-[0.14em] text-[#a16207]">
            RATING DISTRIBUTION
          </span>
          <h2 className="mt-1 text-[18px] font-bold text-[#1e1d1a]">
            Customer sentiment at a glance
          </h2>
          <p className="mt-0.5 text-[12.5px] text-[#6f6a5f]">
            Published feedback only for {businessName}, so moderation work never distorts sentiment.
          </p>

          <div className="mt-5 flex flex-col gap-3">
            {distribution.map((row) => {
              const pct = summary.publishedCount
                ? Math.round((row.count / maxDistCount) * 100)
                : 0;
              return (
                <div key={row.rating} className="flex items-center gap-3">
                  <span className="inline-flex w-9 shrink-0 items-center gap-1 text-[12.5px] font-bold text-[#3c382f] tabular-nums">
                    {row.rating}
                    <Star size={12} className="text-[#c5a13c]" />
                  </span>
                  <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#efe8d8]">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${pct}%`,
                        background:
                          "linear-gradient(90deg, #b88f1d 0%, #e5b932 100%)",
                      }}
                    />
                  </div>
                  <span className="w-6 shrink-0 text-right text-[12.5px] font-bold text-[#1e1d1a] tabular-nums">
                    {row.count}
                  </span>
                </div>
              );
            })}
          </div>
        </article>

        <article className="bq-bento p-5 xl:col-span-5">
          <span className="block text-[10.5px] font-bold tracking-[0.14em] text-[#a16207]">
            MODERATION FLOW
          </span>
          <h2 className="mt-1 text-[18px] font-bold text-[#1e1d1a]">
            Protect trust without hiding criticism
          </h2>

          <div className="mt-4 divide-y divide-[#ece4d2]">
            {[
              {
                icon: CheckCircle2,
                iconClass: "bg-[#dff5e8] text-[#059669]",
                title: "Publish genuine feedback",
                desc: "Keep verified customer feedback visible even when the rating is low.",
              },
              {
                icon: Info,
                iconClass: "bg-[#fef0b8] text-[#92400e]",
                title: "Flag policy concerns",
                desc: "Use Flagged for feedback that needs closer review or follow-up.",
              },
              {
                icon: MessageSquare,
                iconClass: "bg-[#dbeafe] text-[#1d4ed8]",
                title: "Reply with context",
                desc: "Track answers and improve your response rate across all ratings.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="flex items-start gap-3 py-3 first:pt-1 last:pb-0">
                  <span
                    className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${item.iconClass}`}
                  >
                    <Icon size={15} />
                  </span>
                  <div className="leading-snug">
                    <strong className="block text-[13.5px] font-bold text-[#1e1d1a]">
                      {item.title}
                    </strong>
                    <span className="mt-0.5 block text-[12px] text-[#6f6a5f]">
                      {item.desc}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </article>
      </div>

      {/* Filter Toolbar */}
      <FilterToolbar
        right={
          <div className="flex h-10 w-full min-w-[220px] items-center gap-2 rounded-[13px] border border-[#e3dac6] bg-[#fffdf8] px-3 focus-within:border-[#eab308] md:w-[270px]">
            <Search size={15} className="shrink-0 text-[#7d7668]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search reviewer or feedback…"
              className="w-full border-0 bg-transparent text-[13px] font-medium text-[#1e1d1a] placeholder-[#9c9485] outline-none"
            />
          </div>
        }
      >
        <select
          value={ratingFilter}
          onChange={(e) => setRatingFilter(e.target.value)}
          aria-label="Filter by rating"
          className="h-10 rounded-[13px] border border-[#e3dac6] bg-[#fffdf8] px-3.5 text-[13px] font-semibold text-[#1e1d1a] outline-none focus:border-[#eab308]"
        >
          <option value="all">All ratings</option>
          {[5, 4, 3, 2, 1].map((n) => (
            <option key={n} value={n}>
              {n} stars
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by moderation status"
          className="h-10 rounded-[13px] border border-[#e3dac6] bg-[#fffdf8] px-3.5 text-[13px] font-semibold text-[#1e1d1a] outline-none focus:border-[#eab308]"
        >
          <option value="all">All statuses</option>
          <option value="published">Published</option>
          <option value="pending">Pending</option>
          <option value="flagged">Flagged</option>
        </select>
      </FilterToolbar>

      {/* Compact Full-Width Reviews Table */}
      {loading ? (
        <div className="bq-bento py-10">
          <Loader variant="compact" label="Loading reviews" />
        </div>
      ) : (
        <DataTable
          eyebrow="CUSTOMER FEEDBACK"
          title="All feedback & reviews"
          columns={columns}
          rows={filteredReviews}
          rowActions={rowActions}
          initialPageSize={8}
          itemLabel="reviews"
          emptyState={
            <div className="flex flex-col items-center gap-2">
              <Star size={26} className="text-[#c5a13c]" />
              <p className="text-[13.5px] font-medium text-[#6f6a5f]">
                {reviews.length
                  ? "No matching reviews for the selected filters."
                  : "Customer feedback submitted on your review card will appear here."}
              </p>
            </div>
          }
        />
      )}

      {/* Reply & Moderation Modal */}
      {activeReview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#3a3326]/45 p-3 sm:p-5"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setActiveReview(null);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            className="flex w-full max-w-[540px] flex-col overflow-hidden rounded-[24px] border border-white/90 bg-[#fbf8f1] shadow-[0_32px_80px_-20px_rgba(42,34,18,0.3)]"
          >
            <header className="flex items-center justify-between gap-4 border-b border-[#ede5d4] px-6 py-4">
              <div>
                <h2 className="text-[18px] font-extrabold text-[#1e1d1a]">
                  {activeReview.reviewerName || "Customer feedback"}
                </h2>
                <p className="text-[12px] text-[#6f6a5f]">
                  {formatDate(activeReview.createdAt)} · {activeReview.rating} / 5 stars
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveReview(null)}
                aria-label="Close"
                className="flex h-9 w-9 items-center justify-center rounded-xl border-0 bg-transparent text-[#4f4b42] hover:bg-[#f1eadb]"
              >
                <X size={18} />
              </button>
            </header>

            <form onSubmit={submitReviewUpdate} className="flex flex-col gap-4 px-6 py-5">
              <div className="rounded-xl border border-[#ece4d3] bg-[#fffdf8] p-3.5 text-[13px] font-medium leading-relaxed text-[#3c382f]">
                {activeReview.feedback || "No written feedback provided."}
              </div>

              <label className="flex flex-col gap-1.5 text-[12.5px] font-semibold text-[#3c382f]">
                Moderation status
                <select
                  value={statusDraft}
                  onChange={(e) => setStatusDraft(e.target.value)}
                  className={inputClass}
                >
                  <option value="published">Published</option>
                  <option value="pending">Pending review</option>
                  <option value="flagged">Flagged</option>
                </select>
              </label>

              <div className="flex flex-col gap-1.5 text-[12.5px] font-semibold text-[#3c382f]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span>Owner reply / note</span>
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleSuggestAiReply}
                      disabled={suggestingReply}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#e6b800] bg-[#fef0b8] px-3 py-1 text-[11.5px] font-bold text-[#92400e]"
                    >
                      {suggestingReply ? "Writing…" : "✨ Suggest AI Reply"}
                    </button>
                    {replyDraft.trim() && (
                      <button
                        type="button"
                        onClick={handleCopyReply}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#e3dac6] bg-[#fffdf8] px-2.5 py-1 text-[11.5px] font-semibold text-[#1e1d1a]"
                      >
                        Copy
                      </button>
                    )}
                  </div>
                </div>
                <textarea
                  rows={3}
                  maxLength={1500}
                  value={replyDraft}
                  onChange={(e) => setReplyDraft(e.target.value)}
                  placeholder="Write a helpful response or internal follow-up note…"
                  className={`${inputClass} resize-y`}
                />
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-[#ede5d4] pt-3.5">
                <SecondaryButton onClick={() => setActiveReview(null)}>
                  Cancel
                </SecondaryButton>
                <PrimaryButton type="submit" disabled={savingReply}>
                  {savingReply ? (
                    <Loader variant="button" label="Saving…" />
                  ) : (
                    <>
                      <Check size={15} /> Save response
                    </>
                  )}
                </PrimaryButton>
              </div>
            </form>
          </section>
        </div>
      )}

      {/* Add Review Modal */}
      {addOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#3a3326]/45 p-3 sm:p-5"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setAddOpen(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            className="flex w-full max-w-[500px] flex-col overflow-hidden rounded-[24px] border border-white/90 bg-[#fbf8f1] shadow-[0_32px_80px_-20px_rgba(42,34,18,0.3)]"
          >
            <header className="flex items-center justify-between gap-4 border-b border-[#ede5d4] px-6 py-4">
              <h2 className="text-[18px] font-extrabold text-[#1e1d1a]">
                Add review
              </h2>
              <button
                type="button"
                onClick={() => setAddOpen(false)}
                aria-label="Close"
                className="flex h-9 w-9 items-center justify-center rounded-xl border-0 bg-transparent text-[#4f4b42] hover:bg-[#f1eadb]"
              >
                <X size={18} />
              </button>
            </header>

            <form onSubmit={submitAddReview} className="flex flex-col gap-3.5 px-6 py-5">
              <label className="flex flex-col gap-1.5 text-[12.5px] font-semibold text-[#3c382f]">
                Customer name
                <input
                  type="text"
                  maxLength={120}
                  value={addForm.reviewerName}
                  onChange={(e) =>
                    setAddForm({ ...addForm, reviewerName: e.target.value })
                  }
                  placeholder="Optional customer name"
                  className={inputClass}
                />
              </label>

              <div className="flex flex-col gap-1.5 text-[12.5px] font-semibold text-[#3c382f]">
                <span>Rating *</span>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setAddForm({ ...addForm, rating: n })}
                      className={`flex h-9 w-10 items-center justify-center rounded-xl border transition ${
                        addForm.rating >= n
                          ? "border-[#eab308] bg-[#fef4d1] text-[#b45309]"
                          : "border-[#e3dac6] bg-white text-[#9c9485]"
                      }`}
                    >
                      <Star
                        size={15}
                        fill={addForm.rating >= n ? "#eab308" : "none"}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <label className="flex flex-col gap-1.5 text-[12.5px] font-semibold text-[#3c382f]">
                Feedback
                <textarea
                  rows={3}
                  maxLength={2000}
                  value={addForm.feedback}
                  onChange={(e) =>
                    setAddForm({ ...addForm, feedback: e.target.value })
                  }
                  placeholder="What did the customer share?"
                  className={`${inputClass} resize-y`}
                />
              </label>

              <label className="flex flex-col gap-1.5 text-[12.5px] font-semibold text-[#3c382f]">
                Status
                <select
                  value={addForm.moderationStatus}
                  onChange={(e) =>
                    setAddForm({ ...addForm, moderationStatus: e.target.value })
                  }
                  className={inputClass}
                >
                  <option value="published">Published</option>
                  <option value="pending">Pending review</option>
                  <option value="flagged">Flagged</option>
                </select>
              </label>

              <div className="flex items-center justify-end gap-2 border-t border-[#ede5d4] pt-3.5">
                <SecondaryButton onClick={() => setAddOpen(false)}>
                  Cancel
                </SecondaryButton>
                <PrimaryButton type="submit" disabled={adding}>
                  {adding ? (
                    <Loader variant="button" label="Adding…" />
                  ) : (
                    <>
                      <Plus size={15} /> Add review
                    </>
                  )}
                </PrimaryButton>
              </div>
            </form>
          </section>
        </div>
      )}
    </section>
  );
}
