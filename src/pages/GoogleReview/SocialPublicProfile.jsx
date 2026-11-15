import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { apiAssetUrl, apiRequest } from "../../api/client.js";
import "./SocialPublicProfile.css";

function getSessionId() {
  const storageKey = "reviewmyprofile.social-scan-session";
  let value = sessionStorage.getItem(storageKey);
  if (!value) { value = globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`; sessionStorage.setItem(storageKey, value); }
  return value;
}

function platformIcon(platform) {
  const key = platform.toLowerCase();
  if (key.includes("instagram")) return "◎";
  if (key.includes("youtube")) return "▶";
  if (key.includes("whatsapp")) return "◔";
  if (key.includes("linkedin")) return "in";
  if (key === "x") return "𝕏";
  if (key.includes("tiktok")) return "♪";
  if (key.includes("facebook")) return "f";
  return "↗";
}

export default function SocialPublicProfile() {
  const { publicCode } = useParams();
  const location = useLocation();
  const sessionId = useMemo(getSessionId, []);
  const source = new URLSearchParams(location.search).get("source") === "nfc" ? "nfc" : "qr";
  const [profile, setProfile] = useState(null);
  const [ended, setEnded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [shareMessage, setShareMessage] = useState("");

  useEffect(() => {
    let cancelled = false;
    apiRequest(`/public/social-profile/${encodeURIComponent(publicCode)}?source=${source}&sessionId=${encodeURIComponent(sessionId)}`)
      .then((result) => {
        if (cancelled) return;
        if (result.data.state === "subscription_ended") setEnded(true);
        else setProfile(result.data.profile);
      })
      .catch((requestError) => { if (!cancelled) setError(requestError.message || "This profile is unavailable."); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [publicCode, sessionId, source]);

  async function shareProfile() {
    const shareData = { title: `${profile?.name || "Social profile"} · ReviewMyProfile`, text: `Connect with ${profile?.name || "me"} on social media.`, url: window.location.href };
    try {
      if (navigator.share) await navigator.share(shareData);
      else { await navigator.clipboard.writeText(window.location.href); setShareMessage("Profile link copied."); }
    } catch (shareError) {
      if (shareError.name !== "AbortError") setShareMessage("Sharing isn’t available on this device.");
    }
  }

  if (loading) return <main className="social-public"><section className="social-public__card">Loading profile…</section></main>;
  if (ended || !profile) return <main className="social-public"><section className="social-public__card social-public__inactive"><span className="social-public__brand">ReviewMyProfile</span><div className="social-public__inactive-icon">i</div><p className="social-public__eyebrow">PROFILE UNAVAILABLE</p><h1>{ended ? "This profile is no longer active." : "We couldn’t open this profile."}</h1><p>{ended ? "The card owner’s subscription has ended. Please contact them directly for their social links." : error || "Please ask the card owner to check their profile link."}</p><Link to="/" className="social-public__home">Go to ReviewMyProfile</Link></section></main>;

  const photo = apiAssetUrl(profile.profilePhoto);
  return <main className={`social-public social-public--${profile.cardDesign || "classic"}`}>
    <section className="social-public__card">
      <div className="social-public__brand">ReviewMyProfile <span>· {source === "nfc" ? "NFC tap" : "QR scan"}</span></div>
      <div className="social-public__identity">{photo ? <img src={photo} alt={`${profile.name} profile`} /> : <span>{profile.name?.slice(0, 1)?.toUpperCase() || "U"}</span>}<p className="social-public__eyebrow">LET’S CONNECT</p><h1>{profile.name}</h1>{profile.bio && <p className="social-public__bio">{profile.bio}</p>}</div>
      <div className="social-public__links">{profile.links.map((link) => <a key={link._id || link.url} href={link.url} target="_blank" rel="noopener noreferrer" onClick={() => { void apiRequest(`/public/social-profile/${encodeURIComponent(publicCode)}/click`, { method: "POST", body: { linkId: link._id, sessionId } }).catch(() => {}); }}><span className="social-public__link-icon">{platformIcon(link.platform)}</span><span><b>{link.label || link.platform}</b><small>{link.platform}</small></span><i>↗</i></a>)}</div>
      {profile.email && <a className="social-public__email" href={`mailto:${profile.email}`}><span>✉</span><div><small>EMAIL</small><b>{profile.email}</b></div><i>→</i></a>}
      <button type="button" className="social-public__share" onClick={shareProfile}><span>↗</span> Share this profile</button>
      {shareMessage && <p className="social-public__share-message" role="status">{shareMessage}</p>}
      <footer>Tap or scan to connect · No app required</footer>
    </section>
  </main>;
}
