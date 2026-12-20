
import { useNotificationMessage } from '../../../../common/notifications.js';
import { toInternationalPhone } from '../../../../common/phoneCountries.js';
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiAssetUrl, apiRequest } from "../../../../api/client.js";
import Loader from "../../../../components/common/Loader.jsx";
import "./FamilySafetyPublicProfile.css";

const BLINQ_LOGO_SRC = "/src/assets/Blinq_Logo_Pack/01_Full_Logo/Transparent/blinq-full-512px.png";
const labels = {
  family: {
    title: "Family Safety Tag",
    hint: "In an emergency, please call the contact below.",
    section: "Medical Information",
    name: "fullName",
    badge: ["Blood Group", "bloodGroup"],
    chips: [],
    fields: [
      { label: "Medical Conditions", key: "medicalConditions", icon: "alert", tone: "alert", wide: true },
      { label: "Allergies", key: "allergies", icon: "alert", tone: "alert", wide: true },
      { label: "Current Medications", key: "currentMedications", icon: "pill", wide: true },
      { label: "Important Medical Information", key: "importantMedicalInformation", icon: "medical", wide: true },
      { label: "Additional Notes", key: "additionalNotes", icon: "info", wide: true }
    ]
  },
  pet: {
    title: "Pet Safety Tag",
    hint: "I might be lost. Please call my owner.",
    section: "About This Pet",
    name: "petName",
    chips: [
      ["Pet Type", "petType"],
      ["Breed", "breed"],
      ["Age or Date of Birth", "ageOrDateOfBirth"],
      ["Gender", "gender"]
    ],
    fields: [
      { label: "Medical Conditions", key: "medicalConditions", icon: "alert", tone: "alert" },
      { label: "Allergies", key: "allergies", icon: "alert", tone: "alert" },
      { label: "Vaccination Information", key: "vaccinationInformation", icon: "shield", wide: true },
      { label: "Additional Notes", key: "additionalNotes", icon: "info", wide: true }
    ]
  },
  vehicle: {
    title: "Vehicle Safety Tag",
    hint: "Need the owner? Contact them using the option below.",
    section: "Vehicle Details",
    name: "vehicleRegistrationNumber",
    chips: [
      ["Vehicle Type", "vehicleType"],
      ["Brand", "vehicleBrand"],
      ["Model", "vehicleModel"],
      ["Color", "vehicleColor"]
    ],
    fields: [
      { label: "Additional Notes", key: "additionalNotes", icon: "info", wide: true }
    ]
  },
  luggage: {
    title: "Luggage Safety Tag",
    hint: "Found this bag? Please contact the owner.",
    section: "Luggage Details",
    name: "ownerName",
    chips: [
      ["Luggage Type", "luggageType"],
      ["Color", "luggageColor"],
      ["Brand", "luggageBrand"]
    ],
    fields: [
      { label: "Email Address", key: "emailAddress", kind: "email", icon: "mail", wide: true },
      { label: "Additional Identification Details", key: "identificationDetails", icon: "info", wide: true },
      { label: "Additional Notes", key: "additionalNotes", icon: "info", wide: true }
    ]
  }
};

