import { useCallback, useEffect, useMemo, useState } from "react";

import { Navigate, useNavigate } from "react-router-dom";

import {
  Activity,
  BarChart3,
  Box,
  ExternalLink,
  Megaphone,
  RefreshCw,
  Sparkles,
  QrCode,
  UserRound,
  ShoppingBag,
  LayoutDashboard,
  LockKeyhole,
  Package,
  Plus,
  Building2,
  CircleDollarSign,
  Eye,
  MapPinned,
  Users,
  CreditCard,
  Newspaper,
  Mail,
  Inbox,
  MessageCircle,
  TicketPercent,
} from "lucide-react";

import { apiAssetUrl, apiRequest } from "../../../api/client.js";

import Loader from "../../../components/common/Loader.jsx";

import { useAuth } from "../../../auth/AuthContext.jsx";
import { useChat } from "../../../context/ChatContext.jsx";
import {
  DashboardShell,
  DonutStatusCard,
  GreetingBar,
  HeroStatCard,
  MiniKpiTile,
  ProgressListCard,
  QuickActionsCard,
  StatusFeedCard,
  TopBuyingRegionsMap,
  TopProductsCard,
  TrendAreaCard,
  formatINR,
} from "../../../components/dashboard-shell/index.js";
import isometricStudioImg from "../../../assets/images/blinq-isometric-studio.jpg";
import BlogsManagement from "./BlogsManagement.jsx";
import NewsletterManagement from "./NewsletterManagement.jsx";
import ContactLeads from "./ContactLeads.jsx";
import CouponsManagement from "./CouponsManagement.jsx";
import ProductsPanel from "./ProductsPanel.jsx";
import OrdersPanel from "./OrdersPanel.jsx";
import QRGeneratorPanel from "./QRGeneratorPanel.jsx";
import ContactDataToolPanel from "./ContactDataToolPanel.jsx";
import ProfilePanel from "./ProfilePanel.jsx";
import UsersPanel from "./UsersPanel.jsx";
import CustomerSegmentsPanel from "./CustomerSegmentsPanel.jsx";
import SiteActivityPanel from "./SiteActivityPanel.jsx";
import PromotionsPanel from "./PromotionsPanel.jsx";
import CampaignsPanel from "./CampaignsPanel.jsx";

import "./SuperAdminDashboard.css";

const navGroups = [
  {
    label: "Operate",
    items: [
      { id: "dashboard", label: "Overview", icon: LayoutDashboard },
      { id: "site-activity", label: "Site Activity", icon: Activity },
      { id: "products", label: "Products", icon: Package },
      { id: "orders", label: "Orders", icon: ShoppingBag },
      {
        id: "users-menu",
        label: "Customers",
        icon: Users,
        children: [
          { id: "users", label: "Customers" },
          { id: "segments", label: "Customer segments" },
        ],
      },
      { id: "leads", label: "Leads", icon: Inbox },
      { id: "chat", label: "Messages", icon: MessageCircle, hasChevron: false },
    ],
  },
  {
    label: "Commerce",
    items: [
      { id: "coupons", label: "Coupons", icon: TicketPercent },
      { id: "promotions", label: "Promotions", icon: Sparkles },
      { id: "campaigns", label: "Campaigns", icon: Megaphone },
      { id: "qr", label: "QR Generator", icon: QrCode },
      { id: "encryption", label: "Encrypt / Decrypt", icon: LockKeyhole },
    ],
  },
  {
    label: "Grow & connect",
    items: [
      { id: "blogs", label: "Blogs", icon: Newspaper },
      { id: "newsletter", label: "Newsletter", icon: Mail },
      { id: "profile", label: "Profile & Settings", icon: UserRound, hasChevron: false },
    ],
  },
];

