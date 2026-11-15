
import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext.jsx";

const navLinks = [
  { label: "Shop cards", href: "/#categories" },
  { label: "Google Review Cards", href: "/#shop" },
  { label: "How it works", href: "/#how-it-works" },
  { label: "Contact", href: "/#contact" },
];

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { session, signOut } = useAuth();

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur-md">
      <div className="mx-auto flex h-[76px] max-w-[1240px] items-center justify-between px-5 lg:px-8">

        {/* Logo */}
        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand text-lg font-extrabold text-white">
            R
          </div>
          <span className="text-lg font-extrabold tracking-tight text-dark">
            Review<span className="text-brand">MyProfile</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-9 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              to={link.href}
              className="text-sm font-semibold text-text-secondary transition-colors hover:text-brand"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-4 md:flex">
          {session ? (
            <>
              <Link to="/dashboard" className="text-sm font-bold text-dark hover:text-brand">My dashboard</Link>
              {session.user?.role === "admin" && <Link to="/admin/orders" className="text-sm font-bold text-dark hover:text-brand">Manage orders</Link>}
              <span className="text-sm font-semibold text-text-secondary">Hi, {session.user?.name?.split(" ")[0] || "there"}</span>
              <button type="button" onClick={signOut} className="text-sm font-bold text-dark hover:text-brand">Sign out</button>
            </>
          ) : (
            <>
              <Link to="/signin" className="text-sm font-bold text-dark hover:text-brand">Sign in</Link>
              <Link to="/signup" className="rounded-lg bg-brand px-5 py-3 text-sm font-bold text-white transition-all hover:-translate-y-0.5 hover:bg-brand-dark">Create account</Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-border text-dark md:hidden"
        >
          {menuOpen ? (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          )}
        </button>
      </div>

      {/* Mobile Navigation */}
      {menuOpen && (
        <div className="border-t border-border bg-background px-5 py-5 md:hidden">
          <nav className="flex flex-col gap-5">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                to={link.href}
                onClick={() => setMenuOpen(false)}
                className="text-sm font-semibold text-text-secondary hover:text-brand"
              >
                {link.label}
              </Link>
            ))}
            <div className="flex items-center gap-5 border-t border-border pt-5">
              {session ? (
                <>
                  <Link to="/dashboard" onClick={() => setMenuOpen(false)} className="text-sm font-bold text-dark">My dashboard</Link>
                  {session.user?.role === "admin" && <Link to="/admin/orders" onClick={() => setMenuOpen(false)} className="text-sm font-bold text-dark">Manage orders</Link>}
                  <span className="text-sm font-semibold text-text-secondary">Hi, {session.user?.name?.split(" ")[0] || "there"}</span>
                  <button type="button" onClick={() => { signOut(); setMenuOpen(false); }} className="text-sm font-bold text-dark">Sign out</button>
                </>
              ) : (
                <>
                  <Link to="/signin" onClick={() => setMenuOpen(false)} className="text-sm font-bold text-dark">Sign in</Link>
                  <Link to="/signup" onClick={() => setMenuOpen(false)} className="rounded-lg bg-brand px-5 py-3 text-sm font-bold text-white">Create account</Link>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
