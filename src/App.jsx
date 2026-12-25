
import { useEffect, Suspense, lazy } from "react";
import {
  Routes,
  Route,
  useLocation,
  Navigate,
  useNavigate
} from "react-router-dom";

import {
  // Providers
  AuthProvider,
  CartProvider,
  NotificationProvider,

  // Layout
  Header,
  Footer,

  // Home
  Home,

  // Authentication
  SignIn,
  SignUp,
  ForgotPassword,
  ResetPassword,
  MasterDashboard,
  AccountProfile,

  // Payment
  PaymentPage,

  // Products
  Products,
  ProductDetail,
  CartPage,
  Blogs,
  BlogDetail,

  // Vehicle
  VehicleProfile,
  CarSamparkTag,

  // Dashboards
  GoogleReviewDashboard,
  SocialMediaDashboard,
  CreatorDashboard,
  ProfessionalDashboard,
  BusinessDashboard,
  FamilySafetyDashboard,
  PetSafetyDashboard,
  VehicleSafetyDashboard,
  LuggageSafetyDashboard,
  SuperAdminDashboard,

  // Public Profiles
  SocialMediaPublicProfile,
  FamilySafetyPublicProfile,
  PetSafetyPublicProfile,
  VehicleSafetyPublicProfile,
  LuggageSafetyPublicProfile,
  GoogleReviewPublicProfile,
  GoogleReviewThankYou,
  PublicProfileEntry,
  ProfessionalPublicProfile,
  BusinessPublicProfile,

  ScrollToTopButton,

  Loader,

  BusinessIdentity,
  SalonOwner,
  Jewellers,
  Contractors,
  GymTrainers,
  PestControl,
  FashionDesigners,
  DJs,
  WeddingPlanners,
  TravelAgents,
  TiffinServices,
  Caterers,
  Electricians,
  Plumbers,
  ProfessionalProfile,
  Lawyers,
  Physiotherapists,
  MakeupArtists,
  Pandits,
  Photographers,
  LICAgents,
  InteriorDesigners,
  Dentists,
  Engineers,
  Architects,
  FinancialAdvisors,
  InsuranceAgents,
  Astrologers,
  GraphicDesigners,
  CreatorIdentity,
  LinktreeAlternative,
  PetProfile,
  FamilyProfile,
  TravelProfile,
  Collections,
  NFCCard,
  PoplAlternative,
  HiHelloAlternative,
  TapMoAlternative,
  TapOnnAlternative,
  WhatsAppBusinessCard,
  DigitalBusinessCard,


} from "./common";

import Contact from "./pages/Contact/Contact.jsx";
import { ChatProvider } from "./context/ChatContext.jsx";
import SiteActivityTracker from "./components/analytics/SiteActivityTracker.jsx";
import PromoAnnouncementBar from "./components/common/PromoAnnouncementBar.jsx";

const PreviewConcept = lazy(() => import("./pages/PreviewConcept/PreviewConcept.jsx"));
import { useAuth } from "./auth/AuthContext.jsx";
import DashboardRouteGuard from "./components/routing/DashboardRouteGuard.jsx";
import RouteErrorBoundary from "./components/routing/RouteErrorBoundary.jsx";
import RouteErrorPage from "./components/routing/RouteErrorPage.jsx";

function SessionExpiryHandler() {
  const { session, signOut, isSigningOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleExpiredSession = () => {
      if (isSigningOut) return;
      if (!session?.accessToken) return;
      signOut();
      navigate("/error/session-expired", { replace: true, state: { from: { pathname: location.pathname } } });
    };
    const handleRouteError = (event) => {
      if (!location.pathname.startsWith("/dashboard")) return;
      navigate(`/error/${event.detail?.code || "500"}`, { replace: true, state: { from: { pathname: location.pathname } } });
    };
    window.addEventListener("blinq:session-expired", handleExpiredSession);
    window.addEventListener("blinq:route-error", handleRouteError);
    return () => {
      window.removeEventListener("blinq:session-expired", handleExpiredSession);
      window.removeEventListener("blinq:route-error", handleRouteError);
    };
  }, [session?.accessToken, signOut, isSigningOut, navigate, location.pathname]);

  return null;
}

