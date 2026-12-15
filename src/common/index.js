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
export const ForgotPassword = lazy(() => import("../pages/Auth/ForgotPassword.jsx"));
export const ResetPassword = lazy(() => import("../pages/Auth/ResetPassword.jsx"));
export const MasterDashboard = lazy(() => import("../pages/Auth/MasterDashboard.jsx"));
export const AccountProfile = lazy(() => import("../pages/Auth/AccountProfile.jsx"));

/* Payment */
export const PaymentPage = lazy(() => import("../pages/Payment/PaymentPage.jsx"));

/* Products */
export const Products = lazy(() => import("../pages/Products/Products.jsx"));
export const ProductDetail = lazy(() => import("../pages/Products/ProductDetail.jsx"));
export const CartPage = lazy(() => import("../pages/Products/CartPage.jsx"));

/* Blog */
export const Blogs = lazy(() => import("../pages/Blogs/Blogs.jsx"));
export const BlogDetail = lazy(() => import("../pages/Blogs/BlogDetail.jsx"));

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

export const BusinessIdentity = lazy(() => import("../pages/BusinessIdentity/BusinessIdentity.jsx"));
export const SalonOwner = lazy(() => import("../pages/BusinessIdentity/SalonOwner.jsx"));
export const Jewellers = lazy(() => import("../pages/BusinessIdentity/Jewellers.jsx"));
export const Contractors = lazy(() => import("../pages/BusinessIdentity/Contractors.jsx"));
export const GymTrainers = lazy(() => import("../pages/BusinessIdentity/GymTrainers.jsx"));
export const PestControl = lazy(() => import("../pages/BusinessIdentity/PestControl.jsx"));
export const DJs = lazy(() => import("../pages/BusinessIdentity/DJs.jsx"));
export const WeddingPlanners = lazy(() => import("../pages/BusinessIdentity/WeddingPlanners.jsx"));
export const TravelAgents = lazy(() => import("../pages/BusinessIdentity/TravelAgents.jsx"));
export const TiffinServices = lazy(() => import("../pages/BusinessIdentity/TiffinServices.jsx"));
export const Caterers = lazy(() => import("../pages/BusinessIdentity/Caterers.jsx"));
export const Electricians = lazy(() => import("../pages/BusinessIdentity/Electricians.jsx"));
export const Plumbers = lazy(() => import("../pages/BusinessIdentity/Plumbers.jsx"));
export const FashionDesigners = lazy(() => import("../pages/BusinessIdentity/FashionDesigners.jsx"));
export const ProfessionalProfile = lazy(() => import("../pages/ProfessionalProfile/ProfessionalProfile.jsx"));
export const Lawyers = lazy(() => import("../pages/ProfessionalProfile/Lawyers.jsx"));
export const Physiotherapists = lazy(() => import("../pages/ProfessionalProfile/Physiotherapists.jsx"));
export const MakeupArtists = lazy(() => import("../pages/ProfessionalProfile/MakeupArtists.jsx"));
export const Pandits = lazy(() => import("../pages/ProfessionalProfile/Pandits.jsx"));
export const Photographers = lazy(() => import("../pages/ProfessionalProfile/Photographers.jsx"));
export const LICAgents = lazy(() => import("../pages/ProfessionalProfile/LICAgents.jsx"));
export const InteriorDesigners = lazy(() => import("../pages/ProfessionalProfile/InteriorDesigners.jsx"));
export const Dentists = lazy(() => import("../pages/ProfessionalProfile/Dentists.jsx"));
export const Engineers = lazy(() => import("../pages/ProfessionalProfile/Engineers.jsx"));
export const Architects = lazy(() => import("../pages/ProfessionalProfile/Architects.jsx"));
export const FinancialAdvisors = lazy(() => import("../pages/ProfessionalProfile/FinancialAdvisors.jsx"));
export const InsuranceAgents = lazy(() => import("../pages/ProfessionalProfile/InsuranceAgents.jsx"));
export const Astrologers = lazy(() => import("../pages/ProfessionalProfile/Astrologers.jsx"));
export const GraphicDesigners = lazy(() => import("../pages/ProfessionalProfile/GraphicDesigners.jsx"));

export const CreatorIdentity = lazy(() => import("../pages/CreatorIdentity/CreatorIdentity.jsx"));
export const LinktreeAlternative = lazy(() => import("../pages/CreatorIdentity/LinktreeAlternative.jsx"));
export const PoplAlternative = lazy(() => import("../pages/CreatorIdentity/PoplAlternative.jsx"));
export const HiHelloAlternative = lazy(() => import("../pages/CreatorIdentity/HiHelloAlternative.jsx"));
export const TapMoAlternative = lazy(() => import("../pages/CreatorIdentity/TapMoAlternative.jsx"));
export const TapOnnAlternative = lazy(() => import("../pages/CreatorIdentity/TapOnnAlternative.jsx"));

export const PetProfile = lazy(() => import("../pages/SafetyTagsProfile/PetProfile.jsx"));
export const FamilyProfile = lazy(() => import("../pages/SafetyTagsProfile/FamilyProfile.jsx"));
export const TravelProfile = lazy(() => import("../pages/SafetyTagsProfile/TravelProfile.jsx"));

export const Collections = lazy(() => import("../pages/Collections/Collections.jsx"));
export const NFCCard = lazy(() => import("../pages/Collections/NFCCard.jsx"));

export const WhatsAppBusinessCard = lazy(() => import("../pages/NFCCard/WhatsAppBusinessCard.jsx"));
export const DigitalBusinessCard = lazy(() => import("../pages/NFCCard/DigitalBusinessCard.jsx"));

/* Common UI */
export { default as ScrollToTopButton } from "../components/common/ScrollToTopButton.jsx";
export { default as Loader } from "../components/common/Loader.jsx"
export { default as RichTextContent } from "../components/common/RichTextContent.jsx";


