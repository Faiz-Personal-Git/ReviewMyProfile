
import { useNotificationMessage } from "../../../common/notifications.js";
import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { apiAssetUrl, apiRequest } from "../../../api/client.js";
import Loader from "../../../components/common/Loader.jsx";
import "./SocialPublicProfile.css";

const SOCIAL_PROFILE_THEMES = {
  terracotta: {
    accent: "#B86645",
    accentDark: "#8F452E",
    bg: "#E9D8CE",
    surface: "#F0E3DA",
    card: "#F8F2EC",
    text: "#3B302B",
    muted: "#8B7569",
    border: "rgba(143, 69, 46, 0.17)",
  },
  champagne: {
    accent: "#B99A62",
    accentDark: "#927443",
    bg: "#EAE2D1",
    surface: "#F1EBDD",
    card: "#F9F5EB",
    text: "#423A2D",
    muted: "#887B64",
    border: "rgba(146, 116, 67, 0.18)",
  },
  emerald: {
    accent: "#3F7565",
    accentDark: "#2D5B4D",
    bg: "#D7E3DE",
    surface: "#E3EBE7",
    card: "#F2F6F3",
    text: "#29352F",
    muted: "#6E7E76",
    border: "rgba(45, 91, 77, 0.15)",
  },
  navy: {
    accent: "#4D647D",
    accentDark: "#344B64",
    bg: "#D8E0E8",
    surface: "#E4EAF0",
    card: "#F3F6F9",
    text: "#293643",
    muted: "#718092",
    border: "rgba(52, 75, 100, 0.16)",
  },
  plum: {
    accent: "#806078",
    accentDark: "#62465D",
    bg: "#E2D9E2",
    surface: "#EAE3EA",
    card: "#F5F0F5",
    text: "#3D3340",
    muted: "#857586",
    border: "rgba(98, 70, 93, 0.16)",
  },
  espresso: {
    accent: "#795D4D",
    accentDark: "#594335",
    bg: "#E2D8CF",
    surface: "#EAE1D8",
    card: "#F5F0EA",
    text: "#3C312A",
    muted: "#867568",
    border: "rgba(89, 67, 53, 0.16)",
  },
  charcoal: {
    accent: "#59615E",
    accentDark: "#3F4844",
    bg: "#D9DEDC",
    surface: "#E5E9E7",
    card: "#F3F5F4",
    text: "#2F3633",
    muted: "#78817D",
    border: "rgba(63, 72, 68, 0.16)",
  },
  rose: {
    accent: "#A66F73",
    accentDark: "#805257",
    bg: "#E8D9D8",
    surface: "#EFE3E2",
    card: "#F8F1F0",
    text: "#443536",
    muted: "#8B7778",
    border: "rgba(128, 82, 87, 0.17)",
  },
  white: {
    accent: "#777777",
    accentDark: "#555555",
    bg: "#ECECEC",
    surface: "#F5F5F5",
    card: "#FFFFFF",
    text: "#262626",
    muted: "#777777",
    border: "rgba(0, 0, 0, 0.10)",
  },
  black: {
    accent: "#A7A7A7",
    accentDark: "#D1D1D1",
    bg: "#171717",
    surface: "#222222",
    card: "#2B2B2B",
    text: "#F0F0F0",
    muted: "#A0A0A0",
    border: "rgba(255, 255, 255, 0.12)",
  },
};

function getSessionId() {
  const storageKey = "blinq.social-scan-session";
  let value = sessionStorage.getItem(storageKey);

  if (!value) {
    value =
      globalThis.crypto?.randomUUID?.() ||
      `${Date.now()}-${Math.random().toString(16).slice(2)}`;

    sessionStorage.setItem(storageKey, value);
  }

  return value;
}


function getInitials(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");
}

function getDisplayName(name = "") {
  return name.trim().replace(/\s+/g, "");
}