function isPublicProfileRoute(pathname) {
  const path = pathname.replace(/\/+$/, "") || "/";

  if (
    path === "/blogs" ||
    path.startsWith("/blogs/") ||
    path === "/journal" ||
    path.startsWith("/journal/") ||
    path === "/guides" ||
    path.startsWith("/guides/")
  )
    return false;

  // Business Identity pages should show Header and Footer
  if (
    path === "/business-identity" ||
    path.startsWith("/business-identity/") ||
    path === "/professional-profile" ||
    path.startsWith("/professional-profile/") ||
    path === "/creator-identity" ||
    path.startsWith("/creator-identity/") ||
    path === "/pet-profile" ||
    path === "/family-profile" ||
    path === "/travel-profile" ||
    path === "/collections" ||
    path.startsWith("/collections/")

  ) {
    return false;
  }

  // Fixed public profile routes
  if (
    /^\/(social|family|pet|vehicle|luggage|digital|review|profile|safety)\/[^/]+$/.test(path)
  ) {
    return true;
  }

  // Business public profiles: /businessSlug/profileSlug
  if (/^\/[^/]+\/[^/]+$/.test(path)) {
    if (
      path.startsWith("/products/") ||
      path.startsWith("/dashboard/") ||
      path.startsWith("/admin/")
    ) {
      return false;
    }

    return true;
  }

  const reservedRoutes = [
    "/",
    "/signin",
    "/signup",
    "/forgot-password",
    "/payment",
    "/cart",
    "/products",
    "/blogs",
    "/journal",
    "/guides",
    "/contact",
    "/dashboard",
    "/vehicle-profile",
    "/car-sampark-tag",
    "/thank-you",
    "/unauthorized",
    "/error",
    "/admin/orders",
    "/whatsapp-business-card",
    "/create-digital-business-card",
  ];

  if (reservedRoutes.includes(path)) return false;

  if (/^\/[^/]+$/.test(path)) {
    return true;
  }

  return false;
}

function RouteScrollManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const targetId = decodeURIComponent(hash.slice(1));

      requestAnimationFrame(() => {
        document.getElementById(targetId)?.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });
      });

      return;
    }

    window.scrollTo(0, 0);
  }, [pathname, hash]);

  return null;
}


function isFullScreenDashboardRoute(pathname) {
  const path = pathname.replace(/\/+$/, "") || "/";
  return (
    path === "/preview-concept" ||
    path === "/dashboard" ||
    path === "/dashboard/profile" ||
    path === "/dashboard/superadmin" ||
    path === "/dashboard/social-media" ||
    path === "/dashboard/safety-tags/pet" ||
    path === "/dashboard/safety-tags/family" ||
    path === "/dashboard/safety-tags/luggage" ||
    path === "/dashboard/safety-tags/vehicle" ||
    path === "/dashboard/google-review" ||
    path === "/dashboard/creator" ||
    path === "/dashboard/business" ||
    path === "/dashboard/professional"
  );
}