const iconPaths = {
  family: (
    <path d="M12 20.5s-7.5-4.6-9.5-9.6A5.4 5.4 0 0 1 12 6.3a5.4 5.4 0 0 1 9.5 4.6c-2 5-9.5 9.6-9.5 9.6z" />
  ),
  pet: (
    <>
      <circle cx="5.5" cy="11" r="1.9" />
      <circle cx="9.5" cy="6.3" r="1.9" />
      <circle cx="14.5" cy="6.3" r="1.9" />
      <circle cx="18.5" cy="11" r="1.9" />
      <path d="M12 12.2c-3 0-5.6 3-5.6 5.2 0 1.6 1.4 2.3 2.8 2.3 1 0 1.8-.5 2.8-.5s1.8.5 2.8.5c1.4 0 2.8-.7 2.8-2.3 0-2.2-2.6-5.2-5.6-5.2z" />
    </>
  ),
  vehicle: (
    <>
      <path d="M3.5 13l2-6.2A1.5 1.5 0 0 1 6.9 5.8h10.2a1.5 1.5 0 0 1 1.4 1L20.5 13v4.5h-17z" />
      <path d="M3.5 13h17M5.5 17.5v2M18.5 17.5v2" />
      <circle cx="7.5" cy="16" r=".6" />
      <circle cx="16.5" cy="16" r=".6" />
    </>
  ),
  luggage: (
    <>
      <rect x="4.5" y="7.5" width="15" height="12.5" rx="2.2" />
      <path d="M9 7.5V5.2c0-.7.5-1.2 1.2-1.2h3.6c.7 0 1.2.5 1.2 1.2v2.3M9 11v5.5M15 11v5.5" />
    </>
  ),
  call: (
    <path d="M5.2 4h3.6l1.9 4.7-2.3 1.4a10.8 10.8 0 0 0 5 5l1.4-2.3 4.7 1.9v3.6a1.9 1.9 0 0 1-2 1.9A15.9 15.9 0 0 1 3.3 6a1.9 1.9 0 0 1 1.9-2z" />
  ),
  whatsapp: (
    <>
      <path d="M20 11.5a8 8 0 0 1-11.6 7.2L4 20l1.3-4.2A8 8 0 1 1 20 11.5z" />
      <path d="M9 8.5c.5 2.1 2.3 3.9 4.5 4.8l1.2-1.1 2 .8-.1 1.7c-1.2 1-3.4.2-5.3-1.1-2-1.5-3-3.3-2.8-4.7z" />
    </>
  ),
  sms: (
    <>
      <path d="M4 5.5h16v11H9.5L4.5 20.5v-4H4z" />
      <path d="M8 9.5h8M8 12.5h5" />
    </>
  ),
  mail: (
    <>
      <rect x="3.5" y="5.5" width="17" height="13" rx="1.5" />
      <path d="m4 7 8 6 8-6" />
    </>
  ),
  chevron: <path d="m9.5 5.5 6 6.5-6 6.5" />,
  shield: (
    <>
      <path d="M12 3.2l7.5 2.8v5.6c0 4.6-3.2 7.6-7.5 9.2-4.3-1.6-7.5-4.6-7.5-9.2V6z" />
      <path d="m8.8 12 2.2 2.2 4.2-4.4" />
    </>
  ),
  alert: (
    <>
      <path d="M12 4.5 21 20H3z" />
      <path d="M12 10v4M12 17v.3" />
    </>
  ),
  drop: (
    <path d="M12 3.5s6 6.4 6 10.6a6 6 0 0 1-12 0C6 9.9 12 3.5 12 3.5z" />
  ),
  pill: (
    <>
      <path d="M4.9 19.1a4.6 4.6 0 0 1 0-6.5l7.7-7.7a4.6 4.6 0 1 1 6.5 6.5l-7.7 7.7a4.6 4.6 0 0 1-6.5 0z" />
      <path d="m8.2 9.3 6.5 6.5" />
    </>
  ),
  medical: (
    <>
      <rect x="3" y="6" width="18" height="13" rx="2" />
      <path d="M9 6V4h6v2M12 9v7M8.5 12.5h7" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5M12 8h.01" />
    </>
  ),
  signal: (
    <>
      <path d="M5 9a10 10 0 0 1 0 6" />
      <path d="M8 7a13 13 0 0 1 0 10" />
      <path d="M11 5a16 16 0 0 1 0 14" />
    </>
  )
};

