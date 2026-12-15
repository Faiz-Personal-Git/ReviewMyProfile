import { useNotificationMessage } from '../../../../common/notifications.js';
import { toInternationalPhone } from '../../../../common/phoneCountries.js';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiAssetUrl, apiRequest } from '../../../../api/client.js';
import Loader from '../../../../components/common/Loader.jsx';
import './PetSafetyPublicProfile.css';

const labels = {
  family: {
    title: 'Family Safety Tag',
    name: 'fullName',
    icon: 'family',
    accent: '#ec788b',
    fields: [
      ['Blood group', 'bloodGroup', 'blood'],
      ['Medical conditions', 'medicalConditions', 'heart'],
      ['Allergies', 'allergies', 'allergy'],
      ['Current medications', 'currentMedications', 'medicine'],
      ['Important medical information', 'importantMedicalInformation', 'info'],
      ['Additional notes', 'additionalNotes', 'notes'],
    ],
  },
  pet: {
    title: 'Pet Safety Tag',
    name: 'petName',
    icon: 'paw',
    accent: '#ff914b',
    fields: [
      ['Pet type', 'petType', 'pet'],
      ['Breed', 'breed', 'ribbon'],
      ['Age', 'ageOrDateOfBirth', 'calendar'],
      ['Gender', 'gender', 'gender'],
      ['Medical conditions', 'medicalConditions', 'heart'],
      ['Allergies', 'allergies', 'allergy'],
      ['Vaccination information', 'vaccinationInformation', 'shield'],
      ['Additional notes', 'additionalNotes', 'notes'],
    ],
  },
  vehicle: {
    title: 'Vehicle Safety Tag',
    name: 'vehicleRegistrationNumber',
    icon: 'car',
    accent: '#5495ed',
    fields: [
      ['Vehicle type', 'vehicleType', 'car'],
      ['Brand', 'vehicleBrand', 'star'],
      ['Model', 'vehicleModel', 'car'],
      ['Color', 'vehicleColor', 'color'],
      ['Additional notes', 'additionalNotes', 'notes'],
    ],
  },
  luggage: {
    title: 'Luggage Safety Tag',
    name: 'ownerName',
    icon: 'bag',
    accent: '#44b6a1',
    fields: [
      ['Email address', 'emailAddress', 'email', 'email'],
      ['Luggage type', 'luggageType', 'bag'],
      ['Color', 'luggageColor', 'color'],
      ['Brand', 'luggageBrand', 'star'],
      ['Additional identification details', 'identificationDetails', 'info'],
      ['Additional notes', 'additionalNotes', 'notes'],
    ],
  },
};

