import { lazy } from "react";

/* Layout */
export { default as Header } from "../components/layout/Header.jsx";
export { default as Footer } from "../components/layout/Footer.jsx";

/* Providers */
export { AuthProvider } from "../auth/AuthContext.jsx";
export { CartProvider } from "../cart/CartContext.jsx";
export { default as NotificationProvider } from "../components/NotificationProvider.jsx";

/* Home */
export const Home = lazy(() => import("../pages/Home/Home.jsx"));

/* Authentication */
export const SignIn = lazy(() => import("../pages/Auth/SignIn.jsx"));
export const SignUp = lazy(() => import("../pages/Auth/SignUp.jsx"));
export const MasterDashboard = lazy(() => import("../pages/Auth/MasterDashboard.jsx"));
export const AccountProfile = lazy(() => import("../pages/Auth/AccountProfile.jsx"));

/* Payment */
export const PaymentPage = lazy(() => import("../pages/Payment/PaymentPage.jsx"));

/* Products */
export const Products = lazy(() => import("../pages/Products/Products.jsx"));
export const ProductDetail = lazy(() => import("../pages/Products/ProductDetail.jsx"));
export const CartPage = lazy(() => import("../pages/Products/CartPage.jsx"));

/* Vehicle */
export const VehicleProfile = lazy(() => import("../pages/SafetyTags/VehicleProfile.jsx"));
export const CarSamparkTag = lazy(() => import("../pages/SafetyTags/CarSamparkTag.jsx"));

/* Dashboards */
export const GoogleReviewDashboard = lazy(() => import("../pages/dashboards/google-review/GoogleReviewDashboard.jsx"));
export const SocialMediaDashboard = lazy(() => import("../pages/dashboards/social-media/SocialMediaDashboard.jsx"));
export const CreatorDashboard = lazy(() => import("../pages/dashboards/creator/CreatorDashboard.jsx"));
export const ProfessionalDashboard = lazy(() => import("../pages/dashboards/professional/ProfessionalDashboard.jsx"));
export const BusinessDashboard = lazy(() => import("../pages/dashboards/business/BusinessDashboard.jsx"));

export const FamilySafetyDashboard = lazy(() => import("../pages/dashboards/safety-tags/family/FamilySafetyDashboard.jsx"));
export const PetSafetyDashboard = lazy(() => import("../pages/dashboards/safety-tags/pet/PetSafetyDashboard.jsx"));
export const VehicleSafetyDashboard = lazy(() => import("../pages/dashboards/safety-tags/vehicle/VehicleSafetyDashboard.jsx"));
export const LuggageSafetyDashboard = lazy(() => import("../pages/dashboards/safety-tags/luggage/LuggageSafetyDashboard.jsx"));
export const SuperAdminDashboard = lazy(() => import("../pages/dashboards/superadmin/SuperAdminDashboard.jsx"));

/* Public Profiles */
export const SocialMediaPublicProfile = lazy(() => import("../pages/public-profiles/social-media/SocialPublicProfile.jsx"));
export const FamilySafetyPublicProfile = lazy(() => import("../pages/public-profiles/safety-tags/family/FamilySafetyPublicProfile.jsx"));
export const PetSafetyPublicProfile = lazy(() => import("../pages/public-profiles/safety-tags/pet/PetSafetyPublicProfile.jsx"));
export const VehicleSafetyPublicProfile = lazy(() => import("../pages/public-profiles/safety-tags/vehicle/VehicleSafetyPublicProfile.jsx"));
export const LuggageSafetyPublicProfile = lazy(() => import("../pages/public-profiles/safety-tags/luggage/LuggageSafetyPublicProfile.jsx"));

export const GoogleReviewPublicProfile = lazy(() => import("../pages/public-profiles/google-review/PublicFeedbackPage.jsx"));
export const GoogleReviewThankYou = lazy(() => import("../pages/public-profiles/google-review/ThankYouPage.jsx"));
export const PublicProfileEntry = lazy(() => import("../pages/public-profiles/PublicProfileEntry.jsx"));
export const ProfessionalPublicProfile = lazy(() => import("../pages/public-profiles/professional/ProfessionalPublicProfile.jsx"));
export const BusinessPublicProfile = lazy(() => import("../pages/public-profiles/business/BusinessPublicProfile.jsx"));

/* Common UI */
export { default as ScrollToTopButton } from "../components/common/ScrollToTopButton.jsx";
export { default as Loader } from "../components/common/Loader.jsx"

