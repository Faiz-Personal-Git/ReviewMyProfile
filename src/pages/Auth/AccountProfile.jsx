import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext.jsx";
import GoogleReviewMyProfile from "../GoogleReview/GoogleReviewMyProfile.jsx";
import "../GoogleReview/GoogleReviewDashboard.css";
import "./MasterDashboard.css";

export default function AccountProfile() {
  const { session } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!session?.accessToken) navigate("/signin", { replace: true, state: { from: { pathname: "/dashboard/profile" } } });
  }, [session?.accessToken, navigate]);

  if (!session?.accessToken) return null;

  return <main className="master-dashboard">
    <div className="master-dashboard__wrap">
      <header className="master-profile-header"><div><p className="master-eyebrow">YOUR ACCOUNT</p><h1>My profile</h1><p>Update your account details, profile photo, or password.</p></div><Link to="/dashboard" className="master-secondary-button">← Master Dashboard</Link></header>
      <GoogleReviewMyProfile />
    </div>
  </main>;
}
