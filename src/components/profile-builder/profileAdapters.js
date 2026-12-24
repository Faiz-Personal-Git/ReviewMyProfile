import {
  ACTION_TYPES,
  detectActionType,
  getActionHref,
  normalizeBuilderConfig,
} from "./builderSchema.js";
import { toInternationalPhone } from "../../common/phoneCountries.js";

/**
 * Converts a Social Media Card profile into DynamicProfileView props.
 * Preserves user-edited builderConfig.actions & builderConfig.blocks (reorder, toggles,
 * variants, button popups, etc.) when present; otherwise seeds from profile.links & bio.
 */
export function socialProfileToBuilder(profile = {}, rawBuilderConfig = null) {
  const displayName =
    profile.displayName || profile.name || "Social Profile";
  const bio = profile.bio || "";
  const email = profile.contactEmail || profile.email || "";
  const links = Array.isArray(profile.links) ? profile.links : [];

  const existing =
    rawBuilderConfig && typeof rawBuilderConfig === "object" && !Array.isArray(rawBuilderConfig)
      ? rawBuilderConfig
      : profile.builderConfig &&
          typeof profile.builderConfig === "object" &&
          !Array.isArray(profile.builderConfig)
        ? profile.builderConfig
        : null;

  const hasSavedActions = Array.isArray(existing?.actions) && existing.actions.length > 0;
  const hasSavedBlocks = Array.isArray(existing?.blocks) && existing.blocks.length > 0;

  const seededActions = [];
  if (email) {
    seededActions.push({
      id: "sm-email",
      type: "email",
      label: "Email",
      value: email,
      visible: true,
      placement: "main",
    });
  }
  links.forEach((link, idx) => {
    if (!link?.url && !link?.platform) return;
    seededActions.push({
      id: link._id || `sm-link-${idx}`,
      type: detectActionType(link.platform),
      label: link.label || link.platform || "Link",
      value: link.url || "",
      visible: true,
      placement: idx < 4 ? "main" : "social",
    });
  });

  const seededBlocks = bio
    ? [
        {
          id: "sm-about",
          type: "about",
          title: "About",
          variant: "card",
          visible: true,
          data: { text: bio },
        },
      ]
    : [];

  const builderProfile = {
    displayName,
    headline: bio ? "" : "Social Media Card",
    bio,
    profilePhoto: profile.profilePhoto || "",
    coverPhoto: profile.coverPhoto || "",
    contactEmail: email,
  };

  const base = normalizeBuilderConfig({
    ...builderProfile,
    ...(existing ? { builderConfig: existing } : {}),
  });

  const mergedConfig = {
    ...base,
    actions: hasSavedActions ? existing.actions : seededActions,
    blocks: hasSavedBlocks ? existing.blocks : seededBlocks,
  };

  return { builderProfile, builderConfig: mergedConfig };
}

/**
 * Syncs DynamicBuilderPanel edits back into SocialProfile payload fields
 * (`links`, `bio`, `contactEmail`, `builderConfig`) so existing API validation & click analytics work!
 */