export default function SuperAdminDashboard() {
  const { session, signOut } = useAuth();
  const chat = useChat();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("dashboard");
  const [activityUserId, setActivityUserId] = useState("");
  const [rangeDays, setRangeDays] = useState(30);
  const [summaryStats, setSummaryStats] = useState(null);
  const [accountProfile, setAccountProfile] = useState(null);

  useEffect(() => {
    if (!session?.accessToken) return undefined;
    let cancelled = false;
    apiRequest("/users/profile", { token: session.accessToken })
      .then((res) => {
        if (!cancelled && res?.data) setAccountProfile(res.data);
      })
      .catch(() => {
        // Keep session fields if profile request fails transiently.
      });
    return () => {
      cancelled = true;
    };
  }, [session?.accessToken]);

  const shellUser = useMemo(
    () => ({
      name: accountProfile?.name || session?.user?.name || "",
      email: accountProfile?.email || session?.user?.email || "",
      profilePhoto: accountProfile?.profilePhoto || session?.user?.profilePhoto || "",
    }),
    [accountProfile, session?.user]
  );

  if (!session?.accessToken) {
    return (
      <Navigate
        to="/signin"
        replace
        state={{ from: { pathname: "/dashboard/superadmin" } }}
      />
    );
  }

  if (session.user?.role !== "superadmin") {
    return <Navigate to="/error/403" replace state={{ from: "/dashboard/superadmin" }} />;
  }

  const topStats = [
    {
      label: "Paid sales",
      value: summaryStats ? Number(summaryStats.sales || 0).toLocaleString("en-IN") : "—",
      icon: ShoppingBag,
      tone: "mint",
      tabId: "orders",
    },
    {
      label: "Active subs",
      value: summaryStats ? Number(summaryStats.activeSubscriptions || 0).toLocaleString("en-IN") : "—",
      icon: CreditCard,
      tone: "butter",
      tabId: "orders",
    },
    {
      label: "Users",
      value: summaryStats ? Number(summaryStats.users || 0).toLocaleString("en-IN") : "—",
      icon: Users,
      tone: "peach",
      tabId: "dashboard",
    },
  ];

  const handleSignOut = () => {
    void signOut({ redirectToHome: true });
    navigate("/", { replace: true });
  };

  return (
    <DashboardShell
      brandName="Blinq"
      brandTagline="Super Admin Console"
      navGroups={navGroups}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      topStats={topStats}
      rangeValue={rangeDays}
      onRangeChange={setRangeDays}
      searchPlaceholder="Search sections, orders, products…"
      user={shellUser}
      profileMenuItems={[
        { label: "Profile & Settings", icon: UserRound, onClick: () => setActiveTab("profile"), arrow: true },
        { label: "Orders console", icon: ShoppingBag, onClick: () => setActiveTab("orders") },
        { label: "Manage products", icon: Package, onClick: () => setActiveTab("products") },
        { label: "Back to store", icon: ExternalLink, onClick: () => navigate("/") },
      ]}
      onSignOut={handleSignOut}
      backToStoreTo="/"
      backToStoreLabel="Back to store"
    >
      {activeTab === "dashboard" && (
        <AdminOverview
          token={session.accessToken}
          userName={shellUser.name || "Admin"}
          rangeDays={rangeDays}
          onSummaryLoaded={setSummaryStats}
          onNavigateTab={setActiveTab}
        />
      )}

      {activeTab === "profile" && <ProfilePanel onProfileChange={setAccountProfile} showTwoFactor />}

      {activeTab === "orders" && <OrdersPanel />}

      {activeTab === "users" && (
        <UsersPanel
          onNavigateOrders={() => setActiveTab("orders")}
          onOpenSegments={() => setActiveTab("segments")}
          onMessageUser={(userId) => {
            chat?.requestOpenChatWithUser?.(userId);
            setActiveTab("chat");
          }}
          onViewActivity={(userId) => {
            setActivityUserId(userId);
            setActiveTab("site-activity");
          }}
        />
      )}

      {activeTab === "segments" && (
        <CustomerSegmentsPanel onBack={() => setActiveTab("users")} />
      )}

      {activeTab === "qr" && <QRGeneratorPanel />}

      {activeTab === "encryption" && <ContactDataToolPanel />}

      {activeTab === "products" && <ProductsPanel />}

      {activeTab === "blogs" && <BlogsManagement />}

      {activeTab === "newsletter" && <NewsletterManagement />}

      {activeTab === "leads" && <ContactLeads />}

      {activeTab === "coupons" && <CouponsManagement />}

      {activeTab === "promotions" && <PromotionsPanel onNavigateTab={setActiveTab} />}

      {activeTab === "campaigns" && <CampaignsPanel onNavigateTab={setActiveTab} />}

      {activeTab === "site-activity" && (
        <SiteActivityPanel
          initialUserId={activityUserId}
          onClearInitialUser={() => setActivityUserId("")}
        />
      )}
    </DashboardShell>
  );
}