function SocialIcon({ platform, size = 20 }) {
  const key = (platform || "").toLowerCase();

  const brandColors = {
    instagram: "#E1306C",
    youtube: "#FF0000",
    facebook: "#1877F2",
    x: "#000000",
    twitter: "#000000",
    whatsapp: "#25D366",
    linkedin: "#0A66C2",
    tiktok: "#000000",
    telegram: "#229ED9",
    email: "#64748B",
  };

  const brandColor =
    Object.entries(brandColors).find(([name]) => key.includes(name))?.[1] ||
    "#64748B";

  const common = {
    viewBox: "0 0 24 24",
    width: size,
    height: size,
    fill: "none",
    stroke: brandColor,
    strokeWidth: 1.8,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
    style: {
      color: brandColor,
      flexShrink: 0,
    },
  };

  if (key.includes("instagram")) {
    return (
      <svg {...common}>
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle
          cx="17.5"
          cy="6.5"
          r="1"
          fill="currentColor"
          stroke="none"
        />
      </svg>
    );
  }

  if (key.includes("youtube")) {
    return (
      <svg {...common} fill="currentColor" stroke="none">
        <path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 28 28 0 0 0 .5 12a28 28 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1A28 28 0 0 0 23.5 12a28 28 0 0 0-.5-4.8Z" />
        <path d="m10 8.8 6 3.2-6 3.2Z" fill="#fff" />
      </svg>
    );
  }

  if (key.includes("facebook")) {
    return (
      <svg {...common} fill="currentColor" stroke="none">
        <path d="M13.7 21v-8h2.7l.4-3h-3.1V8.1c0-.9.3-1.5 1.6-1.5H17V4c-.3 0-1.4-.1-2.6-.1-2.6 0-4.4 1.6-4.4 4.5V10H7.3v3h2.8v8h3.6Z" />
      </svg>
    );
  }

  if (key === "x" || key.includes("twitter")) {
    return (
      <svg {...common} fill="currentColor" stroke="none">
        <path d="M18.9 2H22l-6.8 7.8L23.2 22h-6.2l-4.8-6.2L6.8 22H3.7l7.2-8.3L3.1 2h6.3l4.3 5.7L18.9 2Zm-1.1 17.9h1.7L8.6 4H6.8l11 15.9Z" />
      </svg>
    );
  }

  if (key.includes("whatsapp")) {
    return (
      <svg
        viewBox="0 0 24 24"
        width={size}
        height={size}
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M12.04 2a9.82 9.82 0 0 0-8.4 15.02L2.4 21.6l4.72-1.24A9.83 9.83 0 1 0 12.04 2Zm0 17.85a8 8 0 0 1-4.08-1.12l-.29-.17-2.8.74.75-2.73-.19-.3a8.03 8.03 0 1 1 6.61 3.58Zm4.4-6.02c-.24-.12-1.42-.7-1.64-.78-.22-.08-.38-.12-.54.12-.16.24-.62.78-.76.94-.14.16-.28.18-.52.06-.24-.12-1.02-.38-1.95-1.2-.72-.64-1.2-1.43-1.34-1.67-.14-.24-.02-.37.1-.49.1-.1.24-.28.36-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.54-1.3-.74-1.78-.2-.48-.4-.4-.54-.4h-.46c-.16 0-.42.06-.64.3-.22.24-.84.82-.84 2 0 1.18.86 2.32.98 2.48.12.16 1.68 2.56 4.06 3.58.57.24 1.02.4 1.37.51.58.18 1.1.16 1.52.1.46-.07 1.42-.58 1.62-1.14.2-.56.2-1.04.14-1.14-.06-.1-.22-.16-.46-.28Z" />
      </svg>
    );
  }

  if (key.includes("linkedin")) {
    return (
      <svg {...common} fill="currentColor" stroke="none">
        <path d="M5.2 8.7a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM3.3 10h3.8v11H3.3zM9.3 10h3.6v1.5h.1a4 4 0 0 1 3.6-1.9c3.9 0 4.6 2.4 4.6 5.5V21h-3.8v-5.2c0-1.3 0-3-1.9-3s-2.2 1.4-2.2 2.9V21H9.3z" />
      </svg>
    );
  }

  if (key.includes("tiktok")) {
    return (
      <svg {...common} fill="currentColor" stroke="none">
        <path d="M19.2 8.1a6.3 6.3 0 0 1-4-1.4v7.1a5.5 5.5 0 1 1-5.5-5.5c.4 0 .8 0 1.2.1v3a2.5 2.5 0 1 0 1.3 2.2V2h3a6.3 6.3 0 0 0 4 4v2.1Z" />
      </svg>
    );
  }

  if (key.includes("telegram")) {
    return (
      <svg {...common} fill="currentColor" stroke="none">
        <path d="m21.7 3.5-3.3 17c-.2 1.2-.9 1.5-1.8.9l-5-3.7-2.4 2.3c-.3.3-.5.5-1 .5l.4-5.1 9.3-8.4c.4-.4-.1-.6-.6-.3L5.8 14.2l-4.7-1.5c-1-.3-1-1 .2-1.5L20.4 2.6c1-.4 1.6.2 1.3.9Z" />
      </svg>
    );
  }

  if (key.includes("email") || key.includes("mail")) {
    return (
      <svg {...common}>
        <rect x="3" y="5" width="18" height="14" rx="3" />
        <path d="m5 7 7 6 7-6" />
      </svg>
    );
  }

  /* Website / Other / generic link */
  return (
    <svg {...common}>
      <path d="M10 13a5 5 0 0 0 7.1 0l2-2a5 5 0 0 0-7.1-7.1" />
      <path d="M14 11a5 5 0 0 0-7.1 0l-2 2A5 5 0 0 0 12 20" />
    </svg>
  );
}

