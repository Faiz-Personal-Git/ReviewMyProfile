import { useCallback, useEffect, useMemo, useState } from "react";

import { Navigate, useNavigate } from "react-router-dom";

import {
  BarChart3,
  Box,
  ExternalLink,
  Megaphone,
  RefreshCw,
  Sparkles,
  QrCode,
  UserRound,
  ShoppingBag,
  Copy,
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
  TicketPercent,
} from "lucide-react";

import {
  useNotificationMessage,
  notifyError,
  notifySuccess,
} from "../../../common/notifications.js";

import { apiAssetUrl, apiRequest } from "../../../api/client.js";

import MediaPicker from "../../../components/MediaPicker.jsx";

import Loader from "../../../components/common/Loader.jsx";
import PhoneNumberInput from "../../../components/common/PhoneNumberInput.jsx";

import { useAuth } from "../../../auth/AuthContext.jsx";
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

import "./SuperAdminDashboard.css";

const navGroups = [
  {
    label: "Operate",
    items: [
      { id: "dashboard", label: "Overview", icon: LayoutDashboard },
      { id: "products", label: "Products", icon: Package },
      { id: "orders", label: "Orders", icon: ShoppingBag },
      { id: "leads", label: "Leads", icon: Inbox },
    ],
  },
  {
    label: "Commerce",
    items: [
      { id: "coupons", label: "Coupons", icon: TicketPercent },
      { id: "qr", label: "QR Generator", icon: QrCode },
      { id: "encryption", label: "Encrypt / Decrypt", icon: LockKeyhole },
    ],
  },
  {
    label: "Grow & connect",
    items: [
      { id: "blogs", label: "Blogs", icon: Newspaper },
      { id: "newsletter", label: "Newsletter", icon: Mail },
      { id: "profile", label: "My Profile", icon: UserRound, hasChevron: false },
    ],
  },
];

export default function SuperAdminDashboard() {
  const { session, signOut } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("dashboard");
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
    signOut();
    navigate("/signin", { replace: true });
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
        { label: "My profile", icon: UserRound, onClick: () => setActiveTab("profile"), arrow: true },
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

      {activeTab === "profile" && <SuperAdminProfile onProfileChange={setAccountProfile} />}

      {activeTab === "orders" && <OrdersPanel />}

      {activeTab === "qr" && <QRGeneratorPanel />}

      {activeTab === "encryption" && <ContactDataTool />}

      {activeTab === "products" && <ProductsPanel />}

      {activeTab === "blogs" && <BlogsManagement />}

      {activeTab === "newsletter" && <NewsletterManagement />}

      {activeTab === "leads" && <ContactLeads />}

      {activeTab === "coupons" && <CouponsManagement />}
    </DashboardShell>
  );
}

function AdminOverview({ token, userName, rangeDays, onSummaryLoaded, onNavigateTab }) {
  const [dashboard, setDashboard] = useState(null);
  const [products, setProducts] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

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

        <div className="flex flex-col gap-4 xl:col-span-7">
          <div className="relative">
            <GreetingBar
              greetingTitle={`${greetingPrefix}, ${firstName}`}
              greetingSubtitle={`Your Blinq studio, in motion · ${periodViews.toLocaleString("en-IN")} visits in last ${rangeDays} days.`}
              statusTitle={`${Number(summary.activeSubscriptions || 0).toLocaleString("en-IN")} active subscriptions`}
              statusSubtitle={`${Number(summary.businesses || 0).toLocaleString("en-IN")} business profiles live across Blinq.`}
            />
          </div>

          {/* 3D Isometric Studio Centerpiece with subtle mint connector */}
          <div className="relative flex min-h-[290px] flex-1 items-center justify-center overflow-hidden rounded-[24px]">
            <img
              src={isometricStudioImg}
              alt="Blinq smart NFC card atelier studio"
              className="bq-isometric-blend h-full max-h-[380px] w-full object-contain select-none"
              loading="eager"
            />
            {/* Floating subtle refresh control matching Veylix pill */}
            <button
              type="button"
              onClick={loadDashboard}
              disabled={refreshing}
              className="bq-glass-pill absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[12px] font-semibold text-[#3c382f] transition hover:bg-white disabled:opacity-60"
            >
              <RefreshCw size={13} className={refreshing ? "bq-spin" : ""} />
              {refreshing ? "Syncing…" : "Refresh live data"}
            </button>
            {/* Delicate mint connector node overlay */}
            <div className="pointer-events-none hidden md:block">
              <div className="absolute left-[46%] top-0 h-10 w-[1.5px] bg-[#10b981]/45" />
              <span className="bq-pulse-dot absolute left-[calc(46%-4px)] top-[36px] h-2.5 w-2.5 rounded-full bg-[#10b981] ring-2 ring-white" />
            </div>
          </div>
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
  return <span className={className}><span className="sa-overview__avatar-initial" aria-hidden="true">{(name || "U").trim().slice(0, 1).toUpperCase()}</span>{image && <img src={apiAssetUrl(image)} alt="" loading="lazy" onError={(event) => { event.currentTarget.style.display = "none"; }} />}</span>;
}

