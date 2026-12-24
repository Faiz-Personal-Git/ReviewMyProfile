import { ExternalLink } from "lucide-react";

const TINTS = [
  ["#fef0b8", "#92400e"],
  ["#dbeafe", "#1d4ed8"],
  ["#e6f5ee", "#0b7b55"],
  ["#f2edfe", "#7c3aed"],
  ["#fcebe6", "#b45309"],
  ["#fde8e8", "#b91c1c"],
];

/**
 * Exact section definitions matching the rendered <section className="dp-lawyer-section">
 * order inside every *ProfileSections component in ProfessionalDashboard.jsx.
 */
export const CATEGORY_SECTION_SPECS = {
  lawyer: {
    profileKey: "lawyerProfile",
    label: "Lawyer",
    sections: [
      { key: "details", title: "Professional Details", subtitle: "Role, Bar Council & enrollment", fields: ["professionalTitle", "barCouncil", "barCouncilOther", "enrollmentNumber", "yearsOfExperience", "practiceType", "chamberName"] },
      { key: "practice", title: "Practice Areas", subtitle: "Legal areas, courts & services", fields: ["practiceAreas", "specialization", "courtsPracticedIn", "legalServices", "consultationTypes"] },
      { key: "office", title: "Office & Consultation", subtitle: "Office address, timing & fee", fields: ["officeAddress", "officeTimings", "consultationFee", "appointmentRequired", "appointmentLink"] },
      { key: "achievements", title: "Achievements", subtitle: "Awards, publications & languages", fields: ["achievements", "publications", "languages"] },
    ],
  },
  pandit: {
    profileKey: "panditProfile",
    label: "Pandit",
    sections: [
      { key: "details", title: "Pandit Details", subtitle: "Title, lineage & languages", fields: ["title", "specialization", "experienceYears", "languages", "location"] },
      { key: "services", title: "Puja & Religious Services", subtitle: "Pujas, durations & samagri", fields: ["services"] },
      { key: "booking", title: "Booking Details", subtitle: "Booking types, availability & fee", fields: ["bookingTypes", "availability", "startingFee"] },
      { key: "experience", title: "Experience & Credentials", subtitle: "Qualifications & certificates", fields: ["education", "certificates"] },
      { key: "gallery", title: "Gallery", subtitle: "Event & puja photographs", fields: ["gallery", "eventGallery"] },
    ],
  },
  doctor: {
    profileKey: "doctorProfile",
    label: "Doctor",
    sections: [
      { key: "details", title: "Medical Details", subtitle: "Specialization & registration", fields: ["professionalTitle", "specialization", "qualification", "registrationNumber", "experienceYears"] },
      { key: "treatments", title: "Treatments & Services", subtitle: "Procedures & care offered", fields: ["treatments", "services"] },
      { key: "clinic", title: "Clinic Information", subtitle: "Clinic address & timings", fields: ["clinicName", "clinicAddress", "timings"] },
      { key: "appointment", title: "Appointment", subtitle: "Consultation fee & booking", fields: ["consultationFee", "appointmentLink", "bookingModes"] },
      { key: "achievements", title: "Professional Achievements", subtitle: "Awards, talks & publications", fields: ["achievements", "publications"] },
    ],
  },
  photographer: {
    profileKey: "photographerProfile",
    label: "Photographer",
    sections: [
      { key: "details", title: "Professional Details", subtitle: "Specialty & studio info", fields: ["specialty", "experienceYears", "location", "bio"] },
      { key: "services", title: "Services", subtitle: "Photography services offered", fields: ["services"] },
      { key: "portfolio", title: "Portfolio", subtitle: "Featured shoots & galleries", fields: ["portfolio", "projects"] },
      { key: "packages", title: "Packages", subtitle: "Pricing & deliverables", fields: ["packages"] },
      { key: "booking", title: "Booking", subtitle: "Availability & enquiry", fields: ["bookingUrl", "availability"] },
    ],
  },
  "interior-designer": {
    profileKey: "interiorDesignerProfile",
    label: "Interior Designer",
    sections: [
      { key: "details", title: "Professional Details", subtitle: "Studio & design style", fields: ["studioName", "experienceYears", "styles", "location"] },
      { key: "services", title: "Services", subtitle: "Interior design services", fields: ["services"] },
      { key: "projects", title: "Projects Portfolio", subtitle: "Completed spaces", fields: ["projects"] },
      { key: "process", title: "Design Process", subtitle: "How you work with clients", fields: ["process", "designProcess"] },
      { key: "enquiry", title: "Contact & Enquiry", subtitle: "Consultation & booking", fields: ["consultationFee", "bookingUrl"] },
    ],
  },
  architect: {
    profileKey: "architectProfile",
    label: "Architect",
    sections: [
      { key: "details", title: "Professional Details", subtitle: "Firm & license details", fields: ["firmName", "licenseNumber", "experienceYears"] },
      { key: "services", title: "Services", subtitle: "Architectural services", fields: ["services"] },
      { key: "portfolio", title: "Portfolio", subtitle: "Built & concept projects", fields: ["projects", "portfolio"] },
      { key: "qualifications", title: "Qualifications", subtitle: "Degrees & certificates", fields: ["qualifications", "certificates"] },
      { key: "process", title: "Design Process", subtitle: "Workflow & phases", fields: ["process", "designProcess"] },
    ],
  },
  "makeup-artist": {
    profileKey: "makeupArtistProfile",
    label: "Makeup Artist",
    sections: [
      { key: "details", title: "Artist Details", subtitle: "Bridal & editorial specialty", fields: ["specialties", "experienceYears", "brands"] },
      { key: "services", title: "Makeup Services", subtitle: "Bridal, party & shoots", fields: ["services"] },
      { key: "portfolio", title: "Portfolio", subtitle: "Lookbook & shoots", fields: ["portfolio", "gallery"] },
      { key: "packages", title: "Packages", subtitle: "Bridal & event packages", fields: ["packages"] },
      { key: "booking", title: "Booking & Availability", subtitle: "Travel & dates", fields: ["availability", "bookingUrl"] },
    ],
  },
  physiotherapist: {
    profileKey: "physiotherapistProfile",
    label: "Physiotherapist",
    sections: [
      { key: "details", title: "Professional Details", subtitle: "Specialty & registration", fields: ["specialization", "registrationNumber", "experienceYears"] },
      { key: "treatments", title: "Treatments & Services", subtitle: "Therapy & rehab programs", fields: ["services", "treatments"] },
      { key: "clinic", title: "Clinic Details", subtitle: "Address & clinic timings", fields: ["clinicName", "clinicAddress", "timings"] },
      { key: "qualifications", title: "Qualifications", subtitle: "Degrees & certifications", fields: ["qualifications", "certificates"] },
      { key: "appointment", title: "Appointment", subtitle: "Consultation & booking", fields: ["consultationFee", "appointmentLink"] },
    ],
  },
  "lic-agent": {
    profileKey: "licAgentProfile",
    label: "LIC Agent",
    sections: [
      { key: "details", title: "Agent Details", subtitle: "Agent code & branch", fields: ["agentCode", "branch", "experienceYears"] },
      { key: "plans", title: "Insurance Plans", subtitle: "LIC policies & riders", fields: ["plans"] },
      { key: "services", title: "Services", subtitle: "Claims & policy servicing", fields: ["services"] },
      { key: "achievements", title: "Achievements", subtitle: "MDRT & awards", fields: ["achievements"] },
      { key: "contact", title: "Contact & Appointment", subtitle: "Office hours & booking", fields: ["officeAddress", "appointmentLink"] },
    ],
  },
  dentist: {
    profileKey: "dentistProfile",
    label: "Dentist",
    sections: [
      { key: "details", title: "Dentist Details", subtitle: "Registration & specialty", fields: ["specialization", "registrationNumber", "experienceYears"] },
      { key: "treatments", title: "Dental Treatments", subtitle: "Implants, braces & care", fields: ["services", "treatments"] },
      { key: "clinic", title: "Clinic Details", subtitle: "Clinic address & hours", fields: ["clinicName", "clinicAddress", "timings"] },
      { key: "qualifications", title: "Qualifications", subtitle: "Degrees & certifications", fields: ["qualifications", "certificates"] },
      { key: "appointment", title: "Appointment", subtitle: "Consultation fee & link", fields: ["consultationFee", "appointmentLink"] },
    ],
  },
  engineer: {
    profileKey: "engineerProfile",
    label: "Engineer",
    sections: [
      { key: "details", title: "Professional Details", subtitle: "Discipline & role", fields: ["discipline", "experienceYears", "title"] },
      { key: "expertise", title: "Engineering Expertise", subtitle: "Domains, stack & tools", fields: ["expertise", "skills", "tools"] },
      { key: "services", title: "Services", subtitle: "Consulting & engineering", fields: ["services"] },
      { key: "projects", title: "Projects", subtitle: "Key engineering work", fields: ["projects"] },
      { key: "qualifications", title: "Qualifications", subtitle: "Degrees & licenses", fields: ["qualifications", "certificates"] },
    ],
  },
  "financial-advisor": {
    profileKey: "financialAdvisorProfile",
    label: "Financial Advisor",
    sections: [
      { key: "details", title: "Advisor Details", subtitle: "Firm & SEBI/AMFI info", fields: ["firmName", "registrationNumber", "experienceYears"] },
      { key: "services", title: "Financial Services", subtitle: "Planning & advisory", fields: ["services"] },
      { key: "expertise", title: "Investment Expertise", subtitle: "Asset classes & goals", fields: ["expertise", "specializations"] },
      { key: "qualifications", title: "Qualifications & Certifications", subtitle: "CFP, NISM & credentials", fields: ["qualifications", "certificates"] },
      { key: "insights", title: "Insights & Resources", subtitle: "Articles & client guides", fields: ["resources", "insights"] },
    ],
  },
  "insurance-agent": {
    profileKey: "insuranceAgentProfile",
    label: "Insurance Agent",
    sections: [
      { key: "details", title: "Agent Details", subtitle: "License & experience", fields: ["licenseNumber", "experienceYears"] },
      { key: "products", title: "Insurance Products", subtitle: "Health, life & motor", fields: ["products"] },
      { key: "services", title: "Services", subtitle: "Renewals & claims help", fields: ["services"] },
      { key: "company", title: "Company Details", subtitle: "Insurers represented", fields: ["companies", "companyDetails"] },
      { key: "achievements", title: "Achievements", subtitle: "Awards & milestones", fields: ["achievements"] },
      { key: "contact", title: "Contact & Appointment", subtitle: "Office & consultation", fields: ["officeAddress", "appointmentLink"] },
    ],
  },
  astrologer: {
    profileKey: "astrologerProfile",
    label: "Astrologer",
    sections: [
      { key: "details", title: "Astrologer Details", subtitle: "Lineage & languages", fields: ["title", "experienceYears", "languages"] },
      { key: "services", title: "Astrology Services", subtitle: "Readings & consultations", fields: ["services"] },
      { key: "specializations", title: "Specializations", subtitle: "Vedic, Tarot, Vastu…", fields: ["specializations"] },
      { key: "packages", title: "Consultation Packages", subtitle: "Session options & fees", fields: ["packages"] },
      { key: "booking", title: "Booking & Availability", subtitle: "Call/video booking", fields: ["availability", "bookingUrl"] },
      { key: "testimonials", title: "Testimonials", subtitle: "Client stories & feedback", fields: ["testimonials"] },
    ],
  },
  "graphic-designer": {
    profileKey: "graphicDesignerProfile",
    label: "Graphic Designer",
    sections: [
      { key: "details", title: "Designer Details", subtitle: "Studio & bio", fields: ["studioName", "experienceYears", "specialties"] },
      { key: "services", title: "Design Services", subtitle: "Branding, print & UI", fields: ["services"] },
      { key: "portfolio", title: "Portfolio", subtitle: "Selected design work", fields: ["projects", "portfolio"] },
      { key: "tools", title: "Tools & Skills", subtitle: "Software & strengths", fields: ["tools", "skills"] },
      { key: "packages", title: "Packages", subtitle: "Pricing & turnaround", fields: ["packages"] },
      { key: "enquiry", title: "Contact & Enquiry", subtitle: "Project booking", fields: ["bookingUrl", "availability"] },
    ],
  },
};

