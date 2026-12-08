import { useNotificationMessage } from '../../common/notifications.js';
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiRequest } from "../../api/client.js";
import Loader from "../../components/common/Loader.jsx";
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
  const [error, setError] = useNotificationMessage('error');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    const query = new URLSearchParams(location.search);
    const source = ["nfc", "qr"].includes(query.get("source")) ? query.get("source") : "link";
    const params = new URLSearchParams({ source, sessionId: getSessionId() });
    apiRequest(`/public/digital-profile/${encodeURIComponent(slug)}?${params}`)
      .then((result) => { if (alive) setPayload(result.data); })
      .catch((requestError) => { if (alive) setError(requestError.message || "This profile is unavailable."); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [slug]);

  if (loading) return <main className="public-digital-state"><Loader label="Loading profile..." /></main>;
  if (error) return <main className="public-digital-state"><h1>This profile is unavailable</h1><p>{error}</p><Link to="/">Blinq</Link></main>;
  if (payload?.profile?.productSlug === "professional-profile") return <ProfessionalPublicProfile initialPayload={payload} />;
  return <CreatorPublicProfile initialPayload={payload} />;
}
