
import { useNotificationMessage } from '../../../common/notifications.js';
import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { apiAssetUrl, apiRequest } from "../../../api/client.js";
import Loader from "../../../components/common/Loader.jsx";
import "./PublicFeedbackPage.css";

function createSessionId() {
  const key = "Blinq.scan-session";
  let value = sessionStorage.getItem(key);

  if (!value) {
    value =
      globalThis.crypto?.randomUUID?.() ||
      `${Date.now()}-${Math.random().toString(16).slice(2)}`;

    sessionStorage.setItem(key, value);
  }

  return value;
}

export default function PublicFeedbackPage() {
  const { publicCode } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const scanSession = useMemo(createSessionId, []);

  const source =
    new URLSearchParams(location.search).get("source") === "nfc"
      ? "nfc"
      : "qr";

  const [business, setBusiness] = useState(null);
  const [cardDesign, setCardDesign] = useState("classic");
  const [themeColor, setThemeColor] = useState("#16834a");
  const [subscriptionEnded, setSubscriptionEnded] = useState(false);
  const [trackingId, setTrackingId] = useState("");
  const [rating, setRating] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [selectedTags, setSelectedTags] = useState([]);
  const [draftLang, setDraftLang] = useState("en");
  const [drafting, setDrafting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useNotificationMessage("error");

  const businessName = business?.name;
  const businessLogoUrl = business?.logo
    ? apiAssetUrl(business.logo)
    : null;

 useEffect(() => {
  // Save original page metadata
  const originalTitle = document.title;

  const originalDescription = document.querySelector(
    'meta[name="description"]'
  );

  const originalDescriptionContent =
    originalDescription?.getAttribute("content");

  // Save original favicons
  const originalFavicons = [
    ...document.querySelectorAll(
      'link[rel="icon"], link[rel="shortcut icon"]'
    ),
  ];
  
  // Dynamic business title
  document.title = `${businessName} | Feedback | Blinq`;

  // Dynamic meta description
  let description = originalDescription;

  if (!description) {
    description = document.createElement("meta");
    description.name = "description";
    document.head.appendChild(description);
  }

  description.content = `Share your feedback and review ${businessName}. Your experience helps us improve our service.`;

  // Remove existing favicon declarations
  originalFavicons.forEach((link) => link.remove());

  if (!businessLogoUrl) return;

  // Create circular favicon
  const favicon = document.createElement("link");
  favicon.id = "blinq-business-favicon";
  favicon.rel = "icon";
  favicon.type = "image/png";

  const img = new Image();
  img.crossOrigin = "anonymous";

  let cancelled = false;

  img.onload = () => {
    if (cancelled) return;

    const canvas = document.createElement("canvas");
    canvas.width = 128;
    canvas.height = 128;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Circular clipping
    ctx.beginPath();
    ctx.arc(64, 64, 64, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();

    // Center crop (cover)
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

  img.src = businessLogoUrl;

  return () => {
    cancelled = true;

    favicon.remove();

    // Restore original title
    document.title = originalTitle;

    // Restore original description
    if (originalDescription) {
      originalDescription.content =
        originalDescriptionContent || "";
    } else {
      description?.remove();
    }

    // Restore original favicons
    originalFavicons.forEach((link) => {
      document.head.appendChild(link);
    });
  };
}, [businessLogoUrl, businessName]);

  useEffect(() => {
    let cancelled = false;

    apiRequest(
      `/public/google-review/${encodeURIComponent(publicCode)}?source=${source}&sessionId=${encodeURIComponent(scanSession)}`
    )
      .then((result) => {
        if (cancelled) return;

        if (result.data.state === "subscription_ended") {
          setSubscriptionEnded(true);
          return;
        }

        setBusiness(result.data.business);

        setCardDesign(
          ["classic", "review-gradient", "midnight"].includes(
            result.data.cardDesign
          )
            ? result.data.cardDesign
            : "classic"
        );

        setThemeColor(result.data.themeColor || "#16834a");
        setTrackingId(result.data.trackingId);
      })
      .catch((requestError) => {
        if (!cancelled) {
          setError(
            requestError.message || "This review card is unavailable."
          );
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [publicCode, scanSession, source]);

  async function handleGenerateDraft() {
    if (!rating) {
      setError("Tap a star rating first so we can draft your review.");
      return;
    }
    setError("");
    setDrafting(true);
    try {
      const result = await apiRequest(
        `/public/google-review/${encodeURIComponent(publicCode)}/draft`,
        {
          method: "POST",
          body: { rating, highlights: selectedTags, language: draftLang },
        }
      );
      if (result?.data?.draft) {
        setFeedback(result.data.draft);
      }
    } catch {
      setError("Could not generate a draft right now. Feel free to type your own!");
    } finally {
      setDrafting(false);
    }
  }

  const positiveChips = ["Friendly Staff", "Fast Service", "Great Quality", "Clean Place", "Good Value", "Recommended"];
  const improveChips = ["Wait Time", "Pricing", "Quality", "Cleanliness", "Communication", "Follow-up"];
  const activeChips = rating >= 4 ? positiveChips : improveChips;

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!rating) {
      setError("Choose a star rating before continuing.");
      return;
    }

    const message = feedback.trim();

    if (message.length < 3) {
      setError("Please write a little more about your experience.");
      return;
    }

    const shouldRedirectToGoogle = rating >= 3;

    // Open synchronously during the tap to avoid popup blockers.
    const reviewTab = shouldRedirectToGoogle
      ? window.open("about:blank", "_blank")
      : null;

    const copyPromise = shouldRedirectToGoogle
      ? navigator.clipboard
        ?.writeText(message)
        .then(() => true)
        .catch(() => false) || Promise.resolve(false)
      : Promise.resolve(false);

    setIsSubmitting(true);

    try {
      const copyStatus = await copyPromise;

      const result = await apiRequest(
        `/public/google-review/${encodeURIComponent(publicCode)}/feedback`,
        {
          method: "POST",
          body: {
            rating,
            feedback: message,
            trackingId,
            copyStatus: shouldRedirectToGoogle
              ? copyStatus
                ? "success"
                : "failed"
              : "pending",
          },
        }
      );

      const googleReviewUrl = result.data.googleReviewUrl;
      let googleOpened = false;

      try {
        if (shouldRedirectToGoogle) {
          const destination = new URL(googleReviewUrl);

          if (
            reviewTab &&
            !reviewTab.closed &&
            ["https:", "http:"].includes(destination.protocol)
          ) {
            reviewTab.location.href = destination.href;
            googleOpened = true;

            try {
              reviewTab.opener = null;
            } catch {
              // Some browsers prevent opener changes after navigation.
            }
          }
        }
      } catch {
        if (reviewTab && !reviewTab.closed) {
          reviewTab.close();
        }
      }

      navigate("/thank-you", {
        replace: true,
        state: {
          businessName: result.data.businessName,
          feedback: result.data.feedback,
          rating: result.data.rating ?? rating,
          googleReviewUrl: shouldRedirectToGoogle
            ? googleReviewUrl
            : "",
          googleOpened,
          copied: copyStatus,
        },
      });
    } catch (requestError) {
      if (reviewTab && !reviewTab.closed) {
        reviewTab.close();
      }

      if (
        requestError.message?.toLowerCase().includes("subscription has ended")
      ) {
        setSubscriptionEnded(true);
      } else {
        setError(
          requestError.message ||
          "We couldn’t save your feedback. Please try again."
        );
      }

      setIsSubmitting(false);
    }
  }

  if (isLoading) {
    return (
      <main className="public-review">
        <section className="public-review__card public-review__card--loading">
          <Loader variant="inline" label="Loading feedback form..." />
        </section>
      </main>
    );
  }

  if (subscriptionEnded) {
    return (
      <main className="public-review">
        <section className="public-review__card public-review__ended">
          <div className="public-review__brand">
            Blinq <span>· Card status</span>
          </div>

          <div className="public-review__ended-icon" aria-hidden="true">
            i
          </div>

          <p className="public-review__eyebrow">
            CARD TEMPORARILY UNAVAILABLE
          </p>

          <h1>This review card is no longer active.</h1>

          <p className="public-review__intro">
            The business’s Blinq subscription has ended, so this QR/NFC
            card can’t open the feedback form right now. Please contact
            the business directly.
          </p>

          <Link className="public-review__home" to="/">
            Go to Blinq
          </Link>
        </section>
      </main>
    );
  }

  if (!business) {
    return (
      <main className="public-review">
        <section className="public-review__card">
          <div className="public-review__brand">Blinq</div>

          <h1>This card isn’t available</h1>

          <p>{error || "Please ask the business for help."}</p>

          <Link className="public-review__home" to="/">
            Go to Blinq
          </Link>
        </section>
      </main>
    );
  }

  
return (
  <main className="emerald-review">
    <header className="emerald-header">
      <div className="emerald-brand">
        <img
          src="/src/assets/Blinq_Logo_Pack/02_Symbol_Only/Transparent/blinq-symbol-512px.png"
          alt="Blinq"
          className="emerald-brand-logo"
        />
        <span className="emerald-brand-word">Blinq</span>
      </div>

      <div className="emerald-google-badge">
        <span className="emerald-google-g">G</span>
        <span>Google Review</span>
      </div>
    </header>

    <section className="emerald-main">
      <div className="emerald-hero">
        <div className="emerald-hero-arch">
          <div className="emerald-hero-scene">
            <div className="emerald-scene-light emerald-scene-light--one" />
            <div className="emerald-scene-light emerald-scene-light--two" />
            <div className="emerald-scene-window">
              <span />
              <span />
              <span />
            </div>
          </div>
        </div>

        <div className="emerald-logo">
          {businessLogoUrl ? (
            <img src={businessLogoUrl} alt={business?.name || "Business"} />
          ) : (
            <span>{business?.name?.charAt(0) || "B"}</span>
          )}
        </div>

        <div className="emerald-business-name">
          {business?.name}
        </div>

        <div className="emerald-business-caption">
          <span />
          THANK YOU FOR VISITING
          <span />
        </div>
      </div>

      <div className="emerald-heading">
        <h1>
          We'd love to hear
          <br />
          <em>from you.</em>
        </h1>

        <div className="emerald-heading-decoration" />

      </div>

      <div className="emerald-rating">
        <div className="emerald-section-label">
          How was your experience?
        </div>

        <div className="emerald-stars">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              className={`emerald-star ${rating >= star ? "is-active" : ""}`}
              onClick={() => setRating(star)}
              aria-label={`Rate ${star} out of 5`}
            >
              <svg viewBox="0 0 24 24">
                <path d="M12 2.8l2.76 5.59 6.17.9-4.47 4.36 1.06 6.18L12 16.9l-5.52 2.93 1.06-6.18L3.07 9.29l6.17-.9L12 2.8z" />
              </svg>
            </button>
          ))}
        </div>

        <div className="emerald-rating-message">
          {!rating && "Tap a star to rate your experience"}
          {rating === 1 && "We're sorry. Please tell us how we can improve."}
          {rating === 2 && "Thank you. We'd love to do better."}
          {rating === 3 && "Thank you for sharing your experience."}
          {rating === 4 && "We're glad you had a great experience."}
          {rating === 5 && "We're delighted you loved your experience!"}
        </div>
      </div>

      <div className="emerald-feedback">
        <div className="emerald-feedback-heading">
          <span className="emerald-feedback-icon">
            <svg viewBox="0 0 24 24">
              <path d="M4 4h16v13H8l-4 3V4z" />
              <path d="M8 9h8M8 13h6" />
            </svg>
          </span>
          <label htmlFor="emerald-message">
            Share your experience
          </label>
        </div>

        {/* Gemini Customer Review Draft Assistant — Emerald & Brushed Gold Theme */}
        {rating > 0 && (
          <div
            style={{
              marginBottom: 14,
              padding: "13px 14px",
              borderRadius: 16,
              background: "linear-gradient(180deg, #faf4e8 0%, #f3e9d6 100%)",
              border: "1px solid rgba(197, 155, 71, 0.42)",
              boxShadow: "0 6px 18px rgba(11, 53, 40, 0.06)",
            }}
          >
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 6, marginBottom: 10 }}>
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                  color: "#0b3528",
                }}
              >
                Quick highlights (optional)
              </span>
              <div style={{ display: "inline-flex", gap: 4, padding: 2, borderRadius: 999, background: "rgba(11, 53, 40, 0.06)", border: "1px solid rgba(197, 155, 71, 0.28)" }}>
                {[
                  ["en", "EN"],
                  ["hinglish", "Hinglish"],
                  ["hi", "हिन्दी"],
                ].map(([code, lbl]) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setDraftLang(code)}
                    style={{
                      border: 0,
                      background: draftLang === code ? "#0b3528" : "transparent",
                      color: draftLang === code ? "#f0d797" : "#1c4034",
                      borderRadius: 999,
                      padding: "3px 9px",
                      fontSize: 10.5,
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 11 }}>
              {activeChips.map((chip) => {
                const isOn = selectedTags.includes(chip);
                return (
                  <button
                    key={chip}
                    type="button"
                    onClick={() =>
                      setSelectedTags((prev) =>
                        prev.includes(chip) ? prev.filter((c) => c !== chip) : [...prev, chip]
                      )
                    }
                    style={{
                      border: isOn ? "1px solid #c59b47" : "1px solid rgba(197, 155, 71, 0.4)",
                      background: isOn ? "#0b3528" : "#fffaf0",
                      color: isOn ? "#f5e1ab" : "#133a2d",
                      borderRadius: 999,
                      padding: "5px 11px",
                      fontSize: 11.5,
                      fontWeight: 600,
                      cursor: "pointer",
                      boxShadow: isOn ? "0 3px 10px rgba(11, 53, 40, 0.18)" : "none",
                      transition: "all 0.18s ease",
                    }}
                  >
                    {isOn ? "✓ " : "+ "}
                    {chip}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleGenerateDraft}
              disabled={drafting}
              style={{
                width: "100%",
                padding: "9px 14px",
                borderRadius: 12,
                border: "1px solid #c59b47",
                background: "linear-gradient(135deg, #0b3528 0%, #124837 100%)",
                color: "#f2dba0",
                fontSize: 12.5,
                fontWeight: 700,
                letterSpacing: "0.01em",
                cursor: drafting ? "wait" : "pointer",
                boxShadow: "0 6px 16px rgba(11, 53, 40, 0.2)",
              }}
            >
              {drafting ? "✨ Writing your draft..." : "✨ Help me write a review draft"}
            </button>
          </div>
        )}

        <div className="emerald-textarea-wrap">
          <textarea
            id="emerald-message"
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            placeholder="Tell us what you liked, what we can improve, or any other feedback..."
            rows={5}
            maxLength={500}
          />

          <span className="emerald-character-count">
            {feedback.length} / 500
          </span>
        </div>
      </div>

      {error && (
        <div className="emerald-error" role="alert">
          {error}
        </div>
      )}

      <button
        type="button"
        className="emerald-submit"
        onClick={handleSubmit}
        disabled={isSubmitting || rating === 0}
      >
        <span className="emerald-google-g">G</span>
        <span>
          {isSubmitting
            ? "Submitting..."
            : rating >= 3
              ? "Submit on Google"
              : "Send my feedback"}
        </span>
        {!isSubmitting && (
          <span className="emerald-submit-arrow">→</span>
        )}
      </button>

      <div className="emerald-privacy">
        <span className="emerald-privacy-icon">
          <svg viewBox="0 0 24 24">
            <path d="M12 3 20 6v5c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6l8-3z" />
            <path d="m8.5 12 2.3 2.3 4.7-5" />
          </svg>
        </span>
        <span>
          Your feedback helps others make better choices.
        </span>
      </div>
    </section>

    <footer className="emerald-footer">
      <div className="emerald-footer-content">
        <span className="emerald-footer-line" />
        <div>
          <span className="emerald-footer-powered">Powered by</span>
          <strong>Blinq</strong>
        </div>
        <span className="emerald-footer-line" />
      </div>
    </footer>
  </main>
);

}
