import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  Clock,
  Eye,
  Globe,
  Laptop,
  MapPin,
  MousePointerClick,
  RefreshCw,
  Search,
  Smartphone,
  Tablet,
  UserCheck,
  Users,
} from "lucide-react";
import { apiAssetUrl, apiRequest } from "../../../api/client.js";
import { useAuth } from "../../../auth/AuthContext.jsx";
import { notifyError } from "../../../common/notifications.js";
import Loader from "../../../components/common/Loader.jsx";
import {
  DashboardModal,
  DataTable,
  FilterToolbar,
  PageHeader,
  SecondaryButton,
  StatusPill,
  SummaryStatCard,
} from "../../../components/dashboard-shell/index.js";

const RANGE_OPTIONS = [
  { value: 1, label: "Last 24 hours" },
  { value: 7, label: "Last 7 days" },
  { value: 30, label: "Last 30 days" },
  { value: 90, label: "Last 90 days" },
];

const selectClass =
  "h-10 rounded-[13px] border border-[#e3dac6] bg-[#fffdf8] px-3.5 text-[13px] font-semibold text-[#1e1d1a] outline-none transition focus:border-[#eab308]";

function formatDuration(seconds = 0) {
  const s = Math.max(0, Math.round(Number(seconds) || 0));
  if (s < 60) return `${s} s`;
  const m = Math.floor(s / 60);
  const rem = s % 60;
  if (m < 60) return rem > 0 ? `${m}m ${rem}s` : `${m} min`;
  const h = Math.floor(m / 60);
  const rm = m % 60;
  return rm > 0 ? `${h}h ${rm}m` : `${h} hr`;
}

function formatDateTime(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

function getInitials(name = "") {
  const parts = String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!parts.length) return "G";
  return parts
    .slice(0, 2)
    .map((p) => p[0] || "")
    .join("")
    .toUpperCase();
}

function DeviceIcon({ type }) {
  if (type === "mobile") return <Smartphone size={14} className="text-[#8a6d14]" />;
  if (type === "tablet") return <Tablet size={14} className="text-[#8a6d14]" />;
  return <Laptop size={14} className="text-[#8a6d14]" />;
}

function AvatarBadge({ user, size = 34 }) {
  const [failedSrc, setFailedSrc] = useState("");
  const photo = user?.profilePhoto ? apiAssetUrl(user.profilePhoto) : "";
  const showPhoto = Boolean(photo) && failedSrc !== photo;
  if (showPhoto) {
    return (
      <img
        src={photo}
        alt={user?.name || "User"}
        className="shrink-0 rounded-full border border-[#e6decb] object-cover"
        style={{ width: size, height: size }}
        onError={() => setFailedSrc(photo)}
      />
    );
  }
  return (
    <span
      className="flex shrink-0 items-center justify-center rounded-full font-bold text-[#1e1d1a]"
      style={{
        width: size,
        height: size,
        fontSize: Math.max(11, Math.round(size * 0.36)),
        background: user
          ? "linear-gradient(180deg, #ffe066 0%, #f7be24 100%)"
          : "#ece6d7",
      }}
    >
      {user ? getInitials(user.name) : "G"}
    </span>
  );
}

function formatLocation(loc) {
  if (!loc) return "—";
  const parts = [loc.city, loc.country].filter(Boolean);
  return parts.length ? parts.join(", ") : "—";
}

function eventTone(type) {
  if (type === "screen") return "butter";
  if (type === "search") return "sky";
  return "mint";
}

