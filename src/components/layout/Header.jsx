
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronDown, ShoppingCart } from "lucide-react";
import { useAuth } from "../../auth/AuthContext.jsx";
import { useCart } from "../../cart/useCart.js";
import { apiAssetUrl } from "../../api/client.js";
import "./Header.css";
import blinqLogo from "../../assets/Blinq_Logo_Pack/01_Full_Logo/Transparent/blinq-full-512px.png";
import blinqSymbol from "../../assets/Blinq_Logo_Pack/02_Symbol_Only/Transparent/blinq-symbol-512px.png";

const navLinks = [
  { label: "Shop cards", href: "/#categories" },
  { label: "Google Review Cards", href: "/#shop" },
  { label: "How it works", href: "/#how-it-works" },
  { label: "Blogs", href: "/blogs" },
  { label: "Contact", href: "/contact" },
];

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const profileMenuRef = useRef(null);
  const { session, signOut } = useAuth();
  const navigate = useNavigate();
  const { count } = useCart();

  const closeMenu = () => setMenuOpen(false);

  const handleSignOut = async () => {
    const signOutRequest = signOut({ redirectToHome: true });
    setProfileMenuOpen(false);
    closeMenu();
    navigate("/", { replace: true });
    await signOutRequest;
  };

  const [failedPhoto, setFailedPhoto] = useState("");
  const firstName = session?.user?.name?.split(" ")[0] || "there";
  const profilePhoto = apiAssetUrl(session?.user?.profilePhoto);
  const showProfilePhoto = Boolean(profilePhoto) && failedPhoto !== profilePhoto;

  useEffect(() => {
    if (!profileMenuOpen) return undefined;
    const closeOnOutsideClick = (event) => {
      if (!profileMenuRef.current?.contains(event.target)) setProfileMenuOpen(false);
    };
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setProfileMenuOpen(false);
    };
    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [profileMenuOpen]);

  return (
    <header className="blinq-header" ref={profileMenuRef}>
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
          <Link to="/products" className="blinq-header__cta blinq-header__shop-button">
            Shop Products <span aria-hidden="true">↗</span>
          </Link>
          
          <Link to="/cart" className="blinq-header__cart" aria-label={`Cart, ${count} items`} title="Cart">
            <ShoppingCart size={21} strokeWidth={1.8} aria-hidden="true" />
            <span>{count}</span>
          </Link>
          {session ? (
            <div className="blinq-profile-menu">
              <button
                type="button"
                className="blinq-profile-menu__trigger"
                onClick={() => setProfileMenuOpen((open) => !open)}
                aria-expanded={profileMenuOpen}
                aria-haspopup="menu"
              >
                <span className="blinq-profile-menu__avatar">
                  {showProfilePhoto ? (
                    <img
                      src={profilePhoto}
                      alt={firstName}
                      onError={() => setFailedPhoto(profilePhoto)}
                    />
                  ) : (
                    firstName.charAt(0).toUpperCase()
                  )}
                </span>
                <span className="blinq-profile-menu__name">{firstName}</span>
                <ChevronDown size={15} aria-hidden="true" />
              </button>
              {profileMenuOpen && (
                <div className="blinq-profile-menu__dropdown" role="menu">
                  <Link to="/dashboard" role="menuitem" onClick={() => setProfileMenuOpen(false)}>Dashboard</Link>
                  <button type="button" role="menuitem" onClick={handleSignOut}>Sign out</button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/signin" className="blinq-header__signin">Login</Link>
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
          <Link to="/products" className="blinq-mobile-menu__shop-button" onClick={closeMenu} tabIndex={menuOpen ? 0 : -1}>
            Shop Products <span aria-hidden="true">↗</span>
          </Link>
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
          <Link to="/cart" className="blinq-mobile-menu__cart" onClick={closeMenu} tabIndex={menuOpen ? 0 : -1}><ShoppingCart size={19} aria-hidden="true" />Cart · {count}</Link>
          {session ? (
            <>
              <div className="blinq-mobile-profile-menu">
                <button type="button" className="blinq-mobile-profile-menu__trigger" onClick={() => setProfileMenuOpen((open) => !open)} aria-expanded={profileMenuOpen} aria-haspopup="menu">
                  <span className="blinq-profile-menu__avatar">
                    {showProfilePhoto ? (
                      <img
                        src={profilePhoto}
                        alt={firstName}
                        onError={() => setFailedPhoto(profilePhoto)}
                      />
                    ) : (
                      firstName.charAt(0).toUpperCase()
                    )}
                  </span>
                  <span>Welcome, {firstName}</span><ChevronDown size={15} aria-hidden="true" />
                </button>
                {profileMenuOpen && <div className="blinq-mobile-profile-menu__dropdown" role="menu">
                  <Link to="/dashboard" role="menuitem" onClick={() => { setProfileMenuOpen(false); closeMenu(); }} tabIndex={menuOpen ? 0 : -1}>Dashboard</Link>
                  <button type="button" role="menuitem" onClick={handleSignOut}>Sign out</button>
                </div>}
              </div>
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