function getScanSessionId() {
  const key = 'blinq-safety-tag-session';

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

export function SafetyIcon({ name, className = '' }) {
  const common = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.9,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    className,
    'aria-hidden': true,
  };

  const paths = {
    pet: (
      <>
        <ellipse cx="7" cy="7.5" rx="2.4" ry="3.1" fill="currentColor" stroke="none" />
        <ellipse cx="12" cy="5.2" rx="2.3" ry="3" fill="currentColor" stroke="none" />
        <ellipse cx="17" cy="7.5" rx="2.4" ry="3.1" fill="currentColor" stroke="none" />
        <ellipse cx="19.5" cy="12" rx="2" ry="2.6" fill="currentColor" stroke="none" />
        <path
          d="M12 11.3c-2.4 0-6.4 3.3-6.4 6.3a3 3 0 0 0 3.2 3.1c1.1 0 2-.5 3.2-.5s2.1.5 3.2.5a3 3 0 0 0 3.2-3.1c0-3-4-6.3-6.4-6.3Z"
          fill="currentColor"
          stroke="none"
        />
      </>
    ),
    email: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m4 7 8 6 8-6" />
      </>
    ),
    call: (
      <path
        d="M21 16.4v3a2 2 0 0 1-2.2 2A19.7 19.7 0 0 1 3.6 6.2a2 2 0 0 1 2-2.2h3a2 2 0 0 1 2 1.7c.2 1 .5 1.9.9 2.7a2 2 0 0 1-.5 2.1l-1.3 1.3a16 16 0 0 0 4.7 4.7l1.3-1.3a2 2 0 0 1 2.1-.5c.9.4 1.8.7 2.7.9a2 2 0 0 1 1.8 1.8Z"
        fill="currentColor"
        stroke="none"
      />
    ),
    whatsapp: (
      <>
        <path d="M20.2 11.7a8.2 8.2 0 0 1-12.2 7L4 19.5l.9-3.7a8.2 8.2 0 1 1 15.3-4.1Z" />
        <path
          d="M9 8.5c.3-.5.6-.6 1-.5.2 0 .4.1.5.4l.7 1.5c.1.2.1.4-.1.6l-.5.6c-.2.2-.1.4 0 .6.6.9 1.3 1.5 2.2 2 .2.1.4.1.5-.1l.7-.7c.2-.2.4-.2.6-.1l1.4.7c.3.1.4.3.4.6 0 .4-.2.8-.5 1.1-.5.5-1.1.7-1.7.6-1-.2-2.1-.7-3.2-1.5-1.2-.9-2.1-2.1-2.7-3.2-.4-.7-.6-1.5-.4-2.1.2-.4.5-.7.9-1Z"
          fill="currentColor"
          stroke="none"
        />
      </>
    ),
    sms: (
      <>
        <path d="M5 4.5h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-9l-4 3v-3a2 2 0 0 1-3-2v-9a2 2 0 0 1 2-2Z" />
        <path d="M8 10h8M8 13h5" />
      </>
    ),
    paw: (
      <>
        <ellipse cx="7" cy="7.5" rx="2.4" ry="3.1" fill="currentColor" stroke="none" />
        <ellipse cx="12" cy="5.2" rx="2.3" ry="3" fill="currentColor" stroke="none" />
        <ellipse cx="17" cy="7.5" rx="2.4" ry="3.1" fill="currentColor" stroke="none" />
        <ellipse cx="19.5" cy="12" rx="2" ry="2.6" fill="currentColor" stroke="none" />
        <path
          d="M12 11.3c-2.4 0-6.4 3.3-6.4 6.3a3 3 0 0 0 3.2 3.1c1.1 0 2-.5 3.2-.5s2.1.5 3.2.5a3 3 0 0 0 3.2-3.1c0-3-4-6.3-6.4-6.3Z"
          fill="currentColor"
          stroke="none"
        />
      </>
    ),
    person: (
      <>
        <circle cx="12" cy="8" r="4" fill="currentColor" stroke="none" />
        <path d="M4.5 20c.5-4.1 3.4-6 7.5-6s7 1.9 7.5 6" fill="currentColor" stroke="none" />
      </>
    ),
    car: (
      <>
        <path d="m5 11 1.6-4.1A2 2 0 0 1 8.5 5.5h7a2 2 0 0 1 1.9 1.4L19 11" />
        <path d="M3.5 11h17a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1H3.5a1 1 0 0 1-1-1v-5a1 1 0 0 a1-1 1Z" />
        <circle cx="6" cy="15" r="1.4" fill="currentColor" />
        <circle cx="18" cy="15" r="1.4" fill="currentColor" />
      </>
    ),
    bag: (
      <>
        <rect x="4" y="7" width="16" height="14" rx="2" />
        <path d="M9 7V5a3 3 0 0 1 6 0v2M8 11v2M16 11v2" />
      </>
    ),
    blood: (
      <>
        <path d="M12 3C9.8 6.4 6 11 6 14.6a6 6 0 0 0 12 0C18 11 14.2 6.4 12 3Z" />
        <path d="M9.5 15.5c.5 1.2 1.5 1.8 2.7 1.8" />
      </>
    ),
    heart: (
      <>
        <path d="M20.4 8.3c0 4.1-8.4 10.3-8.4 10.3S3.6 12.4 3.6 8.3a4.4 4.4 0 0 1 8.4-1.5 4.4 4.4 0 0 1 8.4 1.5Z" />
        <path d="M5.5 12h4l1.4-2.8 2.1 5.4 1.6-2.6h3.9" />
      </>
    ),
    allergy: (
      <>
        <path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6 5.6 18.4" />
        <circle cx="12" cy="12" r="8.8" />
      </>
    ),
    medicine: (
      <>
        <path d="m7 4 13 13a3.5 3.5 0 0 1-5 5L2 9a3.5 3.5 0 0 1 5-5Z" />
        <path d="m9.5 6.5 8 8" />
      </>
    ),
    info: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 11v5M12 8h.01" />
      </>
    ),
    notes: (
      <>
        <path d="M5 3.5h14a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2Z" />
        <path d="M7 8h10M7 12h10M7 16h6" />
      </>
    ),
    shield: (
      <>
        <path d="M12 3 20 6v5.2c0 5.2-3.5 8.1-8 9.8-4.5-1.7-8-4.6-8-9.8V6l8-3Z" />
        <path d="m8.5 12 2.2 2.2 4.8-5" />
      </>
    ),
    calendar: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2.5" />
        <path d="M7 3v4M17 3v4M3 10h18" />
        <rect x="7" y="13" width="3" height="3" rx=".5" fill="currentColor" stroke="none" />
      </>
    ),
    ribbon: (
      <>
        <circle cx="12" cy="9" r="6" />
        <path d="m8 14-2 7 5-3 5 3-2-7" />
      </>
    ),
    gender: (
      <>
        <circle cx="10" cy="14" r="5" />
        <path d="M14 10 20 4M15 4h5v5" />
      </>
    ),
    color: (
      <>
        <path d="M12 3a9 9 0 1 0 9 9c0-1.1-.9-2-2-2h-2a2 2 0 0 1-2-2 2 2 0 0 1 2-2h1.2A9 9 0 0 0 12 3Z" />
        <circle cx="7.5" cy="10" r="1" fill="currentColor" />
        <circle cx="10" cy="6.5" r="1" fill="currentColor" />
        <circle cx="14" cy="7" r="1" fill="currentColor" />
      </>
    ),
    star: (
      <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z" fill="currentColor" stroke="none" />
    ),
    qr: (
      <>
        <path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3z" />
        <path d="M5 5h3v3H5zM16 5h3v3h-3zM5 16h3v3H5zM14 14h3v3h-3zM18 18h3v3h-3zM14 20h2" />
      </>
    ),
  };

  return (
    <svg {...common}>
      {paths[name] || paths.info}
    </svg>
  );
}

