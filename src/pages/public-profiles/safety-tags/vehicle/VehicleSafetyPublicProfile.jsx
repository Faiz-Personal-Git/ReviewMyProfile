import { useNotificationMessage } from '../../../../common/notifications.js';
import { toInternationalPhone } from '../../../../common/phoneCountries.js';
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiAssetUrl, apiRequest } from "../../../../api/client.js";
import Loader from "../../../../components/common/Loader.jsx";
import "./VehicleSafetyPublicProfile.css";

const labels = {
  family: { title: "Family Safety Tag", name: "fullName", icon: "♡", fields: [["Blood group", "bloodGroup"], ["Medical conditions", "medicalConditions"], ["Allergies", "allergies"], ["Current medications", "currentMedications"], ["Important medical information", "importantMedicalInformation"], ["Additional notes", "additionalNotes"]] },
  pet: { title: "Pet Safety Tag", name: "petName", icon: "🐾", fields: [["Pet type", "petType"], ["Breed", "breed"], ["Age or date of birth", "ageOrDateOfBirth"], ["Gender", "gender"], ["Medical conditions", "medicalConditions"], ["Allergies", "allergies"], ["Vaccination information", "vaccinationInformation"], ["Additional notes", "additionalNotes"]] },
  vehicle: { title: "Vehicle Safety Tag", name: "vehicleRegistrationNumber", icon: "▰", fields: [["Vehicle type", "vehicleType"], ["Brand", "vehicleBrand"], ["Model", "vehicleModel"], ["Color", "vehicleColor"], ["Additional notes", "additionalNotes"]] },
  luggage: { title: "Luggage Safety Tag", name: "ownerName", icon: "▣", fields: [["Email address", "emailAddress", "email"], ["Luggage type", "luggageType"], ["Color", "luggageColor"], ["Brand", "luggageBrand"], ["Additional identification details", "identificationDetails"], ["Additional notes", "additionalNotes"]] }
};