function platformClass(platform = "") {
  const key = platform.toLowerCase();

  if (key.includes("instagram")) return "instagram";
  if (key.includes("youtube")) return "youtube";
  if (key.includes("whatsapp")) return "whatsapp";
  if (key.includes("linkedin")) return "linkedin";
  if (key.includes("twitter") || key === "x") return "x";
  if (key.includes("tiktok")) return "tiktok";
  if (key.includes("facebook")) return "facebook";
  if (key.includes("telegram")) return "telegram";
  if (key.includes("email") || key.includes("mail")) return "email";

  return "default";
}

function getAppAwareUrl(platform = "", url = "") {
  return url || "#";
}


function ShareIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="18" cy="5" r="3" />
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="19" r="3" />
      <path d="m8.7 10.6 6.6-4.2M8.7 13.4l6.6 4.2" />
    </svg>
  );
}


export default function SocialPublicProfile() {
  const { publicCode, slug } = useParams();
  const profileKey = slug || publicCode;
  const location = useLocation();

  const sessionId = useMemo(() => getSessionId(), []);

  const source =
    new URLSearchParams(location.search).get("source") === "nfc"
      ? "nfc"
      : "qr";

  const [profile, setProfile] = useState(null);
  const [ended, setEnded] = useState(false);
  const [loading, setLoading] = useState(true);

  const [error, setError] = useNotificationMessage("error");
  const [shareMessage, setShareMessage] = useNotificationMessage("info");

  const [shareOpen, setShareOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [emailExpanded, setEmailExpanded] = useState(false);


  useEffect(() => {
    let cancelled = false;

    setLoading(true);
    setProfile(null);
    setEnded(false);

    apiRequest(
      `/public/social-profile/${encodeURIComponent(profileKey)}?source=${source}&sessionId=${encodeURIComponent(sessionId)}`
    )
      .then((result) => {
        if (cancelled) return;

        if (result.data.state === "subscription_ended") {
          setEnded(true);
        } else {
          setProfile(result.data.profile);
        }
      })
      .catch((requestError) => {
        if (!cancelled) {
          setError(requestError.message || "This profile is unavailable.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [profileKey, sessionId, source]);

  const trackLinkClick = (link) => {
    void apiRequest(
      `/public/social-profile/${encodeURIComponent(profileKey)}/click`,
      {
        method: "POST",
        body: {
          linkId: link._id,
          sessionId,
        },
      }
    ).catch(() => { });
  };

  const copyProfileLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setShareMessage("Profile link copied.");

      setTimeout(() => setCopied(false), 1800);
    } catch {
      setShareMessage("Unable to copy profile link.");
    }
  };

  const shareProfile = async () => {
    const shareData = {
      title: `${profile?.name || "Profile"} · Blinq`,
      text: `Connect with ${profile?.name || "me"}`,
      url: window.location.href,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await copyProfileLink();
      }
    } catch (shareError) {
      if (shareError.name !== "AbortError") {
        setShareMessage("Sharing isn't available.");
      }
    }
  };

  useEffect(() => {
    const photoUrl = apiAssetUrl(profile?.profilePhoto);
    if (!photoUrl) return;

    // Save original favicon
    const originalFavicons = [
      ...document.querySelectorAll('link[rel~="icon"]'),
    ];

    const originalTitle = document.title;

    const originalDescription = document.querySelector(
      'meta[name="description"]'
    );

    const originalDescriptionContent =
      originalDescription?.getAttribute("content");

    originalFavicons.forEach((link) => link.remove());

    // Dynamic page title
    document.title = `${fullName} | Digital Profile | Social Links | Blinq`;

    // Dynamic description
    let description = originalDescription;

    if (!description) {
      description = document.createElement("meta");
      description.name = "description";
      document.head.appendChild(description);
    }

    description.content = `View ${fullName}'s digital profile, contact details, social links and professional information.`;

    // Create favicon
    const favicon = document.createElement("link");
    favicon.id = "social-profile-favicon";
    favicon.rel = "icon";

    const img = new Image();
    img.crossOrigin = "anonymous";

    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 128;
      canvas.height = 128;

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      // Circular crop
      ctx.beginPath();
      ctx.arc(64, 64, 64, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();

      // Cover crop
      const size = Math.min(img.width, img.height);
      const sx = (img.width - size) / 2;
      const sy = (img.height - size) / 2;

      ctx.drawImage(
        img,
        sx,
        sy,
        size,
        size,
        0,
        0,
        128,
        128
      );

      favicon.href = canvas.toDataURL("image/png");
      document.head.appendChild(favicon);
    };

    img.src = photoUrl;

    return () => {
      favicon.remove();

      // Restore original title
      document.title = originalTitle;

      // Restore description
      if (originalDescription) {
        originalDescription.content =
          originalDescriptionContent || "";
      } else {
        description?.remove();
      }

      // Restore original favicon
      originalFavicons.forEach((link) => {
        document.head.appendChild(link);
              });
  };
  }, [profile?.profilePhoto, profile?.fullName]);

  if (loading) {
    return (
      <main className="sm-page sm-page--loading">
        <Loader variant="inline" label="Loading profile..." />
      </main>
    );
  }

  if (ended || !profile) {
    return (
      <main className="sm-page">
        <section className="sm-unavailable">
          <Link to="/" className="sm-logo">
            Blinq<span>.</span>
          </Link>

          <div className="sm-unavailable-icon">✦</div>
          <span className="sm-overline">PROFILE UNAVAILABLE</span>

          <h1>
            {ended
              ? "This profile is no longer active."
              : "We couldn’t open this profile."}
          </h1>

          <p>
            {ended
              ? "The card owner's subscription has ended. Please contact them directly."
              : error || "Please ask the card owner to check their profile link."}
          </p>

          <Link to="/" className="sm-home-btn">
            Back to Blinq ↗
          </Link>
        </section>
      </main>
    );
  }

  const photo = apiAssetUrl(profile.profilePhoto);
  console.log(profile);
  const themeId = SOCIAL_PROFILE_THEMES[profile.themeId]
    ? profile.themeId
    : "emerald";

  const selectedTheme = SOCIAL_PROFILE_THEMES[themeId];
  const themeVars = {
    "--sm-accent": selectedTheme.accent,
    "--sm-accent-dark": selectedTheme.accentDark,
    "--sm-bg": selectedTheme.bg,
    "--sm-surface": selectedTheme.surface,
    "--sm-card": selectedTheme.card,
    "--sm-text": selectedTheme.text,
    "--sm-muted": selectedTheme.muted,
    "--sm-border": selectedTheme.border,
  };
  const fullName = profile.name || "User";
  const initials = getInitials(fullName);
  const displayName = getDisplayName(fullName);
  const profileLinks = profile.links || [];

  /* Only top 4 social buttons */
  const quickSocials = profileLinks.slice(0, 4);

  /* Email is handled separately as an expandable card */
  const hasEmail = Boolean(profile.email);
  const totalItems = profileLinks.length + (hasEmail ? 1 : 0);

  return (
    <main
      className={`sm-page sm-theme--${themeId}`}
      style={themeVars}
    >
      <section className="sm-profile">

        {/* TOP BAR */}
        <header className="sm-topbar">
          <Link to="/" className="sm-logo">

          </Link>

          <div className="sm-top-actions">
            <button
              type="button"
              className="sm-top-action"
              aria-label="Share profile"
              onClick={() => setShareOpen(true)}
            >
              <ShareIcon />
            </button>
          </div>
        </header>

        {/* HERO */}
        <section className="sm-hero">
          <div className="sm-cover">
            {photo ? (
              <img
                className="sm-cover-image"
                src={photo}
                alt={fullName}
              />
            ) : (
              <div className="sm-cover-placeholder">
                {initials}
              </div>
            )}

            <div className="sm-cover-overlay" />

            {/* Dynamic initials */}
            <div className="sm-cover-meta sm-cover-meta--left">
              {initials} / 01
            </div>

            <div className="sm-cover-meta sm-cover-meta--right">
              @ BLINQ PROFILE
            </div>
          </div>

          {/* PROFILE INFO */}
          <div className="sm-hero-content">
            <div className="sm-identity-label">
              Social · PROFILE
            </div>

            <h1 className="sm-name">
              {fullName}
            </h1>

            {/* Dynamic display name */}
            <div className="sm-name-accent">
              <span />
              <span>@{profile.slug}</span>
              <span />
            </div>

            {profile.bio && (
              <p className="sm-bio">
                {profile.bio}
              </p>
            )}

            {/* TOP FOUR SOCIAL BUTTONS */}
            {quickSocials.length > 0 && (
              <div className="sm-quick-socials">
                {quickSocials.map((link) => (
                  <a
                    key={link._id || link.url}
                    href={getAppAwareUrl(link.platform, link.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`sm-quick-social sm-social--${platformClass(link.platform)}`}
                    aria-label={link.platform}
                    onClick={() => trackLinkClick(link)}
                  >
                    <SocialIcon platform={link.platform} size={15} />
                    <span>{link.label || link.platform}</span>
                  </a>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* ELSEWHERE LINKS */}
        <section className="sm-links-section">
          <div className="sm-section-heading">
            <span>ELSEWHERE</span>
            <span>{String(totalItems).padStart(2, "0")}</span>
          </div>

          <div className="sm-links">
            {/* Dynamic profile links */}
            {profileLinks.map((link, index) => {
              const platform = platformClass(link.platform);

              return (
                <a
                  key={link._id || link.url}
                  href={getAppAwareUrl(link.platform, link.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="sm-link"
                  onClick={() => trackLinkClick(link)}
                >
                  <span className="sm-link-number">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <span className={`sm-link-icon sm-link-icon--${platform}`}>
                    <SocialIcon platform={link.platform} size={18} />
                  </span>

                  <span className="sm-link-content">
                    <strong>{link.label || link.platform}</strong>
                    <small>{link.platform || "Connect with me"}</small>
                  </span>

                  <span className="sm-link-arrow">↗</span>
                </a>
              );
            })}

            {/* EMAIL - EXPANDABLE */}
            {hasEmail && (
              <div className="sm-email-wrapper">
                <button
                  type="button"
                  className="sm-link sm-email-trigger"
                  onClick={() => setEmailExpanded((previous) => !previous)}
                  aria-expanded={emailExpanded}
                >
                  <span className="sm-link-number">
                    {String(profileLinks.length + 1).padStart(2, "0")}
                  </span>

                  <span className="sm-link-icon sm-link-icon--email">
                    <SocialIcon platform="Email" size={18} />
                  </span>

                  <span className="sm-link-content">
                    <strong>Email</strong>
                    <small>Let's talk directly</small>
                  </span>

                  <span className="sm-link-arrow">
                    {emailExpanded ? "−" : "↗"}
                  </span>
                </button>

                {emailExpanded && (
                  <div className="sm-email-expanded">
                    <div className="sm-email-address">
                      <a
                        className="sm-email-value"
                        href={`mailto:${profile.email}`}
                      >
                        {profile.email}
                      </a>

                      <a
                        className="sm-email-open"
                        href={`mailto:${profile.email}`}
                      >
                        Open email ↗
                      </a>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>

        {/* DYNAMIC FOOTER */}
        <footer className="sm-footer">
          <span className="sm-footer-brand">
            {initials}
          </span>

          <span className="sm-footer-handle">
            {displayName}
          </span>

          <span className="sm-footer-line" />

          <span className="sm-footer-year">
            {new Date().getFullYear()}
          </span>
        </footer>
      </section>

      {/* SHARE MODAL */}
      {shareOpen && (
        <div
          className="sm-share-overlay"
          onClick={() => setShareOpen(false)}
        >
          <section
            className="sm-share-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="sm-share-modal-head">
              <div>
                <small>PROFILE SHARING</small>
                <h2>Share profile</h2>
              </div>

              <button
                type="button"
                className="sm-share-close"
                onClick={() => setShareOpen(false)}
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <div className="sm-share-url">
              <span className="sm-share-url-icon">↗</span>

              <div>
                <small>PROFILE LINK</small>
                <strong>{window.location.href}</strong>
              </div>

              <button type="button" onClick={copyProfileLink}>
                {copied ? "COPIED" : "COPY"}
              </button>
            </div>

            <div className="sm-share-preview">
              {photo && <img src={photo} alt={fullName} />}

              <div className="sm-share-preview-info">
                <small>CONNECT WITH</small>
                <h3>{fullName}</h3>
                <span>Digital Identity</span>
              </div>
            </div>

            <button
              type="button"
              className="sm-share-main"
              onClick={shareProfile}
            >
              <ShareIcon />
              Share profile
            </button>
          </section>
        </div>
      )}
    </main>
  );
}
