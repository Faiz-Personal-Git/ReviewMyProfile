import { Link } from "react-router-dom";
import {
  AlertTriangle,
  BriefcaseMedical,
  Calendar,
  Car,
  ChevronRight,
  Droplet,
  FileText,
  Layers,
  Luggage,
  Mail,
  MessageSquare,
  Palette,
  PawPrint,
  Phone,
  Pill,
  SmartphoneNfc,
  Syringe,
  Tag,
  User,
} from "lucide-react";
import blinqFullLogo from "../../../assets/Blinq_Logo_Pack/01_Full_Logo/Transparent/blinq-full-512px0.png";
import familyBg from "../../../assets/safety-bg/family.webp";
import petBg from "../../../assets/safety-bg/pet.webp";
import vehicleBg from "../../../assets/safety-bg/vehicle.webp";
import luggageBg from "../../../assets/safety-bg/luggage.webp";
import { apiAssetUrl } from "../../../api/client.js";
import { toInternationalPhone } from "../../../common/phoneCountries.js";
import {
  DynamicProfileView,
  safetyTagToBuilder,
} from "../../../components/profile-builder/index.js";
import SafetySmartTools from "../../../components/safety/SafetySmartTools.jsx";
import "./SafetyTagPublicView.css";

function WhatsAppIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 11.6a8 8 0 0 1-11.8 7L4 20l1.4-4.1A8 8 0 1 1 20 11.6Z" />
      <path d="M9.1 8.8c.2-.3.5-.3.7-.1l1.1 1.4c.1.2.1.5-.1.7l-.5.5c.4.8 1.2 1.6 2.1 2l.6-.6c.2-.2.5-.2.7-.1l1.4 1c.2.2.2.5.1.7-.4.6-1 .9-1.6.9-1.8-.1-4.3-2.5-4.7-4.7 0-.6.1-1.2.2-1.7Z" fill="currentColor" stroke="none" />
    </svg>
  );
}

function ShieldHeartIcon({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3l7.5 2.8v5.6c0 4.5-3.1 7.6-7.5 9.3-4.4-1.7-7.5-4.8-7.5-9.3V5.8L12 3Z" />
      <path d="M12 15.2s-3.3-2.1-3.3-4.2a1.9 1.9 0 0 1 3.3-1.2 1.9 1.9 0 0 1 3.3 1.2c0 2.1-3.3 4.2-3.3 4.2Z" fill="currentColor" stroke="none" />
    </svg>
  );
}

const TYPE_META = {
  family: {
    title: "Family Safety Tag",
    subtitle: "In an emergency, please call the contact below.",
    sectionTitle: "Medical Information",
    primaryLabel: "Emergency Contact",
    bg: familyBg,
    BadgeIcon: ShieldHeartIcon,
    SectionIcon: BriefcaseMedical,
  },
  pet: {
    title: "Pet Safety Tag",
    subtitle: "I might be lost. Please call my owner.",
    sectionTitle: "About this Pet",
    primaryLabel: "Call Owner",
    bg: petBg,
    BadgeIcon: PawPrint,
    SectionIcon: PawPrint,
  },
  vehicle: {
    title: "Vehicle Safety Tag",
    subtitle: "Need the owner? Contact them using the option below.",
    sectionTitle: "Vehicle Details",
    primaryLabel: "Contact Vehicle Owner",
    bg: vehicleBg,
    BadgeIcon: Car,
    SectionIcon: Car,
  },
  luggage: {
    title: "Luggage Safety Tag",
    subtitle: "Found this bag? Please contact the owner.",
    sectionTitle: "Luggage Details",
    primaryLabel: "Call Owner",
    bg: luggageBg,
    BadgeIcon: Luggage,
    SectionIcon: Luggage,
  },
};