function ContactDataTool() {
  const { session } = useAuth();
  const [plainValue, setPlainValue] = useState("");
  const [encryptedValue, setEncryptedValue] = useState("");
  const [decryptedInput, setDecryptedInput] = useState("");
  const [decryptedValue, setDecryptedValue] = useState("");
  const [working, setWorking] = useState("");

  const runAction = async (action, value) => {
    setWorking(action);
    try {
      const response = await apiRequest(`/admin/contact-data/${action}`, {
        method: "POST",
        token: session.accessToken,
        body: { value },
      });
      if (action === "encrypt") setEncryptedValue(response.data.value);
      else setDecryptedValue(response.data.value);
      notifySuccess(action === "encrypt" ? "Value encrypted successfully." : "Value decrypted successfully.");
    } catch (error) {
      if (!error.notificationShown) notifyError(error.message || `Could not ${action} this value.`);
    } finally {
      setWorking("");
    }
  };

  const copyValue = async (value) => {
    try {
      await navigator.clipboard.writeText(value);
      notifySuccess("Copied to clipboard.");
    } catch {
      notifyError("Could not copy this value. Select and copy it manually.");
    }
  };

  return (
    <div className="blinq-crypto-page">
      <header className="blinq-qr-heading">
        <div>
          <p className="blinq-qr-eyebrow">SUPER ADMIN / SECURITY</p>
          <h2>Encrypt or decrypt a value</h2>
          <p>Use Blinq’s server-side contact data encryption format.</p>
        </div>
        <span className="blinq-qr-heading-icon"><LockKeyhole size={23} /></span>
      </header>

      <div className="blinq-crypto-grid">
        <section className="blinq-qr-form-card">
          <div className="blinq-qr-card-heading"><span className="blinq-qr-step">01</span><div><h3>Encrypt a value</h3><p>Enter plain text to create an encrypted value.</p></div></div>
          <label className="blinq-crypto-field"><span>Plain text</span><textarea rows={4} maxLength={10000} value={plainValue} onChange={(event) => { setPlainValue(event.target.value); setEncryptedValue(""); }} placeholder="Email, phone, or other text" /></label>
          <button className="blinq-crypto-action" type="button" disabled={!plainValue.trim() || Boolean(working)} onClick={() => runAction("encrypt", plainValue)}>{working === "encrypt" ? "Encrypting…" : "Encrypt"}</button>
          {encryptedValue && <div className="blinq-crypto-result"><label className="blinq-crypto-field"><span>Encrypted value</span><textarea rows={4} readOnly value={encryptedValue} /></label><button className="blinq-crypto-copy" type="button" onClick={() => copyValue(encryptedValue)}><Copy size={15} /> Copy</button></div>}
        </section>

        <section className="blinq-qr-preview-card blinq-crypto-card">
          <div className="blinq-qr-card-heading"><span className="blinq-qr-step">02</span><div><h3>Decrypt a value</h3><p>Paste a Blinq encrypted value to reveal its text.</p></div></div>
          <label className="blinq-crypto-field"><span>Encrypted text</span><textarea rows={4} maxLength={10000} value={decryptedInput} onChange={(event) => { setDecryptedInput(event.target.value); setDecryptedValue(""); }} placeholder="enc:v1:…" /></label>
          <button className="blinq-crypto-action" type="button" disabled={!decryptedInput.trim() || Boolean(working)} onClick={() => runAction("decrypt", decryptedInput)}>{working === "decrypt" ? "Decrypting…" : "Decrypt"}</button>
          {decryptedValue && <div className="blinq-crypto-result"><label className="blinq-crypto-field"><span>Decrypted value</span><textarea rows={4} readOnly value={decryptedValue} /></label><button className="blinq-crypto-copy" type="button" onClick={() => copyValue(decryptedValue)}><Copy size={15} /> Copy</button></div>}
        </section>
      </div>
    </div>
  );
}

