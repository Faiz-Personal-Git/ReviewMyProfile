
import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext.jsx";
import { useCart } from "../../cart/useCart.js";
import "./Header.css";
import blinqLogo from "../../assets/Blinq_Logo_Pack/01_Full_Logo/Transparent/blinq-full-512px.png";
import blinqSymbol from "../../assets/Blinq_Logo_Pack/02_Symbol_Only/Transparent/blinq-symbol-512px.png";

const navLinks = [
  { label: "Shop cards", href: "/#categories" },
  { label: "Google Review Cards", href: "/#shop" },
  { label: "How it works", href: "/#how-it-works" },
  { label: "Contact", href: "/#contact" },
];

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { session, signOut } = useAuth();
  const { count } = useCart();

  const closeMenu = () => setMenuOpen(false);

  const handleSignOut = () => {
    signOut();
    closeMenu();
  };

  const firstName = session?.user?.name?.split(" ")[0] || "there";

  return (
    <header className="blinq-header">
      <div className="blinq-header__inner">

        {/* Brand */}
        <Link to="/" className="blinq-header__brand" onClick={closeMenu}>
          <img
            src={blinqLogo}
            alt="Blinq"
            className="blinq-header__logo"
          />

          <img
            src={blinqSymbol}
            alt=""
            aria-hidden="true"
            className="blinq-header__mobile-logo"
          />
        </Link>

        {/* Desktop Navigation */}
        <nav className="blinq-header__nav" aria-label="Main navigation">
          {navLinks.map((link) => (
            <Link key={link.label} to={link.href}>
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Desktop Actions */}
        <div className="blinq-header__actions">
          <Link to="/cart" className="blinq-header__cart">Cart <span>{count}</span></Link>
          {session ? (
            <>
              <Link to="/dashboard" className="blinq-header__account-link">
                My dashboard
              </Link>

              <span className="blinq-header__greeting">
                Hi, {firstName}
              </span>

              <button
                type="button"
                onClick={signOut}
                className="blinq-header__signout"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link to="/signin" className="blinq-header__signin">
                Sign in
              </Link>

              <Link to="/signup" className="blinq-header__cta">
                Create account
                <span aria-hidden="true">↗</span>
              </Link>
            </>
          )}
        </div>

        {/* Mobile Toggle */}
        <button
          type="button"
          className={`blinq-header__toggle ${menuOpen ? "is-active" : ""
            }`}
          onClick={() => setMenuOpen((previous) => !previous)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="blinq-mobile-menu"
        >
          <span />
          <span />
        </button>
      </div>

      {/* Mobile Navigation */}
      <div
        id="blinq-mobile-menu"
        className={`blinq-mobile-menu ${menuOpen ? "is-open" : ""
          }`}
        aria-hidden={!menuOpen}
      >
        <nav className="blinq-mobile-menu__nav" aria-label="Mobile navigation">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              to={link.href}
              onClick={closeMenu}
              tabIndex={menuOpen ? 0 : -1}
            >
              {link.label}
              <span aria-hidden="true">↗</span>
            </Link>
          ))}
        </nav>

        <div className="blinq-mobile-menu__account">
          <Link to="/cart" onClick={closeMenu} tabIndex={menuOpen ? 0 : -1}>Cart · {count}</Link>
          {session ? (
            <>
              <div className="blinq-mobile-menu__user">
                <span className="blinq-mobile-menu__user-icon">
                  {firstName.charAt(0).toUpperCase()}
                </span>
                <span>Welcome, {firstName}</span>
              </div>

              <Link
                to="/dashboard"
                onClick={closeMenu}
                tabIndex={menuOpen ? 0 : -1}
              >
                My dashboard
              </Link>

              <button type="button" onClick={handleSignOut}>
                Sign out
              </button>
            </>
          ) : (
            <div className="blinq-mobile-menu__auth">
              <Link
                to="/signin"
                onClick={closeMenu}
                tabIndex={menuOpen ? 0 : -1}
              >
                Sign in
              </Link>

              <Link
                to="/signup"
                className="blinq-header__cta"
                onClick={closeMenu}
                tabIndex={menuOpen ? 0 : -1}
              >
                Create account
                <span aria-hidden="true">↗</span>
              </Link>
            </div>
          )}
        </div>

        <div className="blinq-mobile-menu__bottom">
          <span>BLINQ · MAKE EVERY CONNECTION COUNT</span>
        </div>
      </div>
    </header>
  );
}
