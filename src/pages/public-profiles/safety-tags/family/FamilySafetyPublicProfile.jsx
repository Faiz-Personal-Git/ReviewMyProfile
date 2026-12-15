import { useNotificationMessage } from '../../../../common/notifications.js';
import { toInternationalPhone } from '../../../../common/phoneCountries.js';
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiAssetUrl, apiRequest } from "../../../../api/client.js";
import Loader from "../../../../components/common/Loader.jsx";
import "./FamilySafetyPublicProfile.css";

const labels = {
  family: {
    title: "Family safety tag",
    hint: "In an emergency, please call the contact below.",
    section: "Medical information",
    name: "fullName",
    badge: ["Blood group", "bloodGroup"],
    chips: [],
    fields: [
      { label: "Medical conditions", key: "medicalConditions", tone: "alert", wide: true },
      { label: "Allergies", key: "allergies", tone: "alert" },
      { label: "Current medications", key: "currentMedications" },
      { label: "Important medical information", key: "importantMedicalInformation", wide: true },
      { label: "Additional notes", key: "additionalNotes", wide: true }
    ]
  },
  pet: {
    title: "Pet safety tag",
    hint: "I might be lost. Please call my owner.",
    section: "About this pet",
    name: "petName",
    chips: [["Pet type", "petType"], ["Breed", "breed"], ["Age or date of birth", "ageOrDateOfBirth"], ["Gender", "gender"]],
    fields: [
      { label: "Medical conditions", key: "medicalConditions", tone: "alert" },
      { label: "Allergies", key: "allergies", tone: "alert" },
      { label: "Vaccination information", key: "vaccinationInformation", wide: true },
      { label: "Additional notes", key: "additionalNotes", wide: true }
    ]
  },
  vehicle: {
    title: "Vehicle safety tag",
    hint: "Need the owner? Contact them using the option below.",
    section: "Vehicle details",
    name: "vehicleRegistrationNumber",
    chips: [["Vehicle type", "vehicleType"], ["Brand", "vehicleBrand"], ["Model", "vehicleModel"], ["Color", "vehicleColor"]],
    fields: [{ label: "Additional notes", key: "additionalNotes", wide: true }]
  },
  luggage: {
    title: "Luggage safety tag",
    hint: "Found this bag? Please contact the owner.",
    section: "Luggage details",
    name: "ownerName",
    chips: [["Luggage type", "luggageType"], ["Color", "luggageColor"], ["Brand", "luggageBrand"]],
    fields: [
      { label: "Email address", key: "emailAddress", kind: "email", wide: true },
      { label: "Additional identification details", key: "identificationDetails", wide: true },
      { label: "Additional notes", key: "additionalNotes", wide: true }
    ]
  }
};

const iconPaths = {
  family: <path d="M12 20.5s-7.5-4.6-9.5-9.6A5.4 5.4 0 0 1 12 6.3a5.4 5.4 0 0 1 9.5 4.6c-2 5-9.5 9.6-9.5 9.6z" />,
  pet: (
    <>
      <circle cx="5.5" cy="11" r="1.9" /><circle cx="9.5" cy="6.3" r="1.9" /><circle cx="14.5" cy="6.3" r="1.9" /><circle cx="18.5" cy="11" r="1.9" />
      <path d="M12 12.2c-3 0-5.6 3-5.6 5.2 0 1.6 1.4 2.3 2.8 2.3 1 0 1.8-.5 2.8-.5s1.8.5 2.8.5c1.4 0 2.8-.7 2.8-2.3 0-2.2-2.6-5.2-5.6-5.2z" />
    </>
  ),
  vehicle: (
    <>
      <path d="M3.5 13l2-6.2A1.5 1.5 0 0 1 6.9 5.8h10.2a1.5 1.5 0 0 1 1.4 1L20.5 13v4.5h-17z" />
      <path d="M3.5 13h17" /><circle cx="7.5" cy="16" r=".6" /><circle cx="16.5" cy="16" r=".6" /><path d="M5.5 17.5v2M18.5 17.5v2" />
    </>
  ),
  luggage: (
    <>
      <rect x="4.5" y="7.5" width="15" height="12.5" rx="2.2" />
      <path d="M9 7.5V5.2c0-.7.5-1.2 1.2-1.2h3.6c.7 0 1.2.5 1.2 1.2v2.3M9 11v5.5M15 11v5.5" />
    </>
  ),
  call: <path d="M5.2 4h3.6l1.9 4.7-2.3 1.4a10.8 10.8 0 0 0 5 5l1.4-2.3 4.7 1.9v3.6a1.9 1.9 0 0 1-2 1.9A15.9 15.9 0 0 1 3.3 6a1.9 1.9 0 0 1 1.9-2z" />,
  whatsapp: <path d="M4 5.5h16v11H9.5L4.5 20.5v-4H4z" />,
  sms: <path d="M4 5.5h16v11H9.5L4.5 20.5v-4H4zM8 9.5h8M8 12.5h5" />,
  mail: <path d="M3.5 6.5h17v11h-17zM3.8 7l8.2 6.2L20.2 7" />,
  chevron: <path d="M9.5 5.5l6 6.5-6 6.5" />,
  shield: <path d="M12 3.2l7.5 2.8v5.6c0 4.6-3.2 7.6-7.5 9.2-4.3-1.6-7.5-4.6-7.5-9.2V6zM8.8 12l2.2 2.2 4.2-4.4" />,
  alert: <path d="M12 4.5v9M12 17.5v.5" />,
  drop: <path d="M12 3.5s6 6.4 6 10.6a6 6 0 0 1-12 0C6 9.900 12 3.500 12 3.500z" />
};

