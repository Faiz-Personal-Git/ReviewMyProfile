import { ArrowLeft, ArrowRight, Home, ShieldAlert, ShieldCheck, ServerCrash, SearchX, TimerReset } from "lucide-react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import "./RouteErrorPage.css";

const errorContent = {
  "401": { code: "401", eyebrow: "SIGN IN REQUIRED", title: "This page needs an account.", message: "Sign in to continue to your dashboard and account tools.", icon: ShieldAlert, action: "Sign in", href: "/signin" },
  "403": { code: "403", eyebrow: "ACCESS RESTRICTED", title: "You can’t access this page.", message: "Your account doesn’t have permission to view this page. Contact your administrator if you think this is a mistake.", icon: ShieldCheck, action: "Go to home", href: "/" },
  "404": { code: "404", eyebrow: "PAGE NOT FOUND", title: "We couldn’t find that page.", message: "The link may be incorrect, or the page may have moved.", icon: SearchX, action: "Go to home", href: "/" },
  "500": { code: "500", eyebrow: "SERVER ERROR", title: "Something went wrong.", message: "The page couldn’t load right now. Please try again in a moment.", icon: ServerCrash, action: "Try again", retry: true },
  "session-expired": { code: "401", eyebrow: "SESSION EXPIRED", title: "Please sign in again.", message: "Your session has expired. Sign in to securely continue to your dashboard.", icon: TimerReset, action: "Sign in", href: "/signin" },
};

export default function RouteErrorPage({ code: explicitCode }) {
  const { code: routeCode } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const code = explicitCode || routeCode || "404";
  const error = errorContent[code] || errorContent["404"];
  const Icon = error.icon;

  return <main className="route-error-page">
    <div className="route-error-page__glow" aria-hidden="true" />
    <section className="route-error-card" aria-labelledby="route-error-title">
      <Link className="route-error-brand" to="/" aria-label="Blinq home"><span className="route-error-brand__mark">B</span><span>Blinq</span></Link>
      <div className="route-error-card__body">
        <div className="route-error-card__visual"><span className="route-error-card__icon"><Icon size={25} strokeWidth={1.7} /></span><span className="route-error-card__code">{error.code}</span></div>
        <p className="route-error-eyebrow">{error.eyebrow}</p>
        <h1 id="route-error-title">{error.title}</h1>
        <p className="route-error-message">{error.message}</p>
        <div className="route-error-actions">
          {error.retry ? <button type="button" className="route-error-primary" onClick={() => navigate(0)}>{error.action}<ArrowRight size={16} /></button> : <Link className="route-error-primary" to={error.href} state={error.href === "/signin" ? { from: location.state?.from || { pathname: "/dashboard" } } : undefined}>{error.action}<ArrowRight size={16} /></Link>}
          {location.key !== "default" && <button type="button" className="route-error-back" onClick={() => navigate(-1)}><ArrowLeft size={15} /> Go back</button>}
        </div>
      </div>
      <footer className="route-error-footer"><span>BLINQ · DIGITAL IDENTITY, MADE SIMPLE</span><Link to="/"><Home size={14} /> Home</Link></footer>
    </section>
  </main>;
}
