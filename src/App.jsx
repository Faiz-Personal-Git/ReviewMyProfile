
import { useEffect } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { AuthProvider } from "./auth/AuthContext.jsx";
import { Header, Footer, Home } from "./common";
import SignIn from "./pages/Auth/SignIn.jsx";
import SignUp from "./pages/Auth/SignUp.jsx";
import PaymentPage from "./pages/Payment/PaymentPage.jsx";
import GoogleReviewDashboard from "./pages/GoogleReview/GoogleReviewDashboard.jsx";
import PublicFeedbackPage from "./pages/GoogleReview/PublicFeedbackPage.jsx";
import ThankYouPage from "./pages/GoogleReview/ThankYouPage.jsx";
import AdminOrders from "./pages/Admin/AdminOrders.jsx";
import SocialMediaDashboard from "./pages/GoogleReview/SocialMediaDashboard.jsx";
import SocialPublicProfile from "./pages/GoogleReview/SocialPublicProfile.jsx";
import DashboardEntry from "./pages/Auth/DashboardEntry.jsx";
import SafetyTagDashboard from "./pages/GoogleReview/SafetyTagDashboard.jsx";
import SafetyPublicPage from "./pages/GoogleReview/SafetyPublicPage.jsx";
import AccountProfile from "./pages/Auth/AccountProfile.jsx";
import DigitalProfileDashboard from "./pages/DigitalProfiles/DigitalProfileDashboard.jsx";
import PublicDigitalProfile from "./pages/DigitalProfiles/PublicDigitalProfile.jsx";

function RouteScrollManager() {
    const { pathname, hash } = useLocation();

    useEffect(() => {
        if (hash) {
            const targetId = decodeURIComponent(hash.slice(1));
            requestAnimationFrame(() => {
                document.getElementById(targetId)?.scrollIntoView({ behavior: "smooth", block: "start" });
            });
            return;
        }

        window.scrollTo(0, 0);
    }, [pathname, hash]);

    return null;
}

function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <RouteScrollManager />
                <Header />

                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/signin" element={<SignIn />} />
                    <Route path="/signup" element={<SignUp />} />
                    <Route path="/payment" element={<PaymentPage />} />
                    <Route path="/dashboard" element={<DashboardEntry />} />
                    <Route path="/dashboard/profile" element={<AccountProfile />} />
                    <Route path="/dashboard/google-review" element={<GoogleReviewDashboard />} />
                    <Route path="/dashboard/social-media" element={<SocialMediaDashboard />} />
                    <Route path="/dashboard/safety-tags/:tagType" element={<SafetyTagDashboard />} />
                    <Route path="/dashboard/creator" element={<DigitalProfileDashboard />} />
                    <Route path="/dashboard/professional" element={<DigitalProfileDashboard />} />
                    <Route path="/dashboard/business" element={<DigitalProfileDashboard />} />
                    <Route path="/digital/:slug" element={<PublicDigitalProfile />} />
                    <Route path="/review/:publicCode" element={<PublicFeedbackPage />} />
                    <Route path="/profile/:publicCode" element={<SocialPublicProfile />} />
                    <Route path="/safety/:publicCode" element={<SafetyPublicPage />} />
                    <Route path="/thank-you" element={<ThankYouPage />} />
                    <Route path="/admin/orders" element={<AdminOrders />} />
                </Routes>

                <Footer />
            </AuthProvider>
        </BrowserRouter>
    );
}

export default App;