function getScanSessionId() {
  const key = "blinq-safety-tag-session";
  try {
    let sessionId = window.sessionStorage.getItem(key);
    if (!sessionId) {
      sessionId = window.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`;
      window.sessionStorage.setItem(key, sessionId);
    }
    return sessionId;
  } catch {
    return window.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }
}

function PhoneAction({ number, countryCode, label, mode = "call" }) {
  if (!number) return null;
  const internationalNumber = toInternationalPhone(number, countryCode);
  const digits = internationalNumber.replace(/[^\d+]/g, "");
  const href = mode === "whatsapp" ? `https://wa.me/${internationalNumber.replace(/\D/g, "")}` : mode === "sms" ? `sms:${digits}` : `tel:${digits}`;
  return <a className="safety-public__action" href={href} target={mode === "whatsapp" ? "_blank" : undefined} rel={mode === "whatsapp" ? "noreferrer" : undefined}>{label}<span>→</span></a>;
}

export default function SafetyPublicPage() {
  const { publicCode, slug } = useParams();
  const tagKey = slug || publicCode;
  const [data, setData] = useState(null);
  const [ended, setEnded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useNotificationMessage('error');
  useEffect(() => {
    let cancelled = false;
    const source = new URLSearchParams(window.location.search).get("source") === "nfc" ? "nfc" : "qr";
    apiRequest(`/public/safety-tag/${encodeURIComponent(tagKey)}?source=${source}&sessionId=${encodeURIComponent(getScanSessionId())}`)
      .then((result) => { if (!cancelled) { setData(result.data); setEnded(result.data.state === "subscription_ended"); } })
      .catch((requestError) => { if (!cancelled) setError(requestError.message || "This safety tag is unavailable."); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [tagKey]);

  if (loading) return <main className="safety-public"><section className="safety-public__card"><Loader variant="inline" label="Opening safety profile..." /></section></main>;
  if (!data || ended) return <main className="safety-public"><section className="safety-public__card safety-public__inactive"><span className="safety-public__brand">Blinq · Safety Tag</span><span className="safety-public__inactive-icon">!</span><p className="safety-public__eyebrow">PROFILE UNAVAILABLE</p><h1>{ended ? "This safety profile is no longer active." : "We couldn’t open this safety tag."}</h1><p>{ended ? "The tag owner’s subscription has ended. Please contact them another way." : error || "Please ask the tag owner to check this tag."}</p><Link to="/" className="safety-public__home">Blinq</Link></section></main>;

  const config = labels[data.type] || labels.family;
  const profile = data.profile || {};
  const photo = apiAssetUrl(profile.profilePhoto);
  const primaryContact = data.type === "family" ? profile.emergencyContactNumber : data.type === "pet" ? profile.ownerContactNumber : data.type === "vehicle" ? profile.emergencyContactNumber : profile.contactNumber;
  const primaryContactCountryCode = data.type === "family" ? profile.emergencyContactNumberCountryCode : data.type === "pet" ? profile.ownerContactNumberCountryCode : data.type === "vehicle" ? profile.emergencyContactNumberCountryCode : profile.contactNumberCountryCode;
  const primaryContactLabel = data.type === "family" ? (profile.emergencyContactName || "Emergency contact") : data.type === "pet" ? `Call ${profile.ownerName || "owner"}` : data.type === "vehicle" ? "Contact vehicle owner" : `Contact ${profile.ownerName || "owner"}`;
  const contactMode = data.type === "vehicle" ? profile.preferredContactMethod : "call";
  const secondaryNumber = data.type === "family" ? profile.secondaryEmergencyContactNumber : data.type === "pet" || data.type === "luggage" ? profile.secondaryContactNumber : "";
  const secondaryContactCountryCode = data.type === "family" ? profile.secondaryEmergencyContactNumberCountryCode : profile.secondaryContactNumberCountryCode;
  const secondaryLabel = data.type === "family" ? (profile.secondaryEmergencyContactName || "Secondary emergency contact") : "Secondary contact";

  const themeColor = ["#16834a", "#a3423b", "#425f93", "#827b70"].includes(data.themeColor) ? data.themeColor : "#16834a";
  return <main className={`safety-public safety-public--${data.theme || "essential"}`} style={{ "--safety-accent": themeColor }}><section className="safety-public__card">
    <header className="safety-public__header"><span className="safety-public__brand">Blinq <i>·</i> Safety Tag</span><span className="safety-public__source">{data.source === "nfc" ? "NFC TAP" : "QR SCAN"}</span></header>
    <div className="safety-public__identity"><span className={`safety-public__type safety-public__type--${data.type}`}>{config.icon}</span>{photo && <img className="safety-public__photo" src={photo} alt="Safety tag profile" />}<p className="safety-public__eyebrow">{config.title.toUpperCase()}</p><h1>{profile[config.name] || config.title}</h1>{data.type === "vehicle" && profile.vehicleRegistrationNumber && <p className="safety-public__registration">{profile.vehicleRegistrationNumber}</p>}</div>
    <div className="safety-public__actions"><PhoneAction number={primaryContact} countryCode={primaryContactCountryCode} label={primaryContactLabel} mode={contactMode} />{secondaryNumber && <PhoneAction number={secondaryNumber} countryCode={secondaryContactCountryCode} label={secondaryLabel} />}{data.type === "luggage" && profile.emailAddress && <a className="safety-public__action" href={`mailto:${profile.emailAddress}`}>Email owner <span>→</span></a>}</div>
    {data.type === "family" && profile.emergencyContactName && <p className="safety-public__contact-caption">Emergency contact: {profile.emergencyContactName}</p>}
    {data.type === "vehicle" && <p className="safety-public__contact-caption">Preferred contact: {contactMode || "call"}</p>}
    {data.type === "pet" && profile.ownerName && <p className="safety-public__contact-caption">Owner: {profile.ownerName}</p>}
    {data.type === "luggage" && profile.ownerName && <p className="safety-public__contact-caption">Owner: {profile.ownerName}</p>}
    <section className="safety-public__details"><h2>Important information</h2>{config.fields.filter(([, key]) => profile[key]).map(([label, key, kind]) => <div className="safety-public__detail" key={key}><span>{label}</span>{kind === "email" ? <a href={`mailto:${profile[key]}`}>{profile[key]}</a> : <p>{profile[key]}</p>}</div>)}</section>
    <footer>Thank you for helping keep people, pets, vehicles and belongings safe.</footer>
  </section></main>;
}
