import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Briefcase,
  Building2,
  Car,
  Check,
  CheckCircle2,
  Compass,
  CreditCard,
  ExternalLink,
  Heart,
  Home,
  Layers,
  Luggage,
  Package,
  PawPrint,
  Plus,
  RefreshCw,
  Share2,
  ShoppingBag,
  Sparkles,
  Star,
  Truck,
  User,
  Wallet,
} from "lucide-react";

import { apiAssetUrl, apiRequest } from "../../api/client.js";
import { useAuth } from "../../auth/AuthContext.jsx";
import { notifyError, notifySuccess } from "../../common/notifications.js";
import Loader from "../../components/common/Loader.jsx";
import SEO from "../../components/common/SEO.jsx";
import PhoneNumberInput from "../../components/common/PhoneNumberInput.jsx";
import blinqStudioImg from "../../assets/images/blinq-isometric-studio.jpg";
import ProfilePanel from "../dashboards/superadmin/ProfilePanel.jsx";
import {
  DashboardShell,
  GreetingBar,
  PageHeader,
  PrimaryButton,
  SecondaryButton,
  StatusPill,
  SummaryStatCard,
  formatINR,
} from "../../components/dashboard-shell/index.js";

const productPaths = {
  "google-review-card": "/dashboard/google-review",
  "social-media-card": "/dashboard/social-media",
  "creator-profile": "/dashboard/creator",
  "professional-profile": "/dashboard/professional",
  "business-profile": "/dashboard/business",
};

const emptyShipping = {
  fullName: "",
  phone: "",
  phoneCountryCode: "+91",
  email: "",
  alternatePhone: "",
  alternatePhoneCountryCode: "+91",
  addressLine1: "",
  addressLine2: "",
  city: "",
  state: "",
  postalCode: "",
  country: "India",
};

const masterNavGroups = [
  {
    label: "Workspace",
    items: [
      { id: "overview", label: "Overview", icon: Home },
      { id: "packages", label: "My Packages", icon: Layers },
      { id: "orders", label: "Purchased Cards", icon: CreditCard },
      { id: "explore", label: "Explore Plans", icon: Compass },
      { id: "shipping", label: "Shipping Details", icon: Truck },
      { id: "profile", label: "Profile & Settings", icon: User },
    ],
  },
];

function getProductMeta(slug = "") {
  const s = String(slug).toLowerCase();
  if (s === "google-review-card" || s.includes("review")) {
    return {
      icon: Star,
      badge: "bg-[#fef0b8] text-[#92400e]",
      gradient: "from-[#fcf5dc]/80 to-[#f7f2e4]/70",
      category: "Reviews & Feedback",
    };
  }
  if (s === "social-media-card" || s.includes("social")) {
    return {
      icon: Share2,
      badge: "bg-[#e8f3fe] text-[#2563eb]",
      gradient: "from-[#eef5fc]/80 to-[#f7f2e4]/70",
      category: "Digital Card",
    };
  }
  if (s === "creator-profile" || s.includes("creator")) {
    return {
      icon: Sparkles,
      badge: "bg-[#f2edfe] text-[#7c3aed]",
      gradient: "from-[#f3effc]/80 to-[#f7f2e4]/70",
      category: "Creator Hub",
    };
  }
  if (s === "professional-profile" || s.includes("professional")) {
    return {
      icon: Briefcase,
      badge: "bg-[#dff5e8] text-[#059669]",
      gradient: "from-[#eaf7f0]/80 to-[#f7f2e4]/70",
      category: "Career Card",
    };
  }
  if (s === "business-profile" || s.includes("business")) {
    return {
      icon: Building2,
      badge: "bg-[#dbeafe] text-[#1d4ed8]",
      gradient: "from-[#ecf3fc]/80 to-[#f7f2e4]/70",
      category: "Company Suite",
    };
  }
  if (s.includes("family")) {
    return {
      icon: Heart,
      badge: "bg-[#fcebe6] text-[#dc2626]",
      gradient: "from-[#fcf0ec]/80 to-[#f7f2e4]/70",
      category: "Safety Tag",
    };
  }
  if (s.includes("pet")) {
    return {
      icon: PawPrint,
      badge: "bg-[#fef0b8] text-[#b45309]",
      gradient: "from-[#fdf5de]/80 to-[#f7f2e4]/70",
      category: "Safety Tag",
    };
  }
  if (s.includes("vehicle")) {
    return {
      icon: Car,
      badge: "bg-[#dbeafe] text-[#1d4ed8]",
      gradient: "from-[#edf3fc]/80 to-[#f7f2e4]/70",
      category: "Safety Tag",
    };
  }
  if (s.includes("luggage")) {
    return {
      icon: Luggage,
      badge: "bg-[#dff5e8] text-[#059669]",
      gradient: "from-[#eaf7f0]/80 to-[#f7f2e4]/70",
      category: "Safety Tag",
    };
  }
  return {
    icon: Package,
    badge: "bg-[#fef0b8] text-[#92400e]",
    gradient: "from-[#faf3e1]/80 to-[#f7f2e4]/70",
    category: "Workspace",
  };
}