function labelize(key = "") {
  return String(key)
    .replace(/([A-Z])/g, " $1")
    .replace(/^./, (c) => c.toUpperCase())
    .trim();
}

function getSafeUrl(value) {
  try {
    const str = String(value || "").trim();
    if (!str) return "";
    const candidate = /^[a-z][a-z\d+.-]*:/i.test(str) ? str : `https://${str}`;
    const url = new URL(candidate);
    return ["http:", "https:", "mailto:", "tel:"].includes(url.protocol) ? url.href : "";
  } catch {
    return "";
  }
}

export function getCategoryBlockType(categorySlug, sectionKey) {
  return `cat-${categorySlug}-${sectionKey}`;
}

export function getCategorySectionSpecs(categorySlug) {
  const spec = CATEGORY_SECTION_SPECS[categorySlug];
  if (!spec) return [];
  return spec.sections.map((sec, index) => {
    const [tint, color] = TINTS[index % TINTS.length];
    return {
      ...sec,
      index,
      type: getCategoryBlockType(categorySlug, sec.key),
      category: `cat-${categorySlug}`,
      categoryLabel: spec.label,
      profileKey: spec.profileKey,
      tint,
      color,
      variants: [
        { id: "card", label: "Card" },
        { id: "list", label: "List" },
        { id: "button", label: "Button" },
      ],
    };
  });
}

