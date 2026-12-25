import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  CheckCircle2,
  HeartPulse,
  MapPin,
  MessageSquareLock,
  Printer,
  Send,
  ShieldCheck,
  WifiOff,
  X,
} from "lucide-react";
import { apiRequest } from "../../api/client.js";
import { notifyError, notifySuccess } from "../../common/notifications.js";

function getPublicTagCode() {
  if (typeof window === "undefined") return "";
  const parts = window.location.pathname.split("/").filter(Boolean);
  return parts[parts.length - 1] || "";
}

function getCacheKey(tagCode) {
  return `blinq:sos:${tagCode || "default"}`;
}

export default function SafetySmartTools({ type = "family", profile = {}, preview = false }) {
  const [relayOpen, setRelayOpen] = useState(false);
  const [sosOpen, setSosOpen] = useState(false);
  const [pinging, setPinging] = useState(false);
  const [pingDone, setPingDone] = useState(false);
  const [sendingRelay, setSendingRelay] = useState(false);
  const [relaySent, setRelaySent] = useState(false);
  const [cachedSos, setCachedSos] = useState(null);
  const [relayForm, setRelayForm] = useState({ senderName: "", senderPhone: "", message: "" });

  const publicCode = getPublicTagCode();
  const displayName =
    profile.fullName ||
    profile.petName ||
    profile.vehicleRegistrationNumber ||
    profile.ownerName ||
    "Safety Tag";

  // Auto-cache critical SOS emergency card in localStorage for offline access
  useEffect(() => {
    if (preview || !publicCode) return;
    try {
      const payload = {
        type,
        displayName,
        bloodGroup: profile.bloodGroup || "",
        allergies: profile.allergies || "",
        medicalConditions: profile.medicalConditions || "",
        currentMedications: profile.currentMedications || "",
        importantMedicalInformation: profile.importantMedicalInformation || "",
        vaccinationInformation: profile.vaccinationInformation || "",
        emergencyContactName: profile.emergencyContactName || profile.ownerName || "",
        additionalNotes: profile.additionalNotes || "",
        cachedAt: new Date().toLocaleString("en-IN"),
      };
      localStorage.setItem(getCacheKey(publicCode), JSON.stringify(payload));
      setCachedSos(payload);
    } catch {
      // Ignore storage quota errors
    }
  }, [preview, publicCode, type, displayName, profile]);

  const activeSos = cachedSos || {
    type,
    displayName,
    bloodGroup: profile.bloodGroup || "",
    allergies: profile.allergies || "",
    medicalConditions: profile.medicalConditions || "",
    currentMedications: profile.currentMedications || "",
    importantMedicalInformation: profile.importantMedicalInformation || "",
    vaccinationInformation: profile.vaccinationInformation || "",
    emergencyContactName: profile.emergencyContactName || profile.ownerName || "",
    additionalNotes: profile.additionalNotes || "",
    cachedAt: "Live view",
  };

  const handleShareLocation = () => {
    if (preview) {
      notifySuccess("On the live tag, this shares GPS location privately with the owner.");
      return;
    }
    if (!navigator.geolocation) {
      notifyError("Location sharing is not supported on this device.");
      return;
    }
    setPinging(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          await apiRequest(`/public/safety-tag/${encodeURIComponent(publicCode)}/alert`, {
            method: "POST",
            body: {
              alertType: "location_ping",
              latitude: pos.coords.latitude,
              longitude: pos.coords.longitude,
              message: "Finder shared live GPS location while scanning this tag.",
            },
          });
          setPingDone(true);
          notifySuccess("Location shared privately with the owner!");
        } catch (err) {
          notifyError(err?.message || "Could not send location.");
        } finally {
          setPinging(false);
        }
      },
      () => {
        setPinging(false);
        notifyError("Location permission denied. You can send a private message instead.");
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleRelaySubmit = async (e) => {
    e.preventDefault();
    if (preview) {
      notifySuccess("On the live tag, this sends a masked alert without revealing the owner's phone.");
      setRelayOpen(false);
      return;
    }
    if (!relayForm.message.trim() && !relayForm.senderPhone.trim()) {
      notifyError("Enter a message or your callback phone number.");
      return;
    }
    setSendingRelay(true);
    try {
      await apiRequest(`/public/safety-tag/${encodeURIComponent(publicCode)}/alert`, {
        method: "POST",
        body: {
          alertType: "relay_message",
          senderName: relayForm.senderName.trim(),
          senderPhone: relayForm.senderPhone.trim(),
          message: relayForm.message.trim(),
        },
      });
      setRelaySent(true);
      notifySuccess("Private alert sent to the owner!");
    } catch (err) {
      notifyError(err?.message || "Could not send message.");
    } finally {
      setSendingRelay(false);
    }
  };

  const hasMedicalData = Boolean(
    activeSos.bloodGroup ||
      activeSos.allergies ||
      activeSos.medicalConditions ||
      activeSos.currentMedications ||
      activeSos.importantMedicalInformation ||
      activeSos.vaccinationInformation
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 12 }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        <button
          type="button"
          onClick={() => {
            setRelaySent(false);
            setRelayOpen(true);
          }}
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
            padding: "10px 10px",
            borderRadius: 12,
            border: "1px solid rgba(0,0,0,0.12)",
            background: "rgba(255,255,255,0.92)",
            color: "#1e1d1a",
            fontSize: 12,
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          <MessageSquareLock size={14} color="#0b7b55" />
          Private Relay
        </button>

        <button
          type="button"
          onClick={handleShareLocation}
          disabled={pinging || pingDone}
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
            padding: "10px 10px",
            borderRadius: 12,
            border: "1px solid rgba(0,0,0,0.12)",
            background: pingDone ? "#dcfce7" : "rgba(255,255,255,0.92)",
            color: pingDone ? "#15803d" : "#1e1d1a",
            fontSize: 12,
            fontWeight: 700,
            cursor: pinging || pingDone ? "default" : "pointer",
          }}
        >
          <MapPin size={14} color={pingDone ? "#15803d" : "#2563eb"} />
          {pingDone ? "Location Sent" : pinging ? "Sharing..." : "Share Location"}
        </button>
      </div>

      {(type === "family" || type === "pet" || hasMedicalData) && (
        <button
          type="button"
          onClick={() => setSosOpen(true)}
          style={{
            width: "100%",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 7,
            padding: "10px 12px",
            borderRadius: 12,
            border: "1px solid #fecaca",
            background: "#fef2f2",
            color: "#b91c1c",
            fontSize: 12.5,
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          <HeartPulse size={15} />
          SOS Offline Medical Card
        </button>
      )}

      {/* Masked Relay Modal */}
      {relayOpen &&
        createPortal(
          <div
            onClick={() => setRelayOpen(false)}
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 1200,
              background: "rgba(0,0,0,0.5)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: 16,
            }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                width: "100%",
                maxWidth: 420,
                background: "#fffdf8",
                borderRadius: 20,
                padding: 20,
                boxShadow: "0 24px 60px rgba(0,0,0,0.28)",
                color: "#1e1d1a",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <strong style={{ fontSize: 16, display: "inline-flex", alignItems: "center", gap: 6 }}>
                  <ShieldCheck size={18} color="#0b7b55" /> Private Relay Alert
                </strong>
                <button
                  type="button"
                  onClick={() => setRelayOpen(false)}
                  style={{ border: 0, background: "transparent", cursor: "pointer", padding: 4 }}
                >
                  <X size={18} />
                </button>
              </div>

              {relaySent ? (
                <div style={{ textAlign: "center", padding: "14px 4px" }}>
                  <CheckCircle2 size={32} color="#16a34a" style={{ margin: "0 auto 8px" }} />
                  <strong style={{ display: "block", fontSize: 15 }}>Owner Notified!</strong>
                  <p style={{ margin: "6px 0 14px", fontSize: 13, color: "#6b6559" }}>
                    Your message was sent securely without exposing anyone&apos;s private number.
                  </p>
                  <button
                    type="button"
                    onClick={() => setRelayOpen(false)}
                    style={{
                      border: 0,
                      borderRadius: 999,
                      padding: "9px 20px",
                      background: "#1e1d1a",
                      color: "#fff",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    Done
                  </button>
                </div>
              ) : (
                <form onSubmit={handleRelaySubmit} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  <p style={{ margin: 0, fontSize: 12.5, color: "#6b6559" }}>
                    Send a private alert or callback request. The owner receives it immediately via notification &amp; email.
                  </p>
                  <input
                    type="text"
                    placeholder="Your name (optional)"
                    value={relayForm.senderName}
                    onChange={(e) => setRelayForm((f) => ({ ...f, senderName: e.target.value }))}
                    style={{ padding: "10px 12px", borderRadius: 10, border: "1px solid #d6c8a8", fontSize: 13.5 }}
                  />
                  <input
                    type="tel"
                    placeholder="Your callback number"
                    value={relayForm.senderPhone}
                    onChange={(e) => setRelayForm((f) => ({ ...f, senderPhone: e.target.value }))}
                    style={{ padding: "10px 12px", borderRadius: 10, border: "1px solid #d6c8a8", fontSize: 13.5 }}
                  />
                  <textarea
                    rows={3}
                    placeholder="e.g. Your car is blocking the gate / I found your pet near Central Park..."
                    value={relayForm.message}
                    onChange={(e) => setRelayForm((f) => ({ ...f, message: e.target.value }))}
                    style={{ padding: "10px 12px", borderRadius: 10, border: "1px solid #d6c8a8", fontSize: 13.5 }}
                  />
                  <button
                    type="submit"
                    disabled={sendingRelay}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 6,
                      border: 0,
                      borderRadius: 12,
                      padding: "11px 16px",
                      background: "#1e1d1a",
                      color: "#fffdf8",
                      fontSize: 13.5,
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    <Send size={14} /> {sendingRelay ? "Sending..." : "Send Private Alert"}
                  </button>
                </form>
              )}
            </div>
          </div>,
          document.body
        )}

      {/* SOS Offline Medical Card Modal */}
      {sosOpen &&
        createPortal(
          <div
            onClick={() => setSosOpen(false)}
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 1200,
              background: "rgba(0,0,0,0.65)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: 16,
            }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                width: "100%",
                maxWidth: 420,
                background: "#ffffff",
                border: "2px solid #dc2626",
                borderRadius: 20,
                overflow: "hidden",
                boxShadow: "0 24px 60px rgba(0,0,0,0.35)",
                color: "#1e1d1a",
              }}
            >
              <div
                style={{
                  background: "#dc2626",
                  color: "#fff",
                  padding: "14px 18px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <div>
                  <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase" }}>
                    SOS Emergency Medical Card
                  </div>
                  <strong style={{ fontSize: 19 }}>{activeSos.displayName}</strong>
                </div>
                <button
                  type="button"
                  onClick={() => setSosOpen(false)}
                  style={{ border: 0, background: "transparent", color: "#fff", cursor: "pointer" }}
                >
                  <X size={20} />
                </button>
              </div>

              <div style={{ padding: 18, display: "flex", flexDirection: "column", gap: 10, fontSize: 13.5 }}>
                <div style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 11, fontWeight: 700, color: "#15803d" }}>
                  <WifiOff size={12} /> Cached on device for offline view ({activeSos.cachedAt})
                </div>

                {activeSos.bloodGroup && (
                  <div style={{ padding: "8px 12px", borderRadius: 10, background: "#fef2f2", border: "1px solid #fecaca" }}>
                    <small style={{ color: "#991b1b", fontWeight: 700, display: "block" }}>BLOOD GROUP</small>
                    <strong style={{ fontSize: 22, color: "#b91c1c" }}>{activeSos.bloodGroup}</strong>
                  </div>
                )}

                {activeSos.allergies && (
                  <div>
                    <small style={{ color: "#6b6559", fontWeight: 700, display: "block" }}>ALLERGIES</small>
                    <strong>{activeSos.allergies}</strong>
                  </div>
                )}

                {activeSos.medicalConditions && (
                  <div>
                    <small style={{ color: "#6b6559", fontWeight: 700, display: "block" }}>MEDICAL CONDITIONS</small>
                    <strong>{activeSos.medicalConditions}</strong>
                  </div>
                )}

                {activeSos.currentMedications && (
                  <div>
                    <small style={{ color: "#6b6559", fontWeight: 700, display: "block" }}>CURRENT MEDICATIONS</small>
                    <strong>{activeSos.currentMedications}</strong>
                  </div>
                )}

                {activeSos.importantMedicalInformation && (
                  <div>
                    <small style={{ color: "#6b6559", fontWeight: 700, display: "block" }}>IMPORTANT MEDICAL INFO</small>
                    <strong>{activeSos.importantMedicalInformation}</strong>
                  </div>
                )}

                {activeSos.vaccinationInformation && (
                  <div>
                    <small style={{ color: "#6b6559", fontWeight: 700, display: "block" }}>VACCINATION INFO</small>
                    <strong>{activeSos.vaccinationInformation}</strong>
                  </div>
                )}

                {!hasMedicalData && (
                  <p style={{ margin: 0, color: "#6b6559" }}>
                    No medical information added yet. Owner can update this in their Safety Tag dashboard.
                  </p>
                )}

                <button
                  type="button"
                  onClick={() => window.print()}
                  style={{
                    marginTop: 6,
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 6,
                    border: "1px solid #d2d2d7",
                    borderRadius: 10,
                    padding: "9px 14px",
                    background: "#faf7f0",
                    color: "#1e1d1a",
                    fontSize: 12.5,
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  <Printer size={14} /> Print / Save as PDF
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