const initialProfile = {
  name: "",
  email: "",
  phone: "",
  phoneCountryCode: "+91",
  profilePhoto: "",
};

function PasswordField({
  label,
  value,
  onChange,
  autoComplete,
}) {
  const [visible, setVisible] = useState(false);

  return (
    <label className="gr-profile-field">
      <span>{label}</span>

      <div className="gr-profile-password">
        <input
          type={visible ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={autoComplete}
          required
          minLength={label === "New password" ? 8 : undefined}
        />

        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
        >
          {visible ? "Hide" : "Show"}
        </button>
      </div>
    </label>
  );
}

function SuperAdminProfile({ onProfileChange }) {
  const { session, setSession } = useAuth();

  const [profile, setProfile] = useState(initialProfile);

  const [loading, setLoading] = useState(true);

  const [savingProfile, setSavingProfile] = useState(false);

  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const [changingPassword, setChangingPassword] = useState(false);

  const [profileMessage, setProfileMessage] =
    useNotificationMessage("success");

  const [profileError, setProfileError] =
    useNotificationMessage("error");

  const [photoMessage, setPhotoMessage] =
    useNotificationMessage("success");

  const [photoError, setPhotoError] =
    useNotificationMessage("error");

  const [passwordMessage, setPasswordMessage] =
    useNotificationMessage("success");

  const [passwordError, setPasswordError] =
    useNotificationMessage("error");

  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const previewUrl = apiAssetUrl(profile.profilePhoto);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const res = await apiRequest("/users/profile", {
          token: session?.accessToken,
        });

        if (!cancelled) {
          setProfile({
            ...initialProfile,
            ...res.data,
          });
        }
      } catch (e) {
        if (!cancelled) {
          setProfileError(e.message || "Could not load profile.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [session?.accessToken]);

  function syncSession(next) {
    onProfileChange?.(next);
    setProfile({
      ...initialProfile,
      ...next,
    });

    setSession({
      ...session,
      user: {
        ...session?.user,
        ...next,
      },
    });
  }

  async function saveProfile(e) {
    e.preventDefault();

    setSavingProfile(true);
    setProfileError("");
    setProfileMessage("");

    try {
      const res = await apiRequest("/users/profile", {
        method: "PATCH",
        token: session?.accessToken,
        body: {
          name: profile.name,
          email: profile.email,
          phone: profile.phone,
          phoneCountryCode: profile.phoneCountryCode,
        },
      });

      syncSession(res.data);
      setProfileMessage("Profile details saved.");
    } catch (e) {
      setProfileError(e.message || "Could not save profile.");
    } finally {
      setSavingProfile(false);
    }
  }

  async function applyPhoto(selection) {
    setUploadingPhoto(true);
    setPhotoError("");
    setPhotoMessage("");

    try {
      if (selection.file) {
        const fd = new FormData();

        fd.append("photo", selection.file);

        const res = await apiRequest("/users/profile/photo", {
          method: "POST",
          token: session?.accessToken,
          body: fd,
        });

        syncSession(res.data);
      } else {
        const res = await apiRequest("/users/profile", {
          method: "PATCH",
          token: session?.accessToken,
          body: {
            profilePhoto: selection.url,
          },
        });

        syncSession(res.data);
      }

      setPhotoMessage("Profile photo updated.");
    } catch (e) {
      setPhotoError(e.message || "Could not update photo.");
    } finally {
      setUploadingPhoto(false);
    }
  }

  async function changePassword(e) {
    e.preventDefault();

    setPasswordError("");
    setPasswordMessage("");

    if (passwords.newPassword !== passwords.confirmPassword) {
      return setPasswordError("New passwords do not match.");
    }

    if (passwords.newPassword.length < 8) {
      return setPasswordError(
        "Password must be at least 8 characters."
      );
    }

    setChangingPassword(true);

    try {
      const res = await apiRequest("/users/profile/password", {
        method: "PATCH",
        token: session?.accessToken,
        body: {
          currentPassword: passwords.currentPassword,
          newPassword: passwords.newPassword,
        },
      });

      setPasswords({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      setPasswordMessage(
        res.message || "Password changed successfully."
      );
    } catch (e) {
      setPasswordError(e.message || "Could not change password.");
    } finally {
      setChangingPassword(false);
    }
  }

  if (loading) {
    return (
      <Loader
        variant="inline"
        label="Loading your profile..."
      />
    );
  }

  return (
    <div className="gr-profile-page">
      {/* PROFILE PHOTO */}
      <section className="gr-panel gr-profile-panel">
        <div className="gr-profile-section-heading">
          <div>
            <h3>Profile photo</h3>
            <p>Your account profile image.</p>
          </div>
        </div>

        <div className="gr-profile-photo-form">
          <div className="gr-profile-photo-preview">
            {previewUrl ? (
              <img src={previewUrl} alt="Profile preview" />
            ) : (
              <span>
                {profile.name?.slice(0, 1)?.toUpperCase() || "U"}
              </span>
            )}
          </div>

          <div className="gr-profile-photo-controls">
            <MediaPicker
              value={profile.profilePhoto}
              category="profile"
              label={uploadingPhoto ? "Saving photo…" : "Choose photo"}
              disabled={uploadingPhoto}
              onApply={applyPhoto}
              supportingText="Upload a photo, paste a link, or choose an avatar."
            />

            <small>JPG, PNG or WebP. Max 5 MB.</small>
          </div>
        </div>

        {photoMessage && (
          <p className="gr-profile-message">{photoMessage}</p>
        )}

        {photoError && (
          <p className="gr-profile-error">{photoError}</p>
        )}
      </section>

      {/* PERSONAL DETAILS */}
      <section className="gr-panel gr-profile-panel">
        <div className="gr-profile-section-heading">
          <div>
            <h3>Personal details</h3>
            <p>Update your account contact information.</p>
          </div>
        </div>

        <form className="gr-profile-form" onSubmit={saveProfile}>
          <label className="gr-profile-field">
            <span>Full name</span>

            <input
              value={profile.name || ""}
              onChange={(e) =>
                setProfile({
                  ...profile,
                  name: e.target.value,
                })
              }
              autoComplete="name"
              required
            />
          </label>

          <label className="gr-profile-field">
            <span>Email address</span>

            <input
              type="email"
              value={profile.email || ""}
              onChange={(e) =>
                setProfile({
                  ...profile,
                  email: e.target.value,
                })
              }
              autoComplete="email"
              required
            />
          </label>

          <label className="gr-profile-field">
            <span>Phone number</span>

            <PhoneNumberInput value={profile.phone} countryCode={profile.phoneCountryCode} onValueChange={(phone) => setProfile((current) => ({ ...current, phone }))} onCountryCodeChange={(phoneCountryCode) => setProfile((current) => ({ ...current, phoneCountryCode }))} autoComplete="tel-national" placeholder="Add a phone number" />
          </label>

          <div className="gr-profile-form-actions">
            {profileMessage && (
              <p className="gr-profile-message">
                {profileMessage}
              </p>
            )}

            {profileError && (
              <p className="gr-profile-error">
                {profileError}
              </p>
            )}

            <button
              type="submit"
              className="gr-profile-primary"
              disabled={savingProfile}
            >
              {savingProfile ? "Saving…" : "Save profile"}
            </button>
          </div>
        </form>
      </section>

      {/* CHANGE PASSWORD */}
      <section className="gr-panel gr-profile-panel">
        <div className="gr-profile-section-heading">
          <div>
            <h3>Change password</h3>
            <p>Use a password of at least 8 characters.</p>
          </div>
        </div>

        <form className="gr-profile-form" onSubmit={changePassword}>
          <PasswordField
            label="Current password"
            value={passwords.currentPassword}
            onChange={(v) =>
              setPasswords({
                ...passwords,
                currentPassword: v,
              })
            }
            autoComplete="current-password"
          />

          <PasswordField
            label="New password"
            value={passwords.newPassword}
            onChange={(v) =>
              setPasswords({
                ...passwords,
                newPassword: v,
              })
            }
            autoComplete="new-password"
          />

          <PasswordField
            label="Confirm new password"
            value={passwords.confirmPassword}
            onChange={(v) =>
              setPasswords({
                ...passwords,
                confirmPassword: v,
              })
            }
            autoComplete="new-password"
          />

          <div className="gr-profile-form-actions">
            {passwordMessage && (
              <p className="gr-profile-message">
                {passwordMessage}
              </p>
            )}

            {passwordError && (
              <p className="gr-profile-error">
                {passwordError}
              </p>
            )}

            <button
              type="submit"
              className="gr-profile-primary"
              disabled={changingPassword}
            >
              {changingPassword
                ? "Changing…"
                : "Change password"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
