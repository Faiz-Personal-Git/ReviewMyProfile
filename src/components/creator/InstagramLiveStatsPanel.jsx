import { useCallback, useEffect, useState } from "react";
import {
  Camera,
  Download,
  ExternalLink,
  Heart,
  Image as ImageIcon,
  MessageCircle,
  RefreshCw,
  Sparkles,
  Unlink,
  Users,
} from "lucide-react";
import { apiRequest } from "../../api/client.js";
import { useAuth } from "../../auth/AuthContext.jsx";
import { confirmAction, notifyError, notifySuccess } from "../../common/notifications.js";
import Loader from "../common/Loader.jsx";
import {
  PageHeader,
  PrimaryButton,
  SecondaryButton,
  StatusPill,
  SummaryStatCard,
} from "../dashboard-shell/index.js";

function formatCompact(n = 0) {
  const num = Number(n || 0);
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`;
  return String(num);
}

function escapeHtml(val = "") {
  return String(val || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function openMediaKitPdf(conn, profileUrl = "") {
  const win = window.open("", "_blank", "width=900,height=700");
  if (!win) {
    notifyError("Please allow pop-ups to download your Media Kit PDF.");
    return;
  }

  const postsHtml = (conn.posts || [])
    .slice(0, 6)
    .map((p) => {
      const img = p.thumbnailUrl || p.mediaUrl || "";
      return `
        <div class="post-card">
          ${img ? `<img src="${escapeHtml(img)}" alt="Instagram post" />` : `<div class="post-empty"></div>`}
          <div class="post-meta">
            <span>❤ ${Number(p.likeCount || 0)}</span>
            <span>💬 ${Number(p.commentsCount || 0)}</span>
          </div>
        </div>
      `;
    })
    .join("");

  const syncedDate = conn.lastSyncedAt
    ? new Date(conn.lastSyncedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
    : new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

  win.document.write(`<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Media Kit — @${escapeHtml(conn.username)}</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; font-family: "Inter", system-ui, -apple-system, sans-serif; color: #1e1d1a; background: #fbf8f1; padding: 36px; }
    .sheet { max-width: 780px; margin: 0 auto; background: #fffdf8; border: 1px solid #e7decb; border-radius: 24px; padding: 36px; }
    .top { display: flex; align-items: center; gap: 20px; border-bottom: 1px solid #ece3cf; padding-bottom: 24px; }
    .avatar { width: 88px; height: 88px; border-radius: 24px; object-fit: cover; border: 2px solid #eab308; background: #fef4d1; }
    h1 { margin: 0; font-size: 26px; letter-spacing: -0.02em; }
    .handle { color: #a16207; font-weight: 700; font-size: 14px; margin-top: 2px; }
    .bio { color: #5e584d; font-size: 13.5px; line-height: 1.5; margin-top: 8px; }
    .kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; margin: 24px 0; }
    .kpi { background: #faf5e8; border: 1px solid #ece3cf; border-radius: 16px; padding: 16px; text-align: center; }
    .kpi strong { display: block; font-size: 24px; font-weight: 800; color: #1e1d1a; }
    .kpi span { display: block; font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: #7a7364; font-weight: 700; margin-top: 4px; }
    h2 { font-size: 13px; text-transform: uppercase; letter-spacing: 0.1em; color: #8c8476; margin: 24px 0 12px; }
    .posts { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
    .post-card { border-radius: 14px; overflow: hidden; border: 1px solid #ece3cf; background: #f4eee0; }
    .post-card img { width: 100%; aspect-ratio: 1; object-fit: cover; display: block; }
    .post-empty { width: 100%; aspect-ratio: 1; background: #ece3cf; }
    .post-meta { display: flex; justify-content: space-between; padding: 8px 10px; font-size: 12px; font-weight: 700; background: #fff; }
    .footer { display: flex; justify-content: space-between; align-items: center; margin-top: 28px; padding-top: 16px; border-top: 1px solid #ece3cf; font-size: 12px; color: #6f6a5f; }
    .print-btn { background: #1e1d1a; color: #fde047; border: 0; border-radius: 999px; padding: 10px 20px; font-weight: 700; cursor: pointer; font-size: 13px; }
    @media print {
      body { background: #fff; padding: 0; }
      .sheet { border: 0; border-radius: 0; padding: 18px; }
      .print-btn { display: none; }
    }
  </style>
</head>
<body>
  <div class="sheet">
    <div class="top">
      ${conn.profilePictureUrl ? `<img class="avatar" src="${escapeHtml(conn.profilePictureUrl)}" alt="@${escapeHtml(conn.username)}" />` : `<div class="avatar"></div>`}
      <div>
        <h1>${escapeHtml(conn.name || conn.username)}</h1>
        <div class="handle">@${escapeHtml(conn.username)} · Verified Creator Media Kit</div>
        ${conn.biography ? `<div class="bio">${escapeHtml(conn.biography)}</div>` : ""}
      </div>
    </div>

    <div class="kpis">
      <div class="kpi"><strong>${escapeHtml(formatCompact(conn.followersCount))}</strong><span>Followers</span></div>
      <div class="kpi"><strong>${escapeHtml(Number(conn.engagementRate || 0).toFixed(2))}%</strong><span>Engagement Rate</span></div>
      <div class="kpi"><strong>${escapeHtml(formatCompact(conn.mediaCount))}</strong><span>Total Posts</span></div>
      <div class="kpi"><strong>${escapeHtml(formatCompact(conn.followsCount))}</strong><span>Following</span></div>
    </div>

    ${postsHtml ? `<h2>Recent Content Highlights</h2><div class="posts">${postsHtml}</div>` : ""}

    <div class="footer">
      <span>Live stats synced on ${escapeHtml(syncedDate)}${profileUrl ? ` · ${escapeHtml(profileUrl)}` : ""}</span>
      <button class="print-btn" onclick="window.print()">Download / Save PDF</button>
    </div>
  </div>
</body>
</html>`);
  win.document.close();
}

export default function InstagramLiveStatsPanel({ profileUrl = "" }) {
  const { session } = useAuth();
  const [loading, setLoading] = useState(true);
  const [connecting, setConnecting] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);
  const [status, setStatus] = useState({ configured: false, connected: false, connection: null });

  const loadStatus = useCallback(async () => {
    if (!session?.accessToken) return;
    setLoading(true);
    try {
      const res = await apiRequest("/integrations/instagram/status", {
        token: session.accessToken,
      });
      setStatus(res?.data || { configured: false, connected: false, connection: null });
    } catch (error) {
      if (!error?.notificationShown) {
        notifyError(error?.message || "Could not load Instagram connection.");
      }
    } finally {
      setLoading(false);
    }
  }, [session?.accessToken]);

  useEffect(() => {
    void loadStatus();
  }, [loadStatus]);

  const handleConnect = async () => {
    setConnecting(true);
    try {
      const res = await apiRequest("/integrations/instagram/connect", {
        token: session?.accessToken,
      });
      const authUrl = res?.data?.authUrl;
      if (authUrl) {
        const opened = window.open(authUrl, "_blank", "noopener,noreferrer");
        if (!opened) {
          window.location.href = authUrl;
        }
      } else {
        notifyError("Could not start Instagram authorization.");
      }
    } catch (error) {
      if (!error?.notificationShown) {
        notifyError(error?.message || "Could not connect Instagram.");
      }
    } finally {
      setConnecting(false);
    }
  };

  const handleSync = async () => {
    setSyncing(true);
    try {
      const res = await apiRequest("/integrations/instagram/sync", {
        method: "POST",
        token: session?.accessToken,
      });
      if (res?.data) {
        setStatus((prev) => ({ ...prev, connected: true, connection: res.data.connection }));
      }
      notifySuccess(res?.message || "Instagram stats synced.");
    } catch (error) {
      if (!error?.notificationShown) {
        notifyError(error?.message || "Could not sync Instagram stats.");
      }
    } finally {
      setSyncing(false);
    }
  };

  const handleDisconnect = async () => {
    const ok = await confirmAction({
      title: "Disconnect Instagram?",
      message: "Live follower stats and recent posts will stop syncing until you reconnect.",
      confirmText: "Disconnect",
    });
    if (!ok) return;

    setDisconnecting(true);
    try {
      await apiRequest("/integrations/instagram/disconnect", {
        method: "DELETE",
        token: session?.accessToken,
      });
      setStatus((prev) => ({ ...prev, connected: false, connection: null }));
      notifySuccess("Instagram disconnected.");
    } catch (error) {
      if (!error?.notificationShown) {
        notifyError(error?.message || "Could not disconnect Instagram.");
      }
    } finally {
      setDisconnecting(false);
    }
  };

  if (loading) {
    return (
      <section className="flex flex-col gap-5">
        <PageHeader
          breadcrumbs={["Workspace", "Instagram & Media Kit"]}
          title="Instagram & Media Kit"
        />
        <div className="bq-bento py-10">
          <Loader variant="compact" label="Loading Instagram stats" />
        </div>
      </section>
    );
  }

  const conn = status.connection;

  return (
    <section className="flex flex-col gap-5">
      <PageHeader
        breadcrumbs={["Workspace", "Instagram & Media Kit"]}
        title="Instagram & Media Kit"
        actions={
          status.connected && conn ? (
            <div className="flex flex-wrap items-center gap-2">
              <SecondaryButton onClick={() => void handleSync()} disabled={syncing}>
                <RefreshCw size={15} className={syncing ? "animate-spin" : ""} />
                {syncing ? "Syncing…" : "Sync now"}
              </SecondaryButton>
              <PrimaryButton onClick={() => openMediaKitPdf(conn, profileUrl)}>
                <Download size={15} /> Media Kit PDF
              </PrimaryButton>
            </div>
          ) : null
        }
      />

      {!status.connected || !conn ? (
        <article className="bq-bento flex flex-col items-start gap-5 p-6 sm:p-8">
          <div className="flex items-start gap-4">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#fde047] via-[#f59e0b] to-[#ec4899] text-white shadow-sm">
              <Camera size={26} />
            </span>
            <div>
              <StatusPill tone={status.configured ? "butter" : "neutral"} dot={false}>
                {status.configured ? "Meta Graph API Ready" : "API Keys Needed"}
              </StatusPill>
              <h2 className="mt-2 text-[22px] font-extrabold tracking-[-0.02em] text-[#1e1d1a]">
                Connect your Instagram account
              </h2>
              <p className="mt-1 max-w-[600px] text-[13.5px] leading-relaxed text-[#6f6a5f]">
                Automatically sync live follower count, engagement rate, and your latest 9 posts straight from Instagram — plus generate a brand-ready **Media Kit PDF** in one click.
              </p>
            </div>
          </div>

          <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-3">
            {[
              { title: "Live Followers", desc: "Real-time count & growth from your Creator/Business account." },
              { title: "Auto Engagement Rate", desc: "Calculated automatically from likes & comments on recent posts." },
              { title: "Brand Media Kit PDF", desc: "Shareable 1-page creator sheet for sponsorships & collabs." },
            ].map((item) => (
              <div key={item.title} className="rounded-2xl border border-[#ece4d2] bg-[#faf6eb]/80 p-4">
                <strong className="block text-[13.5px] font-bold text-[#1e1d1a]">{item.title}</strong>
                <p className="mt-1 text-[12px] text-[#6f6a5f]">{item.desc}</p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <PrimaryButton onClick={() => void handleConnect()} disabled={connecting}>
              <Camera size={16} />
              {connecting ? "Redirecting to Instagram…" : "Connect Instagram"}
            </PrimaryButton>
            {!status.configured && (
              <span className="text-[12px] font-medium text-[#92400e]">
                Add <code>META_APP_ID</code>, <code>META_APP_SECRET</code> &amp; <code>META_REDIRECT_URI</code> in <code>backend/.env</code> and restart backend.
              </span>
            )}
          </div>
        </article>
      ) : (
        <>
          {/* Connected Account Header */}
          <article className="bq-bento flex flex-wrap items-center justify-between gap-4 p-5">
            <div className="flex min-w-0 items-center gap-4">
              {conn.profilePictureUrl ? (
                <img
                  src={conn.profilePictureUrl}
                  alt={`@${conn.username}`}
                  className="h-16 w-16 shrink-0 rounded-2xl border-2 border-[#f2d079] object-cover"
                />
              ) : (
                <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#fef0b8] text-[#92400e]">
                  <Camera size={26} />
                </span>
              )}
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <strong className="truncate text-[18px] font-extrabold text-[#1e1d1a]">
                    {conn.name || conn.username}
                  </strong>
                  <StatusPill tone="mint" dot={false}>Connected</StatusPill>
                </div>
                <p className="text-[13px] font-semibold text-[#a16207]">@{conn.username}</p>
                {conn.biography && (
                  <p className="mt-1 line-clamp-2 max-w-[520px] text-[12px] text-[#6f6a5f]">
                    {conn.biography}
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-col items-end gap-2">
              <button
                type="button"
                disabled={disconnecting}
                onClick={() => void handleDisconnect()}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#f5c2b8] bg-[#fff5f2] px-3.5 text-[12px] font-bold text-[#b91c1c] transition hover:bg-[#fcebe6]"
              >
                <Unlink size={13} />
                {disconnecting ? "Disconnecting…" : "Disconnect"}
              </button>
              {conn.lastSyncedAt && (
                <span className="text-[11px] font-medium text-[#7a7364]">
                  Last synced: {new Date(conn.lastSyncedAt).toLocaleString("en-IN")}
                </span>
              )}
            </div>
          </article>

          {/* 4 Live KPI Cards */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <SummaryStatCard
              icon={Users}
              label="Followers"
              value={formatCompact(conn.followersCount)}
              meta={`${Number(conn.followersCount || 0).toLocaleString("en-IN")} exact`}
              tone="butter"
            />
            <SummaryStatCard
              icon={Sparkles}
              label="Engagement rate"
              value={`${Number(conn.engagementRate || 0).toFixed(2)}%`}
              meta="Avg likes + comments"
              tone="mint"
            />
            <SummaryStatCard
              icon={ImageIcon}
              label="Total posts"
              value={formatCompact(conn.mediaCount)}
              meta="Published media"
              tone="sky"
            />
            <SummaryStatCard
              icon={Camera}
              label="Following"
              value={formatCompact(conn.followsCount)}
              meta={`@${conn.username}`}
              tone="peach"
            />
          </div>

          {/* Latest Posts Grid */}
          <article className="bq-bento p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-[10.5px] font-extrabold uppercase tracking-[0.08em] text-[#a16207]">
                  LIVE FEED
                </span>
                <h3 className="text-[17px] font-extrabold text-[#1e1d1a]">
                  Latest posts ({conn.posts?.length || 0})
                </h3>
              </div>
              <a
                href={`https://instagram.com/${encodeURIComponent(conn.username)}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-[12.5px] font-bold text-[#92400e] hover:underline"
              >
                Open Instagram <ExternalLink size={13} />
              </a>
            </div>

            {conn.posts?.length ? (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {conn.posts.map((post) => (
                  <a
                    key={post.id}
                    href={post.permalink || `https://instagram.com/${conn.username}`}
                    target="_blank"
                    rel="noreferrer"
                    className="group overflow-hidden rounded-2xl border border-[#ece4d2] bg-[#faf6eb] transition hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <div className="relative aspect-square overflow-hidden bg-[#efe8d7]">
                      {post.thumbnailUrl || post.mediaUrl ? (
                        <img
                          src={post.thumbnailUrl || post.mediaUrl}
                          alt={post.caption || "Instagram post"}
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                          loading="lazy"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-[#9c9485]">
                          <ImageIcon size={24} />
                        </div>
                      )}
                    </div>
                    <div className="flex items-center justify-between gap-2 px-3 py-2 text-[12px] font-bold text-[#3c382f]">
                      <span className="inline-flex items-center gap-1">
                        <Heart size={13} className="text-[#e11d48]" />
                        {formatCompact(post.likeCount)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MessageCircle size={13} className="text-[#2563eb]" />
                        {formatCompact(post.commentsCount)}
                      </span>
                    </div>
                  </a>
                ))}
              </div>
            ) : (
              <p className="text-[13px] text-[#6f6a5f]">
                No posts found yet. Click <strong>Sync now</strong> after publishing a post.
              </p>
            )}
          </article>
        </>
      )}
    </section>
  );
}