function getGreetingPrefix() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

const inputClass =
  "w-full rounded-[14px] border border-[#e3dac6] bg-[#fffdf8] px-3.5 py-2.5 text-[13.5px] font-medium text-[#1e1d1a] placeholder-[#9c9485] outline-none transition focus:border-[#eab308] focus:bg-white focus:ring-2 focus:ring-[#fde68a]/40";

const labelClass =
  "flex flex-col gap-1.5 text-[12.5px] font-semibold text-[#3c382f]";

function getOfferGroup(slug = "") {
  const s = String(slug).toLowerCase();
  if (s.includes("safety")) return "safety";
  if (s.includes("review")) return "reviews";
  return "profiles";
}

function cleanPlanTitle(title = "") {
  return String(title || "")
    .replace(/\s+(monthly|yearly|annual)$/i, "")
    .trim();
}

function PackageCard({ product, single = false }) {
  const meta = getProductMeta(product.slug);
  const Icon = meta.icon;
  const targetPath =
    product.path || productPaths[product.slug] || `/dashboard/${product.slug}`;
  const cleanName = String(product.name || "").replace(/\s+profile$/i, "");

  return (
    <article
      className={`bq-bento group flex flex-col gap-4 bg-gradient-to-r ${meta.gradient} p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5 transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_16px_32px_-16px_rgba(84,68,38,0.22)] ${
        single ? "sm:col-span-2" : ""
      }`}
    >
      <div className="flex min-w-0 items-start gap-3.5 sm:items-center">
        <span
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl shadow-xs transition duration-200 group-hover:scale-105 ${meta.badge}`}
        >
          <Icon size={22} strokeWidth={2} />
        </span>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate text-[16.5px] font-bold tracking-tight text-[#1e1d1a]">
              {product.name}
            </h3>
            <StatusPill tone="mint">Active</StatusPill>
          </div>
          <p className="mt-1 truncate text-[12.5px] text-[#5f5a4f] sm:max-w-lg">
            Manage your {cleanName.toLowerCase()} profile, live links, analytics, and settings.
          </p>
        </div>
      </div>

      <Link
        to={targetPath}
        className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-[#1e1d1a] bg-[#1e1d1a] px-4 py-2.5 text-[13px] font-bold text-[#fffdf8] no-underline shadow-xs transition hover:bg-[#333029]"
      >
        <span>Open dashboard</span>
        <ArrowRight
          size={14}
          className="transition duration-200 group-hover:translate-x-0.5"
        />
      </Link>
    </article>
  );
}

function CardOrderTile({ card }) {
  const meta = getProductMeta(card.productType || "card");
  const Icon = meta.icon;
  const formattedDate = card.purchasedAt
    ? new Date(card.purchasedAt).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "—";

  return (
    <article className="bq-bento flex flex-col justify-between gap-4 p-5 transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_18px_36px_-16px_rgba(84,68,38,0.22)]">
      <div>
        <div className="flex items-start justify-between gap-3">
          {card.image ? (
            <span className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white bg-white shadow-xs">
              <img
                src={apiAssetUrl(card.image)}
                alt={card.name}
                className="h-full w-full object-cover"
              />
            </span>
          ) : (
            <span
              className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl shadow-xs ${meta.badge}`}
            >
              <Icon size={24} />
            </span>
          )}
          <StatusPill tone="mint">Paid</StatusPill>
        </div>

        <p className="mt-4 text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#7a7364]">
          Order · {card.orderNumber}
        </p>
        <h3 className="mt-1 text-[16.5px] font-bold tracking-tight text-[#1e1d1a]">
          {card.name}
        </h3>
        <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[12px] font-medium text-[#5f5a4f]">
          {card.variant && (
            <span className="rounded-lg bg-[#f2ead8] px-2 py-0.5 font-semibold text-[#46433c]">
              {card.variant}
            </span>
          )}
          <span>Qty {card.quantity}</span>
          <span>•</span>
          <span>{formattedDate}</span>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-[#ece4d2] pt-3.5">
        <strong className="text-[16px] font-extrabold text-[#1e1d1a]">
          {formatINR(card.amount)}
        </strong>
        <span className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#047857]">
          <CheckCircle2 size={14} /> Order confirmed
        </span>
      </div>
    </article>
  );
}

