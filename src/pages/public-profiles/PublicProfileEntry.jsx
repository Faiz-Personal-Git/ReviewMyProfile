import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { apiRequest } from "../../api/client.js";
import Loader from "../../components/common/Loader.jsx";
import RouteErrorPage from "../../components/routing/RouteErrorPage.jsx";
import CreatorPublicProfile from "./creator/CreatorPublicProfile.jsx";
import ProfessionalPublicProfile from "./professional/ProfessionalPublicProfile.jsx";

function getSessionId() {
  const key = "rmp-digital-session";
  let id = sessionStorage.getItem(key);
  if (!id) {
    id = globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    sessionStorage.setItem(key, id);
  }
  return id;
}

export default function PublicProfileEntry() {
  const { slug } = useParams();
  const [payload, setPayload] = useState(null);
  const [error, setError] = useState("");
  const [errorStatus, setErrorStatus] = useState(404);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    const query = new URLSearchParams(location.search);
    const source = ["nfc", "qr"].includes(query.get("source")) ? query.get("source") : "link";
    const params = new URLSearchParams({ source, sessionId: getSessionId() });
    ["utm_source", "utm_medium", "utm_campaign", "tag"].forEach((k) => {
      const val = query.get(k);
      if (val) params.set(k, val);
    });
    if (document.referrer) params.set("referrer", document.referrer);
    apiRequest(`/public/digital-profile/${encodeURIComponent(slug)}?${params}`)
      .then((result) => { if (alive) setPayload(result.data); })
      .catch((requestError) => { if (alive) { setError(requestError.message || "This profile is unavailable."); setErrorStatus(requestError.status || 404); } })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [slug]);

  if (loading) return <main className="public-digital-state"><Loader label="Loading profile..." /></main>;
  if (error) return <RouteErrorPage code={errorStatus === 403 ? "403" : errorStatus >= 500 ? "500" : "404"} />;
  if (payload?.profile?.productSlug === "professional-profile") return <ProfessionalPublicProfile initialPayload={payload} />;
  return <CreatorPublicProfile initialPayload={payload} />;
}
