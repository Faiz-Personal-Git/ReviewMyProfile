import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ShieldAlert, SmartphoneNfc } from "lucide-react";
import blinqFullLogo from "../../../../assets/Blinq_Logo_Pack/01_Full_Logo/Transparent/blinq-full-512px0.png";
import { apiAssetUrl, apiRequest } from "../../../../api/client.js";
import { notifyError } from "../../../../common/notifications.js";
import Loader from "../../../../components/common/Loader.jsx";
import SafetyTagPublicView from "../SafetyTagPublicView.jsx";

function getScanSessionId() {
  const key = "blinq-safety-tag-session";
  try {
    let sessionId = window.sessionStorage.getItem(key);
    if (!sessionId) {
      sessionId =
        window.crypto?.randomUUID?.() ||
        `${Date.now()}-${Math.random().toString(16).slice(2)}`;
      window.sessionStorage.setItem(key, sessionId);
    }
    return sessionId;
  } catch {
    return (
      window.crypto?.randomUUID?.() ||
      `${Date.now()}-${Math.random().toString(16).slice(2)}`
    );
  }
}

export default function PetSafetyPublicProfile() {
  const { publicCode, slug } = useParams();
  const tagKey = slug || publicCode;

  const [data, setData] = useState(null);
  const [ended, setEnded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const profile = data?.profile || {};
  const photo = profile.profilePhoto ? apiAssetUrl(profile.profilePhoto) : "";
  const petName = profile.petName || "Pet Safety Tag";

  // Dynamic page title, description & circular pet favicon
  useEffect(() => {
    const title = `${petName} | Pet Safety Tag | Blinq`;
    const descriptionText = `Meet ${petName}. If found, use this Blinq Pet Safety Profile to contact the owner and view important pet information.`;
    const originalFavicons = [...document.querySelectorAll('link[rel~="icon"]')];
    document.title = title;

    let descriptionMeta = document.querySelector('meta[name="description"]');
    if (!descriptionMeta) {
      descriptionMeta = document.createElement("meta");
      descriptionMeta.name = "description";
      document.head.appendChild(descriptionMeta);
    }
    descriptionMeta.content = descriptionText;

    if (!photo) return undefined;

    originalFavicons.forEach((link) => link.remove());
    const favicon = document.createElement("link");
    favicon.id = "pet-profile-favicon";
    favicon.rel = "icon";

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 128;
      canvas.height = 128;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.beginPath();
      ctx.arc(64, 64, 64, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      const size = Math.min(img.width, img.height);
      const sx = (img.width - size) / 2;
      const sy = (img.height - size) / 2;
      ctx.drawImage(img, sx, sy, size, size, 0, 0, 128, 128);
      favicon.href = canvas.toDataURL("image/png");
      document.head.appendChild(favicon);
    };
    img.src = photo;

    return () => {
      favicon.remove();
      originalFavicons.forEach((link) => {
        document.head.appendChild(link);
      });
    };
  }, [petName, photo]);

  useEffect(() => {
    let cancelled = false;
    const source =
      new URLSearchParams(window.location.search).get("source") === "nfc"
        ? "nfc"
        : "qr";

    apiRequest(
      `/public/safety-tag/${encodeURIComponent(tagKey)}?source=${source}&sessionId=${encodeURIComponent(getScanSessionId())}`
    )
      .then((result) => {
        if (!cancelled) {
          setData(result.data);
          setEnded(result.data.state === "subscription_ended");
        }
      })
      .catch((requestError) => {
        if (!cancelled) {
          const msg = requestError.message || "This safety tag is unavailable.";
          setErrorMessage(msg);
          notifyError(msg);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [tagKey]);

  const type = data?.type || "pet";

  if (loading) {
    return (
      <main className="st-public st-public--pet">
        <div className="st-public__phone">
          <div className="st-public__state-card">
            <Loader variant="inline" label="Opening safety profile..." />
          </div>
        </div>
      </main>
    );
  }

  if (!data || ended) {
    return (
      <main className={`st-public st-public--${type}`}>
        <div className="st-public__phone">
          <header className="st-public__header">
            <Link to="/" className="st-public__brand" aria-label="Blinq">
              <img src={blinqFullLogo} alt="Blinq" />
            </Link>
            <div className="st-public__scan-badge">
              <span className="st-public__scan-icon">
                <SmartphoneNfc size={17} strokeWidth={2.2} />
              </span>
              <span className="st-public__scan-text">
                <strong>NFC / QR</strong>
                <small>Scanned</small>
              </span>
            </div>
          </header>

          <section className="st-public__state-card">
            <span className="st-public__state-icon">
              <ShieldAlert size={28} />
            </span>
            <h1>
              {ended
                ? "This safety profile is no longer active."
                : "We couldn't open this safety tag."}
            </h1>
            <p>
              {ended
                ? "The tag owner's subscription has ended. Please contact them another way."
                : errorMessage || "Please ask the tag owner to check this tag."}
            </p>
            <Link to="/" className="st-public__home-btn">
              Go to Blinq
            </Link>
          </section>
        </div>
      </main>
    );
  }

  return (
    <SafetyTagPublicView
      type={type}
      profile={profile}
      source={data.source || "qr"}
      builderConfig={data.builderConfig || null}
    />
  );
}