export function countCategorySectionFilled(sec, catObj = {}) {
  if (!catObj || typeof catObj !== "object") return "Empty";
  const keys = Array.isArray(sec?.fields) ? sec.fields : [];
  const filled = keys.filter((k) => {
    const val = catObj[k];
    if (Array.isArray(val)) return val.length > 0;
    if (typeof val === "boolean") return val;
    return String(val ?? "").trim().length > 0;
  }).length;
  return filled ? `${filled} set` : "Ready";
}

/**
 * Renders any `cat-<slug>-<key>` block in real time inside DynamicProfileView
 * (works identically for Dashboard Mobile Preview, Public Profile & Button Popups!).
 */
export function renderCategoryBlockContent(block, profileData = {}, { preview = false } = {}) {
  const blockType = String(block?.type || "");
  if (!blockType.startsWith("cat-")) return null;

  const categorySlug = profileData?.professionCategory;
  const spec = CATEGORY_SECTION_SPECS[categorySlug];
  if (!spec) return null;

  const secDef = spec.sections.find(
    (s) => getCategoryBlockType(categorySlug, s.key) === blockType
  );
  if (!secDef) return null;

  const catObj = profileData?.[spec.profileKey];
  if (!catObj || typeof catObj !== "object") {
    return preview ? <p className="dpv-empty-hint">Fill in {secDef.title} inside the editor.</p> : null;
  }

  const entries = (secDef.fields || [])
    .map((key) => [key, catObj[key]])
    .filter(([, val]) => {
      if (Array.isArray(val)) return val.length > 0;
      if (typeof val === "boolean") return val;
      return String(val ?? "").trim().length > 0;
    });

  if (!entries.length) {
    return preview ? <p className="dpv-empty-hint">Fill in {secDef.title} inside the editor.</p> : null;
  }

  const isList = block?.variant === "list";

  return (
    <div className={isList ? "dpv-kv-list" : "dpv-career-list"}>
      {entries.map(([key, val]) => {
        if (Array.isArray(val) && val.every((x) => typeof x === "string")) {
          return (
            <div key={key} className="dpv-career-card">
              <small className="dpv-career-sub">{labelize(key)}</small>
              <div className="dpv-chips" style={{ marginTop: 4 }}>
                {val.map((chip, i) => (
                  <span key={`${chip}-${i}`} className="dpv-chip">
                    {chip}
                  </span>
                ))}
              </div>
            </div>
          );
        }

        if (Array.isArray(val)) {
          return (
            <div key={key} className="dpv-career-card">
              <small className="dpv-career-sub">{labelize(key)}</small>
              <div className="dpv-kv-list" style={{ marginTop: 4 }}>
                {val.map((item, i) => {
                  if (!item || typeof item !== "object") return null;
                  const heading =
                    item.name ||
                    item.title ||
                    item.pujaName ||
                    item.serviceName ||
                    item.day ||
                    `${labelize(key)} ${i + 1}`;
                  const meta = Object.entries(item)
                    .filter(
                      ([k, v]) =>
                        !["name", "title", "pujaName", "serviceName", "day", "_id", "image", "serviceImage", "images", "url", "appointmentLink"].includes(k) &&
                        (typeof v === "string" || typeof v === "number") &&
                        String(v).trim()
                    )
                    .map(([k, v]) => `${labelize(k)}: ${v}`)
                    .join(" · ");
                  const link = getSafeUrl(item.url || item.appointmentLink || item.projectLink);
                  return (
                    <div key={item._id || i} className="dpv-kv-card">
                      <strong>{heading}</strong>
                      {meta && <span className="dpv-career-meta">{meta}</span>}
                      {link && (
                        <a
                          className="dpv-career-link"
                          href={preview ? undefined : link}
                          target={preview ? undefined : "_blank"}
                          rel={preview ? undefined : "noreferrer"}
                          onClick={preview ? (e) => e.preventDefault() : undefined}
                        >
                          Open <ExternalLink size={12} />
                        </a>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        }

        if (typeof val === "boolean") {
          return (
            <div key={key} className="dpv-kv-card">
              <small>{labelize(key)}</small>
              <strong>Yes</strong>
            </div>
          );
        }

        const str = String(val);
        const isUrl = /^https?:\/\//i.test(str.trim());
        return (
          <div key={key} className="dpv-kv-card">
            <small>{labelize(key)}</small>
            {isUrl ? (
              <a
                className="dpv-career-link"
                href={preview ? undefined : getSafeUrl(str)}
                target={preview ? undefined : "_blank"}
                rel={preview ? undefined : "noreferrer"}
                onClick={preview ? (e) => e.preventDefault() : undefined}
              >
                Open link <ExternalLink size={12} />
              </a>
            ) : (
              <strong>{str}</strong>
            )}
          </div>
        );
      })}
    </div>
  );
}