function ExplorePlanCard({ offer, onChoose }) {
  const plan = offer.selectedPlan;
  const meta = getProductMeta(offer.slug);
  const Icon = meta.icon;
  const displayName = cleanPlanTitle(plan.planName || offer.name);
  const intervalLabel = plan.billingInterval === "yearly" ? "yr" : "mo";

  return (
    <button
      type="button"
      onClick={() => onChoose(offer)}
      className="bq-bento group flex w-full cursor-pointer items-center gap-3.5 rounded-[18px] border border-[#ebe2cf] bg-[#fffdf8]/95 px-4 py-3.5 text-left transition duration-200 hover:-translate-y-0.5 hover:border-[#e5bd4a] hover:bg-white hover:shadow-[0_12px_24px_-14px_rgba(84,68,38,0.2)]"
    >
      <span
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] transition duration-200 group-hover:scale-105 ${meta.badge}`}
      >
        <Icon size={18} strokeWidth={2} />
      </span>

      <span className="min-w-0 flex-1">
        <span className="block truncate text-[15px] font-bold tracking-tight text-[#1e1d1a]">
          {displayName}
        </span>
        <span className="mt-0.5 line-clamp-2 block text-[12.5px] leading-[1.4] text-[#6f6a5f]">
          {offer.description ||
            plan.features?.slice(0, 2).join(" · ") ||
            `Unlock the ${offer.name.toLowerCase()} workspace on your account.`}
        </span>
        <span className="mt-1.5 block text-[12px] font-semibold text-[#8a6d14]">
          ₹{plan.recurringPrice}/{intervalLabel} · {meta.category}
        </span>
      </span>

      <ArrowRight
        size={16}
        className="shrink-0 text-[#9c927d] transition duration-200 group-hover:translate-x-0.5 group-hover:text-[#1e1d1a]"
      />
    </button>
  );
}

export default function MasterDashboard({ initialTab = "overview" }) {
  const { session, signOut } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState(initialTab);
  const [exploreFilter, setExploreFilter] = useState("all");
  const [products, setProducts] = useState([]);
  const [cardOrders, setCardOrders] = useState([]);
  const [catalog, setCatalog] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [shipping, setShipping] = useState(emptyShipping);
  const [shippingLoading, setShippingLoading] = useState(false);
  const [shippingSaving, setShippingSaving] = useState(false);
  const [shippingLoaded, setShippingLoaded] = useState(false);

  const token = session?.accessToken;
  const firstName = session?.user?.name?.split(" ")[0] || "there";

  const loadWorkspaceData = async () => {
    const [dashboardResult, catalogResult, cardOrderResult] =
      await Promise.allSettled([
        apiRequest("/users/dashboards", { token }),
        apiRequest("/catalog"),
        apiRequest("/users/card-orders", { token }),
      ]);

    if (dashboardResult.status === "fulfilled") {
      setProducts(dashboardResult.value.data || []);
    } else if (!dashboardResult.reason?.notificationShown) {
      notifyError(
        dashboardResult.reason?.message || "Could not load your products."
      );
    }

    if (catalogResult.status === "fulfilled") {
      setCatalog(catalogResult.value.data || []);
    } else if (!catalogResult.reason?.notificationShown) {
      notifyError(
        catalogResult.reason?.message ||
          "Could not load products available to purchase."
      );
    }

    if (cardOrderResult.status === "fulfilled") {
      setCardOrders(cardOrderResult.value.data || []);
    }
  };

  useEffect(() => {
    if (!token) {
      navigate("/signin", {
        replace: true,
        state: { from: { pathname: "/dashboard" } },
      });
      return undefined;
    }
    if (session?.user?.role === "superadmin") {
      navigate("/dashboard/superadmin", { replace: true });
      return undefined;
    }
    let cancelled = false;
    setLoading(true);
    loadWorkspaceData().finally(() => {
      if (!cancelled) setLoading(false);
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, session?.user?.role, navigate]);

  useEffect(() => {
    if (activeTab !== "shipping" || !token || shippingLoaded) return undefined;
    let cancelled = false;
    setShippingLoading(true);
    apiRequest("/users/shipping-address", { token })
      .then((result) => {
        if (!cancelled) {
          setShipping({ ...emptyShipping, ...(result.data || {}) });
          setShippingLoaded(true);
        }
      })
      .catch((requestError) => {
        if (!cancelled && !requestError.notificationShown) {
          notifyError(
            requestError.message || "Could not load shipping details."
          );
        }
      })
      .finally(() => {
        if (!cancelled) setShippingLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeTab, token, shippingLoaded]);

  const handleManualRefresh = async () => {
    setRefreshing(true);
    try {
      await loadWorkspaceData();
      notifySuccess("Workspace refreshed.");
    } finally {
      setRefreshing(false);
    }
  };

  async function saveShipping(event) {
    event.preventDefault();
    setShippingSaving(true);
    try {
      const result = await apiRequest("/users/shipping-address", {
        method: "PUT",
        token,
        body: shipping,
      });
      setShipping({ ...emptyShipping, ...result.data });
      setShippingLoaded(true);
      notifySuccess(result.message || "Shipping details saved.");
    } catch (requestError) {
      if (!requestError.notificationShown) {
        notifyError(
          requestError.message || "Could not save shipping details."
        );
      }
    } finally {
      setShippingSaving(false);
    }
  }

  const ownedSlugs = useMemo(
    () => new Set(products.map((product) => product.slug)),
    [products]
  );

  const purchasableOffers = useMemo(
    () =>
      catalog.flatMap((product) =>
        (product.plans || [])
          .filter(
            (plan) =>
              product.isActive &&
              plan.isActive &&
              plan.billingType === "recurring" &&
              plan.billingInterval === "monthly" &&
              plan.recurringPrice === 99 &&
              !ownedSlugs.has(product.slug)
          )
          .map((plan) => ({ ...product, selectedPlan: plan }))
      ),
    [catalog, ownedSlugs]
  );

  const totalCardSpend = useMemo(
    () =>
      cardOrders.reduce((sum, card) => sum + (Number(card.amount) || 0), 0),
    [cardOrders]
  );

  function startPurchase(offer) {
    const plan = offer.selectedPlan;
    navigate(
      `/payment?product=${encodeURIComponent(offer.slug)}&plan=${encodeURIComponent(plan._id)}`
    );
  }

  const greetingLabel = `${getGreetingPrefix()}, ${firstName}`;
  const greetingSubtitle = `${products.length} active ${
    products.length === 1 ? "workspace" : "workspaces"
  } · ${cardOrders.length} card ${cardOrders.length === 1 ? "order" : "orders"}`;

  if (loading) {
    return (
      <>
        <SEO
          title="Master Dashboard | Blinq"
          description="Manage your Blinq packages, purchased cards, and shipping details."
          path="/dashboard"
          robots="noindex, nofollow"
        />
        <div className="bq-shell flex min-h-screen items-center justify-center p-6">
          <div className="bq-bento px-8 py-10">
            <Loader label="Loading your Blinq workspace" />
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <SEO
        title="Master Dashboard | Blinq"
        description="Manage your Blinq packages, purchased cards, and shipping details."
        path="/dashboard"
        robots="noindex, nofollow"
      />

      <DashboardShell
        brandName="Blinq"
        brandTagline="Master Hub"
        navGroups={masterNavGroups}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        searchPlaceholder="Search packages, orders, or settings…"
        topStats={[
          {
            label: "Packages",
            value: String(products.length),
            icon: Layers,
            tone: "mint",
          },
          {
            label: "Cards",
            value: String(cardOrders.length),
            icon: CreditCard,
            tone: "butter",
          },
          {
            label: "Available",
            value: String(purchasableOffers.length),
            icon: Sparkles,
            tone: "sky",
          },
        ]}
        user={{
          name: session?.user?.name || "Your account",
          email: session?.user?.email || "",
          profilePhoto: session?.user?.profilePhoto,
          role: "Blinq Member",
        }}
        profileMenuItems={[
          {
            label: "Overview",
            icon: Home,
            onClick: () => setActiveTab("overview"),
          },
          {
            label: "My Packages",
            icon: Layers,
            onClick: () => setActiveTab("packages"),
            arrow: true,
          },
          {
            label: "Shipping Details",
            icon: Truck,
            onClick: () => setActiveTab("shipping"),
          },
          {
            label: "Profile & Settings",
            icon: User,
            onClick: () => setActiveTab("profile"),
          },
        ]}
        backToStoreTo="/products"
        backToStoreLabel="Browse Store"
        onSignOut={() => {
          void signOut({ redirectToHome: true });
          navigate("/", { replace: true });
        }}
      >
        {/* ======================== OVERVIEW HUB ======================== */}
        {activeTab === "overview" && (
          <section className="flex flex-col gap-6">
            {/* Top Signature Greeting Bar */}
            <GreetingBar
              greetingTitle={greetingLabel}
              greetingSubtitle={greetingSubtitle}
              statusTitle={
                products.length
                  ? `${products.length} active ${
                      products.length === 1 ? "package" : "packages"
                    } ready`
                  : "Pick your first Blinq package"
              }
              statusSubtitle={
                products.length
                  ? "Click to view and manage your workspaces"
                  : "Start with a digital card, review card, or safety tag"
              }
              statusTone={products.length ? "mint" : "butter"}
              statusIcon={products.length ? CheckCircle2 : Sparkles}
              onStatusClick={() =>
                setActiveTab(products.length ? "packages" : "explore")
              }
            />

            {/* Hero Command Showcase: 2×2 KPI Bento + Quick Actions + 3D Blinq Studio */}
            <div className="grid grid-cols-1 items-stretch gap-5 xl:grid-cols-12">
              <div className="flex flex-col gap-5 xl:col-span-7">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <SummaryStatCard
                    icon={Layers}
                    label="Active workspaces"
                    value={String(products.length)}
                    meta={
                      products.length
                        ? "Live & ready to manage"
                        : "Add your first package"
                    }
                    tone="mint"
                  />
                  <SummaryStatCard
                    icon={CreditCard}
                    label="Purchased cards"
                    value={String(cardOrders.length)}
                    meta="Physical NFC & QR orders"
                    tone="butter"
                  />
                  <SummaryStatCard
                    icon={Sparkles}
                    label="Explore plans"
                    value={String(purchasableOffers.length)}
                    meta="₹99 / month workspaces"
                    tone="sky"
                  />
                  <SummaryStatCard
                    icon={Wallet}
                    label="Card spend"
                    value={formatINR(totalCardSpend)}
                    meta="Total confirmed orders"
                    tone="violet"
                  />
                </div>

                {/* Quick Actions Bar */}
                <article className="bq-bento flex flex-1 flex-col justify-between gap-4 p-5">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#7a7364]">
                        Quick actions
                      </span>
                      <h2 className="mt-0.5 text-[16.5px] font-bold text-[#1e1d1a]">
                        Shortcuts for your account
                      </h2>
                    </div>
                    <SecondaryButton
                      onClick={handleManualRefresh}
                      disabled={refreshing}
                    >
                      <RefreshCw
                        size={14}
                        className={refreshing ? "animate-spin" : ""}
                      />
                      {refreshing ? "Refreshing" : "Refresh"}
                    </SecondaryButton>
                  </div>

                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <button
                      type="button"
                      onClick={() => setActiveTab("profile")}
                      className="flex flex-col items-start gap-2 rounded-2xl border border-[#ece4d2] bg-[#fffdf8]/90 p-3.5 text-left text-[#1e1d1a] transition hover:-translate-y-0.5 hover:border-[#eab308] hover:shadow-xs"
                    >
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#fef0b8] text-[#92400e]">
                        <User size={17} />
                      </span>
                      <span className="text-[12.5px] font-bold">My Profile</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveTab("shipping")}
                      className="flex flex-col items-start gap-2 rounded-2xl border border-[#ece4d2] bg-[#fffdf8]/90 p-3.5 text-left text-[#1e1d1a] transition hover:-translate-y-0.5 hover:border-[#10b981] hover:shadow-xs"
                    >
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#dff5e8] text-[#059669]">
                        <Truck size={17} />
                      </span>
                      <span className="text-[12.5px] font-bold">
                        Shipping
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveTab("explore")}
                      className="flex flex-col items-start gap-2 rounded-2xl border border-[#ece4d2] bg-[#fffdf8]/90 p-3.5 text-left text-[#1e1d1a] transition hover:-translate-y-0.5 hover:border-[#3b82f6] hover:shadow-xs"
                    >
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#dbeafe] text-[#1d4ed8]">
                        <Plus size={17} />
                      </span>
                      <span className="text-[12.5px] font-bold">
                        Add Plan
                      </span>
                    </button>

                    <Link
                      to="/products"
                      className="flex flex-col items-start gap-2 rounded-2xl border border-[#ece4d2] bg-[#fffdf8]/90 p-3.5 text-[#1e1d1a] no-underline transition hover:-translate-y-0.5 hover:border-[#7c3aed] hover:shadow-xs"
                    >
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f2edfe] text-[#7c3aed]">
                        <ShoppingBag size={17} />
                      </span>
                      <span className="text-[12.5px] font-bold">Store</span>
                    </Link>
                  </div>
                </article>
              </div>

              {/* Right Isometric Blinq Studio Showcase */}
              <article className="bq-bento relative flex flex-col justify-between overflow-hidden p-5 xl:col-span-5">
                <div className="relative z-10 flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#7a7364]">
                      Your smart studio
                    </span>
                    <h2 className="mt-0.5 text-[18px] font-bold text-[#1e1d1a]">
                      Tap. Scan. Connect.
                    </h2>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ccebd9] bg-[#e6f8ef] px-3 py-1 text-[11px] font-bold text-[#047857]">
                    <span className="relative h-2 w-2 rounded-full bg-[#10b981] bq-pulse-dot text-[#10b981]" />
                    Synced
                  </span>
                </div>

                <div className="relative my-2 flex flex-1 items-center justify-center">
                  <img
                    src={blinqStudioImg}
                    alt="Blinq NFC cards, safety tags, and review standees"
                    className="bq-isometric-blend max-h-[250px] w-full object-contain"
                  />
                </div>

                <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-t border-[#ece4d2] pt-3.5">
                  <span className="text-[12px] font-medium text-[#6f6a5f]">
                    All your cards, tags & review hubs in one place
                  </span>
                  <Link
                    to="/products"
                    className="inline-flex items-center gap-1 text-[12.5px] font-bold text-[#1e1d1a] no-underline transition hover:text-[#b45309]"
                  >
                    Shop gear <ExternalLink size={13} />
                  </Link>
                </div>
              </article>
            </div>

            {/* My Packages Section */}
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#7a7364]">
                    Your workspaces
                  </span>
                  <h2 className="mt-0.5 text-[22px] font-bold tracking-tight text-[#1e1d1a]">
                    My packages
                  </h2>
                </div>
                <StatusPill tone="mint">
                  {products.length} {products.length === 1 ? "package" : "packages"}
                </StatusPill>
              </div>

              {products.length ? (
                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  {products.map((product) => (
                    <PackageCard
                      key={product.slug}
                      product={product}
                      single={products.length === 1}
                    />
                  ))}
                </div>
              ) : (
                <article className="bq-bento flex flex-col items-center gap-3 px-6 py-12 text-center">
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#fef0b8] text-[#92400e]">
                    <Layers size={26} />
                  </span>
                  <h3 className="text-[18px] font-bold text-[#1e1d1a]">
                    No active packages yet
                  </h3>
                  <p className="max-w-md text-[13.5px] text-[#6f6a5f]">
                    Choose a ₹99/month package below to launch your first Blinq digital card, review hub, or safety tag.
                  </p>
                  <PrimaryButton onClick={() => setActiveTab("explore")}>
                    <Sparkles size={15} /> Explore packages
                  </PrimaryButton>
                </article>
              )}
            </div>

            {/* Purchased Physical Cards */}
            {cardOrders.length > 0 && (
              <div className="flex flex-col gap-4">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#7a7364]">
                      Physical cards & tags
                    </span>
                    <h2 className="mt-0.5 text-[22px] font-bold tracking-tight text-[#1e1d1a]">
                      Purchased cards
                    </h2>
                  </div>
                  <StatusPill tone="butter">
                    {cardOrders.length}{" "}
                    {cardOrders.length === 1 ? "order" : "orders"}
                  </StatusPill>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {cardOrders.map((card) => (
                    <CardOrderTile key={card.id} card={card} />
                  ))}
                </div>
              </div>
            )}

            {/* Explore More Plans */}
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#7a7364]">
                    Blinq plans
                  </span>
                  <h2 className="mt-0.5 text-[22px] font-bold tracking-tight text-[#1e1d1a]">
                    Explore packages
                  </h2>
                </div>
                {purchasableOffers.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setActiveTab("explore")}
                    className="inline-flex items-center gap-1 rounded-full border border-[#e3dac6] bg-[#fffdf8] px-3.5 py-1.5 text-[12px] font-bold text-[#1e1d1a] transition hover:border-[#eab308]"
                  >
                    View all <ArrowRight size={13} />
                  </button>
                )}
              </div>

              {purchasableOffers.length ? (
                <>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { id: "all", label: "All plans" },
                      { id: "profiles", label: "Digital Profiles" },
                      { id: "safety", label: "Safety Tags" },
                      { id: "reviews", label: "Reviews" },
                    ].map((cat) => {
                      const active = exploreFilter === cat.id;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setExploreFilter(cat.id)}
                          className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-[12px] font-bold transition ${
                            active
                              ? "border-[#1e1d1a] bg-[#1e1d1a] text-[#fffdf8]"
                              : "border-[#e3dac6] bg-[#fffdf8] text-[#5f5a4f] hover:border-[#eab308] hover:text-[#1e1d1a]"
                          }`}
                        >
                          {cat.label}
                        </button>
                      );
                    })}
                  </div>
                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
                    {purchasableOffers
                      .filter(
                        (offer) =>
                          exploreFilter === "all" ||
                          getOfferGroup(offer.slug) === exploreFilter
                      )
                      .map((offer) => (
                        <ExplorePlanCard
                          key={`${offer.slug}-${offer.selectedPlan._id}`}
                          offer={offer}
                          onChoose={startPurchase}
                        />
                      ))}
                  </div>
                </>
              ) : (
                <article className="bq-bento px-6 py-10 text-center text-[13.5px] font-medium text-[#6f6a5f]">
                  {products.length
                    ? "You already own all available ₹99/month packages 🎉"
                    : "No ₹99 monthly packages are available right now."}
                </article>
              )}
            </div>
          </section>
        )}

        {/* ======================== MY PACKAGES TAB ======================== */}
        {activeTab === "packages" && (
          <section className="flex flex-col gap-5">
            <PageHeader
              breadcrumbs={["Workspace", "My Packages"]}
              title="My Packages"
              actions={
                <PrimaryButton onClick={() => setActiveTab("explore")}>
                  <Plus size={15} /> Add package
                </PrimaryButton>
              }
            />
            {products.length ? (
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                {products.map((product) => (
                  <PackageCard
                    key={product.slug}
                    product={product}
                    single={products.length === 1}
                  />
                ))}
              </div>
            ) : (
              <article className="bq-bento flex flex-col items-center gap-3 px-6 py-16 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#fef0b8] text-[#92400e]">
                  <Layers size={26} />
                </span>
                <h3 className="text-[18px] font-bold text-[#1e1d1a]">
                  No active packages yet
                </h3>
                <p className="max-w-md text-[13.5px] text-[#6f6a5f]">
                  Purchase a package to unlock its dedicated studio dashboard.
                </p>
                <PrimaryButton onClick={() => setActiveTab("explore")}>
                  Explore plans
                </PrimaryButton>
              </article>
            )}
          </section>
        )}

        {/* ======================== PURCHASED CARDS TAB ======================== */}
        {activeTab === "orders" && (
          <section className="flex flex-col gap-5">
            <PageHeader
              breadcrumbs={["Workspace", "Purchased Cards"]}
              title="Purchased Cards"
              actions={
                <Link to="/products" className="no-underline">
                  <PrimaryButton>
                    <ShoppingBag size={15} /> Order more cards
                  </PrimaryButton>
                </Link>
              }
            />
            {cardOrders.length ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {cardOrders.map((card) => (
                  <CardOrderTile key={card.id} card={card} />
                ))}
              </div>
            ) : (
              <article className="bq-bento flex flex-col items-center gap-3 px-6 py-16 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#fef0b8] text-[#92400e]">
                  <CreditCard size={26} />
                </span>
                <h3 className="text-[18px] font-bold text-[#1e1d1a]">
                  No card orders yet
                </h3>
                <p className="max-w-md text-[13.5px] text-[#6f6a5f]">
                  Your physical NFC business cards, QR safety tags, and review standees will appear here.
                </p>
                <Link to="/products" className="no-underline">
                  <PrimaryButton>
                    <ShoppingBag size={15} /> Browse Blinq store
                  </PrimaryButton>
                </Link>
              </article>
            )}
          </section>
        )}

        {/* ======================== EXPLORE PLANS TAB ======================== */}
        {activeTab === "explore" && (
          <section className="flex flex-col gap-5">
            <PageHeader
              breadcrumbs={["Workspace", "Explore Plans"]}
              title="Explore Plans"
              actions={
                <StatusPill tone="butter">
                  {purchasableOffers.length} available
                </StatusPill>
              }
            />
            {purchasableOffers.length ? (
              <>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { id: "all", label: "All plans" },
                    { id: "profiles", label: "Digital Profiles" },
                    { id: "safety", label: "Safety Tags" },
                    { id: "reviews", label: "Reviews" },
                  ].map((cat) => {
                    const active = exploreFilter === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setExploreFilter(cat.id)}
                        className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-[12px] font-bold transition ${
                          active
                            ? "border-[#1e1d1a] bg-[#1e1d1a] text-[#fffdf8]"
                            : "border-[#e3dac6] bg-[#fffdf8] text-[#5f5a4f] hover:border-[#eab308] hover:text-[#1e1d1a]"
                        }`}
                      >
                        {cat.label}
                      </button>
                    );
                  })}
                </div>
                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
                  {purchasableOffers
                    .filter(
                      (offer) =>
                        exploreFilter === "all" ||
                        getOfferGroup(offer.slug) === exploreFilter
                    )
                    .map((offer) => (
                      <ExplorePlanCard
                        key={`${offer.slug}-${offer.selectedPlan._id}`}
                        offer={offer}
                        onChoose={startPurchase}
                      />
                    ))}
                </div>
              </>
            ) : (
              <article className="bq-bento flex flex-col items-center gap-3 px-6 py-16 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#dff5e8] text-[#059669]">
                  <CheckCircle2 size={26} />
                </span>
                <h3 className="text-[18px] font-bold text-[#1e1d1a]">
                  {products.length
                    ? "You have all available packages!"
                    : "No ₹99 monthly packages right now"}
                </h3>
                <p className="max-w-md text-[13.5px] text-[#6f6a5f]">
                  Visit the store to explore physical NFC cards, standees, and custom tags.
                </p>
              </article>
            )}
          </section>
        )}

        {/* ======================== SHIPPING DETAILS TAB ======================== */}
        {activeTab === "shipping" && (
          <section className="flex flex-col gap-5">
            <PageHeader
              breadcrumbs={["Workspace", "Shipping Details"]}
              title="Shipping Details"
              actions={
                <StatusPill tone="mint">Used for card deliveries</StatusPill>
              }
            />

            <article className="bq-bento relative z-20 flex flex-col gap-5 overflow-visible p-6">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#dff5e8] text-[#059669]">
                  <Truck size={18} />
                </span>
                <div>
                  <h2 className="text-[17px] font-bold text-[#1e1d1a]">
                    Delivery address
                  </h2>
                  <p className="text-[12.5px] text-[#6f6a5f]">
                    Save the recipient and address used for your Blinq card & tag orders.
                  </p>
                </div>
              </div>

              {shippingLoading ? (
                <div className="py-10">
                  <Loader variant="compact" label="Loading saved address" />
                </div>
              ) : (
                <form
                  onSubmit={saveShipping}
                  className="grid grid-cols-1 gap-4 md:grid-cols-2"
                >
                  <label className={labelClass}>
                    <span>
                      Recipient name <span className="text-[#b45309]">*</span>
                    </span>
                    <input
                      autoComplete="shipping name"
                      required
                      maxLength={100}
                      value={shipping.fullName}
                      onChange={(event) =>
                        setShipping({
                          ...shipping,
                          fullName: event.target.value,
                        })
                      }
                      className={inputClass}
                    />
                  </label>

                  <label className={labelClass}>
                    <span>
                      Mobile number <span className="text-[#b45309]">*</span>
                    </span>
                    <PhoneNumberInput
                      value={shipping.phone}
                      countryCode={shipping.phoneCountryCode}
                      onValueChange={(phone) =>
                        setShipping((current) => ({ ...current, phone }))
                      }
                      onCountryCodeChange={(phoneCountryCode) =>
                        setShipping((current) => ({
                          ...current,
                          phoneCountryCode,
                        }))
                      }
                      autoComplete="shipping tel-national"
                      required
                    />
                  </label>

                  <label className={`${labelClass} md:col-span-2`}>
                    <span>
                      Email address{" "}
                      <span className="font-normal text-[#7a7364]">
                        (optional)
                      </span>
                    </span>
                    <input
                      type="email"
                      autoComplete="shipping email"
                      maxLength={254}
                      value={shipping.email}
                      onChange={(event) =>
                        setShipping({ ...shipping, email: event.target.value })
                      }
                      className={inputClass}
                    />
                  </label>

                  <label className={`${labelClass} md:col-span-2`}>
                    <span>
                      Address line 1 <span className="text-[#b45309]">*</span>
                    </span>
                    <input
                      autoComplete="shipping address-line1"
                      required
                      maxLength={200}
                      value={shipping.addressLine1}
                      onChange={(event) =>
                        setShipping({
                          ...shipping,
                          addressLine1: event.target.value,
                        })
                      }
                      className={inputClass}
                    />
                  </label>

                  <label className={`${labelClass} md:col-span-2`}>
                    <span>Address line 2</span>
                    <input
                      autoComplete="shipping address-line2"
                      maxLength={200}
                      value={shipping.addressLine2}
                      onChange={(event) =>
                        setShipping({
                          ...shipping,
                          addressLine2: event.target.value,
                        })
                      }
                      className={inputClass}
                    />
                  </label>

                  <label className={labelClass}>
                    <span>
                      City <span className="text-[#b45309]">*</span>
                    </span>
                    <input
                      autoComplete="shipping address-level2"
                      required
                      maxLength={100}
                      value={shipping.city}
                      onChange={(event) =>
                        setShipping({ ...shipping, city: event.target.value })
                      }
                      className={inputClass}
                    />
                  </label>

                  <label className={labelClass}>
                    <span>
                      State <span className="text-[#b45309]">*</span>
                    </span>
                    <input
                      autoComplete="shipping address-level1"
                      required
                      maxLength={100}
                      value={shipping.state}
                      onChange={(event) =>
                        setShipping({ ...shipping, state: event.target.value })
                      }
                      className={inputClass}
                    />
                  </label>

                  <label className={labelClass}>
                    <span>
                      Postal code <span className="text-[#b45309]">*</span>
                    </span>
                    <input
                      autoComplete="shipping postal-code"
                      required
                      maxLength={20}
                      value={shipping.postalCode}
                      onChange={(event) =>
                        setShipping({
                          ...shipping,
                          postalCode: event.target.value,
                        })
                      }
                      className={inputClass}
                    />
                  </label>

                  <label className={labelClass}>
                    <span>
                      Country <span className="text-[#b45309]">*</span>
                    </span>
                    <input
                      autoComplete="shipping country-name"
                      required
                      maxLength={100}
                      value={shipping.country}
                      onChange={(event) =>
                        setShipping({
                          ...shipping,
                          country: event.target.value,
                        })
                      }
                      className={inputClass}
                    />
                  </label>

                  <div className="flex justify-end border-t border-[#ece4d2] pt-4 md:col-span-2">
                    <PrimaryButton type="submit" disabled={shippingSaving}>
                      {shippingSaving ? (
                        <Loader variant="button" label="Saving…" />
                      ) : (
                        <>
                          <Check size={16} /> Save shipping details
                        </>
                      )}
                    </PrimaryButton>
                  </div>
                </form>
              )}
            </article>
          </section>
        )}

        {/* ======================== MY PROFILE & SETTINGS TAB ======================== */}
        {activeTab === "profile" && <ProfilePanel showTwoFactor />}
      </DashboardShell>
    </>
  );
}
