import { useState } from "react";
import { Check, Sparkles } from "lucide-react";
import { apiRequest } from "../../api/client.js";
import { useAuth } from "../../auth/AuthContext.jsx";
import { notifyError, notifySuccess } from "../../common/notifications.js";

const PROFESSIONS = [
  "Business Owner",
  "Creator / Influencer",
  "Doctor / Dentist",
  "Lawyer / Advocate",
  "Consultant / Advisor",
  "Real Estate",
  "Interior Designer / Architect",
  "Photographer",
  "Salon / Makeup Artist",
  "Fitness / Gym Trainer",
  "Cafe / Restaurant",
];

const TONES = [
  { id: "professional", label: "Professional" },
  { id: "friendly", label: "Friendly" },
  { id: "bold", label: "Bold" },
  { id: "short", label: "Short" },
];

export default function AiBioWriter({ defaultName = "", defaultProfession = "", onApply }) {
  const { session } = useAuth();
  const [open, setOpen] = useState(false);
  const [profession, setProfession] = useState(defaultProfession || PROFESSIONS[0]);
  const [tone, setTone] = useState("professional");
  const [keywords, setKeywords] = useState("");
  const [loading, setLoading] = useState(false);
  const [options, setOptions] = useState([]);
  const [source, setSource] = useState("");

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const res = await apiRequest("/profile-cards/ai-bio", {
        method: "POST",
        token: session?.accessToken,
        body: {
          name: defaultName,
          profession,
          tone,
          keywords,
        },
      });
      setOptions(Array.isArray(res?.data?.options) ? res.data.options : []);
      setSource(res?.data?.source || "templates");
    } catch (err) {
      notifyError(err?.message || "Could not generate bio suggestions.");
    } finally {
      setLoading(false);
    }
  };

  if (!open) {
    return (
      <button
        type="button"
        className="dbp-add-sub"
        onClick={() => setOpen(true)}
        style={{ marginTop: 6 }}
      >
        <Sparkles size={13} /> Write bio with AI / Templates
      </button>
    );
  }

  return (
    <div
      style={{
        marginTop: 8,
        padding: 12,
        borderRadius: 12,
        border: "1px solid #e6dbc3",
        background: "#faf6ec",
        display: "flex",
        flexDirection: "column",
        gap: 10,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <strong style={{ fontSize: 12, display: "inline-flex", alignItems: "center", gap: 5, color: "#1e1d1a" }}>
          <Sparkles size={13} color="#b45309" /> AI Bio & Profile Writer
        </strong>
        <button
          type="button"
          onClick={() => setOpen(false)}
          style={{ border: 0, background: "transparent", fontSize: 11.5, color: "#6f6a5f", cursor: "pointer", fontWeight: 600 }}
        >
          Close
        </button>
      </div>

      <div className="dbp-field-grid">
        <label className="dbp-field">
          <span>Profession / Role</span>
          <select
            value={profession}
            onChange={(e) => setProfession(e.target.value)}
          >
            {PROFESSIONS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </label>
        <label className="dbp-field">
          <span>Keywords (optional)</span>
          <input
            type="text"
            placeholder="e.g. 8 yrs exp, Jaipur, weddings"
            value={keywords}
            onChange={(e) => setKeywords(e.target.value)}
          />
        </label>
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
        {TONES.map((t) => {
          const active = tone === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTone(t.id)}
              style={{
                border: active ? "1px solid #1e1d1a" : "1px solid #d6c8a8",
                background: active ? "#1e1d1a" : "#ffffff",
                color: active ? "#fffdf8" : "#4b463d",
                borderRadius: 999,
                padding: "4px 11px",
                fontSize: 11.5,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        className="dbp-add-sub"
        onClick={handleGenerate}
        disabled={loading}
        style={{ background: "#fef0b8", borderStyle: "solid", borderColor: "#e6b800" }}
      >
        <Sparkles size={13} />
        {loading ? "Generating..." : "Generate Bio Options"}
      </button>

      {options.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <small style={{ fontSize: 10.5, color: "#7a7364", textTransform: "uppercase", fontWeight: 700 }}>
            {source === "gemini" || source === "groq" ? `Generated by ${source.toUpperCase()} AI` : "Smart templates (instant & free)"}
          </small>
          {options.map((opt, idx) => (
            <div
              key={idx}
              style={{
                background: "#fffdf8",
                border: "1px solid #e6dbc3",
                borderRadius: 10,
                padding: 10,
                display: "flex",
                flexDirection: "column",
                gap: 6,
              }}
            >
              <p style={{ margin: 0, fontSize: 12.5, lineHeight: 1.45, color: "#1e1d1a" }}>
                {opt.bio}
              </p>
              <button
                type="button"
                onClick={() => {
                  onApply?.(opt.bio);
                  notifySuccess("Bio applied! Save changes to publish.");
                  setOpen(false);
                }}
                style={{
                  alignSelf: "flex-start",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 4,
                  border: 0,
                  borderRadius: 8,
                  padding: "4px 10px",
                  background: "#1e1d1a",
                  color: "#fffdf8",
                  fontSize: 11.5,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                <Check size={12} /> Use this bio
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