function getPhoneHref(number, countryCode, mode = "call") {
  if (!number) return "";
  const international = toInternationalPhone(number, countryCode);
  const digits = international.replace(/[^\d+]/g, "");
  if (mode === "whatsapp") {
    return `https://wa.me/${international.replace(/\D/g, "")}`;
  }
  if (mode === "sms") return `sms:${digits}`;
  return `tel:${digits}`;
}

/**
 * Shared public profile view for ALL 4 Blinq Safety Tags (family, pet, vehicle, luggage).
 * Matches the luxury photorealistic backdrop + frosted glass wave template exactly.
 * All sections & fields render immediately with NO "More Details" button.
 */
export default function SafetyTagPublicView({
  type = "family",
  profile = {},
  source = "qr",
  preview = false,
  builderConfig = null,
}) {
  const safeType = TYPE_META[type] ? type : "family";
  const meta = TYPE_META[safeType];
  const { BadgeIcon, SectionIcon } = meta;

  const photo = profile?.profilePhoto ? apiAssetUrl(profile.profilePhoto) : "";

  const displayName =
    safeType === "family"
      ? profile?.fullName
      : safeType === "pet"
        ? profile?.petName
        : safeType === "vehicle"
          ? profile?.vehicleRegistrationNumber
          : profile?.ownerName;

  const primaryNumber =
    safeType === "family" || safeType === "vehicle"
      ? profile?.emergencyContactNumber
      : safeType === "pet"
        ? profile?.ownerContactNumber
        : profile?.contactNumber;

  const primaryCountryCode =
    safeType === "family" || safeType === "vehicle"
      ? profile?.emergencyContactNumberCountryCode
      : safeType === "pet"
        ? profile?.ownerContactNumberCountryCode
        : profile?.contactNumberCountryCode;

  const primaryContactName =
    safeType === "family"
      ? profile?.emergencyContactName || primaryNumber || "Emergency contact"
      : safeType === "pet"
        ? profile?.ownerName || primaryNumber || "Pet owner"
        : safeType === "vehicle"
          ? profile?.ownerName || primaryNumber || "Vehicle owner"
          : profile?.ownerName || primaryNumber || "Bag owner";

  const secondaryNumber =
    safeType === "family"
      ? profile?.secondaryEmergencyContactNumber
      : safeType === "pet" || safeType === "luggage"
        ? profile?.secondaryContactNumber
        : "";

  const secondaryCountryCode =
    safeType === "family"
      ? profile?.secondaryEmergencyContactNumberCountryCode
      : profile?.secondaryContactNumberCountryCode;

  const secondaryLabel =
    safeType === "family"
      ? profile?.secondaryEmergencyContactName || "Secondary Emergency Contact"
      : "Secondary Contact";

  const emailValue = profile?.emailAddress || profile?.email || "";

  const quickActions = [
    ...(primaryNumber || preview
      ? [
          {
            key: "call",
            label: "Call",
            Icon: Phone,
            href: primaryNumber
              ? getPhoneHref(primaryNumber, primaryCountryCode, "call")
              : undefined,
          },
          {
            key: "whatsapp",
            label: "WhatsApp",
            Icon: WhatsAppIcon,
            href: primaryNumber
              ? getPhoneHref(primaryNumber, primaryCountryCode, "whatsapp")
              : undefined,
            external: true,
          },
          {
            key: "sms",
            label: "SMS",
            Icon: MessageSquare,
            href: primaryNumber
              ? getPhoneHref(primaryNumber, primaryCountryCode, "sms")
              : undefined,
          },
        ]
      : []),
    ...(emailValue || preview
      ? [
          {
            key: "email",
            label: "Email",
            Icon: Mail,
            href: emailValue ? `mailto:${emailValue}` : undefined,
          },
        ]
      : []),
  ];

  const petFacts =
    safeType === "pet"
      ? [
          { key: "petType", label: "Pet Type", value: profile?.petType, Icon: PawPrint },
          { key: "breed", label: "Breed", value: profile?.breed, Icon: Layers },
          { key: "age", label: "Age", value: profile?.ageOrDateOfBirth, Icon: Calendar },
          { key: "gender", label: "Gender", value: profile?.gender, Icon: User },
        ].filter((item) => item.value)
      : [];

  const kvRows =
    safeType === "vehicle"
      ? [
          { key: "type", label: "Vehicle Type", value: profile?.vehicleType, Icon: Car },
          { key: "brand", label: "Brand", value: profile?.vehicleBrand, Icon: Tag },
          { key: "model", label: "Model", value: profile?.vehicleModel, Icon: Layers },
          { key: "color", label: "Color", value: profile?.vehicleColor, Icon: Palette },
        ].filter((item) => item.value)
      : safeType === "luggage"
        ? [
            { key: "type", label: "Luggage Type", value: profile?.luggageType, Icon: Luggage },
            { key: "brand", label: "Brand", value: profile?.luggageBrand, Icon: Tag },
            { key: "color", label: "Color", value: profile?.luggageColor, Icon: Palette },
          ].filter((item) => item.value)
        : [];

  const infoRows =
    safeType === "family"
      ? [
          {
            key: "medicalConditions",
            label: "Medical Conditions",
            value: profile?.medicalConditions,
            Icon: AlertTriangle,
            alert: true,
          },
          {
            key: "allergies",
            label: "Allergies",
            value: profile?.allergies,
            Icon: AlertTriangle,
            alert: true,
          },
          {
            key: "currentMedications",
            label: "Current Medications",
            value: profile?.currentMedications,
            Icon: Pill,
          },
          {
            key: "importantMedicalInformation",
            label: "Important Medical Information",
            value: profile?.importantMedicalInformation,
            Icon: BriefcaseMedical,
          },
          {
            key: "additionalNotes",
            label: "Additional Notes",
            value: profile?.additionalNotes,
            Icon: FileText,
          },
        ].filter((item) => item.value)
      : safeType === "pet"
        ? [
            {
              key: "medicalConditions",
              label: "Medical Conditions",
              value: profile?.medicalConditions,
              Icon: AlertTriangle,
              alert: true,
            },
            {
              key: "allergies",
              label: "Allergies",
              value: profile?.allergies,
              Icon: AlertTriangle,
              alert: true,
            },
            {
              key: "vaccinationInformation",
              label: "Vaccination Information",
              value: profile?.vaccinationInformation,
              Icon: Syringe,
            },
            {
              key: "additionalNotes",
              label: "Additional Notes",
              value: profile?.additionalNotes,
              Icon: FileText,
            },
          ].filter((item) => item.value)
        : safeType === "vehicle"
          ? [
              {
                key: "email",
                label: "Email Address",
                value: emailValue,
                Icon: Mail,
                kind: "email",
              },
              {
                key: "additionalNotes",
                label: "Additional Notes",
                value: profile?.additionalNotes,
                Icon: FileText,
              },
            ].filter((item) => item.value)
          : [
              {
                key: "email",
                label: "Email Address",
                value: emailValue,
                Icon: Mail,
                kind: "email",
              },
              {
                key: "identificationDetails",
                label: "Identification Details",
                value: profile?.identificationDetails,
                Icon: Tag,
              },
              {
                key: "additionalNotes",
                label: "Additional Notes",
                value: profile?.additionalNotes,
                Icon: FileText,
              },
            ].filter((item) => item.value);

  const hasHighlight =
    (safeType === "family" && Boolean(profile?.bloodGroup)) ||
    (safeType === "vehicle" && Boolean(profile?.vehicleRegistrationNumber));

  const hasAnyDetail =
    hasHighlight || petFacts.length > 0 || kvRows.length > 0 || infoRows.length > 0;

  const primaryMethod =
    safeType === "vehicle" ? profile?.preferredContactMethod || "call" : "call";
  const primaryHref =
    !preview && primaryNumber
      ? getPhoneHref(primaryNumber, primaryCountryCode, primaryMethod)
      : undefined;

  const BrandTag = preview ? "div" : Link;
  const activeBuilderConfig = builderConfig || profile?.builderConfig || null;

  const detailsCard = (
    <section className="st-public__card">
      <div className="st-public__card-header">
        <span className="st-public__card-header-icon">
          <SectionIcon size={19} strokeWidth={2.1} />
        </span>
        <h2>{meta.sectionTitle}</h2>
      </div>

      <div className="st-public__card-body">
        {safeType === "family" && profile?.bloodGroup && (
          <div className="st-public__highlight-row">
            <span className="st-public__highlight-label">
              <span className="st-public__highlight-icon">
                <Droplet size={17} strokeWidth={2.2} fill="currentColor" fillOpacity="0.2" />
              </span>
              Blood Group
            </span>
            <span className="st-public__highlight-pill">
              {profile.bloodGroup}
            </span>
          </div>
        )}

        {safeType === "vehicle" && profile?.vehicleRegistrationNumber && (
          <div className="st-public__highlight-row">
            <span className="st-public__highlight-label">
              <span className="st-public__highlight-icon">
                <Car size={16} strokeWidth={2.1} />
              </span>
              Registration No.
            </span>
            <span className="st-public__highlight-pill">
              {profile.vehicleRegistrationNumber}
            </span>
          </div>
        )}

        {petFacts.length > 0 && (
          <div className="st-public__facts-grid">
            {petFacts.map(({ key, label, value, Icon }) => (
              <div className="st-public__fact-box" key={key}>
                <span className="st-public__fact-icon">
                  <Icon size={16} strokeWidth={2} />
                </span>
                <span className="st-public__fact-copy">
                  <small>{label}</small>
                  <strong>{value}</strong>
                </span>
              </div>
            ))}
          </div>
        )}

        {kvRows.map(({ key, label, value, Icon }) => (
          <div className="st-public__kv-row" key={key}>
            <span className="st-public__kv-label">
              <span className="st-public__kv-icon">
                <Icon size={15} strokeWidth={2} />
              </span>
              {label}
            </span>
            <span className="st-public__kv-value">{value}</span>
          </div>
        ))}

        {infoRows.map(({ key, label, value, Icon, alert, kind }) => (
          <div className="st-public__info-row" key={key}>
            <span
              className={`st-public__info-icon ${
                alert ? "st-public__info-icon--alert" : ""
              }`}
            >
              <Icon size={18} strokeWidth={2} />
            </span>
            <div className="st-public__info-copy">
              <strong>{label}</strong>
              {kind === "email" && !preview ? (
                <a href={`mailto:${value}`}>{value}</a>
              ) : (
                <p>{value}</p>
              )}
            </div>
          </div>
        ))}

        {!hasAnyDetail && (
          <p className="st-public__empty">
            Add your safety details in the dashboard to display them here.
          </p>
        )}
      </div>
    </section>
  );

  // Always render using the shared 31-template DynamicProfileView (exact Creator format).
  // All safety details, medical info, notes & common sections are now controlled directly
  // by builderConfig.blocks for 100% real-time reorder, hide/show, and button-popup parity.
  const { builderProfile, builderConfig: mergedConfig } = safetyTagToBuilder(
    safeType,
    profile,
    activeBuilderConfig
  );
  return (
    <DynamicProfileView
      profile={builderProfile}
      builderConfig={mergedConfig}
      preview={preview}
      onSaveContact={() => {
        if (!preview && primaryHref) window.location.href = primaryHref;
      }}
      footerSlot={<SafetySmartTools type={safeType} profile={profile} preview={preview} />}
      onShare={() => {
        if (!preview && navigator.share) {
          navigator.share({ title: meta.title, url: window.location.href }).catch(() => {});
        }
      }}
    />
  );
}