function PhoneAction({ number, countryCode, label, mode }) {
  if (!number) return null;

  const internationalNumber = toInternationalPhone(number, countryCode);
  const digits = internationalNumber.replace(/[^\d+]/g, '');
  const whatsappNumber = internationalNumber.replace(/\D/g, '');

  const href =
    mode === 'whatsapp'
      ? `https://wa.me/${whatsappNumber}`
      : mode === 'sms'
        ? `sms:${digits}`
        : `tel:${digits}`;

  return (
    <a
      className={`pet-public__action pet-public__action--${mode}`}
      href={href}
      target={mode === 'whatsapp' ? '_blank' : undefined}
      rel={mode === 'whatsapp' ? 'noreferrer' : undefined}
    >
      <span className="pet-public__action-icon">
        <SafetyIcon name={mode} />
      </span>
      <span className="pet-public__action-label">{label}</span>
    </a>
  );
}

function DetailItem({ label, value, icon, kind, wide = false }) {
  if (!value) return null;

  return (
    <div className={`pet-public__detail ${wide ? 'pet-public__detail--wide' : ''}`}>
      <span className={`pet-public__detail-icon pet-public__detail-icon--${icon}`}>
        <SafetyIcon name={icon} />
      </span>

      <div className="pet-public__detail-content">
        <span className="pet-public__detail-label">{label}</span>
        {kind === 'email' ? (
          <a href={`mailto:${value}`} className="pet-public__detail-value">
            {value}
          </a>
        ) : (
          <p className="pet-public__detail-value">{value}</p>
        )}
      </div>
    </div>
  );
}