function ReplayModal({ replay, loading, onClose }) {
  if (!loading && !replay) return null;
  const session = replay?.session;
  const timeline = replay?.timeline || [];

  return (
    <DashboardModal
      open={Boolean(loading || replay)}
      onClose={onClose}
      title={session?.user?.name || "Guest Visitor"}
      subtitle={
        session
          ? `${formatDateTime(session.startedAt)} · Active ${formatDuration(session.activeSeconds)}`
          : "Loading visit replay..."
      }
      footer={<SecondaryButton onClick={onClose}>Close</SecondaryButton>}
    >
      {loading ? (
        <div className="py-12">
          <Loader label="Loading step-by-step replay..." />
        </div>
      ) : (
        <div>
            <div className="mb-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <div className="rounded-[14px] border border-[#ece4d3] bg-[#fbf8f1] p-3">
                <span className="block text-[11px] font-medium text-[#7e7769]">Device</span>
                <span className="mt-1 flex items-center gap-1.5 text-[12.5px] font-bold text-[#1e1d1a]">
                  <DeviceIcon type={session?.device?.type} />
                  <span className="truncate">{session?.device?.os || "Web"}</span>
                </span>
                <span className="block truncate text-[11px] text-[#7e7769]">
                  {session?.device?.browser || ""}
                </span>
              </div>
              <div className="rounded-[14px] border border-[#ece4d3] bg-[#fbf8f1] p-3">
                <span className="block text-[11px] font-medium text-[#7e7769]">Location</span>
                <span className="mt-1 block truncate text-[12.5px] font-bold text-[#1e1d1a]">
                  {formatLocation(session?.location)}
                </span>
                <span className="block truncate text-[11px] text-[#7e7769]">
                  {session?.location?.ip || ""}
                </span>
              </div>
              <div className="rounded-[14px] border border-[#ece4d3] bg-[#fbf8f1] p-3">
                <span className="block text-[11px] font-medium text-[#7e7769]">Screens</span>
                <span className="mt-1 block text-[12.5px] font-bold text-[#1e1d1a]">
                  {session?.screenCount || 0} views
                </span>
                <span className="block truncate text-[11px] text-[#7e7769]">
                  Entry: {session?.entryPath || "/"}
                </span>
              </div>
              <div className="rounded-[14px] border border-[#ece4d3] bg-[#fbf8f1] p-3">
                <span className="block text-[11px] font-medium text-[#7e7769]">Source</span>
                <span className="mt-1 block truncate text-[12.5px] font-bold text-[#1e1d1a]">
                  {session?.utmSource || (session?.referrer ? "Referral" : "Direct")}
                </span>
                <span className="block truncate text-[11px] text-[#7e7769]">
                  {session?.utmCampaign || session?.referrer || "—"}
                </span>
              </div>
            </div>

            <div className="mb-2.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[#7e7769]">
              Step-by-step visit timeline ({timeline.length})
            </div>

            {timeline.length === 0 ? (
              <div className="rounded-[16px] border border-dashed border-[#dfd4bc] bg-[#fbf8f1] py-10 text-center text-[13px] text-[#6f6a5f]">
                No step-by-step events recorded for this session yet.
              </div>
            ) : (
              <div className="relative ml-1.5 space-y-2.5 border-l-2 border-[#f0e4c2] pl-4">
                {timeline.map((ev) => (
                  <div
                    key={ev.id}
                    className="relative rounded-[14px] border border-[#ece4d3] bg-white px-3.5 py-2.5 shadow-[0_2px_6px_-2px_rgba(30,29,26,0.05)]"
                  >
                    <span
                      className="absolute -left-[22px] top-3.5 h-2.5 w-2.5 rounded-full border-2 border-white"
                      style={{
                        background:
                          ev.type === "screen"
                            ? "#eab308"
                            : ev.type === "search"
                              ? "#2563eb"
                              : "#10b981",
                      }}
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2">
                        <StatusPill tone={eventTone(ev.type)} dot={false}>
                          {ev.type}
                        </StatusPill>
                        <span className="truncate text-[13px] font-semibold text-[#1e1d1a]">
                          {ev.type === "screen" ? ev.screenName || ev.path : ev.label || ev.path}
                        </span>
                      </div>
                      <span className="text-[11.5px] text-[#7e7769]">
                        {formatDateTime(ev.occurredAt)}
                      </span>
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-3 text-[11.5px] text-[#6f6a5f]">
                      <span className="truncate">{ev.path}</span>
                      {ev.dashboardTab && (
                        <span className="rounded-md bg-[#fbf8f1] px-2 py-0.5 font-medium text-[#4f4b42]">
                          Tab: {ev.dashboardTab}
                        </span>
                      )}
                      {ev.durationSeconds > 0 && (
                        <span className="inline-flex items-center gap-1 font-semibold text-[#92400e]">
                          <Clock size={12} /> {formatDuration(ev.durationSeconds)} on previous
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
        </div>
      )}
    </DashboardModal>
  );
}

function UserDetailView({ userData, loading, days, onDaysChange, onBack, onOpenReplay }) {
  const [subTab, setSubTab] = useState("sessions");

  const sessionColumns = useMemo(
    () => [
      {
        key: "startedAt",
        label: "Started",
        sortable: true,
        render: (row) => (
          <div className="flex items-center gap-2 font-semibold text-[#1e1d1a]">
            {row.isLive && <span className="h-2 w-2 rounded-full bg-[#10b981]" />}
            <span>{formatDateTime(row.startedAt)}</span>
          </div>
        ),
      },
      {
        key: "device",
        label: "Device",
        render: (row) => (
          <div>
            <div className="flex items-center gap-1.5 font-semibold capitalize text-[#1e1d1a]">
              <DeviceIcon type={row.device?.type} />
              <span>{row.device?.type || "Web"}</span>
            </div>
            <div className="text-[11.5px] text-[#6f6a5f]">
              {[row.device?.os, row.device?.browser].filter(Boolean).join(" · ") || "—"}
            </div>
          </div>
        ),
      },
      {
        key: "location",
        label: "Location",
        render: (row) => (
          <span className="text-[#46433c]">{formatLocation(row.location)}</span>
        ),
      },
      {
        key: "activeSeconds",
        label: "Active",
        sortable: true,
        render: (row) => (
          <strong className="tabular-nums text-[#1e1d1a]">
            {formatDuration(row.activeSeconds)}
          </strong>
        ),
      },
      {
        key: "screenCount",
        label: "Screens",
        sortable: true,
        render: (row) => (
          <StatusPill tone="butter" dot={false}>
            {row.screenCount || 0} views
          </StatusPill>
        ),
      },
    ],
    []
  );

  const screenColumns = useMemo(
    () => [
      {
        key: "path",
        label: "Page / Screen",
        sortable: true,
        render: (row) => (
          <div>
            <div className="font-semibold text-[#1e1d1a]">
              {row.path}
              {row.tab ? ` · ${row.tab}` : ""}
            </div>
            <div className="text-[11.5px] capitalize text-[#6f6a5f]">{row.section}</div>
          </div>
        ),
      },
      {
        key: "views",
        label: "Views",
        sortable: true,
        render: (row) => <strong className="tabular-nums text-[#1e1d1a]">{row.views}</strong>,
      },
      {
        key: "totalDuration",
        label: "Time Spent",
        sortable: true,
        render: (row) => (
          <span className="tabular-nums text-[#46433c]">
            {formatDuration(row.totalDuration)}
          </span>
        ),
      },
      {
        key: "lastVisitedAt",
        label: "Last Visited",
        sortable: true,
        render: (row) => (
          <span className="text-[#6f6a5f]">{formatDateTime(row.lastVisitedAt)}</span>
        ),
      },
    ],
    []
  );

  if (loading) {
    return (
      <div className="bq-bento py-16">
        <Loader label="Loading user activity..." />
      </div>
    );
  }
  if (!userData) return null;

  const {
    user,
    kpis,
    sessions = [],
    activity = [],
    screens = [],
    topActions = [],
    searches = [],
    locations = [],
  } = userData;

  const tabs = [
    { id: "sessions", label: "Sessions", count: sessions.length },
    { id: "activity", label: "Activity", count: activity.length },
    { id: "screens", label: "Screens", count: screens.length },
    { id: "actions", label: "Top actions", count: topActions.length },
    { id: "searches", label: "Searches", count: searches.length },
    { id: "locations", label: "Locations", count: locations.length },
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        backLabel="Back to Site Activity"
        onBack={onBack}
        title={user?.name || "Visitor"}
        actions={
          <>
            {kpis?.isLive && <StatusPill tone="mint">Live now</StatusPill>}
            <select
              value={days}
              onChange={(e) => onDaysChange(Number(e.target.value))}
              className={selectClass}
            >
              {RANGE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </>
        }
      />

      <div className="bq-bento flex flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <AvatarBadge user={user} size={44} />
          <div className="min-w-0">
            <div className="truncate text-[14.5px] font-bold text-[#1e1d1a]">
              {user?.name || "Unnamed User"}
            </div>
            <div className="truncate text-[12.5px] text-[#6f6a5f]">
              {[user?.email, user?.phone].filter(Boolean).join(" · ") || "—"}
            </div>
          </div>
        </div>
        <StatusPill tone="butter" dot={false}>
          {user?.role || "user"}
        </StatusPill>
      </div>

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <SummaryStatCard
          icon={Users}
          label="Sessions"
          value={kpis?.sessions || 0}
          meta={`Last ${days} days`}
          tone="sky"
        />
        <SummaryStatCard
          icon={Globe}
          label="Screen views"
          value={kpis?.screenViews || 0}
          meta="Pages & tabs"
          tone="mint"
        />
        <SummaryStatCard
          icon={Clock}
          label="Total active time"
          value={formatDuration(kpis?.totalActiveSeconds)}
          meta="Visible tab"
          tone="butter"
        />
        <SummaryStatCard
          icon={Activity}
          label="Last seen"
          value={kpis?.lastSeenAt ? formatDateTime(kpis.lastSeenAt).split(",")[0] : "—"}
          meta={formatLocation(kpis?.lastLocation)}
          tone="peach"
        />
      </section>

      <div className="bq-bento flex flex-wrap gap-1.5 p-1.5">
        {tabs.map((tab) => {
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-[12px] border-0 px-3.5 py-2 text-[12.5px] font-semibold transition ${
                active
                  ? "bg-[#fef0b8] text-[#1e1d1a] shadow-sm"
                  : "bg-transparent text-[#6f6a5f] hover:bg-[#f5efe0] hover:text-[#1e1d1a]"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10.5px] font-bold ${
                  active ? "bg-white/90 text-[#92400e]" : "bg-[#ece6d7] text-[#4f4b42]"
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {subTab === "sessions" && (
        <DataTable
          eyebrow="USER JOURNEY"
          title="Sessions"
          columns={sessionColumns}
          rows={sessions}
          getRowId={(row) => row.sessionId}
          selectable={false}
          initialPageSize={8}
          itemLabel="sessions"
          rowActions={[
            {
              label: "Replay visit",
              icon: Eye,
              onClick: (row) => onOpenReplay(row.sessionId),
            },
          ]}
          emptyState={
            <p className="py-6 text-[13px] text-[#6f6a5f]">
              No sessions recorded for this user in this range.
            </p>
          }
        />
      )}

      {subTab === "screens" && (
        <DataTable
          eyebrow="PAGES & TABS"
          title="Screens Visited"
          columns={screenColumns}
          rows={screens.map((s, idx) => ({ ...s, _id: `${s.path}-${s.tab}-${idx}` }))}
          selectable={false}
          initialPageSize={8}
          itemLabel="screens"
          emptyState={
            <p className="py-6 text-[13px] text-[#6f6a5f]">No screens recorded yet.</p>
          }
        />
      )}

      {subTab === "activity" && (
        <section className="bq-bento p-4">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-[15px] font-bold text-[#1e1d1a]">Recent Activity</h3>
            <span className="text-[12px] text-[#6f6a5f]">{activity.length} events</span>
          </div>
          {activity.length === 0 ? (
            <p className="py-8 text-center text-[13px] text-[#6f6a5f]">No activity logged yet.</p>
          ) : (
            <div className="space-y-2">
              {activity.map((a) => (
                <div
                  key={a.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-[14px] bg-[#fbf8f1] px-3.5 py-2.5 text-[12.5px]"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <StatusPill tone={eventTone(a.type)} dot={false}>
                      {a.type}
                    </StatusPill>
                    <span className="truncate font-semibold text-[#1e1d1a]">
                      {a.type === "screen" ? a.screenName || a.path : a.label || a.path}
                    </span>
                    {a.dashboardTab && (
                      <span className="text-[11.5px] text-[#6f6a5f]">({a.dashboardTab})</span>
                    )}
                  </div>
                  <span className="text-[11.5px] text-[#6f6a5f]">
                    {formatDateTime(a.occurredAt)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {subTab === "actions" && (
        <section className="bq-bento p-4">
          <h3 className="mb-3 text-[15px] font-bold text-[#1e1d1a]">Top Actions</h3>
          {topActions.length === 0 ? (
            <p className="py-8 text-center text-[13px] text-[#6f6a5f]">
              No button or CTA clicks recorded.
            </p>
          ) : (
            <div className="space-y-2">
              {topActions.map((a) => (
                <div
                  key={a.label}
                  className="flex items-center justify-between rounded-[14px] bg-[#fbf8f1] px-3.5 py-2.5 text-[13px]"
                >
                  <span className="font-semibold text-[#1e1d1a]">{a.label}</span>
                  <StatusPill tone="butter" dot={false}>
                    {a.count} clicks
                  </StatusPill>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {subTab === "searches" && (
        <section className="bq-bento p-4">
          <h3 className="mb-3 text-[15px] font-bold text-[#1e1d1a]">Searches</h3>
          {searches.length === 0 ? (
            <p className="py-8 text-center text-[13px] text-[#6f6a5f]">No searches recorded.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {searches.map((s) => (
                <StatusPill key={s.query} tone="sky" dot={false}>
                  “{s.query}” · {s.count}×
                </StatusPill>
              ))}
            </div>
          )}
        </section>
      )}

      {subTab === "locations" && (
        <section className="bq-bento p-4">
          <h3 className="mb-3 text-[15px] font-bold text-[#1e1d1a]">Locations</h3>
          {locations.length === 0 ? (
            <p className="py-8 text-center text-[13px] text-[#6f6a5f]">No locations recorded.</p>
          ) : (
            <div className="space-y-2">
              {locations.map((l, idx) => (
                <div
                  key={`${l.country}-${l.city}-${idx}`}
                  className="flex items-center justify-between rounded-[14px] bg-[#fbf8f1] px-3.5 py-2.5 text-[13px]"
                >
                  <span className="flex items-center gap-2 font-semibold text-[#1e1d1a]">
                    <MapPin size={14} className="text-[#d99b06]" />
                    {[l.city, l.country].filter(Boolean).join(", ")}
                  </span>
                  <StatusPill tone="mint" dot={false}>
                    {l.sessions} sessions
                  </StatusPill>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}

export default function SiteActivityPanel({ initialUserId = "", onClearInitialUser }) {
  const { session } = useAuth();
  const token = session?.accessToken;
  const [days, setDays] = useState(30);
  const [activeSubTab, setActiveSubTab] = useState("overview");
  const [filterType, setFilterType] = useState("all");
  const [search, setSearch] = useState("");

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [selectedUserId, setSelectedUserId] = useState(null);
  const [userDetail, setUserDetail] = useState(null);
  const [userLoading, setUserLoading] = useState(false);

  const [replay, setReplay] = useState(null);
  const [replayLoading, setReplayLoading] = useState(false);

  const loadOverview = useCallback(
    async (isRefresh = false) => {
      if (!token) return;
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      try {
        const qs = new URLSearchParams({
          days: String(days),
          type: filterType,
          search: search.trim(),
          page: "1",
          limit: "50",
        });
        const result = await apiRequest(`/admin/site-activity/overview?${qs}`, { token });
        setData(result?.data || null);
      } catch (err) {
        notifyError(err?.message || "Could not load site activity.");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [token, days, filterType, search]
  );

  useEffect(() => {
    loadOverview(false);
  }, [loadOverview]);

  const loadUserDetail = useCallback(
    async (userId, range = days) => {
      if (!token || !userId) return;
      setSelectedUserId(userId);
      setUserLoading(true);
      try {
        const result = await apiRequest(
          `/admin/site-activity/users/${encodeURIComponent(userId)}?days=${range}`,
          { token }
        );
        setUserDetail(result?.data || null);
      } catch (err) {
        notifyError(err?.message || "Could not load user activity.");
        setSelectedUserId(null);
      } finally {
        setUserLoading(false);
      }
    },
    [token, days]
  );

  useEffect(() => {
    if (!initialUserId || !token) return;
    loadUserDetail(initialUserId, days);
    onClearInitialUser?.();
  }, [initialUserId, token, days, loadUserDetail, onClearInitialUser]);

  const openReplay = useCallback(
    async (sessionId) => {
      if (!token || !sessionId) return;
      setReplay(null);
      setReplayLoading(true);
      try {
        const result = await apiRequest(
          `/admin/site-activity/sessions/${encodeURIComponent(sessionId)}`,
          { token }
        );
        setReplay(result?.data || null);
      } catch (err) {
        notifyError(err?.message || "Could not load session replay.");
      } finally {
        setReplayLoading(false);
      }
    },
    [token]
  );

  const sessionColumns = useMemo(
    () => [
      {
        key: "startedAt",
        label: "Started",
        sortable: true,
        render: (row) => (
          <div className="flex items-center gap-2 font-semibold text-[#1e1d1a]">
            {row.isLive && (
              <span
                className="h-2 w-2 shrink-0 rounded-full bg-[#10b981]"
                title="Active in last 5 min"
              />
            )}
            <span>{formatDateTime(row.startedAt)}</span>
          </div>
        ),
      },
      {
        key: "visitor",
        label: "Visitor",
        render: (row) =>
          row.user ? (
            <button
              type="button"
              onClick={() => loadUserDetail(row.user.id)}
              className="flex cursor-pointer items-center gap-2.5 border-0 bg-transparent p-0 text-left hover:opacity-80"
            >
              <AvatarBadge user={row.user} size={30} />
              <span className="min-w-0">
                <span className="block truncate font-semibold text-[#1e1d1a] underline decoration-[#eab308]/70">
                  {row.user.name}
                </span>
                <span className="block truncate text-[11px] text-[#6f6a5f]">
                  {row.user.email}
                </span>
              </span>
            </button>
          ) : (
            <div className="flex items-center gap-2.5">
              <AvatarBadge user={null} size={30} />
              <div className="min-w-0">
                <div className="font-semibold text-[#46433c]">Guest Visitor</div>
                <div className="truncate text-[11px] text-[#7e7769]">{row.entryPath}</div>
              </div>
            </div>
          ),
      },
      {
        key: "device",
        label: "Device",
        render: (row) => (
          <div>
            <div className="flex items-center gap-1.5 font-semibold capitalize text-[#1e1d1a]">
              <DeviceIcon type={row.device?.type} />
              <span>{row.device?.type || "Web"}</span>
            </div>
            <div className="text-[11px] text-[#6f6a5f]">
              {[row.device?.os, row.device?.browser].filter(Boolean).join(" · ") || "—"}
            </div>
          </div>
        ),
      },
      {
        key: "location",
        label: "Location",
        render: (row) => (
          <span className="text-[#46433c]">{formatLocation(row.location)}</span>
        ),
      },
      {
        key: "activeSeconds",
        label: "Active",
        sortable: true,
        render: (row) => (
          <strong className="tabular-nums text-[#1e1d1a]">
            {formatDuration(row.activeSeconds)}
          </strong>
        ),
      },
      {
        key: "screenCount",
        label: "Screens",
        sortable: true,
        render: (row) => (
          <StatusPill tone="butter" dot={false}>
            {row.screenCount || 0}
          </StatusPill>
        ),
      },
    ],
    [loadUserDetail]
  );

  const userColumns = useMemo(
    () => [
      {
        key: "name",
        label: "User",
        render: (row) => (
          <div className="flex items-center gap-2.5">
            <AvatarBadge user={row.user} size={32} />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 font-semibold text-[#1e1d1a]">
                <span className="truncate">{row.user.name}</span>
                {row.isLive && <span className="h-2 w-2 rounded-full bg-[#10b981]" />}
              </div>
              <div className="truncate text-[11px] text-[#6f6a5f]">{row.user.email}</div>
            </div>
          </div>
        ),
      },
      {
        key: "sessions",
        label: "Sessions",
        sortable: true,
        render: (row) => <strong className="tabular-nums text-[#1e1d1a]">{row.sessions}</strong>,
      },
      {
        key: "screenViews",
        label: "Screen views",
        sortable: true,
        render: (row) => (
          <strong className="tabular-nums text-[#1e1d1a]">{row.screenViews}</strong>
        ),
      },
      {
        key: "totalActiveSeconds",
        label: "Total active",
        sortable: true,
        render: (row) => (
          <StatusPill tone="butter" dot={false}>
            {formatDuration(row.totalActiveSeconds)}
          </StatusPill>
        ),
      },
      {
        key: "lastSeenAt",
        label: "Last seen",
        sortable: true,
        render: (row) => (
          <span className="text-[#6f6a5f]">{formatDateTime(row.lastSeenAt)}</span>
        ),
      },
    ],
    []
  );

  const kpis = data?.kpis || {};
  const sessions = data?.sessions || [];
  const users = data?.users || [];

  if (selectedUserId) {
    return (
      <div className="space-y-4">
        <UserDetailView
          userData={userDetail}
          loading={userLoading}
          days={days}
          onDaysChange={(nextDays) => {
            setDays(nextDays);
            loadUserDetail(selectedUserId, nextDays);
          }}
          onBack={() => {
            setSelectedUserId(null);
            setUserDetail(null);
          }}
          onOpenReplay={openReplay}
        />
        <ReplayModal
          replay={replay}
          loading={replayLoading}
          onClose={() => {
            setReplay(null);
            setReplayLoading(false);
          }}
        />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <PageHeader
        breadcrumbs={["Workspace", "Site Activity"]}
        title="Site Activity"
        actions={
          <>
            <StatusPill tone={kpis.liveNow > 0 ? "mint" : "neutral"}>
              {kpis.liveNow || 0} Live now
            </StatusPill>
            <select
              value={days}
              onChange={(e) => setDays(Number(e.target.value))}
              className={selectClass}
            >
              {RANGE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <SecondaryButton onClick={() => loadOverview(true)} disabled={refreshing}>
              <RefreshCw size={14} className={refreshing ? "animate-spin" : ""} />
              {refreshing ? "Refreshing..." : "Refresh"}
            </SecondaryButton>
          </>
        }
      />

      {loading ? (
        <div className="bq-bento py-16">
          <Loader label="Loading live site analytics..." />
        </div>
      ) : (
        <>
          <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <SummaryStatCard
              icon={Activity}
              label="Live now (5 min)"
              value={kpis.liveNow || 0}
              meta={`${kpis.loggedInUsers || 0} logged-in`}
              tone="mint"
            />
            <SummaryStatCard
              icon={Users}
              label="Total sessions"
              value={kpis.totalSessions || 0}
              meta={`${kpis.uniqueVisitors || 0} visitors`}
              tone="sky"
            />
            <SummaryStatCard
              icon={Globe}
              label="Screen views"
              value={kpis.totalScreenViews || 0}
              meta={`${kpis.dashboardSessions || 0} dashboard`}
              tone="butter"
            />
            <SummaryStatCard
              icon={Clock}
              label="Avg active time"
              value={formatDuration(kpis.avgActiveSeconds)}
              meta={`Total ${formatDuration(kpis.totalActiveSeconds)}`}
              tone="peach"
            />
          </section>

          <FilterToolbar
            right={
              activeSubTab === "sessions" ? (
                <>
                  <div className="relative">
                    <Search
                      size={14}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#7e7769]"
                    />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search user, page, city..."
                      className="h-10 w-56 rounded-[13px] border border-[#e3dac6] bg-[#fffdf8] pl-9 pr-3 text-[13px] text-[#1e1d1a] outline-none transition focus:border-[#eab308]"
                    />
                  </div>
                  <select
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value)}
                    className={selectClass}
                  >
                    <option value="all">All visitors</option>
                    <option value="users">Logged-in users</option>
                    <option value="guests">Guests only</option>
                    <option value="dashboard">Dashboard sessions</option>
                  </select>
                </>
              ) : null
            }
          >
            {[
              { id: "overview", label: "Overview" },
              { id: "sessions", label: `Sessions (${sessions.length})` },
              { id: "users", label: `Users (${users.length})` },
            ].map((tab) => {
              const active = activeSubTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveSubTab(tab.id)}
                  className={`cursor-pointer rounded-[12px] border-0 px-3.5 py-2 text-[13px] font-semibold transition ${
                    active
                      ? "bg-[#fef0b8] text-[#1e1d1a] shadow-[0_2px_8px_-4px_rgba(217,155,6,0.45)]"
                      : "bg-transparent text-[#6f6a5f] hover:bg-[#f5efe0] hover:text-[#1e1d1a]"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </FilterToolbar>

          {activeSubTab === "overview" && (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <section className="bq-bento p-4">
                <div className="mb-3">
                  <span className="block text-[10.5px] font-bold uppercase tracking-[0.09em] text-[#7e7769]">
                    TRAFFIC
                  </span>
                  <h3 className="text-[16px] font-bold text-[#1e1d1a]">Top pages</h3>
                </div>
                {(data?.topPages || []).length === 0 ? (
                  <p className="py-8 text-center text-[13px] text-[#6f6a5f]">
                    No page views recorded yet.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {data.topPages.map((p) => (
                      <div
                        key={p.path}
                        className="flex items-center justify-between gap-3 rounded-[14px] bg-[#fbf8f1] px-3.5 py-2.5 text-[13px]"
                      >
                        <div className="min-w-0">
                          <div className="truncate font-semibold text-[#1e1d1a]">{p.path}</div>
                          <div className="text-[11px] capitalize text-[#7e7769]">{p.section}</div>
                        </div>
                        <div className="shrink-0 text-right">
                          <div className="font-bold tabular-nums text-[#1e1d1a]">
                            {p.views} views
                          </div>
                          <div className="text-[11px] text-[#6f6a5f]">
                            Avg {formatDuration(p.avgDuration)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <section className="bq-bento p-4">
                <div className="mb-3">
                  <span className="block text-[10.5px] font-bold uppercase tracking-[0.09em] text-[#7e7769]">
                    WORKSPACE
                  </span>
                  <h3 className="text-[16px] font-bold text-[#1e1d1a]">Dashboard tabs usage</h3>
                </div>
                {(data?.topDashboardTabs || []).length === 0 ? (
                  <p className="py-8 text-center text-[13px] text-[#6f6a5f]">
                    No dashboard tab activity yet.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {data.topDashboardTabs.map((t, i) => (
                      <div
                        key={`${t.path}-${t.tab}-${i}`}
                        className="flex items-center justify-between gap-3 rounded-[14px] bg-[#fbf8f1] px-3.5 py-2.5 text-[13px]"
                      >
                        <div className="min-w-0">
                          <div className="truncate font-semibold capitalize text-[#1e1d1a]">
                            {t.tab}
                          </div>
                          <div className="truncate text-[11px] text-[#7e7769]">{t.path}</div>
                        </div>
                        <div className="shrink-0 text-right">
                          <div className="font-bold tabular-nums text-[#1e1d1a]">
                            {t.views} opens
                          </div>
                          <div className="text-[11px] text-[#6f6a5f]">
                            {formatDuration(t.totalDuration)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <section className="bq-bento p-4">
                <div className="mb-3 flex items-center justify-between">
                  <div>
                    <span className="block text-[10.5px] font-bold uppercase tracking-[0.09em] text-[#7e7769]">
                      ENGAGEMENT
                    </span>
                    <h3 className="flex items-center gap-1.5 text-[16px] font-bold text-[#1e1d1a]">
                      <MousePointerClick size={16} className="text-[#d99b06]" /> Top actions
                    </h3>
                  </div>
                </div>
                {(data?.topActions || []).length === 0 ? (
                  <p className="py-8 text-center text-[13px] text-[#6f6a5f]">
                    No button actions recorded yet.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {data.topActions.map((a) => (
                      <div
                        key={a.label}
                        className="flex items-center justify-between gap-2 rounded-[14px] bg-[#fbf8f1] px-3.5 py-2.5 text-[13px]"
                      >
                        <span className="truncate font-semibold text-[#1e1d1a]">{a.label}</span>
                        <StatusPill tone="butter" dot={false}>
                          {a.count}
                        </StatusPill>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <div className="space-y-4">
                <section className="bq-bento p-4">
                  <span className="block text-[10.5px] font-bold uppercase tracking-[0.09em] text-[#7e7769]">
                    DISCOVERY
                  </span>
                  <h3 className="mb-2.5 flex items-center gap-1.5 text-[16px] font-bold text-[#1e1d1a]">
                    <Search size={15} className="text-[#d99b06]" /> Top searches
                  </h3>
                  {(data?.topSearches || []).length === 0 ? (
                    <p className="py-4 text-center text-[13px] text-[#6f6a5f]">
                      No searches recorded yet.
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {data.topSearches.map((s) => (
                        <StatusPill key={s.query} tone="sky" dot={false}>
                          {s.query} ({s.count})
                        </StatusPill>
                      ))}
                    </div>
                  )}
                </section>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <section className="bq-bento p-4">
                    <h3 className="mb-2.5 text-[14.5px] font-bold text-[#1e1d1a]">Devices</h3>
                    {(data?.devices || []).length === 0 ? (
                      <p className="py-3 text-[12.5px] text-[#6f6a5f]">No data yet</p>
                    ) : (
                      <div className="space-y-2">
                        {data.devices.map((d) => (
                          <div
                            key={d.type}
                            className="flex items-center justify-between text-[13px]"
                          >
                            <span className="flex items-center gap-1.5 capitalize text-[#46433c]">
                              <DeviceIcon type={d.type} /> {d.type}
                            </span>
                            <strong className="tabular-nums text-[#1e1d1a]">{d.count}</strong>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>

                  <section className="bq-bento p-4">
                    <h3 className="mb-2.5 text-[14.5px] font-bold text-[#1e1d1a]">Locations</h3>
                    {(data?.locations || []).length === 0 ? (
                      <p className="py-3 text-[12.5px] text-[#6f6a5f]">No data yet</p>
                    ) : (
                      <div className="space-y-2">
                        {data.locations.slice(0, 5).map((l, i) => (
                          <div
                            key={`${l.country}-${l.city}-${i}`}
                            className="flex items-center justify-between text-[13px]"
                          >
                            <span className="truncate text-[#46433c]">
                              {[l.city, l.country].filter(Boolean).join(", ")}
                            </span>
                            <strong className="tabular-nums text-[#1e1d1a]">{l.count}</strong>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>
                </div>
              </div>
            </div>
          )}

          {activeSubTab === "sessions" && (
            <DataTable
              eyebrow="LIVE TRACKING"
              title="All Sessions"
              columns={sessionColumns}
              rows={sessions}
              getRowId={(row) => row.sessionId}
              selectable={false}
              initialPageSize={12}
              itemLabel="sessions"
              rowActions={[
                {
                  label: "Replay visit",
                  icon: Eye,
                  onClick: (row) => openReplay(row.sessionId),
                },
                {
                  label: "View user details",
                  icon: UserCheck,
                  onClick: (row) => {
                    if (row.user?.id) loadUserDetail(row.user.id);
                    else openReplay(row.sessionId);
                  },
                },
              ]}
              emptyState={
                <p className="py-8 text-[13px] text-[#6f6a5f]">
                  No sessions found for this filter.
                </p>
              }
            />
          )}

          {activeSubTab === "users" && (
            <DataTable
              eyebrow="LOGGED-IN ACCOUNTS"
              title="Active Users"
              columns={userColumns}
              rows={users}
              getRowId={(row) => row.user.id}
              selectable={false}
              initialPageSize={12}
              itemLabel="users"
              rowActions={[
                {
                  label: "View activity",
                  icon: Eye,
                  onClick: (row) => loadUserDetail(row.user.id),
                },
              ]}
              emptyState={
                <p className="py-8 text-[13px] text-[#6f6a5f]">
                  No logged-in user activity recorded in this range yet.
                </p>
              }
            />
          )}
        </>
      )}

      <ReplayModal
        replay={replay}
        loading={replayLoading}
        onClose={() => {
          setReplay(null);
          setReplayLoading(false);
        }}
      />
    </div>
  );
}