function AdminOverview({ token, userName, rangeDays, onSummaryLoaded, onNavigateTab }) {
  const [dashboard, setDashboard] = useState(null);
  const [products, setProducts] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [studioSlide, setStudioSlide] = useState(0);
  const [studioPaused, setStudioPaused] = useState(false);

  useEffect(() => {
    if (studioPaused) return undefined;
    const timer = window.setInterval(() => {
      setStudioSlide((curr) => (curr + 1) % 3);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [studioPaused]);

  const loadDashboard = useCallback(async () => {
    setRefreshing(true);
    try {
      const [dashboardRes, productsRes] = await Promise.allSettled([
        apiRequest(`/admin/dashboard?days=${rangeDays}`, { token }),
        apiRequest("/admin/products", { token }),
      ]);
      if (dashboardRes.status === "fulfilled") {
        setDashboard(dashboardRes.value.data);
        onSummaryLoaded?.(dashboardRes.value.data?.summary || null);
      }
      if (productsRes.status === "fulfilled") {
        setProducts(productsRes.value.data || []);
      }
    } finally {
      setRefreshing(false);
    }
  }, [rangeDays, token, onSummaryLoaded]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (!dashboard && refreshing) return <Loader variant="inline" label="Loading dashboard" />;
  if (!dashboard) {
    return (
      <section className="bq-bento flex flex-col items-center justify-center gap-3 p-10 text-center">
        <p className="text-[14px] font-medium text-[#6f6a5f]">Dashboard data is unavailable.</p>
        <button
          type="button"
          onClick={loadDashboard}
          className="rounded-full border-0 bg-[#1e1d1a] px-5 py-2.5 text-[13px] font-semibold text-[#fdfbf4]"
        >
          Try again
        </button>
      </section>
    );
  }

  const summary = dashboard.summary || {};
  const chart = dashboard.chart || [];
  const firstName = (userName || "Admin").trim().split(/\s+/)[0];
  const periodSales = chart.reduce((sum, item) => sum + Number(item.sales || 0), 0);
  const periodRevenue = chart.reduce((sum, item) => sum + Number(item.revenue || 0), 0);
  const periodViews = chart.reduce((sum, item) => sum + Number(item.views || 0), 0);
  const formatDate = (value) =>
    value ? new Date(value).toLocaleDateString("en-IN", { month: "short", day: "numeric" }) : "—";
  const formatTime = (value) =>
    value
      ? new Date(value).toLocaleString("en-IN", {
          month: "short",
          day: "numeric",
          hour: "numeric",
          minute: "2-digit",
        })
      : "—";

  const hour = new Date().getHours();
  const greetingPrefix = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  const totalSubs = Number(summary.subscriptions || 0);
  const activeSubs = Number(summary.activeSubscriptions || 0);
  const otherSubs = Math.max(0, totalSubs - activeSubs);
  const activeSubPct = totalSubs > 0 ? Math.round((activeSubs / totalSubs) * 100) : 0;

  return (
    <section className="flex flex-col gap-5">
      {/* BAND 1: Left (Hero Revenue + Revenue Trend) | Right (Greeting Bar + 3D Isometric Blinq Studio) */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="flex flex-col gap-5 xl:col-span-5">
          <HeroStatCard
            icon={CircleDollarSign}
            title="Collected Revenue"
            subtitle="(All time)"
            value={formatINR(summary.revenue || 0)}
            trendLabel={`${formatINR(periodRevenue)} in last ${rangeDays} days`}
            bars={chart.map((item) => ({
              key: item.date,
              value: item.revenue || item.sales || 0,
              tooltip: `${formatDate(item.date)} · ${item.sales || 0} orders · ${formatINR(item.revenue || 0)}`,
            }))}
            footerStats={[
              { label: "Paid sales", value: Number(summary.sales || 0).toLocaleString("en-IN") },
              { label: `Period orders`, value: periodSales.toLocaleString("en-IN") },
              { label: "Cards sold", value: Number(summary.cardsSold || 0).toLocaleString("en-IN") },
            ]}
            onAction={() => onNavigateTab("orders")}
          />

          <TrendAreaCard
            title="Profile Views & Revenue Trend"
            primaryLabel="Profile views"
            secondaryLabel="Paid orders"
            data={chart.map((item) => ({
              label: formatDate(item.date),
              views: Number(item.views || 0),
              sales: Number(item.sales || 0),
            }))}
            primaryKey="views"
            secondaryKey="sales"
            formatValue={(v) => Number(v || 0).toLocaleString("en-IN")}
            onAction={loadDashboard}
          />
        </div>

        <div
          className="flex flex-col xl:col-span-7"
          onMouseEnter={() => setStudioPaused(true)}
          onMouseLeave={() => setStudioPaused(false)}
        >
          {(() => {
            const slides = [
              {
                key: "nfc",
                tone: "mint",
                stroke: "#10b981",
                dashed: false,
                icon: CreditCard,
                title: `${Number(summary.activeSubscriptions || 0).toLocaleString("en-IN")} active subscriptions`,
                subtitle: `${Number(summary.businesses || 0).toLocaleString("en-IN")} business profiles powered by Blinq NFC cards.`,
                // Path in 0..1000 x 0..730 coordinate space matching cropped 1038x758 diorama
                path: "M 500 0 L 500 44 Q 500 62 482 62 L 333 62 Q 315 62 315 80 L 315 212",
                dotX: 31.5,
                dotY: 29.0,
                label: "NFC Cards",
              },
              {
                key: "tags",
                tone: "peach",
                stroke: "#e05a47",
                dashed: true,
                icon: Package,
                title: `${Number(products.length || 0)} smart products in catalog`,
                subtitle: "Luggage tags, child & pet keychains, and vehicle QR stickers.",
                path: "M 500 0 L 500 44 Q 500 62 518 62 L 774 62 Q 792 62 792 80 L 792 276",
                dotX: 79.2,
                dotY: 37.8,
                label: "Tags & Stickers",
              },
              {
                key: "reviews",
                tone: "butter",
                stroke: "#d98a00",
                dashed: false,
                icon: Sparkles,
                title: `${Number(summary.cardsSold || 0).toLocaleString("en-IN")} smart cards & standees sold`,
                subtitle: `${periodSales.toLocaleString("en-IN")} paid orders recorded in last ${rangeDays} days.`,
                path: "M 500 0 L 500 44 Q 500 62 482 62 L 456 62 Q 438 62 438 80 L 438 416",
                dotX: 43.8,
                dotY: 57.0,
                label: "Review Standees",
              },
            ];
            const active = slides[studioSlide] || slides[0];

            return (
              <>
                <GreetingBar
                  greetingTitle={`${greetingPrefix}, ${firstName}`}
                  greetingSubtitle={`Your Blinq studio, in motion · ${periodViews.toLocaleString("en-IN")} visits in last ${rangeDays} days.`}
                  statusTitle={active.title}
                  statusSubtitle={active.subtitle}
                  statusTone={active.tone}
                  statusIcon={active.icon}
                  slideCount={slides.length}
                  activeSlide={studioSlide}
                  onStatusClick={() => setStudioSlide((curr) => (curr + 1) % slides.length)}
                />

                {/* Seamless Larger 3D Multi-Product Blinq Diorama with Exact Elbow Connector */}
                <div className="relative -mt-1 flex flex-1 items-start justify-center pt-1">
                  <div className="relative w-full max-w-[780px]" style={{ aspectRatio: "1038 / 758" }}>
                    <img
                      src={isometricStudioImg}
                      alt="Blinq NFC cards, Google review standees, travel luggage tags, safety keychains and vehicle QR stickers studio"
                      className="bq-isometric-blend h-full w-full object-contain select-none"
                      loading="eager"
                    />

                    {/* Crisp L-shaped animated SVG connector anchored directly to GreetingBar */}
                    <svg
                      viewBox="0 0 1000 730"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 hidden h-full w-full md:block"
                    >
                      <path
                        d={active.path}
                        fill="none"
                        stroke={active.stroke}
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeOpacity="0.88"
                        strokeDasharray={active.dashed ? "10 8" : undefined}
                        className={active.dashed ? "bq-connector-dash" : undefined}
                      />
                    </svg>

                    {/* Pulsing target node directly on the featured Blinq product */}
                    <span
                      aria-hidden="true"
                      style={{
                        left: `${active.dotX}%`,
                        top: `${active.dotY}%`,
                        backgroundColor: active.stroke,
                        color: active.stroke,
                      }}
                      className="bq-pulse-dot pointer-events-none absolute hidden h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full ring-[3px] ring-white/95 transition-all duration-500 md:block"
                    />

                    {/* Subtle floating label pill + refresh control */}
                    <div className="absolute bottom-2 left-2 hidden items-center gap-1.5 sm:flex">
                      {slides.map((slide, idx) => (
                        <button
                          key={slide.key}
                          type="button"
                          onClick={() => setStudioSlide(idx)}
                          className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                            idx === studioSlide
                              ? "border-white bg-[#fffdf8]/95 text-[#1e1d1a] shadow-sm"
                              : "border-transparent bg-[#fffdf8]/55 text-[#6f6a5f] hover:bg-[#fffdf8]/85"
                          }`}
                        >
                          {slide.label}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={loadDashboard}
                      disabled={refreshing}
                      className="bq-glass-pill absolute bottom-2 right-2 inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[12px] font-semibold text-[#3c382f] transition hover:bg-white disabled:opacity-60"
                    >
                      <RefreshCw size={13} className={refreshing ? "bq-spin" : ""} />
                      {refreshing ? "Syncing…" : "Refresh live data"}
                    </button>
                  </div>
                </div>
              </>
            );
          })()}
        </div>
      </div>

      {/* BAND 2A: 4 Compact KPI Tiles */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MiniKpiTile
          icon={Users}
          label="Total users"
          value={Number(summary.users || 0).toLocaleString("en-IN")}
          tone="butter"
        />
        <MiniKpiTile
          icon={Building2}
          label="Business profiles"
          value={Number(summary.businesses || 0).toLocaleString("en-IN")}
          tone="mint"
        />
        <MiniKpiTile
          icon={CreditCard}
          label="Card buyers"
          value={Number(summary.cardBuyers || 0).toLocaleString("en-IN")}
          meta={`${Number(summary.cardsSold || 0).toLocaleString("en-IN")} sold`}
          tone="sky"
        />
        <MiniKpiTile
          icon={Eye}
          label={`Profile views (${rangeDays}d)`}
          value={periodViews.toLocaleString("en-IN")}
          tone="violet"
        />
      </div>

      {/* BAND 2B: 3 Equal-Height Veylix Bento Cards (Most Viewed | Live Activity | Active Cities) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <ProgressListCard
          title="Most Viewed Profiles"
          actionLabel="View all"
          onAction={() => onNavigateTab("orders")}
          items={(dashboard.mostViewed || []).slice(0, 5).map((item, idx) => ({
            key: item.slug || idx,
            badge: String(idx + 1),
            label: item.name,
            value: item.views || 0,
            valueLabel: `${Number(item.views || 0).toLocaleString("en-IN")}`,
          }))}
          emptyText="No profile views have been recorded yet."
        />

        <StatusFeedCard
          title="Live Activity"
          actionLabel="Refresh"
          onAction={loadDashboard}
          items={(dashboard.recentActivity || []).slice(0, 5).map((item) => {
            const isView = item.type === "profile_view";
            return {
              key: item.id,
              title: item.name,
              badgeLabel: item.label,
              statusTone: isView ? "mint" : "sky",
              meta: item.city && item.city !== "Unknown" ? item.city : "",
              time: formatTime(item.at),
              avatar: (
                <PersonAvatar
                  name={item.name}
                  image={item.image}
                  className="sa-overview__activity-avatar shrink-0"
                />
              ),
            };
          })}
          emptyText="No activity has been recorded yet."
        />

        <ProgressListCard
          title="Most Active Cities"
          actionLabel="Last range"
          onAction={loadDashboard}
          items={(dashboard.activeCities || []).slice(0, 5).map((item, idx) => ({
            key: `${item._id || "city"}-${idx}`,
            icon: MapPinned,
            label: item._id || "Unreported location",
            value: item.views || 0,
            valueLabel: `${Number(item.views || 0).toLocaleString("en-IN")} views`,
          }))}
          emptyText="City data appears when visitor location headers are available."
        />
      </div>

      {/* BAND 3: Recent Signups + Subscriptions Donut */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <StatusFeedCard
            title="Recent Signups"
            actionLabel="Manage"
            onAction={() => onNavigateTab("leads")}
            items={(dashboard.recentSignups || []).slice(0, 5).map((u) => ({
              key: u.id,
              title: u.name,
              badgeLabel: (u.accountType || "standard").replaceAll("_", " "),
              statusTone: u.accountType === "business_owner" ? "butter" : "mint",
              time: formatDate(u.createdAt),
              avatar: (
                <PersonAvatar
                  name={u.name}
                  image={u.image}
                  className="sa-overview__avatar shrink-0"
                />
              ),
            }))}
            emptyText="No signups yet."
          />
        </div>

        <div className="lg:col-span-5">
          <DonutStatusCard
            title="Subscription Status"
            actionLabel="Orders"
            onAction={() => onNavigateTab("orders")}
            centerValue={`${activeSubPct}%`}
            centerLabel="Active rate"
            unitLabel="accounts"
            segments={[
              { label: "Active subscriptions", value: activeSubs, color: "#10b981" },
              { label: "Inactive / other", value: otherSubs, color: "#fcd34d" },
              { label: "Card buyers", value: Number(summary.cardBuyers || 0), color: "#fb923c" },
            ]}
            totalLabel="Total subscriptions"
            totalValue={totalSubs.toLocaleString("en-IN")}
          />
        </div>
      </div>

      {/* BAND 4: Interactive World Map — Top Buying Regions (static demo breakdown, interactive hover & selection) */}
      <TopBuyingRegionsMap
        title="Top Buying Regions"
        onViewAll={() => onNavigateTab("orders")}
      />

      {/* BAND 5: 2x2 Grid — Dynamic Top Products + Inventory Status + Low Stock Alerts + Payment Methods */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <TopProductsCard
          title="Top Products"
          products={products}
          pageSize={3}
          onViewAll={() => onNavigateTab("products")}
          onSelectProduct={() => onNavigateTab("products")}
        />

        <DonutStatusCard
          title="Inventory Status"
          actionLabel="View all"
          onAction={() => onNavigateTab("products")}
          centerValue="84%"
          centerLabel="In stock"
          unitLabel="products"
          segments={[
            { label: "In Stock", value: 1420, color: "#22c55e" },
            { label: "Low Stock", value: 230, color: "#fcd34d" },
            { label: "Out of Stock", value: 48, color: "#f28b66" },
          ]}
          totalLabel="Total Products"
          totalValue="1,698"
        />

        <StatusFeedCard
          title="Low Stock Alerts"
          actionLabel="View all"
          onAction={() => onNavigateTab("products")}
          items={[
            { key: "ls-1", icon: Package, title: "Metal NFC Gold Card", badgeLabel: "5 left", statusTone: "peach", meta: "Reorder soon" },
            { key: "ls-2", icon: Package, title: "Review Standee Acrylic", badgeLabel: "6 left", statusTone: "peach", meta: "Reorder soon" },
            { key: "ls-3", icon: QrCode, title: "Vehicle QR Sticker", badgeLabel: "8 left", statusTone: "butter", meta: "Low stock" },
            { key: "ls-4", icon: Package, title: "Child Safety QR Tag", badgeLabel: "12 left", statusTone: "butter", meta: "Low stock" },
          ]}
        />

        <DonutStatusCard
          title="Payment Methods"
          actionLabel="View all"
          onAction={() => onNavigateTab("orders")}
          centerValue="68.4K"
          centerLabel="Total sales"
          unitLabel="share"
          showPercentColumn
          segments={[
            { label: "Credit Card", value: 52, color: "#3b82f6", tooltipText: "52% · ₹35,568" },
            { label: "PayPal / UPI", value: 22, color: "#60a5fa", tooltipText: "22% · ₹15,048" },
            { label: "Apple Pay", value: 14, color: "#4ade80", tooltipText: "14% · ₹9,576" },
            { label: "Bank Transfer", value: 8, color: "#fb923c", tooltipText: "8% · ₹5,472" },
            { label: "Others", value: 4, color: "#a8a29e", tooltipText: "4% · ₹2,736" },
          ]}
        />
      </div>

      {/* BAND 6: Quick Actions (all buttons connected to real tabs) */}
      <QuickActionsCard
        title="Quick Actions"
        actions={[
          { label: "Add Product", icon: Plus, tone: "mint", onClick: () => onNavigateTab("products") },
          { label: "Create Discount", icon: TicketPercent, tone: "sky", onClick: () => onNavigateTab("coupons") },
          { label: "Manage Orders", icon: Box, tone: "violet", onClick: () => onNavigateTab("orders") },
          { label: "Run Campaign", icon: Megaphone, tone: "peach", onClick: () => onNavigateTab("newsletter") },
          { label: "View Reports", icon: BarChart3, tone: "butter", onClick: () => { loadDashboard(); window.scrollTo({ top: 0, behavior: "smooth" }); } },
          { label: "Manage Leads", icon: Sparkles, tone: "sage", onClick: () => onNavigateTab("leads") },
        ]}
      />
    </section>
  );
}

function PersonAvatar({ name, image, className = "" }) {
  return <span className={className}><span className="sa-overview__avatar-initial" aria-hidden="true">{(name || "U").trim().slice(0, 1).toUpperCase()}</span>{image && <img src={apiAssetUrl(image)} alt={name ? `${name} avatar` : "User avatar"} loading="lazy" onError={(event) => { event.currentTarget.style.display = "none"; }} />}</span>;
}
