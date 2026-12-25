
import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useNotificationMessage } from "../../../common/notifications.js";
import { apiAssetUrl, apiRequest } from "../../../api/client.js";
import { toInternationalPhone } from "../../../common/phoneCountries.js";
import { downloadRichVcard } from "../../../common/vcard.js";
import Loader from "../../../components/common/Loader.jsx";
import {
  getAccentTextColor,
  getReadableAccent,
  profileColors,
} from "./profileDesign.js";
import LeadCapturePopup from "../LeadCapturePopup.jsx";
import PublicProfileContactForm from "../PublicProfileContactForm.jsx";
import { DynamicProfileView } from "../../../components/profile-builder/index.js";
import "./CreatorPublicProfile.css";

const platformIcons = {
  Instagram: "◎",
  YouTube: "▶",
  TikTok: "♪",
  X: "𝕏",
  Threads: "@",
  Snapchat: "◉",
  Twitch: "▣",
  Facebook: "f",
  LinkedIn: "in",
  Pinterest: "P",
  Discord: "◉",
  Spotify: "●",
  SoundCloud: "☁",
  GitHub: "⌘",
  "Apple Music": "♫",
};

function getSessionId() {
  const key = "rmp-digital-session";
  let id = sessionStorage.getItem(key);

  if (!id) {
    id =
      globalThis.crypto?.randomUUID?.() ||
      `${Date.now()}-${Math.random().toString(36).slice(2)}`;

    sessionStorage.setItem(key, id);
  }

  return id;
}

function safeUrl(value) {
  try {
    const input = String(value || "").trim();
    if (!input) return "";

    const candidate = /^[a-z][a-z\d+.-]*:/i.test(input)
      ? input
      : `https://${input}`;

    const url = new URL(candidate);

    return ["http:", "https:", "mailto:", "tel:"].includes(url.protocol)
      ? url.href
      : "";
  } catch {
    return "";
  }
}

function asList(value) {
  if (Array.isArray(value)) return value;

  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  return [];
}

function creatorPlatformUrl(platform, handle) {
  const value = String(handle || "").trim().replace(/^@/, "");

  const urls = {
    Instagram: `https://instagram.com/${value}`,
    YouTube: `https://youtube.com/@${value}`,
    TikTok: `https://tiktok.com/@${value}`,
    X: `https://x.com/${value}`,
    Threads: `https://threads.net/@${value}`,
    Snapchat: `https://www.snapchat.com/add/${value}`,
    Twitch: `https://twitch.tv/${value}`,
    Facebook: `https://facebook.com/${value}`,
    LinkedIn: `https://linkedin.com/in/${value}`,
    Pinterest: `https://pinterest.com/${value}`,
    Discord: `https://discord.com/users/${value}`,
    Spotify: `https://open.spotify.com/user/${value}`,
    SoundCloud: `https://soundcloud.com/${value}`,
    GitHub: `https://github.com/${value}`,
  };

  return value ? urls[platform] || "" : "";
}

function Photo({ src, alt = "", className = "" }) {
  if (!src) return null;

  return (
    <img
      src={apiAssetUrl(src)}
      alt={alt}
      className={className}
      loading="lazy"
    />
  );
}

function SectionTitle({ number, label, title, description }) {
  return (
    <div className="cm-section-heading">
      <div className="cm-eyebrow">
        <span>{number}</span>
        <i />
        {label}
      </div>
      <h2>{title}</h2>
      {description && <p>{description}</p>}
    </div>
  );
}

function SocialIcon({ platform }) {
  return (
    <span className="cm-social-icon">
      {platformIcons[platform] || "↗"}
    </span>
  );
}