function App() {
  const location = useLocation();
  const isPublicProfile = isPublicProfileRoute(location.pathname);
  const hideSiteChrome = isPublicProfile || isFullScreenDashboardRoute(location.pathname);

  return (
    <>
      <NotificationProvider />

      <CartProvider>
        <AuthProvider>
          <ChatProvider>
            <SiteActivityTracker />

          <RouteScrollManager />

          {!hideSiteChrome && <PromoAnnouncementBar />}
          {!hideSiteChrome && <Header />}

          <SessionExpiryHandler />
          <Suspense fallback={<Loader />}>
            <RouteErrorBoundary resetKey={location.pathname}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/preview-concept" element={<PreviewConcept />} />

              <Route path="/signin" element={<SignIn />} />
              <Route path="/signup" element={<SignUp />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password/:token" element={<ResetPassword />} />
              <Route path="/payment" element={<PaymentPage />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/blogs" element={<Blogs categorySlug="blogs" />} />
              <Route path="/blogs/category/:categorySlug" element={<Blogs />} />
              <Route path="/blogs/:slug" element={<BlogDetail categorySlug="blogs" />} />
              <Route path="/journal" element={<Blogs categorySlug="journal" />} />
              <Route path="/journal/:slug" element={<BlogDetail categorySlug="journal" />} />
              <Route path="/guides" element={<Blogs categorySlug="guides" />} />
              <Route path="/guides/:slug" element={<BlogDetail categorySlug="guides" />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/error" element={<RouteErrorPage code="404" />} />
              <Route path="/error/:code" element={<RouteErrorPage />} />

              {/* Dashboards */}
              <Route path="/dashboard" element={<DashboardRouteGuard />}>
                <Route index element={<MasterDashboard />} />
                <Route path="superadmin" element={<SuperAdminDashboard />} />
                <Route path="profile" element={<AccountProfile />} />
                <Route path="google-review" element={<GoogleReviewDashboard />} />
                <Route path="social-media" element={<SocialMediaDashboard />} />
                <Route path="safety-tags/family" element={<FamilySafetyDashboard />} />
                <Route path="safety-tags/pet" element={<PetSafetyDashboard />} />
                <Route path="safety-tags/vehicle" element={<VehicleSafetyDashboard />} />
                <Route path="safety-tags/luggage" element={<LuggageSafetyDashboard />} />
                <Route path="creator" element={<CreatorDashboard />} />
                <Route path="professional" element={<ProfessionalDashboard />} />
                <Route path="business" element={<BusinessDashboard />} />
                <Route path="*" element={<RouteErrorPage code="404" />} />
              </Route>

              {/* Public Profiles */}
              <Route path="/social/:slug" element={<SocialMediaPublicProfile />} />
              <Route path="/family/:slug" element={<FamilySafetyPublicProfile />} />
              <Route path="/pet/:slug" element={<PetSafetyPublicProfile />} />
              <Route path="/vehicle/:slug" element={<VehicleSafetyPublicProfile />} />
              <Route path="/luggage/:slug" element={<LuggageSafetyPublicProfile />} />
              <Route path="/digital/:slug" element={<ProfessionalPublicProfile />} />
              <Route path="/:businessSlug/:slug" element={<BusinessPublicProfile />} />

              <Route path="/review/:publicCode" element={<GoogleReviewPublicProfile />} />
              <Route path="/profile/:publicCode" element={<SocialMediaPublicProfile />} />
              <Route path="/safety/:publicCode" element={<FamilySafetyPublicProfile />} />
              <Route path="/thank-you" element={<GoogleReviewThankYou />} />

              <Route path="/pet-profile" element={<PetProfile />} />
              <Route path="/family-profile" element={<FamilyProfile />} />
              <Route path="/travel-profile" element={<TravelProfile />} />

              <Route path="/whatsapp-business-card" element={<WhatsAppBusinessCard />} />
              <Route path="/create-digital-business-card" element={<DigitalBusinessCard />} />

              <Route path="/business-identity">
                <Route index element={<BusinessIdentity />} />
                <Route path="salon-owners" element={<SalonOwner />} />
                <Route path="jewellers" element={<Jewellers />} />
                <Route path="contractors" element={<Contractors />} />
                <Route path="gym-trainers" element={<GymTrainers />} />
                <Route path="pest-control" element={<PestControl />} />
                <Route path="fashion-designers" element={<FashionDesigners />} />
                <Route path="djs" element={<DJs />} />
                <Route path="wedding-planners" element={<WeddingPlanners />} />
                <Route path="travel-agents" element={<TravelAgents />} />
                <Route path="tiffin-services" element={<TiffinServices />} />
                <Route path="electricians" element={<Electricians />} />
                <Route path="plumbers" element={<Plumbers />} />
                <Route path="caterers" element={<Caterers />} />
              </Route>

              <Route path="/professional-profile">
                <Route index element={<ProfessionalProfile />} />
                <Route path="lawyers" element={<Lawyers />} />
                <Route path="physiotherapists" element={<Physiotherapists />} />
                <Route path="makeup-artists" element={<MakeupArtists />} />
                <Route path="pandits" element={<Pandits />} />
                <Route path="photographers" element={<Photographers />} />
                <Route path="lic-agents" element={<LICAgents />} />
                <Route path="interior-designers" element={<InteriorDesigners />} />
                <Route path="dentists" element={<Dentists />} />
                <Route path="engineers" element={<Engineers />} />
                <Route path="architects" element={<Architects />} />
                <Route path="financial-advisors" element={<FinancialAdvisors />} />
                <Route path="insurance-agents" element={<InsuranceAgents />} />
                <Route path="astrologers" element={<Astrologers />} />
                <Route path="graphic-designers" element={<GraphicDesigners />} />
              </Route>

              <Route path="/creator-identity">
                <Route index element={<CreatorIdentity />} />
                <Route path="linktree-alternative-for-creators" element={<LinktreeAlternative />} />
                <Route path="popl-alternative-india" element={<PoplAlternative />} />
                <Route path="hihello-alternative-india" element={<HiHelloAlternative />} />
                <Route path="tapmo-alternative-india" element={<TapMoAlternative />} />
                <Route path="tapon-alternative-india" element={<TapOnnAlternative />} />
              </Route>

              <Route path="/collections">
                <Route index element={<Collections />} />
                <Route path="nfc-cards" element={<NFCCard />} />
              </Route>

              {/* Admin */}
              <Route
                path="/admin/orders"
                element={<Navigate to="/dashboard" replace />}
              />

              {/* Vehicle Pages */}
              <Route path="/vehicle-profile" element={<VehicleProfile />} />
              <Route path="/car-sampark-tag" element={<CarSamparkTag />} />


              {/* Products */}
              <Route path="/products" element={<Products />} />
              <Route path="/products/:slug" element={<ProductDetail />} />

              {/* Dynamic Public Profile */}
              <Route path="/:slug" element={<PublicProfileEntry />} />
              <Route path="*" element={<RouteErrorPage code="404" />} />
            </Routes>
            </RouteErrorBoundary>
          </Suspense>

          <ScrollToTopButton />

          {!hideSiteChrome && <Footer />}

          </ChatProvider>
        </AuthProvider>
      </CartProvider>
    </>
  );
}

export default App;