function Icon({ name, size = 22, className = "" }) {
  return (
    <svg
      className={`safety-public__icon ${className}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {iconPaths[name] || iconPaths.info}
    </svg>
  );
}

/* Background artwork is supplied by the dedicated SVG background asset. */
function BotanicalArtwork() {
  return <div className="safety-public__art" aria-hidden="true" />;
}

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

function getPhoneHref(number, countryCode, mode = "call") {
  if (!number) return "";

  const internationalNumber = toInternationalPhone(number, countryCode);
  const digits = internationalNumber.replace(/[^\d+]/g, "");

  if (mode === "whatsapp") {
    return `https://wa.me/${internationalNumber.replace(/\D/g, "")}`;
  }

  if (mode === "sms") {
    return `sms:${digits}`;
  }

  return `tel:${digits}`;
}

function ContactAction({ number, countryCode, mode }) {
  if (!number) return null;

  const href = getPhoneHref(number, countryCode, mode);

  const actionLabels = {
    call: "Call",
    whatsapp: "WhatsApp",
    sms: "SMS"
  };

  return (
    <a
      className={`safety-public__action safety-public__action--${mode}`}
      href={href}
      target={mode === "whatsapp" ? "_blank" : undefined}
      rel={mode === "whatsapp" ? "noreferrer" : undefined}
    >
      <Icon name={mode} size={22} />
      <span>{actionLabels[mode]}</span>
    </a>
  );
}

function SecondaryContact({ number, countryCode, label }) {
  if (!number) return null;

  return (
    <a
      className="safety-public__secondary-contact"
      href={getPhoneHref(number, countryCode)}
    >
      <span className="safety-public__secondary-icon">
        <Icon name="call" size={19} />
      </span>

      <span className="safety-public__secondary-text">
        <small>{label || "Secondary Contact"}</small>
        <strong>{number}</strong>
      </span>

      <Icon name="chevron" size={19} />
    </a>
  );
}

function SafetyHeader({ source }) {
  return (
    <header className="safety-public__header">
      <Link to="/" className="safety-public__brand" aria-label="Blinq home">
        <img src={BLINQ_LOGO_SRC} alt="Blinq" />
      </Link>

      <div className="safety-public__scan">
        <Icon name="signal" size={19} />
        <span>
          <strong>NFC / QR</strong>
          <small>Scanned</small>
        </span>
      </div>
    </header>
  );
}

function DetailRow({ label, value, icon, tone, kind }) {
  if (value === null || value === undefined || value === "") return null;

  return (
    <div className={`safety-public__detail ${tone === "alert" ? "safety-public__detail--alert" : ""}`}>
      <span className={`safety-public__detail-icon safety-public__detail-icon--${icon || "info"}`}>
        <Icon name={icon || "info"} size={21} />
      </span>

      <div className="safety-public__detail-content">
        <strong>{label}</strong>
        {kind === "email" ? (
          <a href={`mailto:${value}`}>{value}</a>
        ) : (
          <p>{value}</p>
        )}
      </div>
    </div>
  );
}

function ProfileFacts({ chips, profile }) {
  if (!chips.length) return null;

  const available = chips.filter(([, key]) => profile[key]);

  if (!available.length) return null;

  return (
    <section className="safety-public__facts">
      {available.map(([label, key]) => (
        <div className="safety-public__fact" key={key}>
          <small>{label}</small>
          <strong>{profile[key]}</strong>
        </div>
      ))}
    </section>
  );
}

export default function SafetyPublicPage() {
  const { publicCode, slug } = useParams();
  const tagKey = slug || publicCode;

  const [data, setData] = useState(null);
  const [ended, setEnded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useNotificationMessage("error");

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
          setError(
            requestError.message || "This safety tag is unavailable."
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [tagKey]);

  if (loading) {
    return (
      <main className="safety-public safety-public--state">
        <div className="safety-public__page">
          <BotanicalArtwork />
          <Loader variant="inline" label="Opening safety profile..." />
        </div>
      </main>
    );
  }

  if (!data || ended) {
    return (
      <main className="safety-public safety-public--state">
        <div className="safety-public__page">
          <BotanicalArtwork />

          <SafetyHeader source="qr" />

          <section className="safety-public__inactive">
            <span className="safety-public__inactive-icon">
              <Icon name="shield" size={32} />
            </span>

            <h1>
              {ended
                ? "This safety profile is no longer active."
                : "We couldn't open this safety tag."}
            </h1>

            <p>
              {ended
                ? "The tag owner's subscription has ended. Please contact them another way."
                : error || "Please ask the tag owner to check this tag."}
            </p>

            <Link to="/" className="safety-public__home">
              Go to Blinq
            </Link>
          </section>
        </div>
      </main>
    );
  }

  const type = labels[data.type] ? data.type : "family";
  const config = labels[type];
  const profile = data.profile || {};

  const photo = apiAssetUrl(profile.profilePhoto);
  const title = profile[config.name] || config.title;

  const primaryContact =
    type === "family"
      ? profile.emergencyContactNumber
      : type === "pet"
        ? profile.ownerContactNumber
        : type === "vehicle"
          ? profile.emergencyContactNumber
          : profile.contactNumber;

  const primaryContactCountryCode =
    type === "family"
      ? profile.emergencyContactNumberCountryCode
      : type === "pet"
        ? profile.ownerContactNumberCountryCode
        : type === "vehicle"
          ? profile.emergencyContactNumberCountryCode
          : profile.contactNumberCountryCode;

  const primaryContactName =
    type === "family"
      ? profile.emergencyContactName || "Emergency contact"
      : type === "pet"
        ? profile.ownerName || "Pet owner"
        : type === "vehicle"
          ? "Vehicle owner"
          : profile.ownerName || "Owner";

  const primaryContactTitle =
    type === "family"
      ? "Emergency Contact"
      : type === "pet"
        ? "Pet Owner Contact"
        : type === "vehicle"
          ? "Vehicle Owner Contact"
          : "Luggage Owner Contact";

  const contactMode =
    type === "vehicle" && profile.preferredContactMethod
      ? profile.preferredContactMethod
      : "call";

  const secondaryNumber =
    type === "family"
      ? profile.secondaryEmergencyContactNumber
      : type === "pet" || type === "luggage"
        ? profile.secondaryContactNumber
        : "";

  const secondaryCountryCode =
    type === "family"
      ? profile.secondaryEmergencyContactNumberCountryCode
      : profile.secondaryContactCountryCode;

  const secondaryLabel =
    type === "family"
      ? profile.secondaryEmergencyContactName || "Secondary Contact"
      : "Secondary Contact";

  const email =
    profile.emergencyContactEmail ||
    profile.emailAddress ||
    profile.ownerEmail ||
    profile.contactEmail ||
    "";

  const validTheme = [
    "#16834a",
    "#a3423b",
    "#425f93",
    "#827b70"
  ].includes(data.themeColor);

  const themeStyle = validTheme
    ? { "--safety-accent": data.themeColor }
    : undefined;

  return (
    <main
      className={`safety-public safety-public--${type}`}
      style={themeStyle}
    >
      <div className="safety-public__page">
        <BotanicalArtwork />

        {/* Header */}
        <SafetyHeader source={data.source} />

        {/* Hero */}
        <section className="safety-public__hero">
          <div className="safety-public__portrait-wrap">
            <div className="safety-public__portrait-glow" />

            <div className="safety-public__portrait">
              {photo ? (
                <img src={photo} alt={title} />
              ) : (
                <Icon name={type} size={48} />
              )}
            </div>

            <span className="safety-public__verified">
              <Icon name="shield" size={26} />
            </span>
          </div>

          <h1 className="safety-public__name">{title}</h1>

          <p className="safety-public__hint">{config.hint}</p>
        </section>

        {/* Contact */}
        {primaryContact && (
          <section className="safety-public__contact-section">
            <a
              href={getPhoneHref(
                primaryContact,
                primaryContactCountryCode,
                contactMode
              )}
              className="safety-public__primary-contact"
              target={contactMode === "whatsapp" ? "_blank" : undefined}
              rel={contactMode === "whatsapp" ? "noreferrer" : undefined}
            >
              <span className="safety-public__contact-icon">
                <Icon name="call" size={23} />
              </span>

              <span className="safety-public__contact-info">
                <small>{primaryContactTitle}</small>
                <strong>{primaryContactName}</strong>
              </span>

              <Icon name="chevron" size={21} />
            </a>

            <div className="safety-public__actions">
              <ContactAction
                number={primaryContact}
                countryCode={primaryContactCountryCode}
                mode="call"
              />

              <ContactAction
                number={primaryContact}
                countryCode={primaryContactCountryCode}
                mode="whatsapp"
              />

              <ContactAction
                number={primaryContact}
                countryCode={primaryContactCountryCode}
                mode="sms"
              />

              {email && (
                <a
                  href={`mailto:${email}`}
                  className="safety-public__action safety-public__action--email"
                >
                  <Icon name="mail" size={22} />
                  <span>Email</span>
                </a>
              )}
            </div>
          </section>
        )}

        {/* Secondary Contact */}
        {secondaryNumber && (
          <SecondaryContact
            number={secondaryNumber}
            countryCode={secondaryCountryCode}
            label={secondaryLabel}
          />
        )}

        {/* Pet / Vehicle / Luggage Information */}
        <ProfileFacts chips={config.chips} profile={profile} />

        {/* All Information - No Show More */}
        {(config.fields.some((field) => profile[field.key]) ||
          (config.badge && profile[config.badge[1]])) && (
          <section className="safety-public__details">
            <h2>
              <span className="safety-public__section-icon">
                <Icon name={type === "family" ? "medical" : type} size={21} />
              </span>
              {config.section}
            </h2>

            <div className="safety-public__detail-list">
              {config.badge && profile[config.badge[1]] && (
                <div className="safety-public__blood-row">
                  <span className="safety-public__detail-icon safety-public__detail-icon--blood">
                    <Icon name="drop" size={21} />
                  </span>

                  <strong>{config.badge[0]}</strong>

                  <span className="safety-public__blood-badge">
                    {profile[config.badge[1]]}
                  </span>
                </div>
              )}

              {config.fields
                .filter((field) => profile[field.key])
                .map((field) => (
                  <DetailRow
                    key={field.key}
                    label={field.label}
                    value={profile[field.key]}
                    icon={field.icon}
                    tone={field.tone}
                    kind={field.kind}
                  />
                ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