export default function PublicDigitalProfile({ initialPayload = null }) {
  const { slug, businessSlug } = useParams();

  const [payload, setPayload] = useState(initialPayload);
  const [error, setError] = useNotificationMessage("error");
  const [loading, setLoading] = useState(true);
  const [leadMessage, setLeadMessage] =
    useNotificationMessage("success");

  const testimonialTrackRef = useRef(null);
  const [testimonialIndex, setTestimonialIndex] = useState(0);
  const [activeGalleryIndex, setActiveGalleryIndex] = useState(null);

  useEffect(() => {
    if (initialPayload) {
      setPayload(initialPayload);
      setLoading(false);
      return undefined;
    }

    let alive = true;

    const query = new URLSearchParams(window.location.search);
    const source =
      query.get("source") === "nfc"
        ? "nfc"
        : query.get("source") === "qr"
          ? "qr"
          : "link";

    const route = businessSlug
      ? `/public/digital-profile/business/${encodeURIComponent(businessSlug)}/${encodeURIComponent(slug)}`
      : `/public/digital-profile/${encodeURIComponent(slug)}`;

    apiRequest(
      `${route}?source=${source}&sessionId=${encodeURIComponent(getSessionId())}`
    )
      .then((result) => {
        if (alive) setPayload(result.data);
      })
      .catch((error) => {
        if (alive) setError(error.message);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });

    return () => {
      alive = false;
    };
  }, [slug, businessSlug, initialPayload]);

  const profile = payload?.profile;
  const data = profile?.data || {};
  const company = payload?.company;

  const displayName =
    data.displayName ||
    company?.companyName ||
    "Creator";

  const theme = [
    "creator",
    "studio",
    "midnight",
    "clean",
    "professional",
    "business",
  ].includes(profile?.theme)
    ? profile.theme
    : "creator";

  const themeColor = profileColors.some(
    (item) => item.value.toLowerCase() === String(data.themeColor || "").toLowerCase()
  )
    ? data.themeColor
    : "#788879";

  const avatar = data.profilePhoto || company?.logo;
  const cover = data.coverPhoto || company?.coverImages?.[0]?.image || company?.coverImages?.[0];

  const creatorPlatform = data.creatorPlatform || "Instagram";
  const creatorHandle = String(data.creatorHandle || "").replace(/^@/, "");
  const creatorLink = creatorPlatformUrl(creatorPlatform, creatorHandle);

  const socialLinks = asList(data.socialLinks)
    .map((item) => ({
      ...item,
      safeHref: safeUrl(item.url),
    }))
    .filter((item) => item.safeHref);

  const customLinks = asList(data.customLinks)
    .map((item) => ({
      ...item,
      safeHref: safeUrl(item.url),
    }))
    .filter((item) => item.safeHref);

  const appleMusicLink = safeUrl(data.appleMusicUrl);
  const websiteLink = safeUrl(data.website || company?.contact?.website);
  const bookingLink = safeUrl(data.bookingUrl);
  const reviewLink = safeUrl(data.reviewUrl);

  const location =
    typeof (company?.location || data.location) === "string"
      ? company?.location || data.location
      : [
          (company?.location || data.location)?.address,
          (company?.location || data.location)?.city,
          (company?.location || data.location)?.state,
          (company?.location || data.location)?.country,
        ]
          .filter(Boolean)
          .join(", ");

  async function track(eventType, eventKey = "") {
    try {
      await apiRequest(
        `/public/digital-profile/${encodeURIComponent(slug)}/event`,
        {
          method: "POST",
          body: {
            eventType,
            eventKey,
            sessionId: getSessionId(),
          },
        }
      );
    } catch {
      // Analytics should not block profile interactions.
    }
  }

  async function share() {
    const url = window.location.href;

    try {
      if (navigator.share) {
        await navigator.share({
          title: displayName,
          url,
        });
      } else {
        await navigator.clipboard.writeText(url);
        setLeadMessage("Profile link copied.");
      }

      await track("save", "share");
    } catch {
      // Share dialog dismissed.
    }
  }

  async function downloadVcard() {
    await downloadRichVcard({
      data,
      company,
      profileUrl: window.location.href,
      fallbackName: displayName,
    });
    track("vcard_download");
  }

  const experiences = asList(data.experience);
  const education = asList(data.education);
  const services = asList(data.services);
  const products = asList(data.products);
  const portfolio = asList(data.portfolio);
  const gallery = asList(data.gallery);
  const articles = asList(data.articles);
  const socialPosts = asList(data.socialPosts);
  const skills = asList(data.skills);
  const certifications = asList(data.certifications);
  const testimonials = asList(data.testimonials);
  const faqs = asList(data.faqs);
  const files = asList(data.files);
  const languages = asList(data.languages);
  const openingHours = asList(data.openingHours);

  const socialItems = [
    ...(creatorLink && safeUrl(creatorLink)
      ? [{ platform: creatorPlatform, url: creatorLink }]
      : []),
    ...socialLinks,
    ...(appleMusicLink
      ? [{ platform: "Apple Music", url: appleMusicLink }]
      : []),
    ...customLinks.map((item) => ({
      platform: item.label || "Custom link",
      url: item.safeHref,
    })),
  ];

  function goToTestimonial(index) {
    if (!testimonials.length || !testimonialTrackRef.current) return;

    const nextIndex =
      (index + testimonials.length) % testimonials.length;

    setTestimonialIndex(nextIndex);

    testimonialTrackRef.current.scrollTo({
      left: nextIndex * testimonialTrackRef.current.clientWidth,
      behavior: "smooth",
    });
  }

  function handleTestimonialScroll() {
    const track = testimonialTrackRef.current;
    if (!track) return;

    const width = Math.max(track.clientWidth, 1);
    const nextIndex = Math.round(track.scrollLeft / width);

    setTestimonialIndex((current) =>
      current === nextIndex ? current : nextIndex
    );
  }

  function openGallery(index) {
    setActiveGalleryIndex(index);
  }

  function closeGallery() {
    setActiveGalleryIndex(null);
  }

  function moveGallery(direction) {
    setActiveGalleryIndex((current) => {
      if (current === null || !gallery.length) return current;
      return (current + direction + gallery.length) % gallery.length;
    });
  }

  useEffect(() => {
    if (activeGalleryIndex === null) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setActiveGalleryIndex(null);
      }

      if (event.key === "ArrowLeft" && gallery.length > 1) {
        setActiveGalleryIndex((current) =>
          current === null ? current : (current - 1 + gallery.length) % gallery.length
        );
      }

      if (event.key === "ArrowRight" && gallery.length > 1) {
        setActiveGalleryIndex((current) =>
          current === null ? current : (current + 1) % gallery.length
        );
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeGalleryIndex, gallery.length]);

  if (loading) {
    return (
      <main className="cm-state">
        <Loader label="Loading profile..." />
      </main>
    );
  }

  if (payload?.state === "subscription_ended") {
    return (
      <main className="cm-state">
        <span className="cm-state-brand">BLINQ</span>
        <h1>This profile is temporarily unavailable</h1>
        <p>The profile owner's subscription has ended.</p>
      </main>
    );
  }

  if (error || !payload || !profile || payload.error) {
    return (
      <main className="cm-state">
        <h1>This profile is unavailable</h1>
        <p>{error || payload?.error || "We couldn't load this profile."}</p>
        <Link to="/">Blinq</Link>
      </main>
    );
  }

  // Dynamic Builder Renderer (exact parity with Creator Studio Mobile Preview)
  if (profile.profileKind === "creator") {
    return (
      <>
        <DynamicProfileView
          profile={data}
          builderConfig={data.builderConfig || null}
          preview={false}
          onSaveContact={downloadVcard}
          onShare={share}
          onTrack={track}
          footerSlot={
            <section style={{ padding: "6px 16px 10px" }}>
              <PublicProfileContactForm slug={slug} profileName={displayName} />
            </section>
          }
        />
        <LeadCapturePopup slug={slug} profileName={displayName} />
        {leadMessage && (
          <div className="cm-toast" role="status">
            {leadMessage}
          </div>
        )}
      </>
    );
  }

  return (
    <main
      className={`cm-page cm-theme-${theme}`}
      style={{
        "--cm-accent": themeColor,
        "--cm-accent-text": getAccentTextColor(themeColor),
        "--cm-readable": getReadableAccent(themeColor, theme),
      }}
    >
      <article className="cm-shell" id="cm-top">

        {/* TOP NAVIGATION */}

        <header className="cm-nav">
          <a href="#cm-top" className="cm-brand">
            <span className="cm-brand-symbol">B</span>
            <span>BLINQ</span>
          </a>

          <button
            type="button"
            className="cm-share-button"
            onClick={share}
            aria-label="Share profile"
          >
            <span>↗</span>
            Share
          </button>
        </header>

        {/* HERO */}

        <section className="cm-hero">
          <div className="cm-cover">
            {cover ? (
              <Photo src={cover} alt="Profile cover" />
            ) : (
              <div className="cm-cover-pattern">
                <span>PERSONAL</span>
                <span>IDENTITY</span>
              </div>
            )}

            <div className="cm-cover-overlay" />

            <span className="cm-cover-caption">
              A LITTLE SPACE ON THE INTERNET
            </span>

            <span className="cm-cover-number">01 / 01</span>
          </div>

          <div className="cm-hero-body">
            <div className="cm-avatar-row">
              <div className="cm-avatar">
                {avatar ? (
                  <Photo src={avatar} alt={displayName} />
                ) : (
                  <span>{displayName.charAt(0).toUpperCase()}</span>
                )}
              </div>

              <div className="cm-profile-tag">
                <i />
                {data.niche || "CREATOR PROFILE"}
              </div>
            </div>

            {company?.companyName && (
              <p className="cm-company-label">
                {company.companyName}
              </p>
            )}

            <h1>{displayName}</h1>

            {data.headline || data.designation ? (
              <p className="cm-headline">
                {data.headline || data.designation}
              </p>
            ) : null}

            {(data.bio || data.about) && (
              <p className="cm-hero-bio">
                {data.bio || data.about}
              </p>
            )}

            {data.audience && (
              <span className="cm-audience">
                Creating for {data.audience}
              </span>
            )}

            <div className="cm-hero-actions">
              {data.vcardEnabled !== false && (
                <button
                  type="button"
                  className="cm-primary-button"
                  onClick={downloadVcard}
                >
                  <span>↓</span> Save Contact
                </button>
              )}

              <button
                type="button"
                className="cm-secondary-button"
                onClick={share}
              >
                <span>↗</span> Share Profile
              </button>
            </div>

            {creatorLink && safeUrl(creatorLink) && (
              <a
                href={safeUrl(creatorLink)}
                target="_blank"
                rel="noreferrer"
                className="cm-featured-social"
                onClick={() => track("link_click", creatorPlatform)}
              >
                <SocialIcon platform={creatorPlatform} />
                <span>
                  <small>FOLLOW ME ON {creatorPlatform.toUpperCase()}</small>
                  <strong>@{creatorHandle}</strong>
                </span>
                <b>↗</b>
              </a>
            )}

            {websiteLink && (
              <a
                href={websiteLink}
                target="_blank"
                rel="noreferrer"
                className="cm-website-link"
                onClick={() => track("link_click", "website")}
              >
                <span className="cm-website-icon">⌘</span>
                <span className="cm-website-copy">
                  <small>MY WEBSITE</small>
                  <strong>Visit website</strong>
                </span>
                <b>↗</b>
              </a>
            )}
          </div>

          <div className="cm-hero-footer">
            <span>PERSONALITY</span>
            <span>CREATIVITY</span>
            <span>CONNECTION</span>
          </div>
        </section>

        {/* ABOUT */}

        {(data.about || data.bio) && (
          <section className="cm-section cm-about">
            <SectionTitle
              number="01"
              label="GET TO KNOW ME"
              title="A little more about my world."
              description="The person, the passion and the story behind the profile."
            />

            <div className="cm-about-content">
              {data.about && <p>{data.about}</p>}
              {data.bio && data.about && (
                <p className="cm-about-secondary">{data.bio}</p>
              )}
              {data.bio && !data.about && <p>{data.bio}</p>}
            </div>

            {location && (
              <div className="cm-location">
                <span>⌖</span>
                {location}
              </div>
            )}
          </section>
        )}

        {/* SOCIAL LINKS */}

        {socialItems.length > 0 && (
          <section className="cm-section cm-social-section">
            <SectionTitle
              number="02"
              label="FIND ME ONLINE"
              title="Let's stay connected."
              description="Follow my journey and explore what I share."
            />

            <div className="cm-social-grid">
              {socialItems.map((item, index) => (
                <a
                  key={`${item.platform}-${index}`}
                  href={safeUrl(item.url)}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => track("link_click", item.platform)}
                  className="cm-social-card"
                >
                  <SocialIcon platform={item.platform} />
                  <span>{item.platform}</span>
                  <b>↗</b>
                </a>
              ))}
            </div>
          </section>
        )}

        {/* SERVICES */}

        {services.length > 0 && (
          <section className="cm-section cm-services-section">
            <SectionTitle
              number="03"
              label="WHAT I DO"
              title="How I can help."
              description="A closer look at the services and expertise I offer."
            />

            <div className="cm-service-list">
              {services.map((item, index) => (
                <article className="cm-service-card" key={item._id || index}>
                  <div className="cm-service-top">
                    <span>0{index + 1}</span>
                    <span>✳</span>
                  </div>
                  <h3>{item.title}</h3>
                  {item.description && <p>{item.description}</p>}
                  {safeUrl(item.bookingUrl) && (
                    <a
                      href={safeUrl(item.bookingUrl)}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => track("cta_click", item.title)}
                    >
                      Explore service <span>↗</span>
                    </a>
                  )}
                </article>
              ))}
            </div>
          </section>
        )}

        {/* PRODUCTS */}

        {products.length > 0 && (
          <section className="cm-section cm-products-section">
            <SectionTitle
              number="04"
              label="FEATURED PRODUCTS"
              title="Made with purpose."
              description="Explore products and things worth sharing."
            />

            <div className="cm-product-list">
              {products.map((item, index) => (
                <article className="cm-product-card" key={item._id || index}>
                  {item.image && (
                    <Photo
                      src={item.image}
                      alt={item.name}
                      className="cm-product-image"
                    />
                  )}
                  <div className="cm-product-info">
                    <span className="cm-card-kicker">
                      PRODUCT / 0{index + 1}
                    </span>
                    <h3>{item.name}</h3>
                    {item.description && <p>{item.description}</p>}
                    {item.price && <strong>{item.price}</strong>}
                    {safeUrl(item.url) && (
                      <a href={safeUrl(item.url)} target="_blank" rel="noreferrer">
                        View product ↗
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* PORTFOLIO */}

        {portfolio.length > 0 && (
          <section className="cm-section cm-portfolio-section">
            <SectionTitle
              number="05"
              label="SELECTED WORK"
              title="Things I've created."
              description="A collection of projects, ideas and creative work."
            />

            <div className="cm-portfolio-list">
              {portfolio.map((item, index) => (
                <article className="cm-portfolio-card" key={item._id || index}>
                  {item.image ? (
                    <Photo
                      src={item.image}
                      alt={item.title}
                      className="cm-portfolio-image"
                    />
                  ) : (
                    <div className="cm-portfolio-placeholder">✳</div>
                  )}

                  <div className="cm-portfolio-info">
                    <span>PROJECT 0{index + 1}</span>
                    <h3>{item.title}</h3>
                    {item.description && <p>{item.description}</p>}
                    {safeUrl(item.url) && (
                      <a href={safeUrl(item.url)} target="_blank" rel="noreferrer">
                        View project ↗
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* GALLERY */}

        {gallery.length > 0 && (
          <section className="cm-section cm-gallery-section">
            <div className="cm-gallery-heading-row">
              <SectionTitle
                number="06"
                label="VISUAL STORIES"
                title="A collection of moments."
                description="A visual diary of the things, places and stories worth remembering."
              />
              <span className="cm-gallery-count">
                {String(gallery.length).padStart(2, "0")} FRAMES
              </span>
            </div>

            <div className={`cm-gallery cm-gallery-count-${Math.min(gallery.length, 6)}`}>
              {gallery.map((item, index) => (
                <button
                  type="button"
                  className={`cm-gallery-item cm-gallery-item--${index % 6}`}
                  key={item._id || index}
                  onClick={() => openGallery(index)}
                  aria-label={`Open gallery image ${index + 1}`}
                >
                  <span className="cm-gallery-frame">
                    <Photo
                      src={item.image}
                      alt={item.title || `Creator gallery image ${index + 1}`}
                      className="cm-gallery-image"
                    />
                    <span className="cm-gallery-view">
                      <span>VIEW IMAGE</span>
                      <b>↗</b>
                    </span>
                  </span>
                  <span className="cm-gallery-index">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </button>
              ))}
            </div>

            {activeGalleryIndex !== null && gallery[activeGalleryIndex] && (
              <div
                className="cm-lightbox"
                role="dialog"
                aria-modal="true"
                aria-label="Gallery image viewer"
                onClick={(event) => {
                  if (event.target === event.currentTarget) closeGallery();
                }}
              >
                <button
                  type="button"
                  className="cm-lightbox-close"
                  onClick={closeGallery}
                  aria-label="Close image viewer"
                >
                  ×
                </button>

                {gallery.length > 1 && (
                  <button
                    type="button"
                    className="cm-lightbox-arrow cm-lightbox-prev"
                    onClick={() => moveGallery(-1)}
                    aria-label="Previous image"
                  >
                    ‹
                  </button>
                )}

                <div className="cm-lightbox-content">
                  <Photo
                    src={gallery[activeGalleryIndex].image}
                    alt={gallery[activeGalleryIndex].title || `Gallery image ${activeGalleryIndex + 1}`}
                    className="cm-lightbox-image"
                  />
                  <span className="cm-lightbox-counter">
                    {String(activeGalleryIndex + 1).padStart(2, "0")}
                    {" / "}
                    {String(gallery.length).padStart(2, "0")}
                  </span>
                </div>

                {gallery.length > 1 && (
                  <button
                    type="button"
                    className="cm-lightbox-arrow cm-lightbox-next"
                    onClick={() => moveGallery(1)}
                    aria-label="Next image"
                  >
                    ›
                  </button>
                )}
              </div>
            )}
          </section>
        )}

        {/* ARTICLES */}

        {articles.length > 0 && (
          <section className="cm-section cm-articles-section">
            <SectionTitle
              number="07"
              label="THOUGHTS & IDEAS"
              title="Words worth reading."
            />

            <div className="cm-article-list">
              {articles.map((item, index) => (
                <article key={item._id || index}>
                  <span>0{index + 1}</span>
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.description || item.excerpt}</p>
                    {safeUrl(item.url) && (
                      <a href={safeUrl(item.url)} target="_blank" rel="noreferrer">
                        Read article ↗
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* SOCIAL POSTS */}

        {socialPosts.length > 0 && (
          <section className="cm-section cm-posts-section">
            <SectionTitle
              number="08"
              label="LATEST CONTENT"
              title="A little more from my feed."
            />

            <div className="cm-post-list">
              {socialPosts.map((item, index) => (
                <a
                  key={item._id || index}
                  href={safeUrl(item.url) || undefined}
                  target={safeUrl(item.url) ? "_blank" : undefined}
                  rel="noreferrer"
                  className="cm-post-card"
                >
                  <span>{platformIcons[item.platform] || "↗"}</span>
                  <div>
                    <small>{item.platform || "FEATURED POST"}</small>
                    <strong>{item.title || "View featured content"}</strong>
                  </div>
                  <b>↗</b>
                </a>
              ))}
            </div>
          </section>
        )}

        {/* EXPERIENCE */}

        {experiences.length > 0 && (
          <section className="cm-section cm-journey-section">
            <SectionTitle
              number="09"
              label="MY JOURNEY"
              title="Experience that shaped me."
              description="The places, people and opportunities along the way."
            />

            <div className="cm-timeline">
              {experiences.map((item, index) => (
                <article key={item._id || index}>
                  <span className="cm-timeline-dot" />
                  <small>{item.from} — {item.to || "Present"}</small>
                  <h3>{item.role}</h3>
                  <strong>{item.company}</strong>
                  {item.description && <p>{item.description}</p>}
                </article>
              ))}
            </div>
          </section>
        )}

        {/* EDUCATION */}

        {education.length > 0 && (
          <section className="cm-section cm-education-section">
            <SectionTitle
              number="10"
              label="EDUCATION"
              title="Always learning."
            />

            <div className="cm-education-list">
              {education.map((item, index) => (
                <article key={item._id || index}>
                  <span>✳</span>
                  <div>
                    <small>{item.year}</small>
                    <h3>{item.qualification}</h3>
                    <strong>{item.school}</strong>
                    {item.description && <p>{item.description}</p>}
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* SKILLS */}

        {skills.length > 0 && (
          <section className="cm-section cm-skills-section">
            <SectionTitle
              number="11"
              label="MY CAPABILITIES"
              title="Things I bring to the table."
            />

            <div className="cm-skill-list">
              {skills.map((item, index) => (
                <span key={index}>
                  {typeof item === "string" ? item : item?.name}
                </span>
              ))}
            </div>
          </section>
        )}

        {/* CERTIFICATIONS */}

        {certifications.length > 0 && (
          <section className="cm-section cm-certifications-section">
            <SectionTitle
              number="12"
              label="CREDENTIALS"
              title="Learning never stops."
            />

            <div className="cm-certification-list">
              {certifications.map((item, index) => (
                <article key={item._id || index}>
                  <span>✧</span>
                  <div>
                    <h3>{item.name}</h3>
                    <p>{item.issuer}</p>
                  </div>
                  {safeUrl(item.url) && (
                    <a href={safeUrl(item.url)} target="_blank" rel="noreferrer">
                      ↗
                    </a>
                  )}
                </article>
              ))}
            </div>
          </section>
        )}

        {/* LANGUAGES */}

        {languages.length > 0 && (
          <section className="cm-section cm-language-section">
            <SectionTitle
              number="13"
              label="LANGUAGES"
              title="Connecting beyond words."
            />

            <div className="cm-language-list">
              {languages
                .map((item) =>
                  typeof item === "string" ? item : item?.language
                )
                .filter(Boolean)
                .map((item, index) => (
                  <span key={index}>{item}</span>
                ))}
            </div>
          </section>
        )}

        {/* TESTIMONIALS */}

        {testimonials.length > 0 && (
          <section className="cm-section cm-testimonials-section">
            <div className="cm-testimonial-heading">
              <SectionTitle
                number="14"
                label="KIND WORDS"
                title="What people say."
                description="A few words from the people I've had the pleasure of working with."
              />

              {testimonials.length > 1 && (
                <div className="cm-carousel-arrows">
                  <button
                    type="button"
                    onClick={() => goToTestimonial(testimonialIndex - 1)}
                    aria-label="Previous testimonial"
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    onClick={() => goToTestimonial(testimonialIndex + 1)}
                    aria-label="Next testimonial"
                  >
                    →
                  </button>
                </div>
              )}
            </div>

            <div
              className="cm-testimonial-viewport"
              ref={testimonialTrackRef}
              onScroll={handleTestimonialScroll}
              aria-label="Testimonials carousel"
            >
              <div className="cm-testimonial-track">
                {testimonials.map((item, index) => (
                  <article
                    className="cm-testimonial-slide"
                    key={item._id || index}
                    aria-label={`Testimonial ${index + 1} of ${testimonials.length}`}
                  >
                    <div className="cm-testimonial-card">
                      <div className="cm-testimonial-card-top">
                        <span className="cm-quote-mark">“</span>
                        <span className="cm-testimonial-kicker">
                          CLIENT NOTE / {String(index + 1).padStart(2, "0")}
                        </span>
                      </div>

                      <blockquote>{item.quote}</blockquote>

                      <div className="cm-review-author">
                        {item.image ? (
                          <Photo
                            src={item.image}
                            alt={item.name || "Reviewer"}
                          />
                        ) : (
                          <span className="cm-review-avatar-fallback">
                            {(item.name || "A").charAt(0).toUpperCase()}
                          </span>
                        )}
                        <div>
                          <strong>{item.name}</strong>
                          <small>{item.role}</small>
                        </div>
                        <span className="cm-review-verified">✳</span>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>

            {testimonials.length > 1 && (
              <div className="cm-carousel-footer">
                <div className="cm-carousel-dots" aria-label="Choose testimonial">
                  {testimonials.map((item, index) => (
                    <button
                      type="button"
                      key={item._id || index}
                      className={testimonialIndex === index ? "is-active" : ""}
                      onClick={() => goToTestimonial(index)}
                      aria-label={`Show testimonial ${index + 1}`}
                      aria-current={testimonialIndex === index ? "true" : undefined}
                    />
                  ))}
                </div>
                <span>
                  {String(testimonialIndex + 1).padStart(2, "0")}
                  {" / "}
                  {String(testimonials.length).padStart(2, "0")}
                </span>
              </div>
            )}
          </section>
        )}

        {/* FILES */}

        {files.length > 0 && (
          <section className="cm-section cm-files-section">
            <SectionTitle
              number="15"
              label="RESOURCES"
              title="Documents & downloads."
            />

            <div className="cm-file-list">
              {files.map((item, index) => (
                <a
                  href={safeUrl(item.url)}
                  target="_blank"
                  rel="noreferrer"
                  key={item._id || index}
                  onClick={() => track("link_click", item.title)}
                >
                  <span>▤</span>
                  <strong>{item.title || "Open document"}</strong>
                  <b>↓</b>
                </a>
              ))}
            </div>
          </section>
        )}

        {/* OPENING HOURS */}

        {openingHours.length > 0 && (
          <section className="cm-section cm-hours-section">
            <SectionTitle
              number="16"
              label="AVAILABILITY"
              title="When you can reach me."
            />

            {openingHours.map((item, index) => (
              <div className="cm-hours-row" key={index}>
                <span>{item.day}</span>
                <strong>{item.open} – {item.close}</strong>
              </div>
            ))}
          </section>
        )}

        {/* COMPANY */}

        {company && (
          <section className="cm-section cm-company-section">
            <div className="cm-company-header">
              {company.logo && (
                <Photo
                  src={company.logo}
                  alt={company.companyName}
                />
              )}
              <div>
                <small>ASSOCIATED WITH</small>
                <h2>{company.companyName}</h2>
              </div>
            </div>

            {company.about && <p>{company.about}</p>}
            {!company.about && company.description && (
              <p>{company.description}</p>
            )}

            {asList(company.ctas).map((item, index) => (
              <a
                key={index}
                href={safeUrl(item.url || item.bookingUrl) || undefined}
                target="_blank"
                rel="noreferrer"
              >
                {item.label || item.title || "Learn more"} ↗
              </a>
            ))}
          </section>
        )}

        {/* CONTACT DETAILS */}

        {(data.contactPhone ||
          data.contactEmail ||
          data.emailSignature ||
          company?.contact?.phone ||
          company?.contact?.email ||
          location) && (
          <section className="cm-contact-details">
            {(data.contactEmail || company?.contact?.email) && (
              <a href={`mailto:${data.contactEmail || company.contact.email}`}>
                <small>EMAIL</small>
                <span>{data.contactEmail || company.contact.email}</span>
              </a>
            )}

            {(data.contactPhone || company?.contact?.phone) && (
              <a href={`tel:${toInternationalPhone(data.contactPhone || company.contact.phone, data.contactPhoneCountryCode || company?.contact?.phoneCountryCode)}`}>
                <small>PHONE</small>
                <span>{data.contactPhone || company.contact.phone}</span>
              </a>
            )}


            {location && (
              <div>
                <small>LOCATION</small>
                <span>{location}</span>
              </div>
            )}

            {data.emailSignature && (
              <div>
                <small>MESSAGE</small>
                <span>{data.emailSignature}</span>
              </div>
            )}
          </section>
        )}

        {/* FAQ */}

        {faqs.length > 0 && (
          <section className="cm-section cm-faq">
            <SectionTitle
              number="17"
              label="GOOD TO KNOW"
              title="Frequently asked questions."
            />

            {faqs.map((item, index) => (
              <details key={item._id || index}>
                <summary>{item.question}<span className="faq-toggle-icon" aria-hidden="true" /></summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </section>
        )}

        {/* CONTACT */}

        <section className="cm-contact" id="cm-contact">
            <div className="cm-contact-top">
              <span>LET'S MAKE SOMETHING HAPPEN</span>
              <span>✳</span>
            </div>

            <h2>
              Every great idea
              <br />
              starts with a <em>hello.</em>
            </h2>

            <p>
              Have a project, opportunity or something interesting
              to discuss? Let's connect.
            </p>

            <div className="cm-contact-actions">
              {(data.collaborationEmail ||
                data.contactEmail ||
                company?.contact?.email) && (
                <a
                  href={`mailto:${data.collaborationEmail || company?.contact?.email || data.contactEmail}`}
                >
                  Send an email ↗
                </a>
              )}

              {bookingLink && (
                <a
                  href={bookingLink}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => track("cta_click", "booking")}
                >
                  Book a meeting ↗
                </a>
              )}

              {reviewLink && data.reviewCollectionEnabled && (
                <a href={reviewLink} target="_blank" rel="noreferrer">
                  Leave a review ↗
                </a>
              )}
            </div>

          </section>

        {/* CONTACT FORM — LAST CONTENT SECTION */}

        <section className="cm-section cm-contact-form-section" id="cm-message">
          <div className="cm-contact-form-heading">
            <span className="cm-eyebrow">
              <span>18</span>
              <i />
              START A CONVERSATION
            </span>
            <strong>Send a message.</strong>
            <span>Share a few details and I'll get back to you.</span>
          </div>

          <PublicProfileContactForm
            slug={slug}
            profileName={displayName}
          />
        </section>

        {/* FOOTER */}

        <footer className="cm-footer">
          <a href="#cm-top" className="cm-footer-brand">
            <span>B</span>
            BLINQ
          </a>

          <p>Made to leave a lasting impression.</p>

          <div>
            <span>POWERED BY BLINQ</span>
            <span>© {new Date().getFullYear()}</span>
          </div>
        </footer>

      </article>

      <LeadCapturePopup
        slug={slug}
        profileName={displayName}
      />

      {leadMessage && (
        <div className="cm-toast" role="status">
          {leadMessage}
        </div>
      )}
    </main>
  );
}