export default function SafetyPublicPage() {
  const { publicCode, slug } = useParams();
  const tagKey = slug || publicCode;

  const [data, setData] = useState(null);
  const [ended, setEnded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useNotificationMessage('error');

  const profile = data?.profile || {};
  const config = data ? labels[data.type] || labels.family : labels.family;

  const photo = profile.profilePhoto
    ? apiAssetUrl(profile.profilePhoto)
    : '';

  const profileName = profile[config.name] || config.title;

useEffect(() => {

  const name = profileName || "Pet";
  const title = `${name} | Pet Safety Tag | Blinq`;
  const descriptionText = `Meet ${name}. If found, use this Blinq Pet Safety Profile to contact the owner and view important pet information.`;

    // Save original favicon
    const originalFavicons = [
      ...document.querySelectorAll('link[rel~="icon"]'),
    ];

    originalFavicons.forEach((link) => link.remove());

    // Dynamic page title
    document.title = title;

    let descriptionMeta = document.querySelector('meta[name="description"]');
    if (!descriptionMeta) {
      descriptionMeta = document.createElement("meta");
      descriptionMeta.name = "description";
      document.head.appendChild(descriptionMeta);
    }
    descriptionMeta.content = descriptionText;


    // Create favicon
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

      // Circular crop
      ctx.beginPath();
      ctx.arc(64, 64, 64, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();

      // Cover crop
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

    img.src = photo;

    return () => {
      favicon.remove();


      // Restore original favicon
      originalFavicons.forEach((link) => {
        document.head.appendChild(link);
              });
  };
  }, [data, ended, profileName, photo]);

  // Profile fetch hook
  useEffect(() => {
    let cancelled = false;

    const source =
      new URLSearchParams(window.location.search).get('source') === 'nfc'
        ? 'nfc'
        : 'qr';

    apiRequest(
      `/public/safety-tag/${encodeURIComponent(tagKey)}?source=${source}&sessionId=${encodeURIComponent(getScanSessionId())}`
    )
      .then((result) => {
        if (!cancelled) {
          setData(result.data);
          setEnded(result.data.state === 'subscription_ended');
        }
      })
      .catch((requestError) => {
        if (!cancelled) {
          setError(requestError.message || 'This safety tag is unavailable.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [tagKey]);

  // All hooks are above this point. Conditional returns below are safe.
  if (loading) {
    return (
      <main className="pet-public">
        <div className="pet-public__loading">
          <Loader variant="inline" label="Opening safety profile..." />
        </div>
      </main>
    );
  }

  if (!data || ended) {
    return (
      <main className="pet-public">
        <section className="pet-public__inactive">
          <span className="pet-public__brand">
            <span className="pet-public__brand-mark">b</span>
            <span className="pet-public__brand-name">Blinq</span>
            <span className="pet-public__brand-divider">›</span>
            <span className="pet-public__brand-context">Safety Tag</span>
          </span>

          <div className="pet-public__inactive-symbol">!</div>
          <p className="pet-public__eyebrow">PROFILE UNAVAILABLE</p>

          <h1>
            {ended
              ? 'This safety profile is no longer active.'
              : 'We couldn’t open this safety tag.'}
          </h1>

          <p>
            {ended
              ? 'The tag owner’s subscription has ended. Please contact them another way.'
              : error || 'Please ask the tag owner to check this tag.'}
          </p>

          <Link to="/" className="pet-public__home">
            Return to Blinq ↗
          </Link>
        </section>
      </main>
    );
  }

  const primaryContact =
    data.type === 'family'
      ? profile.emergencyContactNumber
      : data.type === 'pet'
        ? profile.ownerContactNumber
        : data.type === 'vehicle'
          ? profile.emergencyContactNumber
          : profile.contactNumber;

  const primaryContactLabel =
    data.type === 'family'
      ? profile.emergencyContactName || 'Emergency contact'
      : data.type === 'pet'
        ? `Call ${profile.ownerName || 'owner'}`
        : data.type === 'vehicle'
          ? 'Contact vehicle owner'
          : `Contact ${profile.ownerName || 'owner'}`;

  const primaryContactCountryCode =
    data.type === 'family' || data.type === 'vehicle'
      ? profile.emergencyContactNumberCountryCode
      : data.type === 'pet'
        ? profile.ownerContactNumberCountryCode
        : profile.contactNumberCountryCode;

  const contactMode =
    data.type === 'vehicle'
      ? profile.preferredContactMethod
      : 'call';

  const secondaryNumber =
    data.type === 'family'
      ? profile.secondaryEmergencyContactNumber
      : data.type === 'pet' || data.type === 'luggage'
        ? profile.secondaryContactNumber
        : '';

  const secondaryContactCountryCode =
    data.type === 'family'
      ? profile.secondaryEmergencyContactNumberCountryCode
      : profile.secondaryContactNumberCountryCode;

  const secondaryLabel =
    data.type === 'family'
      ? profile.secondaryEmergencyContactName || 'Secondary contact'
      : 'Secondary contact';

  const ownerName =
    data.type === 'pet' || data.type === 'luggage'
      ? profile.ownerName
      : data.type === 'family'
        ? profile.fullName
        : '';

  const themeColor = [
    '#16834a',
    '#a3423b',
    '#425f93',
    '#827b70',
  ].includes(data.themeColor)
    ? data.themeColor
    : config.accent;

  const fields = config.fields.filter(([, key]) => profile[key]);

  const wideFieldKeys =
    data.type === 'pet'
      ? ['medicalConditions', 'allergies', 'vaccinationInformation', 'additionalNotes']
      : ['vaccinationInformation', 'additionalNotes', 'importantMedicalInformation', 'identificationDetails'];

  const wideFields = fields.filter(([, key]) => wideFieldKeys.includes(key));
  const normalFields = fields.filter(([, key]) => !wideFieldKeys.includes(key));

  return (
    <main
      className={`pet-public pet-public--${data.type} pet-public--${data.theme || 'essential'}`}
      style={{ '--pet-accent': themeColor, '--pet-type-accent': config.accent }}
    >
      <div className="pet-public__canvas">
        <header className="pet-public__header">
          <Link to="/" className="pet-public__brand">
            <img
              src="/src/assets/Blinq_Logo_Pack/01_Full_Logo/Transparent/blinq-full-512px.png"
              className="pet-public__brand-logo"
              alt="Blinq"
            />
            </Link>

            <div className="pet-public__scan-badge">
              <SafetyIcon name="qr" />
              {data.source === 'nfc' ? 'NFC TAP' : 'QR Scan'}
            </div>
        </header>

        <section className="pet-public__sheet">
          <div className="pet-public__hero">
            <div className="pet-public__hero-photo-wrap">
              {photo ? (
                <img className="pet-public__photo" src={photo} alt={profileName} />
              ) : (
                <div className="pet-public__photo-placeholder">
                  <SafetyIcon name={config.icon} />
                </div>
              )}

              <span className="pet-public__photo-sticker">
                <SafetyIcon name={config.icon} />
              </span>
            </div>

            <div className="pet-public__hero-copy">
              <span className="pet-public__type-pill">
                <SafetyIcon name={config.icon} />
                {config.title}
              </span>

              <h1>{profileName}</h1>

              {data.type === 'vehicle' && profile.vehicleRegistrationNumber && (
                <span className="pet-public__registration">
                  {profile.vehicleRegistrationNumber}
                </span>
              )}

              <p className="pet-public__tagline">
                {data.type === 'pet'
                  ? 'A friendly companion'
                  : data.type === 'family'
                    ? 'Someone important to you'
                    : data.type === 'vehicle'
                      ? 'A little help when it matters'
                      : 'Help this belonging find its way home'}
              </p>
            </div>

            <span className="pet-public__paw-decoration">
              <SafetyIcon name="paw" />
            </span>
          </div>

          <section className="pet-public__contact-actions">
            {primaryContact && (
              <PhoneAction number={primaryContact} countryCode={primaryContactCountryCode} label="Call Owner" mode="call" />
            )}
            {primaryContact && (
              <PhoneAction number={primaryContact} countryCode={primaryContactCountryCode} label="WhatsApp" mode="whatsapp" />
            )}
            {primaryContact && (
              <PhoneAction number={primaryContact} countryCode={primaryContactCountryCode} label="Send SMS" mode="sms" />
            )}
          </section>

          {data.type === 'family' && profile.emergencyContactName && (
            <p className="pet-public__contact-caption">
              Emergency contact: {profile.emergencyContactName}
            </p>
          )}

          {data.type === 'vehicle' && (
            <p className="pet-public__contact-caption">
              Preferred contact: {contactMode || 'call'}
            </p>
          )}

          <section className="pet-public__people-strip">
            <div className="pet-public__person">
              <span className="pet-public__person-avatar pet-public__person-avatar--owner">
                <SafetyIcon name="person" />
              </span>

              <div>
                <span className="pet-public__person-label">
                  {data.type === 'pet' || data.type === 'luggage' ? 'Owner' : 'Profile'}
                </span>
                <strong>{ownerName || profileName}</strong>
              </div>
            </div>

            {secondaryNumber && (
              <>
                <span className="pet-public__people-divider" />

                <div className="pet-public__person pet-public__person--secondary">
                  <span className="pet-public__person-avatar pet-public__person-avatar--contact">
                    <SafetyIcon name="call" />
                  </span>

                  <div>
                    <span className="pet-public__person-label">{secondaryLabel}</span>
                    <a href={`tel:${toInternationalPhone(secondaryNumber, secondaryContactCountryCode)}`}>
                      {secondaryNumber}
                    </a>
                  </div>
                </div>
              </>
            )}
          </section>

          <section className="pet-public__details">
            <div className="pet-public__section-heading">
              <span className="pet-public__section-icon">
                <SafetyIcon name={config.icon} />
              </span>
              <h2>
                {data.type === 'pet'
                  ? 'Pet Details'
                  : data.type === 'family'
                    ? 'Important Details'
                    : data.type === 'vehicle'
                      ? 'Vehicle Details'
                      : 'Luggage Details'}
              </h2>
            </div>

            <div className="pet-public__details-grid">
              {normalFields.map(([label, key, icon, kind]) => (
                <DetailItem
                  key={key}
                  label={label}
                  value={profile[key]}
                  icon={icon}
                  kind={kind}
                />
              ))}

              {wideFields.map(([label, key, icon, kind]) => (
                <DetailItem
                  key={key}
                  label={label}
                  value={profile[key]}
                  icon={icon}
                  kind={kind}
                  wide
                />
              ))}
            </div>
          </section>

          {data.type === 'luggage' && profile.emailAddress && (
            <a className="pet-public__email-owner" href={`mailto:${profile.emailAddress}`}>
              Email owner <span>↗</span>
            </a>
          )}

          <footer className="pet-public__footer">
            <div className="pet-public__footer-wave">
              <svg viewBox="0 0 520 105" preserveAspectRatio="none">
                <path
                  d="M0 30 C80 0 125 70 220 42 S370 15 520 50 L520 105 L0 105Z"
                  fill="#bdeaff"
                  opacity=".6"
                />
                <path
                  d="M0 55 C75 5 140 85 255 40 S390 65 520 30 L520 105 L0 105Z"
                  fill="#ffd9df"
                  opacity=".5"
                />
                <path
                  d="M0 65 C90 30 160 92 285 57 S415 25 520 70"
                  fill="none"
                  stroke="rgba(255,255,255,.85)"
                  strokeWidth="3"
                />
              </svg>

              <span className="pet-public__footer-paw pet-public__footer-paw--one">
                <SafetyIcon name="paw" />
              </span>
              <span className="pet-public__footer-paw pet-public__footer-paw--two">
                <SafetyIcon name="paw" />
              </span>
              <span className="pet-public__footer-heart">♡</span>
            </div>

            <p>
              <span>♥</span>
              Thank you for helping keep people, pets, vehicles and belongings safe.
            </p>
          </footer>
        </section>
      </div>
    </main>
  );
}