function Icon({ name, size = 22 }) {
  return (
    <svg className="safety-public__icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {iconPaths[name]}
    </svg>
  );
}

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

const actionVerb = { call: "Call now", whatsapp: "Message on WhatsApp", sms: "Send a text" };

function PhoneAction({ number, countryCode, label, mode = "call", secondary = false }) {
  if (!number) return null;
  const internationalNumber = toInternationalPhone(number, countryCode);
  const digits = internationalNumber.replace(/[^\d+]/g, "");
  const safeMode = actionVerb[mode] ? mode : "call";
  const href = safeMode === "whatsapp" ? `https://wa.me/${internationalNumber.replace(/\D/g, "")}` : safeMode === "sms" ? `sms:${digits}` : `tel:${digits}`;
  return (
    <a className={`safety-public__action${secondary ? " safety-public__action--secondary" : ""}`} href={href} target={safeMode === "whatsapp" ? "_blank" : undefined} rel={safeMode === "whatsapp" ? "noreferrer" : undefined}>
      <span className="safety-public__action-icon"><Icon name={safeMode} /></span>
      <span className="safety-public__action-text"><small>{actionVerb[safeMode]}</small><strong>{label}</strong></span>
      <Icon name="chevron" size={18} />
    </a>
  );
}

function Shell({ type, theme = "essential", style, children }) {
  return (
    <main className={`safety-public safety-public--${theme}`} data-type={type} style={style}>
      <div className="safety-public__lanyard" aria-hidden="true" />
      <article className="safety-public__tag">
        <span className="safety-public__hole" aria-hidden="true" />
        {children}
      </article>
    </main>
  );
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

  if (loading) {
    return (
      <Shell type="loading">
        <div className="safety-public__body safety-public__loading"><Loader variant="inline" label="Opening safety profile..." /></div>
      </Shell>
    );
  }

  if (!data || ended) {
    return (
      <Shell type="inactive">
        <div className="safety-public__hero safety-public__hero--inactive">
          <span className="safety-public__brand"><Icon name="shield" size={18} />Blinq safety tag</span>
          <span className="safety-public__inactive-icon"><Icon name="alert" size={30} /></span>
          <h1 className="safety-public__name">{ended ? "This safety profile is no longer active." : "We couldn’t open this safety tag."}</h1>
        </div>
        <div className="safety-public__body">
          <p className="safety-public__message">{ended ? "The tag owner’s subscription has ended. Please contact them another way." : error || "Please ask the tag owner to check this tag."}</p>
          <Link to="/" className="safety-public__home">Go to Blinq</Link>
        </div>
      </Shell>
    );
  }

  const type = labels[data.type] ? data.type : "family";
  const config = labels[type];
  const profile = data.profile || {};
  const photo = apiAssetUrl(profile.profilePhoto);
  const primaryContact = type === "family" ? profile.emergencyContactNumber : type === "pet" ? profile.ownerContactNumber : type === "vehicle" ? profile.emergencyContactNumber : profile.contactNumber;
  const primaryContactCountryCode = type === "family" ? profile.emergencyContactNumberCountryCode : type === "pet" ? profile.ownerContactNumberCountryCode : type === "vehicle" ? profile.emergencyContactNumberCountryCode : profile.contactNumberCountryCode;
  const primaryContactLabel = type === "family" ? (profile.emergencyContactName || "Emergency contact") : type === "pet" ? `Call ${profile.ownerName || "owner"}` : type === "vehicle" ? "Contact vehicle owner" : `Contact ${profile.ownerName || "owner"}`;
  const contactMode = type === "vehicle" ? profile.preferredContactMethod : "call";
  const secondaryNumber = type === "family" ? profile.secondaryEmergencyContactNumber : type === "pet" || type === "luggage" ? profile.secondaryContactNumber : "";
  const secondaryContactCountryCode = type === "family" ? profile.secondaryEmergencyContactNumberCountryCode : profile.secondaryContactCountryCode;
  const secondaryLabel = type === "family" ? (profile.secondaryEmergencyContactName || "Secondary emergency contact") : "Secondary contact";

  const validTheme = ["#16834a", "#a3423b", "#425f93", "#827b70"].includes(data.themeColor);
  const chips = config.chips.filter(([, key]) => profile[key]);
  const fields = config.fields.filter((field) => profile[field.key]);
  const title = profile[config.name] || config.title;

  return (
    <Shell type={type} theme={data.theme || "essential"} style={validTheme ? { "--safety-accent": data.themeColor } : undefined}>
      <section className="safety-public__hero">
        <header className="safety-public__top">
          <span className="safety-public__brand"><Icon name="shield" size={18} />Blinq safety tag</span>
          <span className="safety-public__source">{data.source === "nfc" ? "NFC tap" : "QR scan"}</span>
        </header>

        <div className="safety-public__identity">
          <div className="safety-public__row">
            <span className="safety-public__media">
              {photo ? <img className="safety-public__photo" src={photo} alt="Safety tag profile" /> : <Icon name={type} size={38} />}
            </span>
            {config.badge && profile[config.badge[1]] && (
              <span className="safety-public__blood" aria-label={`${config.badge[0]} ${profile[config.badge[1]]}`}>
                <Icon name="drop" size={46} />
                <strong>{profile[config.badge[1]]}</strong>
                <small>{config.badge[0]}</small>
              </span>
            )}
          </div>

          <p className="safety-public__eyebrow">{config.title}</p>
          <h1 className={`safety-public__name${type === "vehicle" && profile.vehicleRegistrationNumber ? " safety-public__name--plate" : ""}`}>{title}</h1>
          <p className="safety-public__hint">{config.hint}</p>

          {chips.length > 0 && (
            <ul className="safety-public__chips">
              {chips.map(([label, key]) => <li key={key}><span>{label}</span><b>{profile[key]}</b></li>)}
            </ul>
          )}
        </div>
      </section>

      <div className="safety-public__perforation" aria-hidden="true" />

      <div className="safety-public__body">
        <div className="safety-public__actions">
          <PhoneAction number={primaryContact} countryCode={primaryContactCountryCode} label={primaryContactLabel} mode={contactMode} />
          {secondaryNumber && <PhoneAction number={secondaryNumber} countryCode={secondaryContactCountryCode} label={secondaryLabel} secondary />}
          {type === "luggage" && profile.emailAddress && (
            <a className="safety-public__action safety-public__action--secondary" href={`mailto:${profile.emailAddress}`}>
              <span className="safety-public__action-icon"><Icon name="mail" /></span>
              <span className="safety-public__action-text"><small>Send an email</small><strong>Email owner</strong></span>
              <Icon name="chevron" size={18} />
            </a>
          )}
        </div>

        {type === "family" && profile.emergencyContactName && <p className="safety-public__contact-caption">Emergency contact: {profile.emergencyContactName}</p>}
        {type === "vehicle" && <p className="safety-public__contact-caption">Preferred contact: {contactMode || "call"}</p>}
        {(type === "pet" || type === "luggage") && profile.ownerName && <p className="safety-public__contact-caption">Owner: {profile.ownerName}</p>}

        {fields.length > 0 && (
          <section className="safety-public__details">
            <h2>{config.section}</h2>
            <div className="safety-public__grid">
              {fields.map(({ label, key, kind, tone, wide }) => (
                <div className={`safety-public__detail${wide ? " safety-public__detail--wide" : ""}${tone === "alert" ? " safety-public__detail--alert" : ""}`} key={key}>
                  <span>{label}</span>
                  {kind === "email" ? <a href={`mailto:${profile[key]}`}>{profile[key]}</a> : <p>{profile[key]}</p>}
                </div>
              ))}
            </div>
          </section>
        )}

        <footer><Icon name="shield" size={16} />Thank you for helping keep people, pets, vehicles and belongings safe.</footer>
      </div>
    </Shell>
  );
}