export function syncBuilderToSocialProfile(profile = {}, config = {}) {
  const actions = Array.isArray(config?.actions) ? config.actions : [];
  const blocks = Array.isArray(config?.blocks) ? config.blocks : [];

  const links = [];
  let contactEmail = profile.contactEmail || "";

  actions.forEach((act) => {
    const val = String(act?.value || "").trim();
    if (!val) return;
    if (act.type === "email") {
      if (!contactEmail) contactEmail = val;
      return;
    }
    const href = getActionHref(act);
    if (!href || !/^https?:\/\//i.test(href)) return;
    const platformName = ACTION_TYPES[act.type]?.label || act.label || "Other";
    const allowedPlatform = [
      "Instagram",
      "TikTok",
      "YouTube",
      "Facebook",
      "LinkedIn",
      "X",
      "WhatsApp",
      "Website",
    ].find((p) => platformName.toLowerCase().includes(p.toLowerCase()));
    links.push({
      platform: allowedPlatform || "Other",
      label: (act.label || platformName).slice(0, 60),
      url: href,
    });
  });

  const aboutBlock = blocks.find((b) => b.type === "about");
  const nextBio =
    aboutBlock?.data?.text !== undefined
      ? String(aboutBlock.data.text || "").slice(0, 500)
      : profile.bio || "";

  return {
    ...profile,
    contactEmail,
    bio: nextBio,
    links: links.slice(0, 20),
    builderConfig: config,
  };
}

/**
 * Converts any of the 4 Safety Tag profiles into DynamicProfileView props.
 * Preserves user-edited builderConfig.actions & builderConfig.blocks (reorder, toggles,
 * variants, button popups, etc.) when present; otherwise seeds emergency call/WhatsApp/email.
 */
export function safetyTagToBuilder(type, profile = {}, rawBuilderConfig = null) {
  const titleMap = {
    family: "Family Safety Tag",
    pet: "Pet Safety Tag",
    vehicle: "Vehicle Safety Tag",
    luggage: "Luggage Safety Tag",
  };
  const subtitleMap = {
    family: "In an emergency, please call the contact below.",
    pet: "I might be lost. Please call my owner.",
    vehicle: "Need the owner? Contact them using the option below.",
    luggage: "Found this bag? Please contact the owner.",
  };

  const displayName =
    type === "family"
      ? profile?.fullName || titleMap.family
      : type === "pet"
        ? profile?.petName || titleMap.pet
        : type === "vehicle"
          ? profile?.vehicleRegistrationNumber || titleMap.vehicle
          : profile?.ownerName || titleMap.luggage;

  const primaryNumber =
    type === "family" || type === "vehicle"
      ? profile?.emergencyContactNumber
      : type === "pet"
        ? profile?.ownerContactNumber
        : profile?.contactNumber;

  const primaryCountry =
    type === "family" || type === "vehicle"
      ? profile?.emergencyContactNumberCountryCode
      : type === "pet"
        ? profile?.ownerContactNumberCountryCode
        : profile?.contactNumberCountryCode;

  const secondaryNumber =
    type === "family"
      ? profile?.secondaryEmergencyContactNumber
      : type === "pet" || type === "luggage"
        ? profile?.secondaryContactNumber
        : "";

  const secondaryCountry =
    type === "family"
      ? profile?.secondaryEmergencyContactNumberCountryCode
      : profile?.secondaryContactNumberCountryCode;

  const emailValue = profile?.emailAddress || profile?.email || "";

  const existing =
    rawBuilderConfig && typeof rawBuilderConfig === "object" && !Array.isArray(rawBuilderConfig)
      ? rawBuilderConfig
      : profile?.builderConfig &&
          typeof profile.builderConfig === "object" &&
          !Array.isArray(profile.builderConfig)
        ? profile.builderConfig
        : null;

  const hasSavedActions = Array.isArray(existing?.actions) && existing.actions.length > 0;
  const hasSavedBlocks = Array.isArray(existing?.blocks);

  const seededActions = [];
  const ownerDisplay =
    type === "family"
      ? profile?.emergencyContactName || ""
      : profile?.ownerName || "";
  if (primaryNumber) {
    const intl = toInternationalPhone(primaryNumber, primaryCountry);
    seededActions.push({
      id: "st-call",
      type: "phone",
      label: ownerDisplay
        ? `Call ${ownerDisplay}`
        : type === "family"
          ? "Emergency Call"
          : "Call Owner",
      value: intl || primaryNumber,
      visible: true,
      placement: "main",
    });
    seededActions.push({
      id: "st-wa",
      type: "whatsapp",
      label: ownerDisplay ? `WhatsApp ${ownerDisplay}` : "WhatsApp",
      value: intl || primaryNumber,
      visible: true,
      placement: "main",
    });
  }
  if (secondaryNumber) {
    const intl2 = toInternationalPhone(secondaryNumber, secondaryCountry);
    seededActions.push({
      id: "st-call2",
      type: "phone",
      label:
        type === "family"
          ? profile?.secondaryEmergencyContactName || "Secondary Contact"
          : "Secondary Contact",
      value: intl2 || secondaryNumber,
      visible: true,
      placement: "main",
    });
  }
  if (emailValue) {
    seededActions.push({
      id: "st-email",
      type: "email",
      label: "Email",
      value: emailValue,
      visible: true,
      placement: "main",
    });
  }

  const builderProfile = {
    displayName,
    headline: titleMap[type] || "Safety Tag",
    niche: subtitleMap[type] || "",
    profilePhoto: profile?.profilePhoto || "",
    coverPhoto: profile?.coverPhoto || "",
  };

  const base = normalizeBuilderConfig({
    ...builderProfile,
    ...(existing ? { builderConfig: existing } : {}),
  });

  const seededBlocks = [];
  if (type === "pet") {
    if (profile?.petType || profile?.breed || profile?.ageOrDateOfBirth || profile?.gender) {
      seededBlocks.push({
        id: "st-pet-details",
        type: "petDetails",
        title: "Pet details",
        variant: "grid",
        visible: true,
        data: {
          petType: profile?.petType || "",
          breed: profile?.breed || "",
          ageOrDateOfBirth: profile?.ageOrDateOfBirth || "",
          gender: profile?.gender || "",
        },
      });
    }
    if (profile?.medicalConditions || profile?.allergies || profile?.vaccinationInformation) {
      seededBlocks.push({
        id: "st-pet-health",
        type: "petHealth",
        title: "Health & medical",
        variant: "card",
        visible: true,
        data: {
          medicalConditions: profile?.medicalConditions || "",
          allergies: profile?.allergies || "",
          vaccinationInformation: profile?.vaccinationInformation || "",
        },
      });
    }
    if (profile?.additionalNotes) {
      seededBlocks.push({
        id: "st-pet-notes",
        type: "petNotes",
        title: "Care & additional notes",
        variant: "card",
        visible: true,
        data: { text: profile.additionalNotes },
      });
    }
  } else if (type === "family") {
    if (
      profile?.bloodGroup ||
      profile?.medicalConditions ||
      profile?.allergies ||
      profile?.currentMedications ||
      profile?.importantMedicalInformation
    ) {
      seededBlocks.push({
        id: "st-family-medical",
        type: "familyMedical",
        title: "Medical & blood group",
        variant: "card",
        visible: true,
        data: {
          bloodGroup: profile?.bloodGroup || "",
          medicalConditions: profile?.medicalConditions || "",
          allergies: profile?.allergies || "",
          currentMedications: profile?.currentMedications || "",
          importantMedicalInformation: profile?.importantMedicalInformation || "",
        },
      });
    }
    if (profile?.additionalNotes) {
      seededBlocks.push({
        id: "st-family-notes",
        type: "familyNotes",
        title: "Emergency notes",
        variant: "card",
        visible: true,
        data: { text: profile.additionalNotes },
      });
    }
  } else if (type === "luggage") {
    if (profile?.luggageType || profile?.luggageColor || profile?.luggageBrand) {
      seededBlocks.push({
        id: "st-luggage-details",
        type: "luggageDetails",
        title: "Luggage details",
        variant: "grid",
        visible: true,
        data: {
          luggageType: profile?.luggageType || "",
          luggageColor: profile?.luggageColor || "",
          luggageBrand: profile?.luggageBrand || "",
        },
      });
    }
    if (profile?.identificationDetails) {
      seededBlocks.push({
        id: "st-luggage-id",
        type: "luggageIdentification",
        title: "Identification marks",
        variant: "card",
        visible: true,
        data: { text: profile.identificationDetails },
      });
    }
    if (profile?.additionalNotes) {
      seededBlocks.push({
        id: "st-luggage-notes",
        type: "luggageNotes",
        title: "Additional notes",
        variant: "card",
        visible: true,
        data: { text: profile.additionalNotes },
      });
    }
  } else if (type === "vehicle") {
    if (
      profile?.vehicleType ||
      profile?.vehicleBrand ||
      profile?.vehicleModel ||
      profile?.vehicleColor
    ) {
      seededBlocks.push({
        id: "st-vehicle-details",
        type: "vehicleDetails",
        title: "Vehicle details",
        variant: "grid",
        visible: true,
        data: {
          vehicleType: profile?.vehicleType || "",
          vehicleBrand: profile?.vehicleBrand || "",
          vehicleModel: profile?.vehicleModel || "",
          vehicleColor: profile?.vehicleColor || "",
        },
      });
    }
    if (profile?.additionalNotes) {
      seededBlocks.push({
        id: "st-vehicle-notes",
        type: "vehicleNotes",
        title: "Parking & additional notes",
        variant: "card",
        visible: true,
        data: { text: profile.additionalNotes },
      });
    }
  }

  return {
    builderProfile,
    builderConfig: {
      ...base,
      actions: hasSavedActions ? existing.actions : seededActions,
      blocks: hasSavedBlocks ? existing.blocks : seededBlocks,
    },
  };
}

/**
 * Syncs DynamicBuilderPanel block edits back into top-level SafetyTag MongoDB fields
 * so existing backend schemas, validation, and public API stay 100% compatible.
 */
export function syncBuilderToSafetyTag(type, profile = {}, config = {}) {
  if (!config || typeof config !== "object") return { ...profile, builderConfig: null };
  const blocks = Array.isArray(config.blocks) ? config.blocks : [];
  const next = { ...profile, builderConfig: config };

  if (type === "pet") {
    const details = blocks.find((b) => b.type === "petDetails")?.data;
    const health = blocks.find((b) => b.type === "petHealth")?.data;
    const notes = blocks.find((b) => b.type === "petNotes")?.data;
    if (details) {
      next.petType = details.petType ?? next.petType ?? "";
      next.breed = details.breed ?? next.breed ?? "";
      next.ageOrDateOfBirth = details.ageOrDateOfBirth ?? next.ageOrDateOfBirth ?? "";
      next.gender = details.gender ?? next.gender ?? "";
    }
    if (health) {
      next.medicalConditions = health.medicalConditions ?? next.medicalConditions ?? "";
      next.allergies = health.allergies ?? next.allergies ?? "";
      next.vaccinationInformation =
        health.vaccinationInformation ?? next.vaccinationInformation ?? "";
    }
    if (notes && notes.text !== undefined) {
      next.additionalNotes = notes.text;
    }
  } else if (type === "family") {
    const med = blocks.find((b) => b.type === "familyMedical")?.data;
    const notes = blocks.find((b) => b.type === "familyNotes")?.data;
    if (med) {
      next.bloodGroup = med.bloodGroup ?? next.bloodGroup ?? "";
      next.medicalConditions = med.medicalConditions ?? next.medicalConditions ?? "";
      next.allergies = med.allergies ?? next.allergies ?? "";
      next.currentMedications = med.currentMedications ?? next.currentMedications ?? "";
      next.importantMedicalInformation =
        med.importantMedicalInformation ?? next.importantMedicalInformation ?? "";
    }
    if (notes && notes.text !== undefined) {
      next.additionalNotes = notes.text;
    }
  } else if (type === "luggage") {
    const details = blocks.find((b) => b.type === "luggageDetails")?.data;
    const idBlock = blocks.find((b) => b.type === "luggageIdentification")?.data;
    const notes = blocks.find((b) => b.type === "luggageNotes")?.data;
    if (details) {
      next.luggageType = details.luggageType ?? next.luggageType ?? "";
      next.luggageColor = details.luggageColor ?? next.luggageColor ?? "";
      next.luggageBrand = details.luggageBrand ?? next.luggageBrand ?? "";
    }
    if (idBlock && idBlock.text !== undefined) {
      next.identificationDetails = idBlock.text;
    }
    if (notes && notes.text !== undefined) {
      next.additionalNotes = notes.text;
    }
  } else if (type === "vehicle") {
    const details = blocks.find((b) => b.type === "vehicleDetails")?.data;
    const notes = blocks.find((b) => b.type === "vehicleNotes")?.data;
    if (details) {
      next.vehicleType = details.vehicleType ?? next.vehicleType ?? "";
      next.vehicleBrand = details.vehicleBrand ?? next.vehicleBrand ?? "";
      next.vehicleModel = details.vehicleModel ?? next.vehicleModel ?? "";
      next.vehicleColor = details.vehicleColor ?? next.vehicleColor ?? "";
    }
    if (notes && notes.text !== undefined) {
      next.additionalNotes = notes.text;
    }
  }

  return next;
}
