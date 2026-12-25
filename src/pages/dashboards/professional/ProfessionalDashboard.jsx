import { lazy, memo, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Award,
  BarChart3,
  Bookmark,
  Briefcase,
  Phone,
  Package,
  MapPin,
  Calendar,
  Check,
  Download,
  ExternalLink,
  Eye,
  FileText,
  FolderKanban,
  Globe,
  GraduationCap,
  HelpCircle,
  Home,
  Image as ImageIcon,
  Inbox,
  Layers,
  LayoutDashboard,
  Link2,
  Lock,
  Mail,
  MessageSquareQuote,
  MousePointerClick,
  Plus,
  Receipt,
  RefreshCw,
  Share2,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  User,
  Users,
  Wrench,
} from "lucide-react";

import { apiAssetUrl, apiRequest } from "../../../api/client.js";
import { useAuth } from "../../../auth/AuthContext.jsx";
import {
  confirmAction,
  notifyError,
  notifySuccess,
} from "../../../common/notifications.js";
import MediaPicker from "../../../components/MediaPicker.jsx";
import {
  DynamicBuilderPanel,
  DynamicProfileView,
  QuickTourOverlay,
  normalizeBuilderConfig,
  syncBuilderIntoProfile,
} from "../../../components/profile-builder/index.js";
import {
  MapsAndDirectionsEditor,
  ServiceAreasEditor,
} from "../../../components/common/LocationExtrasEditor.jsx";
import Loader from "../../../components/common/Loader.jsx";
import PhoneNumberInput from "../../../components/common/PhoneNumberInput.jsx";
import SEO from "../../../components/common/SEO.jsx";
import {
  DashboardShell,
  MobilePreviewFrame,
  PageHeader,
  PlanDetailsPanel,
  PrimaryButton,
  ProgressListCard,
  SecondaryButton,
  StatusPill,
  SummaryStatCard,
  TrendAreaCard,
} from "../../../components/dashboard-shell/index.js";
import {
  getAccentTextColor,
  getReadableAccent,
  profileColors,
  templateOptions,
} from "./profileDesign.js";
import ProfessionalCategoryPicker, {
  getProfessionalCategoryMeta,
} from "./ProfessionalCategoryPicker.jsx";
import {
  countCategorySectionFilled,
  getCategorySectionSpecs,
  renderCategoryBlockContent,
} from "./categoryBlockUtils.jsx";
import DigitalProfileLeads from "../DigitalProfileLeads.jsx";
import EmailSignaturePanel from "../../../components/email-signature/EmailSignaturePanel.jsx";
import ProfileAnalyticsPanel from "../../../components/analytics/ProfileAnalyticsPanel.jsx";
import DashboardHome from "../DashboardHome.jsx";
import "./ProfessionalDashboard.css";

const RichTextEditor = lazy(() => import("../../../components/common/RichTextEditor.jsx"));

const configs = {
  professional: { title: "Professional Profile", icon: "◉", subtitle: "Present your experience, expertise, and professional portfolio.", fields: [["Full name", "displayName"], ["Professional headline", "headline"], ["Current organization", "companyName"], ["Email", "contactEmail", "email"], ["Phone", "contactPhone", "tel"], ["Location", "location"]], sections: ["experience", "education", "skills", "portfolio", "certifications", "services", "files"] },
};

const collectionConfig = {
  socialLinks: ["platform", "url"], customLinks: ["label", "url"], ctas: ["label", "url", "description"], gallery: ["title", "image", "caption"], videos: ["title", "url"], embeds: ["title", "url", "type"], files: ["title", "url", "type"], services: ["title", "description", "bookingUrl"], faqs: ["question", "answer"], testimonials: ["name", "role", "quote"], customFields: ["label", "value"], products: ["name", "description", "price", "url", "image"], openingHours: ["day", "open", "close"], socialPosts: ["platform", "title", "url", "thumbnail"], experience: ["role", "company", "from", "to", "description"], education: ["qualification", "school", "year", "description"], skills: ["name"], certifications: ["name", "issuer", "url"], portfolio: ["title", "url", "image", "description"], tagActions: ["label", "url"], languages: ["language"]
};
const sectionTitles = { socialLinks: "Social media links", customLinks: "Custom links", ctas: "Custom CTA buttons", gallery: "Photo gallery", videos: "Video embeds", embeds: "Maps, forms & widgets", files: "Drive and file links", services: "Services list", faqs: "Frequently asked questions", testimonials: "Testimonials", customFields: "Custom fields", products: "Products catalogue", openingHours: "Weekly opening hours", socialPosts: "Social posts feed", experience: "Work experience", education: "Education and qualifications", skills: "Skills and expertise", certifications: "Certifications and documents", portfolio: "Portfolio and projects", tagActions: "Tag actions", languages: "Profile languages" };
const companyFieldLabels = { companyName: "Company name", logo: "Company logo", coverImages: "Cover images", about: "About us", description: "Company description", contact: "Company contact JSON", location: "Business location JSON", services: "Services JSON", products: "Products catalogue JSON", gallery: "Photo gallery JSON", videos: "Videos JSON", articles: "Blogs and articles JSON", testimonials: "Testimonials JSON", openingHours: "Weekly opening hours JSON", socialLinks: "Website and social links JSON", customLinks: "Custom links JSON", ctas: "Custom CTA buttons JSON", bookingUrl: "Booking link", embeds: "Maps, forms and widgets JSON", faqs: "FAQ section JSON" };
const companyCollectionKeys = new Set(["coverImages", "services", "products", "gallery", "videos", "articles", "testimonials", "openingHours", "socialLinks", "customLinks", "ctas", "embeds", "faqs", "contact", "location"]);

const professionalPlatforms = ["Instagram", "YouTube", "TikTok", "X", "Threads", "Snapchat", "Twitch", "Facebook", "LinkedIn", "Pinterest", "Discord", "Spotify", "SoundCloud", "GitHub"];
const professionalFields = {
  experience: [["role", "Job title *"], ["company", "Company name *"], ["from", "Start year *", "year"], ["to", "End year", "year"], ["city", "City *"], ["state", "State"], ["country", "Country *"], ["zip", "Zip"], ["phone", "Phone"], ["website", "Website"], ["description", "Description", "textarea"]],
  education: [["qualification", "Degree *"], ["school", "Institute *"], ["from", "Start year", "year"], ["to", "End year", "year"], ["specialization", "Specialization"], ["marks", "Marks"]],
  certifications: [["name", "Certification name *"], ["issuer", "Issuing organization *"], ["issuedDate", "Issued date", "date"], ["expirationDate", "Expiration date", "date"], ["certificateNumber", "Certificate number"], ["url", "Certificate URL", "url"], ["organizationUrl", "Organization URL", "url"], ["description", "Description", "textarea"]],
  portfolio: [["title", "Project title *"], ["url", "Project URL", "url"], ["description", "Description", "textarea"]],
  testimonials: [["name", "Name *"], ["role", "Role"], ["quote", "Testimonial", "textarea"]],
  socialLinks: [["platform", "Platform", "select"], ["url", "Profile URL", "url"]],
  customLinks: [["label", "Label"], ["url", "URL", "url"]],
  services: [["title", "Title"], ["description", "Description", "textarea"], ["bookingUrl", "Booking URL", "url"]],
  faqs: [["question", "Question"], ["answer", "Answer", "textarea"]],
  skills: [["name", "Skill"]],
  files: [["title", "Title"], ["url", "URL", "url"], ["type", "Type"]],
  languages: [["language", "Language"]],
};

const professionalCategoryOptions = [
  ["lawyer", "Lawyers"], ["doctor", "Doctors"], ["physiotherapist", "Physiotherapists"], ["makeup-artist", "Makeup Artists"],
  ["pandit", "Pandits"], ["photographer", "Photographers"], ["lic-agent", "LIC Agents"],
  ["interior-designer", "Interior Designers"], ["dentist", "Dentists"], ["engineer", "Engineers"],
  ["architect", "Architects"], ["financial-advisor", "Financial Advisors"], ["insurance-agent", "Insurance Agents"],
  ["astrologer", "Astrologers"], ["graphic-designer", "Graphic Designers"],
];

const lawyerChoices = {
  professionalTitle: ["Advocate", "Lawyer", "Senior Advocate", "Legal Consultant", "Solicitor"],
  barCouncil: ["Bar Council of Punjab & Haryana", "Bar Council of Delhi", "Bar Council of Uttar Pradesh", "Bar Council of Rajasthan", "Bar Council of Maharashtra & Goa", "Bar Council of Gujarat", "Bar Council of Karnataka", "Bar Council of Tamil Nadu & Puducherry", "Bar Council of Kerala", "Bar Council of West Bengal", "Other"],
  practiceType: ["Independent Practice", "Law Firm", "In-house Counsel", "Legal Aid", "Government Service", "Other"],
  practiceAreas: ["Civil", "Criminal", "Family", "Corporate", "Property", "Labour", "Consumer", "Tax", "Intellectual Property", "Cyber Law", "Constitutional", "Other"],
  courtsPracticedIn: ["Supreme Court", "High Court", "District Court", "Sessions Court", "Family Court", "Consumer Commission", "Tribunal", "Other"],
  consultationTypes: ["Online", "In-person"],
  languages: ["Hindi", "English", "Punjabi", "Urdu", "Bengali", "Gujarati", "Marathi", "Tamil", "Telugu", "Kannada", "Malayalam", "Other"],
  weekdays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
};

function SelectField({ label, value, options, onChange }) {
  return <label className="dp-field"><span>{label}</span><select value={value || ""} onChange={(event) => onChange(event.target.value)}><option value="">Select {label.toLowerCase()}</option>{options.map((option) => <option key={option}>{option}</option>)}</select></label>;
}

function MultiSelectField({ label, value = [], options, onChange }) {
  const selected = Array.isArray(value) ? value : [];
  const toggle = (option) => onChange(selected.includes(option) ? selected.filter((item) => item !== option) : [...selected, option]);
  return <fieldset className="dp-field dp-field--wide dp-multi-select"><legend>{label}</legend><div className="dp-multi-select__options">{options.map((option) => <label key={option}><input type="checkbox" checked={selected.includes(option)} onChange={() => toggle(option)} /><span>{option}</span></label>)}</div></fieldset>;
}

function RepeaterField({ title, items = [], fields, onChange, addLabel = "Add item" }) {
  const add = () => onChange([...items, Object.fromEntries(fields.map((field) => [field.key, ""]))]);
  const update = (index, key, value) => onChange(items.map((item, itemIndex) => itemIndex === index ? { ...item, [key]: value } : item));
  return <section className="dp-lawyer-repeater"><header><h4>{title}</h4><button type="button" className="dp-small-button" onClick={add}>＋ {addLabel}</button></header>{items.length ? items.map((item, index) => <article className="dp-lawyer-repeater__item" key={item._id || index}><div className="dp-fields">{fields.map((field) => <label className={`dp-field ${field.type === "textarea" ? "dp-field--wide" : ""}`} key={field.key}><span>{field.label}</span>{field.type === "select" ? <select value={item[field.key] || ""} onChange={(event) => update(index, field.key, event.target.value)}><option value="">Select {field.label.toLowerCase()}</option>{field.options.map((option) => <option key={option}>{option}</option>)}</select> : field.type === "textarea" ? <textarea rows={2} value={item[field.key] || ""} onChange={(event) => update(index, field.key, event.target.value)} /> : <input type={field.type || "text"} value={item[field.key] || ""} onChange={(event) => update(index, field.key, event.target.value)} />}</label>)}</div><button type="button" className="dp-text-button" onClick={() => onChange(items.filter((_, itemIndex) => itemIndex !== index))}>Remove</button></article>) : <p className="dp-empty">No entries added yet.</p>}</section>;
}

function TailoredSectionIcon({ title = "" }) {
  const key = String(title).toLowerCase();
  let Icon = Layers;
  let bg = "bg-[#fef0b8] text-[#92400e]";

  if (/gallery|photo|image/.test(key)) {
    Icon = ImageIcon;
    bg = "bg-[#fef0b8] text-[#92400e]";
  } else if (/portfolio|project|work/.test(key)) {
    Icon = FolderKanban;
    bg = "bg-[#dff5e8] text-[#059669]";
  } else if (/testimonial|review|feedback/.test(key)) {
    Icon = MessageSquareQuote;
    bg = "bg-[#fcebe6] text-[#dc2626]";
  } else if (/booking|appointment|availability|timing|consultation/.test(key)) {
    Icon = Calendar;
    bg = "bg-[#dbeafe] text-[#1d4ed8]";
  } else if (/contact|enquiry|inquiry/.test(key)) {
    Icon = Phone;
    bg = "bg-[#dff5e8] text-[#059669]";
  } else if (/office|clinic|studio|location|address/.test(key)) {
    Icon = MapPin;
    bg = "bg-[#e8f3fe] text-[#2563eb]";
  } else if (/package|plan|product|pricing/.test(key)) {
    Icon = Package;
    bg = "bg-[#f2edfe] text-[#7c3aed]";
  } else if (/achievement|award|credential|education|qualification|certification|license/.test(key)) {
    Icon = Award;
    bg = "bg-[#fef0b8] text-[#92400e]";
  } else if (/skill|tool|expertise|specializ/.test(key)) {
    Icon = Sparkles;
    bg = "bg-[#f2edfe] text-[#7c3aed]";
  } else if (/service|treatment|puja|practice|area/.test(key)) {
    Icon = Wrench;
    bg = "bg-[#e8f3fe] text-[#2563eb]";
  } else if (/detail|about|profile|designer|pandit|medical|dentist|engineer|doctor|advisor|agent|architect|artist|astrologer|physio/.test(key)) {
    Icon = User;
    bg = "bg-[#fef0b8] text-[#92400e]";
  } else if (/experience|career/.test(key)) {
    Icon = Briefcase;
    bg = "bg-[#dbeafe] text-[#1d4ed8]";
  }

  return (
    <div
      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${bg}`}
      aria-hidden="true"
    >
      <Icon size={18} />
    </div>
  );
}

function LawyerProfileSections({ profile, onLawyerChange }) {
  if (profile.professionCategory !== "lawyer") return null;
  const lawyer = profile.lawyerProfile || {};
  const updateLawyer = (key, value) => onLawyerChange({ ...lawyer, [key]: value, ...(key === "appointmentRequired" && !value ? { appointmentLink: "" } : {}) });
  return (
    <div className="dp-lawyer-sections">
      <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Professional Details" /><div><h3>Professional Details</h3><p>Your role and legal practice information.</p></div></header><div className="dp-fields">
        <SelectField label="Professional Title" value={lawyer.professionalTitle} options={lawyerChoices.professionalTitle} onChange={(value) => updateLawyer("professionalTitle", value)} />
        <SelectField label="Bar Council" value={lawyer.barCouncil} options={lawyerChoices.barCouncil} onChange={(value) => updateLawyer("barCouncil", value)} />
        {lawyer.barCouncil === "Other" && <label className="dp-field"><span>Other Bar Council</span><input value={lawyer.barCouncilOther || ""} onChange={(event) => updateLawyer("barCouncilOther", event.target.value)} /></label>}
        <label className="dp-field"><span>Enrollment Number</span><input value={lawyer.enrollmentNumber || ""} onChange={(event) => updateLawyer("enrollmentNumber", event.target.value)} /></label>
        <label className="dp-field"><span>Years of Experience</span><input type="number" min="0" max="80" value={lawyer.yearsOfExperience ?? ""} onChange={(event) => updateLawyer("yearsOfExperience", event.target.value)} /></label>
        <SelectField label="Practice Type" value={lawyer.practiceType} options={lawyerChoices.practiceType} onChange={(value) => updateLawyer("practiceType", value)} />
        <label className="dp-field"><span>Chamber / Firm Name</span><input value={lawyer.chamberName || ""} onChange={(event) => updateLawyer("chamberName", event.target.value)} /></label>
      </div></section>
      <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Practice Areas" /><div><h3>Practice Areas</h3><p>Help visitors understand your expertise and the services you offer.</p></div></header><div className="dp-fields">
        <MultiSelectField label="Practice Areas" value={lawyer.practiceAreas} options={lawyerChoices.practiceAreas} onChange={(value) => updateLawyer("practiceAreas", value)} />
        <label className="dp-field"><span>Specialization</span><input value={lawyer.specialization || ""} onChange={(event) => updateLawyer("specialization", event.target.value)} /></label>
        <MultiSelectField label="Courts Practiced In" value={lawyer.courtsPracticedIn} options={lawyerChoices.courtsPracticedIn} onChange={(value) => updateLawyer("courtsPracticedIn", value)} />
        <div className="dp-field dp-field--wide"><RepeaterField title="Legal Services" items={lawyer.legalServices || []} fields={[{ key: "name", label: "Service name" }, { key: "description", label: "Description", type: "textarea" }, { key: "fee", label: "Fee (optional)", type: "number" }]} onChange={(value) => updateLawyer("legalServices", value)} addLabel="Add service" /></div>
        <MultiSelectField label="Consultation Type" value={lawyer.consultationTypes} options={lawyerChoices.consultationTypes} onChange={(value) => updateLawyer("consultationTypes", value)} />
      </div></section>
      <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Office & Consultation" /><div><h3>Office &amp; Consultation</h3><p>Share office details and how clients can arrange a consultation.</p></div></header><div className="dp-fields">
        <label className="dp-field dp-field--wide"><span>Office Address</span><textarea rows={3} value={lawyer.officeAddress || ""} onChange={(event) => updateLawyer("officeAddress", event.target.value)} /></label>
        <div className="dp-field dp-field--wide"><RepeaterField title="Office Timing" items={lawyer.officeTimings || []} fields={[{ key: "day", label: "Day", type: "select", options: lawyerChoices.weekdays }, { key: "opensAt", label: "Opens at", type: "time" }, { key: "closesAt", label: "Closes at", type: "time" }]} onChange={(value) => updateLawyer("officeTimings", value)} addLabel="Add hours" /></div>
        <label className="dp-field"><span>Consultation Fee</span><input type="number" min="0" value={lawyer.consultationFee ?? ""} onChange={(event) => updateLawyer("consultationFee", event.target.value)} /></label>
        <label className="dp-field dp-toggle-field"><input type="checkbox" checked={Boolean(lawyer.appointmentRequired)} onChange={(event) => updateLawyer("appointmentRequired", event.target.checked)} /><span>Appointment Required</span></label>
        {lawyer.appointmentRequired && <label className="dp-field"><span>Appointment Link</span><input type="url" value={lawyer.appointmentLink || ""} onChange={(event) => updateLawyer("appointmentLink", event.target.value)} placeholder="https://example.com/appointment" /></label>}
      </div></section>
      <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Achievements" /><div><h3>Achievements</h3><p>Add recognition, publications, and languages you work in.</p></div></header><div className="dp-fields">
        <div className="dp-field dp-field--wide"><RepeaterField title="Achievements" items={lawyer.achievements || []} fields={[{ key: "title", label: "Achievement" }, { key: "issuer", label: "Awarding organization" }, { key: "year", label: "Year", type: "number" }]} onChange={(value) => updateLawyer("achievements", value)} addLabel="Add achievement" /></div>
        <div className="dp-field dp-field--wide"><RepeaterField title="Publications" items={lawyer.publications || []} fields={[{ key: "title", label: "Publication title" }, { key: "publisher", label: "Publisher" }, { key: "url", label: "Publication link", type: "url" }]} onChange={(value) => updateLawyer("publications", value)} addLabel="Add publication" /></div>
        <MultiSelectField label="Languages" value={lawyer.languages} options={lawyerChoices.languages} onChange={(value) => updateLawyer("languages", value)} />
      </div></section>
    </div>
  );
}

const panditChoices = {
  titles: ["Pandit", "Acharya", "Pujari", "Vedic Scholar"],
  specializations: ["Vedic Rituals", "Astrology", "Vastu", "Temple Rituals", "Griha Pravesh", "Marriage Ceremonies", "Havan", "Satyanarayan Katha", "Rudrabhishek", "Other"],
  languages: ["Hindi", "Sanskrit", "Punjabi", "English", "Urdu", "Bengali", "Gujarati", "Marathi", "Tamil", "Telugu", "Kannada", "Other"],
  bookingTypes: ["Home Visit", "Temple", "Online"],
  weekdays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
};

function StringRepeater({ label, values = [], onChange, placeholder = "Enter item" }) {
  const update = (index, value) => onChange(values.map((item, itemIndex) => itemIndex === index ? value : item));
  return <div className="dp-string-repeater"><div className="dp-string-repeater__heading"><b>{label}</b><button type="button" className="dp-small-button" onClick={() => onChange([...values, ""])}>＋ Add</button></div>{values.length ? values.map((value, index) => <div className="dp-string-repeater__row" key={index}><input value={value || ""} onChange={(event) => update(index, event.target.value)} placeholder={placeholder} /><button type="button" className="dp-text-button" onClick={() => onChange(values.filter((_, itemIndex) => itemIndex !== index))}>Remove</button></div>) : <p className="dp-empty">No items added yet.</p>}</div>;
}

function PanditServicesField({ items = [], onChange, onApplyMedia }) {
  const update = (index, key, value) => onChange(items.map((item, itemIndex) => itemIndex === index ? { ...item, [key]: value } : item));
  return <section className="dp-lawyer-repeater dp-pandit-services"><header><h4>Puja Services</h4><button type="button" className="dp-small-button" onClick={() => onChange([...items, { pujaName: "", description: "", duration: "", price: "", image: "", requiredSamagri: [] }])}>＋ Add service</button></header>{items.length ? items.map((item, index) => <article className="dp-lawyer-repeater__item" key={item._id || index}><div className="dp-fields"><label className="dp-field"><span>Puja Name</span><input value={item.pujaName || ""} onChange={(event) => update(index, "pujaName", event.target.value)} /></label><label className="dp-field"><span>Puja Duration (minutes)</span><input type="number" min="0" value={item.duration ?? ""} onChange={(event) => update(index, "duration", event.target.value)} /></label><label className="dp-field dp-field--wide"><span>Puja Description</span><textarea rows={3} value={item.description || ""} onChange={(event) => update(index, "description", event.target.value)} /></label><label className="dp-field"><span>Puja Price (₹)</span><input type="number" min="0" value={item.price ?? ""} onChange={(event) => update(index, "price", event.target.value)} /></label><div className="dp-field"><span>Puja Image</span><MediaPicker value={item.image} category="gallery" compact label="Choose puja image" onApply={(selection) => onApplyMedia(`pandit-service:${index}`, selection)} supportingText="Upload or choose an image for this puja." /></div><div className="dp-field dp-field--wide"><StringRepeater label="Required Samagri" values={item.requiredSamagri || []} onChange={(value) => update(index, "requiredSamagri", value)} placeholder="e.g. Kalash, flowers, fruits" /></div></div><button type="button" className="dp-text-button" onClick={() => onChange(items.filter((_, itemIndex) => itemIndex !== index))}>Remove service</button></article>) : <p className="dp-empty">Add the puja services you offer.</p>}</section>;
}

function PanditImageGallery({ title, galleryKey, items = [], onApplyMedia, onChange, mediaPrefix = "pandit-gallery" }) {
  return <section className="dp-pandit-gallery"><header><div><b>{title}</b><p>Images appear in this gallery on your profile.</p></div><MediaPicker category="gallery" compact label="＋ Add photo" onApply={(selection) => onApplyMedia(`${mediaPrefix}:${galleryKey}`, selection)} supportingText="Upload or choose a gallery image." /></header>{items.length ? <div className="dp-pandit-gallery__grid">{items.map((item, index) => <article key={item._id || `${item.image}-${index}`}><img src={apiAssetUrl(item.image)} alt={item.title || `${title} ${index + 1}`} loading="lazy" /><span>{item.title || `${title} ${index + 1}`}</span><button type="button" className="dp-text-button" onClick={() => onChange(items.filter((_, itemIndex) => itemIndex !== index))}>Remove</button></article>)}</div> : <p className="dp-empty">No photos added yet.</p>}</section>;
}

function PanditCertificateField({ items = [], onChange, onUpload }) {
  const add = () => onChange([...items, { name: "", fileName: "", url: "" }]);
  const update = (index, key, value) => onChange(items.map((item, itemIndex) => itemIndex === index ? { ...item, [key]: value } : item));
  return <section className="dp-lawyer-repeater"><header><h4>Certificates</h4><button type="button" className="dp-small-button" onClick={add}>＋ Add certificate</button></header>{items.length ? items.map((item, index) => <article className="dp-lawyer-repeater__item dp-pandit-certificate" key={item._id || index}><label className="dp-field"><span>Certificate name</span><input value={item.name || ""} onChange={(event) => update(index, "name", event.target.value)} /></label><div className="dp-field"><span>Certificate file (PDF)</span><label className="dp-small-button">{item.fileName || "Upload PDF"}<input type="file" accept="application/pdf,.pdf" hidden onChange={(event) => { onUpload(index, event.target.files?.[0]); event.target.value = ""; }} /></label>{item.url && <a href={apiAssetUrl(item.url)} target="_blank" rel="noreferrer">View certificate ↗</a>}</div><button type="button" className="dp-text-button" onClick={() => onChange(items.filter((_, itemIndex) => itemIndex !== index))}>Remove certificate</button></article>) : <p className="dp-empty">No certificates added yet.</p>}</section>;
}

function PanditProfileSections({ profile, onCategoryChange, onPanditChange, onApplyMedia, onUploadCertificate, onUploadRichTextImage }) {
  const pandit = profile.panditProfile || {};
  const update = (key, value) => onPanditChange({ ...pandit, [key]: value });
  return <>
    {profile.professionCategory === "pandit" && <div className="dp-lawyer-sections dp-pandit-sections">
      <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Pandit Details" /><div><h3>Pandit Details</h3><p>Your title, tradition, specialties, and introduction.</p></div></header><div className="dp-fields">
        <SelectField label="Professional Title" value={pandit.professionalTitle} options={panditChoices.titles} onChange={(value) => update("professionalTitle", value)} />
        <label className="dp-field"><span>Years of Experience</span><input type="number" min="0" max="100" value={pandit.yearsOfExperience ?? ""} onChange={(event) => update("yearsOfExperience", event.target.value)} /></label>
        <label className="dp-field"><span>Tradition / Sampradaya</span><input value={pandit.tradition || ""} onChange={(event) => update("tradition", event.target.value)} /></label>
        <MultiSelectField label="Specialization" value={pandit.specializations} options={panditChoices.specializations} onChange={(value) => update("specializations", value)} />
        <MultiSelectField label="Languages" value={pandit.languages} options={panditChoices.languages} onChange={(value) => update("languages", value)} />
        <div className="dp-field dp-field--wide dp-pandit-rich-text"><Suspense fallback={<Loader variant="inline" label="Loading rich text editor" />}><RichTextEditor name="pandit-about" label="About Pandit" value={pandit.aboutPandit || ""} onChange={(value) => update("aboutPandit", value)} onUploadImage={onUploadRichTextImage} height={220} /></Suspense></div>
      </div></section>
      <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Puja & Religious Services" /><div><h3>Puja &amp; Religious Services</h3><p>Describe each puja, its duration, price, image, and required samagri.</p></div></header><PanditServicesField items={pandit.services || []} onChange={(value) => update("services", value)} onApplyMedia={onApplyMedia} /></section>
      <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Booking Details" /><div><h3>Booking Details</h3><p>Set where and when devotees can book your services.</p></div></header><div className="dp-fields">
        <MultiSelectField label="Booking Type" value={pandit.bookingTypes} options={panditChoices.bookingTypes} onChange={(value) => update("bookingTypes", value)} />
        <label className="dp-field dp-toggle-field"><input type="checkbox" checked={Boolean(pandit.advanceBooking)} onChange={(event) => update("advanceBooking", event.target.checked)} /><span>Advance Booking</span></label>
        <MultiSelectField label="Available Days" value={pandit.availableDays} options={panditChoices.weekdays} onChange={(value) => update("availableDays", value)} />
        <div className="dp-field dp-field--wide"><RepeaterField title="Service Locations" items={pandit.serviceLocations || []} fields={[{ key: "location", label: "City or area" }]} onChange={(value) => update("serviceLocations", value)} addLabel="Add location" /></div>
        <label className="dp-field"><span>Booking Contact</span><PhoneNumberInput value={pandit.bookingContactPhone} countryCode={pandit.bookingContactPhoneCountryCode || "+91"} onValueChange={(value) => update("bookingContactPhone", value)} onCountryCodeChange={(value) => update("bookingContactPhoneCountryCode", value)} /></label>
        <label className="dp-field"><span>Booking Link</span><input type="url" value={pandit.bookingLink || ""} onChange={(event) => update("bookingLink", event.target.value)} placeholder="https://example.com/book" /></label>
      </div></section>
      <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Experience & Credentials" /><div><h3>Experience &amp; Credentials</h3><p>Add your training, experience, rituals, and certificates.</p></div></header><div className="dp-fields">
        <label className="dp-field"><span>Education / Training</span><input value={pandit.educationTraining || ""} onChange={(event) => update("educationTraining", event.target.value)} /></label>
        <label className="dp-field"><span>Institution</span><input value={pandit.institution || ""} onChange={(event) => update("institution", event.target.value)} /></label>
        <label className="dp-field"><span>Years of Practice</span><input type="number" min="0" max="100" value={pandit.yearsOfPractice ?? ""} onChange={(event) => update("yearsOfPractice", event.target.value)} /></label>
        <div className="dp-field dp-field--wide"><RepeaterField title="Special Rituals" items={pandit.specialRituals || []} fields={[{ key: "name", label: "Ritual name" }, { key: "description", label: "Details", type: "textarea" }]} onChange={(value) => update("specialRituals", value)} addLabel="Add ritual" /></div>
        <div className="dp-field dp-field--wide"><PanditCertificateField items={pandit.certificates || []} onChange={(value) => update("certificates", value)} onUpload={onUploadCertificate} /></div>
      </div></section>
      <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Gallery" /><div><h3>Gallery</h3><p>Show puja photos, event videos, and temple or work photos.</p></div></header><div className="dp-pandit-galleries">
        <PanditImageGallery title="Puja Photos" galleryKey="pujaPhotos" items={pandit.pujaPhotos || []} onApplyMedia={onApplyMedia} onChange={(value) => update("pujaPhotos", value)} />
        <div className="dp-field dp-field--wide"><RepeaterField title="Event Videos" items={pandit.eventVideos || []} fields={[{ key: "title", label: "Video title" }, { key: "url", label: "Video URL", type: "url" }]} onChange={(value) => update("eventVideos", value)} addLabel="Add video" /></div>
        <PanditImageGallery title="Temple / Work Photos" galleryKey="workPhotos" items={pandit.workPhotos || []} onApplyMedia={onApplyMedia} onChange={(value) => update("workPhotos", value)} />
      </div></section>
    </div>}
  </>;
}

const doctorChoices = {
  medicalTitles: ["Dr."],
  specializations: ["General Physician", "Cardiologist", "Dermatologist", "Pediatrician", "Orthopedic", "Neurologist", "Gynecologist", "Ophthalmologist", "ENT Specialist", "Psychiatrist", "Dentist", "Other"],
  serviceTypes: ["Consultation", "Follow-up", "Teleconsultation", "Procedure", "Diagnostics"],
  conditionsTreated: ["Hypertension", "Heart Disease", "Diabetes", "Asthma", "Infections", "Other"],
  weekdays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
  appointmentTypes: ["Online", "In-person"],
};

function DoctorProfileSections({ profile, onDoctorChange, onApplyMedia }) {
  const doctor = profile.doctorProfile || {};
  const update = (key, value) => onDoctorChange({ ...doctor, [key]: value });
  return profile.professionCategory === "doctor" ? <div className="dp-lawyer-sections dp-doctor-sections">
    <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Medical Details" /><div><h3>Medical Details</h3><p>Your clinical title, qualifications, registration, and experience.</p></div></header><div className="dp-fields">
      <SelectField label="Medical Title" value={doctor.medicalTitle} options={doctorChoices.medicalTitles} onChange={(value) => update("medicalTitle", value)} />
      <SelectField label="Specialization" value={doctor.specialization} options={doctorChoices.specializations} onChange={(value) => update("specialization", value)} />
      <div className="dp-field dp-field--wide"><RepeaterField title="Qualifications" items={doctor.qualifications || []} fields={[{ key: "degree", label: "Degree" }, { key: "institution", label: "Institution" }, { key: "year", label: "Year", type: "number" }]} onChange={(value) => update("qualifications", value)} addLabel="Add qualification" /></div>
      <label className="dp-field"><span>Medical Registration Number</span><input value={doctor.registrationNumber || ""} onChange={(event) => update("registrationNumber", event.target.value)} /></label>
      <label className="dp-field"><span>Registration Council</span><input value={doctor.registrationCouncil || ""} onChange={(event) => update("registrationCouncil", event.target.value)} /></label>
      <label className="dp-field"><span>Experience (years)</span><input type="number" min="0" max="100" value={doctor.experience ?? ""} onChange={(event) => update("experience", event.target.value)} /></label>
    </div></section>
    <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Treatments & Services" /><div><h3>Treatments &amp; Services</h3><p>List treatments, consultation options, and conditions you support.</p></div></header><div className="dp-fields">
      <div className="dp-field dp-field--wide"><RepeaterField title="Treatments" items={doctor.treatments || []} fields={[{ key: "name", label: "Treatment" }, { key: "description", label: "Treatment Description", type: "textarea" }]} onChange={(value) => update("treatments", value)} addLabel="Add treatment" /></div>
      <MultiSelectField label="Service Type" value={doctor.serviceTypes} options={doctorChoices.serviceTypes} onChange={(value) => update("serviceTypes", value)} />
      <label className="dp-field"><span>Consultation Fee (₹)</span><input type="number" min="0" value={doctor.consultationFee ?? ""} onChange={(event) => update("consultationFee", event.target.value)} /></label>
      <MultiSelectField label="Conditions Treated" value={doctor.conditionsTreated} options={doctorChoices.conditionsTreated} onChange={(value) => update("conditionsTreated", value)} />
    </div></section>
    <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Clinic Information" /><div><h3>Clinic Information</h3><p>Share clinic location, images, working hours, and availability.</p></div></header><div className="dp-fields">
      <label className="dp-field"><span>Clinic Name</span><input value={doctor.clinicName || ""} onChange={(event) => update("clinicName", event.target.value)} /></label>
      <label className="dp-field dp-field--wide"><span>Clinic Address</span><textarea rows={3} value={doctor.clinicAddress || ""} onChange={(event) => update("clinicAddress", event.target.value)} /></label>
      <div className="dp-field dp-field--wide"><PanditImageGallery title="Clinic Images" galleryKey="clinicImages" mediaPrefix="doctor-gallery" items={doctor.clinicImages || []} onApplyMedia={onApplyMedia} onChange={(value) => update("clinicImages", value)} /></div>
      <MultiSelectField label="Working Days" value={doctor.workingDays} options={doctorChoices.weekdays} onChange={(value) => update("workingDays", value)} />
      <div className="dp-field dp-field--wide"><RepeaterField title="Working Hours" items={doctor.workingHours || []} fields={[{ key: "day", label: "Day", type: "select", options: doctorChoices.weekdays }, { key: "opensAt", label: "Opens at", type: "time" }, { key: "closesAt", label: "Closes at", type: "time" }]} onChange={(value) => update("workingHours", value)} addLabel="Add hours" /></div>
      <label className="dp-field dp-toggle-field"><input type="checkbox" checked={Boolean(doctor.emergencyAvailable)} onChange={(event) => update("emergencyAvailable", event.target.checked)} /><span>Emergency Available</span></label>
    </div></section>
    <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Appointment" /><div><h3>Appointment</h3><p>Choose appointment channels and booking details.</p></div></header><div className="dp-fields">
      <MultiSelectField label="Appointment Type" value={doctor.appointmentTypes} options={doctorChoices.appointmentTypes} onChange={(value) => update("appointmentTypes", value)} />
      <label className="dp-field"><span>Appointment Duration (minutes)</span><input type="number" min="0" value={doctor.appointmentDuration ?? ""} onChange={(event) => update("appointmentDuration", event.target.value)} /></label>
      <label className="dp-field"><span>Booking URL</span><input type="url" value={doctor.bookingUrl || ""} onChange={(event) => update("bookingUrl", event.target.value)} placeholder="https://example.com/appointment" /></label>
      <label className="dp-field"><span>WhatsApp Booking</span><PhoneNumberInput value={doctor.whatsAppBookingPhone} countryCode={doctor.whatsAppBookingPhoneCountryCode || "+91"} onValueChange={(value) => update("whatsAppBookingPhone", value)} onCountryCodeChange={(value) => update("whatsAppBookingPhoneCountryCode", value)} /></label>
    </div></section>
    <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Professional Achievements" /><div><h3>Professional Achievements</h3><p>Highlight awards, research, and professional memberships.</p></div></header><div className="dp-fields">
      <div className="dp-field dp-field--wide"><RepeaterField title="Awards" items={doctor.awards || []} fields={[{ key: "title", label: "Award" }, { key: "organization", label: "Awarding organization" }, { key: "year", label: "Year", type: "number" }]} onChange={(value) => update("awards", value)} addLabel="Add award" /></div>
      <div className="dp-field dp-field--wide"><RepeaterField title="Research Publications" items={doctor.researchPublications || []} fields={[{ key: "title", label: "Publication title" }, { key: "journal", label: "Journal / publisher" }, { key: "url", label: "Publication URL", type: "url" }]} onChange={(value) => update("researchPublications", value)} addLabel="Add publication" /></div>
      <div className="dp-field dp-field--wide"><RepeaterField title="Memberships" items={doctor.memberships || []} fields={[{ key: "organization", label: "Association / organization" }, { key: "membershipNumber", label: "Membership number" }, { key: "year", label: "Year", type: "number" }]} onChange={(value) => update("memberships", value)} addLabel="Add membership" /></div>
    </div></section>
  </div> : null;
}

const photographerChoices = {
  photographyTypes: ["Wedding", "Fashion", "Product", "Portrait", "Event", "Commercial", "Food", "Travel", "Other"],
  styles: ["Candid", "Traditional", "Documentary", "Fine Art", "Editorial", "Cinematic", "Other"],
  portfolioCategories: ["Wedding", "Fashion", "Product", "Portrait", "Event", "Commercial", "Other"],
};

function PhotographerServiceRepeater({ items = [], onChange, onApplyMedia }) {
  const update = (index, key, value) => onChange(items.map((item, itemIndex) => itemIndex === index ? { ...item, [key]: value } : item));
  return <section className="dp-lawyer-repeater"><header><h4>Services</h4><button type="button" className="dp-small-button" onClick={() => onChange([...items, { serviceName: "", description: "", startingPrice: "", duration: "", deliverables: [], serviceImage: "" }])}>＋ Add service</button></header>{items.length ? items.map((item, index) => <article className="dp-lawyer-repeater__item" key={item._id || index}><div className="dp-fields"><label className="dp-field"><span>Service Name</span><input value={item.serviceName || ""} onChange={(event) => update(index, "serviceName", event.target.value)} /></label><label className="dp-field"><span>Starting Price (₹)</span><input type="number" min="0" value={item.startingPrice ?? ""} onChange={(event) => update(index, "startingPrice", event.target.value)} /></label><label className="dp-field dp-field--wide"><span>Description</span><textarea rows={3} value={item.description || ""} onChange={(event) => update(index, "description", event.target.value)} /></label><label className="dp-field"><span>Duration</span><input value={item.duration || ""} onChange={(event) => update(index, "duration", event.target.value)} placeholder="e.g. 8 hours" /></label><div className="dp-field"><span>Service Image</span><MediaPicker value={item.serviceImage} category="gallery" compact label="Choose service image" onApply={(selection) => onApplyMedia(`photographer-service:${index}`, selection)} supportingText="Upload or choose a service image." /></div><div className="dp-field dp-field--wide"><StringRepeater label="Deliverables" values={item.deliverables || []} onChange={(value) => update(index, "deliverables", value)} placeholder="e.g. 300 edited photos" /></div></div><button type="button" className="dp-text-button" onClick={() => onChange(items.filter((_, itemIndex) => itemIndex !== index))}>Remove service</button></article>) : <p className="dp-empty">Add the photography services you offer.</p>}</section>;
}

function PhotographerPortfolioRepeater({ items = [], onChange, onApplyMedia }) {
  const update = (index, key, value) => onChange(items.map((item, itemIndex) => itemIndex === index ? { ...item, [key]: value } : item));
  return <section className="dp-lawyer-repeater"><header><h4>Portfolio Projects</h4><button type="button" className="dp-small-button" onClick={() => onChange([...items, { category: "", projectName: "", description: "", images: [], videoUrl: "", projectDate: "" }])}>＋ Add project</button></header>{items.length ? items.map((item, index) => <article className="dp-lawyer-repeater__item" key={item._id || index}><div className="dp-fields"><SelectField label="Portfolio Category" value={item.category} options={photographerChoices.portfolioCategories} onChange={(value) => update(index, "category", value)} /><label className="dp-field"><span>Project Name</span><input value={item.projectName || ""} onChange={(event) => update(index, "projectName", event.target.value)} /></label><label className="dp-field dp-field--wide"><span>Project Description</span><textarea rows={3} value={item.description || ""} onChange={(event) => update(index, "description", event.target.value)} /></label><label className="dp-field"><span>Project Video URL</span><input type="url" value={item.videoUrl || ""} onChange={(event) => update(index, "videoUrl", event.target.value)} /></label><label className="dp-field"><span>Project Date</span><input type="date" value={item.projectDate || ""} onChange={(event) => update(index, "projectDate", event.target.value)} /></label><div className="dp-field dp-field--wide"><PanditImageGallery title="Project Images" galleryKey={String(index)} mediaPrefix="photographer-project" items={item.images || []} onApplyMedia={onApplyMedia} onChange={(value) => update(index, "images", value)} /></div></div><button type="button" className="dp-text-button" onClick={() => onChange(items.filter((_, itemIndex) => itemIndex !== index))}>Remove project</button></article>) : <p className="dp-empty">Add portfolio projects to showcase your work.</p>}</section>;
}

function PhotographerPackageRepeater({ items = [], onChange, onApplyMedia }) {
  const update = (index, key, value) => onChange(items.map((item, itemIndex) => itemIndex === index ? { ...item, [key]: value } : item));
  return <section className="dp-lawyer-repeater"><header><h4>Packages</h4><button type="button" className="dp-small-button" onClick={() => onChange([...items, { packageName: "", packagePrice: "", features: [], duration: "", packageImage: "" }])}>＋ Add package</button></header>{items.length ? items.map((item, index) => <article className="dp-lawyer-repeater__item" key={item._id || index}><div className="dp-fields"><label className="dp-field"><span>Package Name</span><input value={item.packageName || ""} onChange={(event) => update(index, "packageName", event.target.value)} /></label><label className="dp-field"><span>Package Price (₹)</span><input type="number" min="0" value={item.packagePrice ?? ""} onChange={(event) => update(index, "packagePrice", event.target.value)} /></label><div className="dp-field dp-field--wide"><StringRepeater label="Package Features" values={item.features || []} onChange={(value) => update(index, "features", value)} placeholder="e.g. Photography, album" /></div><label className="dp-field"><span>Package Duration</span><input value={item.duration || ""} onChange={(event) => update(index, "duration", event.target.value)} /></label><div className="dp-field"><span>Package Image</span><MediaPicker value={item.packageImage} category="gallery" compact label="Choose package image" onApply={(selection) => onApplyMedia(`photographer-package:${index}`, selection)} supportingText="Upload or choose a package image." /></div></div><button type="button" className="dp-text-button" onClick={() => onChange(items.filter((_, itemIndex) => itemIndex !== index))}>Remove package</button></article>) : <p className="dp-empty">Add a photography package.</p>}</section>;
}

function PhotographerProfileSections({ profile, onPhotographerChange, onApplyMedia, onUploadRichTextImage }) {
  const photographer = profile.photographerProfile || {};
  const update = (key, value) => onPhotographerChange({ ...photographer, [key]: value });
  return profile.professionCategory === "photographer" ? <div className="dp-lawyer-sections dp-photographer-sections">
    <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Professional Details" /><div><h3>Professional Details</h3><p>Your photography focus, experience, equipment, and introduction.</p></div></header><div className="dp-fields">
      <MultiSelectField label="Photography Type" value={photographer.photographyTypes} options={photographerChoices.photographyTypes} onChange={(value) => update("photographyTypes", value)} />
      <label className="dp-field"><span>Experience (years)</span><input type="number" min="0" max="100" value={photographer.experience ?? ""} onChange={(event) => update("experience", event.target.value)} /></label>
      <label className="dp-field"><span>Studio Name</span><input value={photographer.studioName || ""} onChange={(event) => update("studioName", event.target.value)} /></label>
      <MultiSelectField label="Photography Style" value={photographer.styles} options={photographerChoices.styles} onChange={(value) => update("styles", value)} />
      <div className="dp-field dp-field--wide"><StringRepeater label="Equipment" values={photographer.equipment || []} onChange={(value) => update("equipment", value)} placeholder="e.g. Canon EOS R6" /></div>
      <div className="dp-field dp-field--wide dp-pandit-rich-text"><Suspense fallback={<Loader variant="inline" label="Loading rich text editor" />}><RichTextEditor name="photographer-about" label="About" value={photographer.about || ""} onChange={(value) => update("about", value)} onUploadImage={onUploadRichTextImage} height={220} /></Suspense></div>
    </div></section>
    <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Services" /><div><h3>Services</h3><p>Describe each service, pricing, duration, deliverables, and image.</p></div></header><PhotographerServiceRepeater items={photographer.services || []} onChange={(value) => update("services", value)} onApplyMedia={onApplyMedia} /></section>
    <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Portfolio" /><div><h3>Portfolio</h3><p>Organize completed projects by category and add images, dates, and video links.</p></div></header><PhotographerPortfolioRepeater items={photographer.projects || []} onChange={(value) => update("projects", value)} onApplyMedia={onApplyMedia} /></section>
    <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Packages" /><div><h3>Packages</h3><p>Show package pricing, inclusions, duration, and artwork.</p></div></header><PhotographerPackageRepeater items={photographer.packages || []} onChange={(value) => update("packages", value)} onApplyMedia={onApplyMedia} /></section>
    <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Booking" /><div><h3>Booking</h3><p>Set advance booking, service locations, and booking contacts.</p></div></header><div className="dp-fields">
      <label className="dp-field dp-toggle-field"><input type="checkbox" checked={Boolean(photographer.advanceBooking)} onChange={(event) => update("advanceBooking", event.target.checked)} /><span>Advance Booking</span></label>
      <div className="dp-field dp-field--wide"><RepeaterField title="Available Locations" items={photographer.availableLocations || []} fields={[{ key: "location", label: "City or area" }]} onChange={(value) => update("availableLocations", value)} addLabel="Add location" /></div>
      <label className="dp-field"><span>Booking Contact</span><PhoneNumberInput value={photographer.bookingContactPhone} countryCode={photographer.bookingContactPhoneCountryCode || "+91"} onValueChange={(value) => update("bookingContactPhone", value)} onCountryCodeChange={(value) => update("bookingContactPhoneCountryCode", value)} /></label>
      <label className="dp-field"><span>Booking Link</span><input type="url" value={photographer.bookingLink || ""} onChange={(event) => update("bookingLink", event.target.value)} placeholder="https://example.com/book" /></label>
    </div></section>
  </div> : null;
}

const interiorDesignerChoices = {
  designations: ["Interior Designer", "Interior Architect", "Space Planner", "Design Consultant", "Other"],
  specializations: ["Residential", "Commercial", "Hospitality", "Retail", "Office", "Healthcare", "Other"],
  styles: ["Modern", "Minimalist", "Contemporary", "Traditional", "Industrial", "Scandinavian", "Other"],
  pricingUnits: ["Per Sq. Ft.", "Per Room", "Per Project", "Hourly", "Custom"],
  projectCategories: ["Residential", "Commercial", "Hospitality", "Retail", "Office", "Other"],
  enquiryTypes: ["Residential", "Commercial", "Renovation", "Consultation", "Other"],
};

function InteriorServiceRepeater({ items = [], onChange, onApplyMedia }) {
  const update = (index, key, value) => onChange(items.map((item, itemIndex) => itemIndex === index ? { ...item, [key]: value } : item));
  return <section className="dp-lawyer-repeater"><header><h4>Services</h4><button type="button" className="dp-small-button" onClick={() => onChange([...items, { serviceName: "", description: "", startingPrice: "", pricingUnit: "", serviceImage: "", serviceFeatures: [] }])}>＋ Add service</button></header>{items.length ? items.map((item, index) => <article className="dp-lawyer-repeater__item" key={item._id || index}><div className="dp-fields"><label className="dp-field"><span>Service Name</span><input value={item.serviceName || ""} onChange={(event) => update(index, "serviceName", event.target.value)} /></label><label className="dp-field"><span>Starting Price (₹)</span><input type="number" min="0" value={item.startingPrice ?? ""} onChange={(event) => update(index, "startingPrice", event.target.value)} /></label><label className="dp-field dp-field--wide"><span>Description</span><textarea rows={3} value={item.description || ""} onChange={(event) => update(index, "description", event.target.value)} /></label><SelectField label="Pricing Unit" value={item.pricingUnit} options={interiorDesignerChoices.pricingUnits} onChange={(value) => update(index, "pricingUnit", value)} /><div className="dp-field"><span>Service Image</span><MediaPicker value={item.serviceImage} category="gallery" compact label="Choose service image" onApply={(selection) => onApplyMedia(`interior-service:${index}`, selection)} supportingText="Upload or choose a service image." /></div><div className="dp-field dp-field--wide"><StringRepeater label="Service Features" values={item.serviceFeatures || []} onChange={(value) => update(index, "serviceFeatures", value)} placeholder="e.g. Space planning, 3D design" /></div></div><button type="button" className="dp-text-button" onClick={() => onChange(items.filter((_, itemIndex) => itemIndex !== index))}>Remove service</button></article>) : <p className="dp-empty">Add your interior design services.</p>}</section>;
}

function InteriorProjectsRepeater({ items = [], onChange, onApplyMedia, onUploadRichTextImage }) {
  const update = (index, key, value) => onChange(items.map((item, itemIndex) => itemIndex === index ? { ...item, [key]: value } : item));
  return <section className="dp-lawyer-repeater"><header><h4>Projects Portfolio</h4><button type="button" className="dp-small-button" onClick={() => onChange([...items, { projectName: "", category: "", location: "", projectArea: "", projectBudget: "", description: "", beforeImages: [], afterImages: [], videoUrl: "" }])}>＋ Add project</button></header>{items.length ? items.map((item, index) => <article className="dp-lawyer-repeater__item" key={item._id || index}><div className="dp-fields"><label className="dp-field"><span>Project Name</span><input value={item.projectName || ""} onChange={(event) => update(index, "projectName", event.target.value)} /></label><SelectField label="Project Category" value={item.category} options={interiorDesignerChoices.projectCategories} onChange={(value) => update(index, "category", value)} /><label className="dp-field dp-field--wide"><span>Location / Address</span><textarea rows={2} value={item.location || ""} onChange={(event) => update(index, "location", event.target.value)} /></label><label className="dp-field"><span>Project Area (sq. ft.)</span><input type="number" min="0" value={item.projectArea ?? ""} onChange={(event) => update(index, "projectArea", event.target.value)} /></label><label className="dp-field"><span>Project Budget (₹)</span><input type="number" min="0" value={item.projectBudget ?? ""} onChange={(event) => update(index, "projectBudget", event.target.value)} /></label><div className="dp-field dp-field--wide dp-pandit-rich-text"><Suspense fallback={<Loader variant="inline" label="Loading rich text editor" />}><RichTextEditor name={`interior-project-${index}`} label="Project Description" value={item.description || ""} onChange={(value) => update(index, "description", value)} onUploadImage={onUploadRichTextImage} height={180} /></Suspense></div><div className="dp-field dp-field--wide"><PanditImageGallery title="Before Images" galleryKey={String(index)} mediaPrefix="interior-before" items={item.beforeImages || []} onApplyMedia={onApplyMedia} onChange={(value) => update(index, "beforeImages", value)} /></div><div className="dp-field dp-field--wide"><PanditImageGallery title="After Images" galleryKey={String(index)} mediaPrefix="interior-after" items={item.afterImages || []} onApplyMedia={onApplyMedia} onChange={(value) => update(index, "afterImages", value)} /></div><label className="dp-field dp-field--wide"><span>Project Video URL</span><input type="url" value={item.videoUrl || ""} onChange={(event) => update(index, "videoUrl", event.target.value)} placeholder="https://youtube.com/watch?v=..." /></label></div><button type="button" className="dp-text-button" onClick={() => onChange(items.filter((_, itemIndex) => itemIndex !== index))}>Remove project</button></article>) : <p className="dp-empty">Add completed projects to your portfolio.</p>}</section>;
}

function InteriorDesignerProfileSections({ profile, onInteriorDesignerChange, onApplyMedia, onUploadRichTextImage }) {
  const designer = profile.interiorDesignerProfile || {};
  const update = (key, value) => onInteriorDesignerChange({ ...designer, [key]: value });
  return profile.professionCategory === "interior-designer" ? <div className="dp-lawyer-sections dp-photographer-sections">
    <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Professional Details" /><div><h3>Professional Details</h3><p>Share your design expertise, style, and qualifications.</p></div></header><div className="dp-fields">
      <SelectField label="Designation" value={designer.designation} options={interiorDesignerChoices.designations} onChange={(value) => update("designation", value)} />
      <label className="dp-field"><span>Experience (years)</span><input type="number" min="0" max="100" value={designer.experience ?? ""} onChange={(event) => update("experience", event.target.value)} /></label>
      <label className="dp-field"><span>Studio Name</span><input value={designer.studioName || ""} onChange={(event) => update("studioName", event.target.value)} /></label>
      <MultiSelectField label="Specialization" value={designer.specializations} options={interiorDesignerChoices.specializations} onChange={(value) => update("specializations", value)} />
      <MultiSelectField label="Design Style" value={designer.styles} options={interiorDesignerChoices.styles} onChange={(value) => update("styles", value)} />
      <div className="dp-field dp-field--wide"><RepeaterField title="Qualifications" items={designer.qualifications || []} fields={[{ key: "qualification", label: "Qualification" }, { key: "institution", label: "Institution" }, { key: "year", label: "Year", type: "number" }]} onChange={(value) => update("qualifications", value)} addLabel="Add qualification" /></div>
    </div></section>
    <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Services" /><div><h3>Services</h3><p>List your design services, pricing, images, and inclusions.</p></div></header><InteriorServiceRepeater items={designer.services || []} onChange={(value) => update("services", value)} onApplyMedia={onApplyMedia} /></section>
    <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Projects Portfolio" /><div><h3>Projects Portfolio</h3><p>Showcase project details, before and after galleries, and videos.</p></div></header><InteriorProjectsRepeater items={designer.projects || []} onChange={(value) => update("projects", value)} onApplyMedia={onApplyMedia} onUploadRichTextImage={onUploadRichTextImage} /></section>
    <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Design Process" /><div><h3>Design Process</h3><p>Explain your workflow and how clients can work with you.</p></div></header><div className="dp-fields">
      <div className="dp-field dp-field--wide"><RepeaterField title="Process Steps" items={designer.processSteps || []} fields={[{ key: "step", label: "Step name" }, { key: "description", label: "Step description", type: "textarea" }]} onChange={(value) => update("processSteps", value)} addLabel="Add step" /></div>
      <label className="dp-field"><span>Estimated Timeline</span><input value={designer.estimatedTimeline || ""} onChange={(event) => update("estimatedTimeline", event.target.value)} placeholder="e.g. 45–60 days" /></label>
      <label className="dp-field dp-toggle-field"><input type="checkbox" checked={Boolean(designer.consultationAvailable)} onChange={(event) => update("consultationAvailable", event.target.checked)} /><span>Consultation Available</span></label>
    </div></section>
    <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Contact & Enquiry" /><div><h3>Contact &amp; Enquiry</h3><p>Let clients know how to request a quote or consultation.</p></div></header><div className="dp-fields">
      <label className="dp-field dp-field--wide"><span>Studio Address</span><textarea rows={3} value={designer.studioAddress || ""} onChange={(event) => update("studioAddress", event.target.value)} /></label>
      <label className="dp-field"><span>Consultation Fee (₹)</span><input type="number" min="0" value={designer.consultationFee ?? ""} onChange={(event) => update("consultationFee", event.target.value)} /></label>
      <MultiSelectField label="Enquiry Type" value={designer.enquiryTypes} options={interiorDesignerChoices.enquiryTypes} onChange={(value) => update("enquiryTypes", value)} />
      <label className="dp-field"><span>Get Quotation Link</span><input type="url" value={designer.quotationLink || ""} onChange={(event) => update("quotationLink", event.target.value)} placeholder="https://example.com/quote" /></label>
      <label className="dp-field"><span>WhatsApp</span><PhoneNumberInput value={designer.whatsAppPhone} countryCode={designer.whatsAppPhoneCountryCode || "+91"} onValueChange={(value) => update("whatsAppPhone", value)} onCountryCodeChange={(value) => update("whatsAppPhoneCountryCode", value)} /></label>
    </div></section>
  </div> : null;
}

const architectChoices = {
  designations: ["Architect", "Landscape Architect", "Urban Planner", "Design Consultant", "Other"],
  serviceCategories: ["Residential", "Commercial", "Interior", "Landscape", "Urban Planning", "Other"],
  pricingUnits: ["Per Sq. Ft.", "Per Project", "Hourly", "Custom"],
  projectCategories: ["Residential", "Commercial", "Hospitality", "Institutional", "Landscape", "Other"],
  degrees: ["B.Arch", "M.Arch", "B.Plan", "M.Plan", "Other"],
};

function ArchitectServicesRepeater({ items = [], onChange, onApplyMedia, onUploadRichTextImage }) {
  const update = (index, key, value) => onChange(items.map((item, itemIndex) => itemIndex === index ? { ...item, [key]: value } : item));
  return <section className="dp-lawyer-repeater"><header><h4>Services</h4><button type="button" className="dp-small-button" onClick={() => onChange([...items, { serviceName: "", description: "", categories: [], startingPrice: "", pricingUnit: "", serviceImage: "" }])}>＋ Add service</button></header>{items.length ? items.map((item, index) => <article className="dp-lawyer-repeater__item" key={item._id || index}><div className="dp-fields">
    <label className="dp-field"><span>Service Name</span><input value={item.serviceName || ""} onChange={(event) => update(index, "serviceName", event.target.value)} /></label>
    <label className="dp-field"><span>Starting Price (₹)</span><input type="number" min="0" value={item.startingPrice ?? ""} onChange={(event) => update(index, "startingPrice", event.target.value)} /></label>
    <div className="dp-field dp-field--wide dp-pandit-rich-text"><Suspense fallback={<Loader variant="inline" label="Loading rich text editor" />}><RichTextEditor name={`architect-service-${index}`} label="Description" value={item.description || ""} onChange={(value) => update(index, "description", value)} onUploadImage={onUploadRichTextImage} height={180} /></Suspense></div>
    <MultiSelectField label="Service Category" value={item.categories} options={architectChoices.serviceCategories} onChange={(value) => update(index, "categories", value)} />
    <SelectField label="Pricing Unit" value={item.pricingUnit} options={architectChoices.pricingUnits} onChange={(value) => update(index, "pricingUnit", value)} />
    <div className="dp-field"><span>Service Image</span><MediaPicker value={item.serviceImage} category="gallery" compact label="Choose service image" onApply={(selection) => onApplyMedia(`architect-service:${index}`, selection)} supportingText="Upload or choose an image for this service." /></div>
  </div><button type="button" className="dp-text-button" onClick={() => onChange(items.filter((_, itemIndex) => itemIndex !== index))}>Remove service</button></article>) : <p className="dp-empty">Add the architecture services you provide.</p>}</section>;
}

function ArchitectProjectsRepeater({ items = [], onChange, onApplyMedia, onUploadRichTextImage }) {
  const update = (index, key, value) => onChange(items.map((item, itemIndex) => itemIndex === index ? { ...item, [key]: value } : item));
  return <section className="dp-lawyer-repeater"><header><h4>Portfolio Projects</h4><button type="button" className="dp-small-button" onClick={() => onChange([...items, { projectName: "", category: "", location: "", projectArea: "", projectBudget: "", description: "", images: [], completionDate: "" }])}>＋ Add project</button></header>{items.length ? items.map((item, index) => <article className="dp-lawyer-repeater__item" key={item._id || index}><div className="dp-fields">
    <label className="dp-field"><span>Project Name</span><input value={item.projectName || ""} onChange={(event) => update(index, "projectName", event.target.value)} /></label>
    <SelectField label="Project Category" value={item.category} options={architectChoices.projectCategories} onChange={(value) => update(index, "category", value)} />
    <label className="dp-field dp-field--wide"><span>Location / Address</span><textarea rows={2} value={item.location || ""} onChange={(event) => update(index, "location", event.target.value)} /></label>
    <label className="dp-field"><span>Project Area (sq. ft.)</span><input type="number" min="0" value={item.projectArea ?? ""} onChange={(event) => update(index, "projectArea", event.target.value)} /></label>
    <label className="dp-field"><span>Project Budget (₹)</span><input type="number" min="0" value={item.projectBudget ?? ""} onChange={(event) => update(index, "projectBudget", event.target.value)} /></label>
    <div className="dp-field dp-field--wide dp-pandit-rich-text"><Suspense fallback={<Loader variant="inline" label="Loading rich text editor" />}><RichTextEditor name={`architect-project-${index}`} label="Project Description" value={item.description || ""} onChange={(value) => update(index, "description", value)} onUploadImage={onUploadRichTextImage} height={180} /></Suspense></div>
    <div className="dp-field dp-field--wide"><PanditImageGallery title="Project Images" galleryKey={String(index)} mediaPrefix="architect-project" items={item.images || []} onApplyMedia={onApplyMedia} onChange={(value) => update(index, "images", value)} /></div>
    <label className="dp-field"><span>Completion Date</span><input type="date" value={item.completionDate || ""} onChange={(event) => update(index, "completionDate", event.target.value)} /></label>
  </div><button type="button" className="dp-text-button" onClick={() => onChange(items.filter((_, itemIndex) => itemIndex !== index))}>Remove project</button></article>) : <p className="dp-empty">Add completed architecture projects to your portfolio.</p>}</section>;
}

function ArchitectCertificateRepeater({ items = [], onChange, onUpload }) {
  const update = (index, key, value) => onChange(items.map((item, itemIndex) => itemIndex === index ? { ...item, [key]: value } : item));
  return <section className="dp-lawyer-repeater"><header><h4>Certificates</h4><button type="button" className="dp-small-button" onClick={() => onChange([...items, { name: "", fileName: "", url: "" }])}>＋ Add certificate</button></header>{items.length ? items.map((item, index) => <article className="dp-lawyer-repeater__item" key={item._id || index}><div className="dp-fields"><label className="dp-field"><span>Certificate Name</span><input value={item.name || ""} onChange={(event) => update(index, "name", event.target.value)} /></label><div className="dp-field"><span>Certificate File (PDF)</span><label className="dp-small-button">{item.fileName || "Upload PDF"}<input type="file" accept="application/pdf,.pdf" hidden onChange={(event) => { onUpload(index, event.target.files?.[0]); event.target.value = ""; }} /></label>{item.url && <a href={apiAssetUrl(item.url)} target="_blank" rel="noreferrer">View certificate ↗</a>}</div></div><button type="button" className="dp-text-button" onClick={() => onChange(items.filter((_, itemIndex) => itemIndex !== index))}>Remove certificate</button></article>) : <p className="dp-empty">Add qualifications and registration certificates.</p>}</section>;
}

function ArchitectProfileSections({ profile, onArchitectChange, onApplyMedia, onUploadCertificate, onUploadRichTextImage }) {
  const architect = profile.architectProfile || {};
  const update = (key, value) => onArchitectChange({ ...architect, [key]: value });
  return profile.professionCategory === "architect" ? <div className="dp-lawyer-sections dp-photographer-sections">
    <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Professional Details" /><div><h3>Professional Details</h3><p>Introduce your architecture practice and design philosophy.</p></div></header><div className="dp-fields">
      <SelectField label="Designation" value={architect.designation} options={architectChoices.designations} onChange={(value) => update("designation", value)} />
      <label className="dp-field"><span>Firm Name</span><input value={architect.firmName || ""} onChange={(event) => update("firmName", event.target.value)} /></label>
      <label className="dp-field"><span>Experience (years)</span><input type="number" min="0" max="100" value={architect.experience ?? ""} onChange={(event) => update("experience", event.target.value)} /></label>
      <label className="dp-field"><span>Registration Number</span><input value={architect.registrationNumber || ""} onChange={(event) => update("registrationNumber", event.target.value)} /></label>
      <label className="dp-field dp-field--wide"><span>Design Philosophy</span><textarea rows={4} value={architect.designPhilosophy || ""} onChange={(event) => update("designPhilosophy", event.target.value)} /></label>
      <div className="dp-field"><span>Profile Photo</span><MediaPicker value={architect.profilePhoto} category="profile" compact label="Choose profile photo" onApply={(selection) => onApplyMedia("architect-profile", selection)} supportingText="Upload or choose your architect profile photo." /></div>
    </div></section>
    <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Services" /><div><h3>Services</h3><p>Describe service categories, pricing, and the work you offer.</p></div></header><ArchitectServicesRepeater items={architect.services || []} onChange={(value) => update("services", value)} onApplyMedia={onApplyMedia} onUploadRichTextImage={onUploadRichTextImage} /></section>
    <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Portfolio" /><div><h3>Portfolio</h3><p>Show project details, images, budget, and completion date.</p></div></header><ArchitectProjectsRepeater items={architect.projects || []} onChange={(value) => update("projects", value)} onApplyMedia={onApplyMedia} onUploadRichTextImage={onUploadRichTextImage} /></section>
    <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Qualifications" /><div><h3>Qualifications</h3><p>Add your academic background and professional credentials.</p></div></header><div className="dp-fields">
      <SelectField label="Degree" value={architect.degree} options={architectChoices.degrees} onChange={(value) => update("degree", value)} />
      <label className="dp-field"><span>University</span><input value={architect.university || ""} onChange={(event) => update("university", event.target.value)} /></label>
      <label className="dp-field"><span>Graduation Year</span><input type="number" min="1950" max={new Date().getFullYear() + 10} value={architect.graduationYear ?? ""} onChange={(event) => update("graduationYear", event.target.value)} /></label>
      <label className="dp-field"><span>Professional Registration</span><input value={architect.professionalRegistration || ""} onChange={(event) => update("professionalRegistration", event.target.value)} /></label>
      <div className="dp-field dp-field--wide"><ArchitectCertificateRepeater items={architect.certificates || []} onChange={(value) => update("certificates", value)} onUpload={onUploadCertificate} /></div>
    </div></section>
    <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Design Process" /><div><h3>Design Process</h3><p>Set expectations for planning, consultation, and project delivery.</p></div></header><div className="dp-fields">
      <div className="dp-field dp-field--wide"><StringRepeater label="Process Steps" values={architect.processSteps || []} onChange={(value) => update("processSteps", value)} placeholder="e.g. Consultation, Planning, Design" /></div>
      <label className="dp-field"><span>Timeline</span><input value={architect.timeline || ""} onChange={(event) => update("timeline", event.target.value)} placeholder="e.g. 60–90 days" /></label>
      <label className="dp-field dp-toggle-field"><input type="checkbox" checked={Boolean(architect.consultationAvailable)} onChange={(event) => update("consultationAvailable", event.target.checked)} /><span>Consultation Available</span></label>
      <label className="dp-field"><span>Consultation Fee (₹)</span><input type="number" min="0" value={architect.consultationFee ?? ""} onChange={(event) => update("consultationFee", event.target.value)} /></label>
      <label className="dp-field"><span>Booking Link</span><input type="url" value={architect.bookingLink || ""} onChange={(event) => update("bookingLink", event.target.value)} placeholder="https://example.com/booking" /></label>
    </div></section>
  </div> : null;
}

const makeupArtistChoices = {
  designations: ["Professional Makeup Artist", "Bridal Makeup Artist", "Makeup & Hair Artist", "Beauty Consultant", "Other"],
  specializations: ["Bridal", "Party", "Fashion", "Editorial", "Film & TV", "Beauty", "Other"],
  styles: ["HD", "Airbrush", "Natural", "Glam", "Traditional", "Editorial", "Other"],
  makeupTypes: ["Bridal", "Party", "Fashion", "Engagement", "Editorial", "Other"],
  durationUnits: ["Minutes", "Hours", "Days"],
  portfolioCategories: ["Bridal", "Party", "Fashion", "Editorial", "Film & TV", "Other"],
  includedServices: ["Makeup", "Hair Styling", "Draping", "Trial Session", "Touch-up Kit", "Travel", "Other"],
  bookingTypes: ["Studio", "Home Visit", "On Location", "Online Consultation"],
  weekdays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
};

function MakeupServicesRepeater({ items = [], onChange, onApplyMedia }) {
  const update = (index, key, value) => onChange(items.map((item, itemIndex) => itemIndex === index ? { ...item, [key]: value } : item));
  return <section className="dp-lawyer-repeater"><header><h4>Makeup Services</h4><button type="button" className="dp-small-button" onClick={() => onChange([...items, { serviceName: "", description: "", makeupType: "", startingPrice: "", duration: "", durationUnit: "Minutes", serviceImage: "" }])}>＋ Add service</button></header>{items.length ? items.map((item, index) => <article className="dp-lawyer-repeater__item" key={item._id || index}><div className="dp-fields">
    <label className="dp-field"><span>Service Name</span><input value={item.serviceName || ""} onChange={(event) => update(index, "serviceName", event.target.value)} /></label>
    <SelectField label="Makeup Type" value={item.makeupType} options={makeupArtistChoices.makeupTypes} onChange={(value) => update(index, "makeupType", value)} />
    <label className="dp-field dp-field--wide"><span>Description</span><textarea rows={3} value={item.description || ""} onChange={(event) => update(index, "description", event.target.value)} /></label>
    <label className="dp-field"><span>Starting Price (₹)</span><input type="number" min="0" value={item.startingPrice ?? ""} onChange={(event) => update(index, "startingPrice", event.target.value)} /></label>
    <label className="dp-field"><span>Duration</span><input type="number" min="0" value={item.duration ?? ""} onChange={(event) => update(index, "duration", event.target.value)} /></label>
    <SelectField label="Duration Unit" value={item.durationUnit} options={makeupArtistChoices.durationUnits} onChange={(value) => update(index, "durationUnit", value)} />
    <div className="dp-field"><span>Service Image</span><MediaPicker value={item.serviceImage} category="gallery" compact label="Choose service image" onApply={(selection) => onApplyMedia(`makeup-service:${index}`, selection)} supportingText="Upload or choose an image for this service." /></div>
  </div><button type="button" className="dp-text-button" onClick={() => onChange(items.filter((_, itemIndex) => itemIndex !== index))}>Remove service</button></article>) : <p className="dp-empty">Add the makeup services you provide.</p>}</section>;
}

function MakeupPortfolioRepeater({ items = [], onChange, onApplyMedia }) {
  const update = (index, key, value) => onChange(items.map((item, itemIndex) => itemIndex === index ? { ...item, [key]: value } : item));
  return <section className="dp-lawyer-repeater"><header><h4>Portfolio Projects</h4><button type="button" className="dp-small-button" onClick={() => onChange([...items, { projectName: "", category: "", clientName: "", images: [], videoUrl: "", projectDate: "" }])}>＋ Add project</button></header>{items.length ? items.map((item, index) => <article className="dp-lawyer-repeater__item" key={item._id || index}><div className="dp-fields">
    <label className="dp-field"><span>Project Name</span><input value={item.projectName || ""} onChange={(event) => update(index, "projectName", event.target.value)} /></label>
    <SelectField label="Category" value={item.category} options={makeupArtistChoices.portfolioCategories} onChange={(value) => update(index, "category", value)} />
    <label className="dp-field"><span>Client Name</span><input value={item.clientName || ""} onChange={(event) => update(index, "clientName", event.target.value)} /></label>
    <div className="dp-field dp-field--wide"><PanditImageGallery title="Project Images" galleryKey={String(index)} mediaPrefix="makeup-project" items={item.images || []} onApplyMedia={onApplyMedia} onChange={(value) => update(index, "images", value)} /></div>
    <label className="dp-field"><span>Project Video URL</span><input type="url" value={item.videoUrl || ""} onChange={(event) => update(index, "videoUrl", event.target.value)} placeholder="https://example.com/video" /></label>
    <label className="dp-field"><span>Project Date</span><input type="date" value={item.projectDate || ""} onChange={(event) => update(index, "projectDate", event.target.value)} /></label>
  </div><button type="button" className="dp-text-button" onClick={() => onChange(items.filter((_, itemIndex) => itemIndex !== index))}>Remove project</button></article>) : <p className="dp-empty">Add makeup looks and client projects to your portfolio.</p>}</section>;
}

function MakeupPackagesRepeater({ items = [], onChange, onApplyMedia }) {
  const update = (index, key, value) => onChange(items.map((item, itemIndex) => itemIndex === index ? { ...item, [key]: value } : item));
  return <section className="dp-lawyer-repeater"><header><h4>Packages</h4><button type="button" className="dp-small-button" onClick={() => onChange([...items, { packageName: "", price: "", features: [], includedServices: [], packageImage: "" }])}>＋ Add package</button></header>{items.length ? items.map((item, index) => <article className="dp-lawyer-repeater__item" key={item._id || index}><div className="dp-fields">
    <label className="dp-field"><span>Package Name</span><input value={item.packageName || ""} onChange={(event) => update(index, "packageName", event.target.value)} /></label>
    <label className="dp-field"><span>Price (₹)</span><input type="number" min="0" value={item.price ?? ""} onChange={(event) => update(index, "price", event.target.value)} /></label>
    <div className="dp-field dp-field--wide"><StringRepeater label="Package Features" values={item.features || []} onChange={(value) => update(index, "features", value)} placeholder="e.g. HD Makeup, Hairstyling" /></div>
    <MultiSelectField label="Included Services" value={item.includedServices} options={makeupArtistChoices.includedServices} onChange={(value) => update(index, "includedServices", value)} />
    <div className="dp-field"><span>Package Image</span><MediaPicker value={item.packageImage} category="gallery" compact label="Choose package image" onApply={(selection) => onApplyMedia(`makeup-package:${index}`, selection)} supportingText="Upload or choose an image for this package." /></div>
  </div><button type="button" className="dp-text-button" onClick={() => onChange(items.filter((_, itemIndex) => itemIndex !== index))}>Remove package</button></article>) : <p className="dp-empty">Add makeup packages for your clients.</p>}</section>;
}

function MakeupArtistProfileSections({ profile, onMakeupArtistChange, onApplyMedia, onUploadRichTextImage }) {
  const artist = profile.makeupArtistProfile || {};
  const update = (key, value) => onMakeupArtistChange({ ...artist, [key]: value });
  return profile.professionCategory === "makeup-artist" ? <div className="dp-lawyer-sections dp-photographer-sections">
    <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Artist Details" /><div><h3>Artist Details</h3><p>Share your makeup specializations, style, and introduction.</p></div></header><div className="dp-fields">
      <SelectField label="Designation" value={artist.designation} options={makeupArtistChoices.designations} onChange={(value) => update("designation", value)} />
      <label className="dp-field"><span>Studio Name</span><input value={artist.studioName || ""} onChange={(event) => update("studioName", event.target.value)} /></label>
      <label className="dp-field"><span>Experience (years)</span><input type="number" min="0" max="100" value={artist.experience ?? ""} onChange={(event) => update("experience", event.target.value)} /></label>
      <MultiSelectField label="Makeup Specialization" value={artist.specializations} options={makeupArtistChoices.specializations} onChange={(value) => update("specializations", value)} />
      <MultiSelectField label="Makeup Style" value={artist.styles} options={makeupArtistChoices.styles} onChange={(value) => update("styles", value)} />
      <div className="dp-field"><span>Profile Photo</span><MediaPicker value={artist.profilePhoto} category="profile" compact label="Choose profile photo" onApply={(selection) => onApplyMedia("makeup-profile", selection)} supportingText="Upload or choose your artist profile photo." /></div>
      <div className="dp-field dp-field--wide dp-pandit-rich-text"><Suspense fallback={<Loader variant="inline" label="Loading rich text editor" />}><RichTextEditor name="makeup-artist-about" label="About" value={artist.about || ""} onChange={(value) => update("about", value)} onUploadImage={onUploadRichTextImage} height={220} /></Suspense></div>
    </div></section>
    <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Makeup Services" /><div><h3>Makeup Services</h3><p>List service types, duration, pricing, and images.</p></div></header><MakeupServicesRepeater items={artist.services || []} onChange={(value) => update("services", value)} onApplyMedia={onApplyMedia} /></section>
    <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Portfolio" /><div><h3>Portfolio</h3><p>Show completed looks, client projects, photos, and video.</p></div></header><MakeupPortfolioRepeater items={artist.projects || []} onChange={(value) => update("projects", value)} onApplyMedia={onApplyMedia} /></section>
    <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Packages" /><div><h3>Packages</h3><p>Set package prices, features, and included services.</p></div></header><MakeupPackagesRepeater items={artist.packages || []} onChange={(value) => update("packages", value)} onApplyMedia={onApplyMedia} /></section>
    <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Booking & Availability" /><div><h3>Booking &amp; Availability</h3><p>Set booking options, locations, contact, and working days.</p></div></header><div className="dp-fields">
      <MultiSelectField label="Booking Type" value={artist.bookingTypes} options={makeupArtistChoices.bookingTypes} onChange={(value) => update("bookingTypes", value)} />
      <label className="dp-field dp-toggle-field"><input type="checkbox" checked={Boolean(artist.advanceBooking)} onChange={(event) => update("advanceBooking", event.target.checked)} /><span>Advance Booking</span></label>
      <div className="dp-field dp-field--wide"><StringRepeater label="Available Locations" values={artist.availableLocations || []} onChange={(value) => update("availableLocations", value)} placeholder="e.g. Ambala, Chandigarh" /></div>
      <label className="dp-field"><span>Booking Contact</span><PhoneNumberInput value={artist.bookingContactPhone} countryCode={artist.bookingContactPhoneCountryCode || "+91"} onValueChange={(value) => update("bookingContactPhone", value)} onCountryCodeChange={(value) => update("bookingContactPhoneCountryCode", value)} /></label>
      <label className="dp-field"><span>Booking Link</span><input type="url" value={artist.bookingLink || ""} onChange={(event) => update("bookingLink", event.target.value)} placeholder="https://example.com/booking" /></label>
      <MultiSelectField label="Working Days" value={artist.workingDays} options={makeupArtistChoices.weekdays} onChange={(value) => update("workingDays", value)} />
    </div></section>
  </div> : null;
}

const physiotherapistChoices = {
  specializations: ["Sports Injury", "Spine Care", "Orthopedic", "Neurological", "Pediatric", "Geriatric", "Cardiopulmonary", "Other"],
  treatmentCategories: ["Orthopedic", "Neurological", "Sports Injury", "Pediatric", "Geriatric", "Post-surgical", "Other"],
  degrees: ["BPT", "MPT", "DPT", "PhD", "Other"],
  appointmentTypes: ["Clinic", "Home Visit", "Online Consultation"],
  weekdays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
};

function PhysiotherapyTreatmentsRepeater({ items = [], onChange, onApplyMedia }) {
  const update = (index, key, value) => onChange(items.map((item, itemIndex) => itemIndex === index ? { ...item, [key]: value } : item));
  return <section className="dp-lawyer-repeater"><header><h4>Treatments &amp; Services</h4><button type="button" className="dp-small-button" onClick={() => onChange([...items, { name: "", description: "", categories: [], sessionDuration: "", sessionFee: "", image: "" }])}>＋ Add treatment</button></header>{items.length ? items.map((item, index) => <article className="dp-lawyer-repeater__item" key={item._id || index}><div className="dp-fields">
    <label className="dp-field"><span>Treatment Name</span><input value={item.name || ""} onChange={(event) => update(index, "name", event.target.value)} /></label>
    <label className="dp-field"><span>Session Duration (minutes)</span><input type="number" min="0" value={item.sessionDuration ?? ""} onChange={(event) => update(index, "sessionDuration", event.target.value)} /></label>
    <label className="dp-field dp-field--wide"><span>Description</span><textarea rows={3} value={item.description || ""} onChange={(event) => update(index, "description", event.target.value)} /></label>
    <MultiSelectField label="Treatment Category" value={item.categories} options={physiotherapistChoices.treatmentCategories} onChange={(value) => update(index, "categories", value)} />
    <label className="dp-field"><span>Session Fee (₹)</span><input type="number" min="0" value={item.sessionFee ?? ""} onChange={(event) => update(index, "sessionFee", event.target.value)} /></label>
    <div className="dp-field"><span>Treatment Image</span><MediaPicker value={item.image} category="gallery" compact label="Choose treatment image" onApply={(selection) => onApplyMedia(`physio-treatment:${index}`, selection)} supportingText="Upload or choose an image for this treatment." /></div>
  </div><button type="button" className="dp-text-button" onClick={() => onChange(items.filter((_, itemIndex) => itemIndex !== index))}>Remove treatment</button></article>) : <p className="dp-empty">Add the treatments and services you provide.</p>}</section>;
}

function PhysiotherapistProfileSections({ profile, onPhysiotherapistChange, onApplyMedia, onUploadCertificate, onUploadRichTextImage }) {
  const physio = profile.physiotherapistProfile || {};
  const update = (key, value) => onPhysiotherapistChange({ ...physio, [key]: value });
  return profile.professionCategory === "physiotherapist" ? <div className="dp-lawyer-sections dp-photographer-sections">
    <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Professional Details" /><div><h3>Professional Details</h3><p>Share your physiotherapy expertise and introduction.</p></div></header><div className="dp-fields">
      <label className="dp-field"><span>Full Name</span><input value={physio.fullName || ""} onChange={(event) => update("fullName", event.target.value)} /></label>
      <label className="dp-field"><span>Designation</span><input value={physio.designation || ""} onChange={(event) => update("designation", event.target.value)} /></label>
      <label className="dp-field"><span>Experience (years)</span><input type="number" min="0" max="100" value={physio.experience ?? ""} onChange={(event) => update("experience", event.target.value)} /></label>
      <MultiSelectField label="Specializations" value={physio.specializations} options={physiotherapistChoices.specializations} onChange={(value) => update("specializations", value)} />
      <div className="dp-field"><span>Profile Photo</span><MediaPicker value={physio.profilePhoto} category="profile" compact label="Choose profile photo" onApply={(selection) => onApplyMedia("physio-profile", selection)} supportingText="Upload or choose your profile photo." /></div>
      <div className="dp-field dp-field--wide dp-pandit-rich-text"><Suspense fallback={<Loader variant="inline" label="Loading rich text editor" />}><RichTextEditor name="physiotherapist-about" label="About" value={physio.about || ""} onChange={(value) => update("about", value)} onUploadImage={onUploadRichTextImage} height={220} /></Suspense></div>
    </div></section>
    <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Treatments & Services" /><div><h3>Treatments &amp; Services</h3><p>Describe treatment options, categories, session times, and fees.</p></div></header><PhysiotherapyTreatmentsRepeater items={physio.treatments || []} onChange={(value) => update("treatments", value)} onApplyMedia={onApplyMedia} /></section>
    <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Clinic Details" /><div><h3>Clinic Details</h3><p>Add clinic location, photos, hours, and home-visit availability.</p></div></header><div className="dp-fields">
      <label className="dp-field"><span>Clinic Name</span><input value={physio.clinicName || ""} onChange={(event) => update("clinicName", event.target.value)} /></label>
      <label className="dp-field dp-field--wide"><span>Clinic Address</span><textarea rows={3} value={physio.clinicAddress || ""} onChange={(event) => update("clinicAddress", event.target.value)} /></label>
      <div className="dp-field dp-field--wide"><PanditImageGallery title="Clinic Images" galleryKey="clinicImages" mediaPrefix="physio-clinic" items={physio.clinicImages || []} onApplyMedia={onApplyMedia} onChange={(value) => update("clinicImages", value)} /></div>
      <MultiSelectField label="Working Days" value={physio.workingDays} options={physiotherapistChoices.weekdays} onChange={(value) => update("workingDays", value)} />
      <div className="dp-field dp-field--wide"><RepeaterField title="Working Hours" items={physio.workingHours || []} fields={[{ key: "day", label: "Day", type: "select", options: physiotherapistChoices.weekdays }, { key: "opensAt", label: "Opens at", type: "time" }, { key: "closesAt", label: "Closes at", type: "time" }]} onChange={(value) => update("workingHours", value)} addLabel="Add hours" /></div>
      <label className="dp-field dp-toggle-field"><input type="checkbox" checked={Boolean(physio.homeVisitAvailable)} onChange={(event) => update("homeVisitAvailable", event.target.checked)} /><span>Home Visit Available</span></label>
    </div></section>
    <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Qualifications" /><div><h3>Qualifications</h3><p>Add your education, special certifications, and certificates.</p></div></header><div className="dp-fields">
      <SelectField label="Degree" value={physio.degree} options={physiotherapistChoices.degrees} onChange={(value) => update("degree", value)} />
      <label className="dp-field"><span>University</span><input value={physio.university || ""} onChange={(event) => update("university", event.target.value)} /></label>
      <label className="dp-field"><span>Graduation Year</span><input type="number" min="1950" max={new Date().getFullYear() + 10} value={physio.graduationYear ?? ""} onChange={(event) => update("graduationYear", event.target.value)} /></label>
      <div className="dp-field dp-field--wide"><StringRepeater label="Special Certifications" values={physio.specialCertifications || []} onChange={(value) => update("specialCertifications", value)} placeholder="e.g. Sports Physiotherapy" /></div>
      <div className="dp-field dp-field--wide"><ArchitectCertificateRepeater items={physio.certificates || []} onChange={(value) => update("certificates", value)} onUpload={onUploadCertificate} /></div>
    </div></section>
    <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Appointment" /><div><h3>Appointment</h3><p>Set appointment options, online booking, and consultation fee.</p></div></header><div className="dp-fields">
      <MultiSelectField label="Appointment Type" value={physio.appointmentTypes} options={physiotherapistChoices.appointmentTypes} onChange={(value) => update("appointmentTypes", value)} />
      <label className="dp-field"><span>Booking Link</span><input type="url" value={physio.bookingLink || ""} onChange={(event) => update("bookingLink", event.target.value)} placeholder="https://example.com/booking" /></label>
      <label className="dp-field"><span>WhatsApp</span><PhoneNumberInput value={physio.whatsAppPhone} countryCode={physio.whatsAppPhoneCountryCode || "+91"} onValueChange={(value) => update("whatsAppPhone", value)} onCountryCodeChange={(value) => update("whatsAppPhoneCountryCode", value)} /></label>
      <label className="dp-field"><span>Consultation Fee (₹)</span><input type="number" min="0" value={physio.consultationFee ?? ""} onChange={(event) => update("consultationFee", event.target.value)} /></label>
    </div></section>
  </div> : null;
}

const licAgentChoices = {
  designations: ["LIC Agent", "Development Officer", "Insurance Advisor", "Senior Insurance Advisor", "Other"],
  planCategories: ["Endowment", "Term Insurance", "Whole Life", "Money Back", "Pension", "Child Plan", "Health", "Other"],
  premiumFrequencies: ["Monthly", "Quarterly", "Half-yearly", "Yearly", "Single Premium"],
  serviceTypes: ["New Policy", "Renewal", "Claims", "Policy Review", "Other"],
  weekdays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
};

function LICPlansRepeater({ items = [], onChange, onApplyMedia }) {
  const update = (index, key, value) => onChange(items.map((item, itemIndex) => itemIndex === index ? { ...item, [key]: value } : item));
  return <section className="dp-lawyer-repeater"><header><h4>Insurance Plans</h4><button type="button" className="dp-small-button" onClick={() => onChange([...items, { name: "", category: "", description: "", minimumPremium: "", premiumFrequency: "", benefits: [], image: "" }])}>＋ Add plan</button></header>{items.length ? items.map((item, index) => <article className="dp-lawyer-repeater__item" key={item._id || index}><div className="dp-fields">
    <label className="dp-field"><span>Plan Name</span><input value={item.name || ""} onChange={(event) => update(index, "name", event.target.value)} /></label>
    <SelectField label="Plan Category" value={item.category} options={licAgentChoices.planCategories} onChange={(value) => update(index, "category", value)} />
    <label className="dp-field dp-field--wide"><span>Plan Description</span><textarea rows={3} value={item.description || ""} onChange={(event) => update(index, "description", event.target.value)} /></label>
    <label className="dp-field"><span>Minimum Premium (₹)</span><input type="number" min="0" value={item.minimumPremium ?? ""} onChange={(event) => update(index, "minimumPremium", event.target.value)} /></label>
    <SelectField label="Premium Frequency" value={item.premiumFrequency} options={licAgentChoices.premiumFrequencies} onChange={(value) => update(index, "premiumFrequency", value)} />
    <div className="dp-field dp-field--wide"><StringRepeater label="Plan Benefits" values={item.benefits || []} onChange={(value) => update(index, "benefits", value)} placeholder="e.g. Life cover, maturity benefit" /></div>
    <div className="dp-field"><span>Plan Image</span><MediaPicker value={item.image} category="gallery" compact label="Choose plan image" onApply={(selection) => onApplyMedia(`lic-plan:${index}`, selection)} supportingText="Upload or choose an image for this plan." /></div>
  </div><button type="button" className="dp-text-button" onClick={() => onChange(items.filter((_, itemIndex) => itemIndex !== index))}>Remove plan</button></article>) : <p className="dp-empty">Add insurance plans you can help clients explore.</p>}</section>;
}

function LICServicesRepeater({ items = [], onChange }) {
  const update = (index, key, value) => onChange(items.map((item, itemIndex) => itemIndex === index ? { ...item, [key]: value } : item));
  return <section className="dp-lawyer-repeater"><header><h4>Services</h4><button type="button" className="dp-small-button" onClick={() => onChange([...items, { name: "", description: "", types: [], onlineAssistance: false, homeVisit: false }])}>＋ Add service</button></header>{items.length ? items.map((item, index) => <article className="dp-lawyer-repeater__item" key={item._id || index}><div className="dp-fields">
    <label className="dp-field"><span>Service Name</span><input value={item.name || ""} onChange={(event) => update(index, "name", event.target.value)} /></label>
    <label className="dp-field dp-field--wide"><span>Description</span><textarea rows={3} value={item.description || ""} onChange={(event) => update(index, "description", event.target.value)} /></label>
    <MultiSelectField label="Service Type" value={item.types} options={licAgentChoices.serviceTypes} onChange={(value) => update(index, "types", value)} />
    <label className="dp-field dp-toggle-field"><input type="checkbox" checked={Boolean(item.onlineAssistance)} onChange={(event) => update(index, "onlineAssistance", event.target.checked)} /><span>Online Assistance</span></label>
    <label className="dp-field dp-toggle-field"><input type="checkbox" checked={Boolean(item.homeVisit)} onChange={(event) => update(index, "homeVisit", event.target.checked)} /><span>Home Visit</span></label>
  </div><button type="button" className="dp-text-button" onClick={() => onChange(items.filter((_, itemIndex) => itemIndex !== index))}>Remove service</button></article>) : <p className="dp-empty">Add support services you offer.</p>}</section>;
}

function LICAchievementsRepeater({ items = [], onChange, onApplyMedia }) {
  const update = (index, key, value) => onChange(items.map((item, itemIndex) => itemIndex === index ? { ...item, [key]: value } : item));
  return <section className="dp-lawyer-repeater"><header><h4>Achievements</h4><button type="button" className="dp-small-button" onClick={() => onChange([...items, { title: "", description: "", year: "", image: "" }])}>＋ Add achievement</button></header>{items.length ? items.map((item, index) => <article className="dp-lawyer-repeater__item" key={item._id || index}><div className="dp-fields">
    <label className="dp-field"><span>Achievement Title</span><input value={item.title || ""} onChange={(event) => update(index, "title", event.target.value)} /></label>
    <label className="dp-field"><span>Achievement Year</span><input type="number" min="1950" max={new Date().getFullYear() + 1} value={item.year ?? ""} onChange={(event) => update(index, "year", event.target.value)} /></label>
    <label className="dp-field dp-field--wide"><span>Description</span><textarea rows={3} value={item.description || ""} onChange={(event) => update(index, "description", event.target.value)} /></label>
    <div className="dp-field"><span>Achievement Image</span><MediaPicker value={item.image} category="gallery" compact label="Choose achievement image" onApply={(selection) => onApplyMedia(`lic-achievement:${index}`, selection)} supportingText="Upload or choose an achievement image." /></div>
  </div><button type="button" className="dp-text-button" onClick={() => onChange(items.filter((_, itemIndex) => itemIndex !== index))}>Remove achievement</button></article>) : <p className="dp-empty">Add professional awards or achievements.</p>}</section>;
}

function LICAgentProfileSections({ profile, onLICAgentChange, onApplyMedia, onUploadRichTextImage }) {
  const agent = profile.licAgentProfile || {};
  const update = (key, value) => onLICAgentChange({ ...agent, [key]: value });
  return profile.professionCategory === "lic-agent" ? <div className="dp-lawyer-sections dp-photographer-sections">
    <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Agent Details" /><div><h3>Agent Details</h3><p>Introduce yourself, your LIC experience, and your branch.</p></div></header><div className="dp-fields">
      <label className="dp-field"><span>Agent Name</span><input value={agent.agentName || ""} onChange={(event) => update("agentName", event.target.value)} /></label>
      <SelectField label="Designation" value={agent.designation} options={licAgentChoices.designations} onChange={(value) => update("designation", value)} />
      <label className="dp-field"><span>Agent Code</span><input value={agent.agentCode || ""} onChange={(event) => update("agentCode", event.target.value)} /></label>
      <label className="dp-field"><span>Experience (years)</span><input type="number" min="0" max="100" value={agent.experience ?? ""} onChange={(event) => update("experience", event.target.value)} /></label>
      <label className="dp-field"><span>Branch Name</span><input value={agent.branchName || ""} onChange={(event) => update("branchName", event.target.value)} /></label>
      <div className="dp-field"><span>Profile Photo</span><MediaPicker value={agent.profilePhoto} category="profile" compact label="Choose profile photo" onApply={(selection) => onApplyMedia("lic-profile", selection)} supportingText="Upload or choose your agent profile photo." /></div>
      <div className="dp-field dp-field--wide dp-pandit-rich-text"><Suspense fallback={<Loader variant="inline" label="Loading rich text editor" />}><RichTextEditor name="lic-agent-about" label="About" value={agent.about || ""} onChange={(value) => update("about", value)} onUploadImage={onUploadRichTextImage} height={220} /></Suspense></div>
    </div></section>
    <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Insurance Plans" /><div><h3>Insurance Plans</h3><p>Share plans you advise on, premium frequencies, and key benefits.</p></div></header><LICPlansRepeater items={agent.plans || []} onChange={(value) => update("plans", value)} onApplyMedia={onApplyMedia} /></section>
    <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Services" /><div><h3>Services</h3><p>Describe policy assistance and how clients can reach you.</p></div></header><LICServicesRepeater items={agent.services || []} onChange={(value) => update("services", value)} /></section>
    <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Achievements" /><div><h3>Achievements</h3><p>Highlight qualifications, awards, and professional milestones.</p></div></header><LICAchievementsRepeater items={agent.achievements || []} onChange={(value) => update("achievements", value)} onApplyMedia={onApplyMedia} /></section>
    <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Contact & Appointment" /><div><h3>Contact &amp; Appointment</h3><p>Set your office location, WhatsApp, and working days.</p></div></header><div className="dp-fields">
      <label className="dp-field dp-field--wide"><span>Office Address</span><textarea rows={3} value={agent.officeAddress || ""} onChange={(event) => update("officeAddress", event.target.value)} /></label>
      <label className="dp-field"><span>WhatsApp</span><PhoneNumberInput value={agent.whatsAppPhone} countryCode={agent.whatsAppPhoneCountryCode || "+91"} onValueChange={(value) => update("whatsAppPhone", value)} onCountryCodeChange={(value) => update("whatsAppPhoneCountryCode", value)} /></label>
      <label className="dp-field"><span>Appointment Link</span><input type="url" value={agent.appointmentLink || ""} onChange={(event) => update("appointmentLink", event.target.value)} placeholder="https://example.com/booking" /></label>
      <MultiSelectField label="Working Days" value={agent.workingDays} options={licAgentChoices.weekdays} onChange={(value) => update("workingDays", value)} />
    </div></section>
  </div> : null;
}

const dentistChoices = {
  designations: ["Dentist", "Dental Surgeon", "Orthodontist", "Endodontist", "Oral Surgeon", "Other"],
  specializations: ["Orthodontics", "Implantology", "Cosmetic Dentistry", "Endodontics", "Pediatric Dentistry", "Oral Surgery", "Other"],
  treatmentCategories: ["Cosmetic Dentistry", "Orthodontics", "Implantology", "Restorative", "Preventive", "Other"],
  degrees: ["BDS", "MDS", "BDS, MDS", "Other"],
  appointmentTypes: ["Online", "Clinic", "Emergency Appointment"],
  weekdays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
};

function DentalTreatmentsRepeater({ items = [], onChange, onApplyMedia }) {
  const update = (index, key, value) => onChange(items.map((item, itemIndex) => itemIndex === index ? { ...item, [key]: value } : item));
  return <section className="dp-lawyer-repeater"><header><h4>Dental Treatments</h4><button type="button" className="dp-small-button" onClick={() => onChange([...items, { name: "", description: "", category: "", fee: "", duration: "", image: "" }])}>＋ Add treatment</button></header>{items.length ? items.map((item, index) => <article className="dp-lawyer-repeater__item" key={item._id || index}><div className="dp-fields">
    <label className="dp-field"><span>Treatment Name</span><input value={item.name || ""} onChange={(event) => update(index, "name", event.target.value)} /></label>
    <SelectField label="Treatment Category" value={item.category} options={dentistChoices.treatmentCategories} onChange={(value) => update(index, "category", value)} />
    <label className="dp-field dp-field--wide"><span>Description</span><textarea rows={3} value={item.description || ""} onChange={(event) => update(index, "description", event.target.value)} /></label>
    <label className="dp-field"><span>Treatment Fee (₹)</span><input type="number" min="0" value={item.fee ?? ""} onChange={(event) => update(index, "fee", event.target.value)} /></label>
    <label className="dp-field"><span>Duration (minutes)</span><input type="number" min="0" value={item.duration ?? ""} onChange={(event) => update(index, "duration", event.target.value)} /></label>
    <div className="dp-field"><span>Treatment Image</span><MediaPicker value={item.image} category="gallery" compact label="Choose treatment image" onApply={(selection) => onApplyMedia(`dentist-treatment:${index}`, selection)} supportingText="Upload or choose a treatment image." /></div>
  </div><button type="button" className="dp-text-button" onClick={() => onChange(items.filter((_, itemIndex) => itemIndex !== index))}>Remove treatment</button></article>) : <p className="dp-empty">Add the dental treatments you provide.</p>}</section>;
}

function DentistProfileSections({ profile, onDentistChange, onApplyMedia, onUploadCertificate, onUploadRichTextImage }) {
  const dentist = profile.dentistProfile || {};
  const update = (key, value) => onDentistChange({ ...dentist, [key]: value });
  return profile.professionCategory === "dentist" ? <div className="dp-lawyer-sections dp-photographer-sections">
    <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Dentist Details" /><div><h3>Dentist Details</h3><p>Introduce yourself, your dental specialties, and registration.</p></div></header><div className="dp-fields">
      <label className="dp-field"><span>Doctor Name</span><input value={dentist.doctorName || ""} onChange={(event) => update("doctorName", event.target.value)} /></label>
      <SelectField label="Designation" value={dentist.designation} options={dentistChoices.designations} onChange={(value) => update("designation", value)} />
      <MultiSelectField label="Specialization" value={dentist.specializations} options={dentistChoices.specializations} onChange={(value) => update("specializations", value)} />
      <label className="dp-field"><span>Experience (years)</span><input type="number" min="0" max="100" value={dentist.experience ?? ""} onChange={(event) => update("experience", event.target.value)} /></label>
      <label className="dp-field"><span>Registration Number</span><input value={dentist.registrationNumber || ""} onChange={(event) => update("registrationNumber", event.target.value)} /></label>
      <div className="dp-field"><span>Profile Photo</span><MediaPicker value={dentist.profilePhoto} category="profile" compact label="Choose profile photo" onApply={(selection) => onApplyMedia("dentist-profile", selection)} supportingText="Upload or choose your dentist profile photo." /></div>
      <div className="dp-field dp-field--wide dp-pandit-rich-text"><Suspense fallback={<Loader variant="inline" label="Loading rich text editor" />}><RichTextEditor name="dentist-about" label="About" value={dentist.about || ""} onChange={(value) => update("about", value)} onUploadImage={onUploadRichTextImage} height={220} /></Suspense></div>
    </div></section>
    <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Dental Treatments" /><div><h3>Dental Treatments</h3><p>Describe dental services, pricing, duration, and treatment images.</p></div></header><DentalTreatmentsRepeater items={dentist.treatments || []} onChange={(value) => update("treatments", value)} onApplyMedia={onApplyMedia} /></section>
    <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Clinic Details" /><div><h3>Clinic Details</h3><p>Share clinic location, images, working hours, and emergency availability.</p></div></header><div className="dp-fields">
      <label className="dp-field"><span>Clinic Name</span><input value={dentist.clinicName || ""} onChange={(event) => update("clinicName", event.target.value)} /></label>
      <label className="dp-field dp-field--wide"><span>Address</span><textarea rows={3} value={dentist.address || ""} onChange={(event) => update("address", event.target.value)} /></label>
      <div className="dp-field dp-field--wide"><PanditImageGallery title="Clinic Images" galleryKey="clinicImages" mediaPrefix="dentist-clinic" items={dentist.clinicImages || []} onApplyMedia={onApplyMedia} onChange={(value) => update("clinicImages", value)} /></div>
      <MultiSelectField label="Working Days" value={dentist.workingDays} options={dentistChoices.weekdays} onChange={(value) => update("workingDays", value)} />
      <div className="dp-field dp-field--wide"><RepeaterField title="Working Hours" items={dentist.workingHours || []} fields={[{ key: "day", label: "Day", type: "select", options: dentistChoices.weekdays }, { key: "opensAt", label: "Opens at", type: "time" }, { key: "closesAt", label: "Closes at", type: "time" }]} onChange={(value) => update("workingHours", value)} addLabel="Add hours" /></div>
      <label className="dp-field dp-toggle-field"><input type="checkbox" checked={Boolean(dentist.emergencyAvailable)} onChange={(event) => update("emergencyAvailable", event.target.checked)} /><span>Emergency Available</span></label>
    </div></section>
    <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Qualifications" /><div><h3>Qualifications</h3><p>Add dental qualifications, university, and registration credentials.</p></div></header><div className="dp-fields">
      <SelectField label="Degree" value={dentist.degree} options={dentistChoices.degrees} onChange={(value) => update("degree", value)} />
      <div className="dp-field dp-field--wide"><StringRepeater label="Additional Qualifications" values={dentist.additionalQualifications || []} onChange={(value) => update("additionalQualifications", value)} placeholder="e.g. MDS in Orthodontics" /></div>
      <label className="dp-field"><span>University</span><input value={dentist.university || ""} onChange={(event) => update("university", event.target.value)} /></label>
      <label className="dp-field"><span>Graduation Year</span><input type="number" min="1950" max={new Date().getFullYear() + 10} value={dentist.graduationYear ?? ""} onChange={(event) => update("graduationYear", event.target.value)} /></label>
      <label className="dp-field"><span>Registration Council</span><input value={dentist.registrationCouncil || ""} onChange={(event) => update("registrationCouncil", event.target.value)} /></label>
      <div className="dp-field dp-field--wide"><ArchitectCertificateRepeater items={dentist.certificates || []} onChange={(value) => update("certificates", value)} onUpload={onUploadCertificate} /></div>
    </div></section>
    <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Appointment" /><div><h3>Appointment</h3><p>Choose appointment options, booking link, and consultation charges.</p></div></header><div className="dp-fields">
      <MultiSelectField label="Appointment Type" value={dentist.appointmentTypes} options={dentistChoices.appointmentTypes} onChange={(value) => update("appointmentTypes", value)} />
      <label className="dp-field"><span>Booking Link</span><input type="url" value={dentist.bookingLink || ""} onChange={(event) => update("bookingLink", event.target.value)} placeholder="https://example.com/booking" /></label>
      <label className="dp-field"><span>Consultation Fee (₹)</span><input type="number" min="0" value={dentist.consultationFee ?? ""} onChange={(event) => update("consultationFee", event.target.value)} /></label>
      <label className="dp-field"><span>WhatsApp</span><PhoneNumberInput value={dentist.whatsAppPhone} countryCode={dentist.whatsAppPhoneCountryCode || "+91"} onValueChange={(value) => update("whatsAppPhone", value)} onCountryCodeChange={(value) => update("whatsAppPhoneCountryCode", value)} /></label>
    </div></section>
  </div> : null;
}

const engineerChoices = {
  engineeringFields: ["Civil Engineer", "Mechanical Engineer", "Electrical Engineer", "Electronics Engineer", "Software Engineer", "Chemical Engineer", "Environmental Engineer", "Other"],
  specializations: ["Structural", "Construction", "Transportation", "Geotechnical", "Environmental", "Electrical", "Mechanical", "Other"],
  technicalSkills: ["AutoCAD", "Revit", "STAAD.Pro", "ETABS", "MATLAB", "Project Management", "Other"],
  industryExpertise: ["Infrastructure", "Residential", "Commercial", "Manufacturing", "Energy", "Telecommunications", "Other"],
  serviceCategories: ["Civil Engineering", "Structural Design", "Project Management", "Consulting", "Other"],
  pricingUnits: ["Per Project", "Per Sq. Ft.", "Hourly", "Daily", "Custom"],
  projectTypes: ["Residential", "Commercial", "Infrastructure", "Industrial", "Institutional", "Other"],
  degrees: ["B.Tech", "B.E.", "M.Tech", "M.E.", "B.Sc. Engineering", "Other"],
  languages: ["Hindi", "English", "Punjabi", "Bengali", "Gujarati", "Marathi", "Tamil", "Telugu", "Kannada", "Other"],
};

function EngineerServicesRepeater({ items = [], onChange, onApplyMedia }) {
  const update = (index, key, value) => onChange(items.map((item, itemIndex) => itemIndex === index ? { ...item, [key]: value } : item));
  return <section className="dp-lawyer-repeater"><header><h4>Services</h4><button type="button" className="dp-small-button" onClick={() => onChange([...items, { name: "", description: "", category: "", startingPrice: "", pricingUnit: "", image: "" }])}>＋ Add service</button></header>{items.length ? items.map((item, index) => <article className="dp-lawyer-repeater__item" key={item._id || index}><div className="dp-fields">
    <label className="dp-field"><span>Service Name</span><input value={item.name || ""} onChange={(event) => update(index, "name", event.target.value)} /></label>
    <SelectField label="Service Category" value={item.category} options={engineerChoices.serviceCategories} onChange={(value) => update(index, "category", value)} />
    <label className="dp-field dp-field--wide"><span>Description</span><textarea rows={3} value={item.description || ""} onChange={(event) => update(index, "description", event.target.value)} /></label>
    <label className="dp-field"><span>Starting Price (₹)</span><input type="number" min="0" value={item.startingPrice ?? ""} onChange={(event) => update(index, "startingPrice", event.target.value)} /></label>
    <SelectField label="Pricing Unit" value={item.pricingUnit} options={engineerChoices.pricingUnits} onChange={(value) => update(index, "pricingUnit", value)} />
    <div className="dp-field"><span>Service Image</span><MediaPicker value={item.image} category="gallery" compact label="Choose service image" onApply={(selection) => onApplyMedia(`engineer-service:${index}`, selection)} supportingText="Upload or choose a service image." /></div>
  </div><button type="button" className="dp-text-button" onClick={() => onChange(items.filter((_, itemIndex) => itemIndex !== index))}>Remove service</button></article>) : <p className="dp-empty">Add the engineering services you provide.</p>}</section>;
}

function EngineerProjectsRepeater({ items = [], onChange, onApplyMedia, onUploadRichTextImage }) {
  const update = (index, key, value) => onChange(items.map((item, itemIndex) => itemIndex === index ? { ...item, [key]: value } : item));
  return <section className="dp-lawyer-repeater"><header><h4>Projects</h4><button type="button" className="dp-small-button" onClick={() => onChange([...items, { name: "", type: "", location: "", budget: "", description: "", images: [], completionDate: "" }])}>＋ Add project</button></header>{items.length ? items.map((item, index) => <article className="dp-lawyer-repeater__item" key={item._id || index}><div className="dp-fields">
    <label className="dp-field"><span>Project Name</span><input value={item.name || ""} onChange={(event) => update(index, "name", event.target.value)} /></label>
    <SelectField label="Project Type" value={item.type} options={engineerChoices.projectTypes} onChange={(value) => update(index, "type", value)} />
    <label className="dp-field dp-field--wide"><span>Location / Address</span><textarea rows={2} value={item.location || ""} onChange={(event) => update(index, "location", event.target.value)} /></label>
    <label className="dp-field"><span>Project Budget (₹)</span><input type="number" min="0" value={item.budget ?? ""} onChange={(event) => update(index, "budget", event.target.value)} /></label>
    <label className="dp-field"><span>Completion Date</span><input type="date" value={item.completionDate || ""} onChange={(event) => update(index, "completionDate", event.target.value)} /></label>
    <div className="dp-field dp-field--wide dp-pandit-rich-text"><Suspense fallback={<Loader variant="inline" label="Loading rich text editor" />}><RichTextEditor name={`engineer-project-${index}`} label="Project Description" value={item.description || ""} onChange={(value) => update(index, "description", value)} onUploadImage={onUploadRichTextImage} height={180} /></Suspense></div>
    <div className="dp-field dp-field--wide"><PanditImageGallery title="Project Images" galleryKey={String(index)} mediaPrefix="engineer-project" items={item.images || []} onApplyMedia={onApplyMedia} onChange={(value) => update(index, "images", value)} /></div>
  </div><button type="button" className="dp-text-button" onClick={() => onChange(items.filter((_, itemIndex) => itemIndex !== index))}>Remove project</button></article>) : <p className="dp-empty">Add engineering projects to your portfolio.</p>}</section>;
}

function EngineerProfileSections({ profile, onEngineerChange, onApplyMedia, onUploadRichTextImage }) {
  const engineer = profile.engineerProfile || {};
  const update = (key, value) => onEngineerChange({ ...engineer, [key]: value });
  return profile.professionCategory === "engineer" ? <div className="dp-lawyer-sections dp-photographer-sections">
    <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Professional Details" /><div><h3>Professional Details</h3><p>Introduce your engineering field, experience, and company.</p></div></header><div className="dp-fields">
      <label className="dp-field"><span>Full Name</span><input value={engineer.fullName || ""} onChange={(event) => update("fullName", event.target.value)} /></label>
      <SelectField label="Engineering Field" value={engineer.engineeringField} options={engineerChoices.engineeringFields} onChange={(value) => update("engineeringField", value)} />
      <label className="dp-field"><span>Designation</span><input value={engineer.designation || ""} onChange={(event) => update("designation", event.target.value)} /></label>
      <label className="dp-field"><span>Experience (years)</span><input type="number" min="0" max="100" value={engineer.experience ?? ""} onChange={(event) => update("experience", event.target.value)} /></label>
      <label className="dp-field"><span>Company Name</span><input value={engineer.companyName || ""} onChange={(event) => update("companyName", event.target.value)} /></label>
      <div className="dp-field"><span>Profile Photo</span><MediaPicker value={engineer.profilePhoto} category="profile" compact label="Choose profile photo" onApply={(selection) => onApplyMedia("engineer-profile", selection)} supportingText="Upload or choose your profile photo." /></div>
      <div className="dp-field dp-field--wide dp-pandit-rich-text"><Suspense fallback={<Loader variant="inline" label="Loading rich text editor" />}><RichTextEditor name="engineer-about" label="About" value={engineer.about || ""} onChange={(value) => update("about", value)} onUploadImage={onUploadRichTextImage} height={220} /></Suspense></div>
    </div></section>
    <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Engineering Expertise" /><div><h3>Engineering Expertise</h3><p>Highlight your specializations, technical skills, and industries.</p></div></header><div className="dp-fields">
      <MultiSelectField label="Specialization" value={engineer.specializations} options={engineerChoices.specializations} onChange={(value) => update("specializations", value)} />
      <MultiSelectField label="Technical Skills" value={engineer.technicalSkills} options={engineerChoices.technicalSkills} onChange={(value) => update("technicalSkills", value)} />
      <MultiSelectField label="Industry Expertise" value={engineer.industryExpertise} options={engineerChoices.industryExpertise} onChange={(value) => update("industryExpertise", value)} />
      <div className="dp-field dp-field--wide"><StringRepeater label="Software Tools" values={engineer.softwareTools || []} onChange={(value) => update("softwareTools", value)} placeholder="e.g. AutoCAD" /></div>
      <MultiSelectField label="Languages" value={engineer.languages} options={engineerChoices.languages} onChange={(value) => update("languages", value)} />
    </div></section>
    <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Services" /><div><h3>Services</h3><p>List your engineering services, pricing, and sample work.</p></div></header><EngineerServicesRepeater items={engineer.services || []} onChange={(value) => update("services", value)} onApplyMedia={onApplyMedia} /></section>
    <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Projects" /><div><h3>Projects</h3><p>Show project type, location, budget, images, and completion date.</p></div></header><EngineerProjectsRepeater items={engineer.projects || []} onChange={(value) => update("projects", value)} onApplyMedia={onApplyMedia} onUploadRichTextImage={onUploadRichTextImage} /></section>
    <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Qualifications" /><div><h3>Qualifications</h3><p>Add your engineering education and certifications.</p></div></header><div className="dp-fields">
      <SelectField label="Degree" value={engineer.degree} options={engineerChoices.degrees} onChange={(value) => update("degree", value)} />
      <label className="dp-field"><span>Branch</span><input value={engineer.branch || ""} onChange={(event) => update("branch", event.target.value)} /></label>
      <label className="dp-field"><span>University</span><input value={engineer.university || ""} onChange={(event) => update("university", event.target.value)} /></label>
      <label className="dp-field"><span>Passing Year</span><input type="number" min="1950" max={new Date().getFullYear() + 10} value={engineer.passingYear ?? ""} onChange={(event) => update("passingYear", event.target.value)} /></label>
      <div className="dp-field dp-field--wide"><StringRepeater label="Certifications" values={engineer.certifications || []} onChange={(value) => update("certifications", value)} placeholder="e.g. AutoCAD Certified" /></div>
    </div></section>
  </div> : null;
}

const financialAdvisorChoices = {
  serviceCategories: ["Financial Planning", "Retirement Planning", "Tax Planning", "Investment Planning", "Wealth Management", "Other"],
  serviceTypes: ["Online", "Offline"],
  expertise: ["Mutual Funds", "Retirement", "Tax Planning", "Insurance", "Estate Planning", "Wealth Management", "Other"],
  clientCategories: ["Individuals", "Families", "Business Owners", "Retirees", "Other"],
  riskProfiles: ["Low", "Moderate", "High"],
  advisoryTypes: ["Fee Based", "Commission Based", "Fee Only", "Other"],
  languages: ["English", "Hindi", "Punjabi", "Bengali", "Gujarati", "Marathi", "Tamil", "Telugu", "Other"],
};

function FinancialServicesRepeater({ items = [], onChange, onApplyMedia }) {
  const update = (index, key, value) => onChange(items.map((item, itemIndex) => itemIndex === index ? { ...item, [key]: value } : item));
  return <section className="dp-lawyer-repeater"><header><h4>Financial Services</h4><button type="button" className="dp-small-button" onClick={() => onChange([...items, { name: "", description: "", categories: [], consultationFee: "", serviceTypes: [], image: "" }])}>＋ Add service</button></header>{items.length ? items.map((item, index) => <article className="dp-lawyer-repeater__item" key={item._id || index}><div className="dp-fields">
    <label className="dp-field"><span>Service Name</span><input value={item.name || ""} onChange={(event) => update(index, "name", event.target.value)} /></label>
    <label className="dp-field"><span>Consultation Fee (₹)</span><input type="number" min="0" value={item.consultationFee ?? ""} onChange={(event) => update(index, "consultationFee", event.target.value)} /></label>
    <label className="dp-field dp-field--wide"><span>Description</span><textarea rows={3} value={item.description || ""} onChange={(event) => update(index, "description", event.target.value)} /></label>
    <MultiSelectField label="Service Category" value={item.categories} options={financialAdvisorChoices.serviceCategories} onChange={(value) => update(index, "categories", value)} />
    <MultiSelectField label="Service Type" value={item.serviceTypes} options={financialAdvisorChoices.serviceTypes} onChange={(value) => update(index, "serviceTypes", value)} />
    <div className="dp-field"><span>Service Image</span><MediaPicker value={item.image} category="gallery" compact label="Choose service image" onApply={(selection) => onApplyMedia(`financial-service:${index}`, selection)} supportingText="Upload or choose a service image." /></div>
  </div><button type="button" className="dp-text-button" onClick={() => onChange(items.filter((_, itemIndex) => itemIndex !== index))}>Remove service</button></article>) : <p className="dp-empty">Add the financial services you provide.</p>}</section>;
}

function FinancialInsightsRepeater({ items = [], onChange, onApplyMedia, onUploadRichTextImage }) {
  const update = (index, key, value) => onChange(items.map((item, itemIndex) => itemIndex === index ? { ...item, [key]: value } : item));
  return <section className="dp-lawyer-repeater"><header><h4>Insights &amp; Resources</h4><button type="button" className="dp-small-button" onClick={() => onChange([...items, { title: "", description: "", image: "", link: "", publicationDate: "" }])}>＋ Add article</button></header>{items.length ? items.map((item, index) => <article className="dp-lawyer-repeater__item" key={item._id || index}><div className="dp-fields">
    <label className="dp-field dp-field--wide"><span>Article Title</span><input value={item.title || ""} onChange={(event) => update(index, "title", event.target.value)} /></label>
    <div className="dp-field dp-field--wide dp-pandit-rich-text"><Suspense fallback={<Loader variant="inline" label="Loading rich text editor" />}><RichTextEditor name={`financial-insight-${index}`} label="Article Description" value={item.description || ""} onChange={(value) => update(index, "description", value)} onUploadImage={onUploadRichTextImage} height={180} /></Suspense></div>
    <div className="dp-field"><span>Article Image</span><MediaPicker value={item.image} category="gallery" compact label="Choose article image" onApply={(selection) => onApplyMedia(`financial-insight:${index}`, selection)} supportingText="Upload or choose an article image." /></div>
    <label className="dp-field"><span>Article Link</span><input type="url" value={item.link || ""} onChange={(event) => update(index, "link", event.target.value)} placeholder="https://example.com/article" /></label>
    <label className="dp-field"><span>Publication Date</span><input type="date" value={item.publicationDate || ""} onChange={(event) => update(index, "publicationDate", event.target.value)} /></label>
  </div><button type="button" className="dp-text-button" onClick={() => onChange(items.filter((_, itemIndex) => itemIndex !== index))}>Remove article</button></article>) : <p className="dp-empty">Add financial guides and resources for your clients.</p>}</section>;
}

function FinancialAdvisorProfileSections({ profile, onFinancialAdvisorChange, onApplyMedia, onUploadCertificate, onUploadRichTextImage }) {
  const advisor = profile.financialAdvisorProfile || {};
  const update = (key, value) => onFinancialAdvisorChange({ ...advisor, [key]: value });
  return profile.professionCategory === "financial-advisor" ? <div className="dp-lawyer-sections dp-photographer-sections">
    <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Advisor Details" /><div><h3>Advisor Details</h3><p>Introduce yourself, your advisory firm, and your experience.</p></div></header><div className="dp-fields">
      <label className="dp-field"><span>Full Name</span><input value={advisor.fullName || ""} onChange={(event) => update("fullName", event.target.value)} /></label>
      <label className="dp-field"><span>Designation</span><input value={advisor.designation || ""} onChange={(event) => update("designation", event.target.value)} /></label>
      <label className="dp-field"><span>Experience (years)</span><input type="number" min="0" max="100" value={advisor.experience ?? ""} onChange={(event) => update("experience", event.target.value)} /></label>
      <label className="dp-field"><span>Firm Name</span><input value={advisor.firmName || ""} onChange={(event) => update("firmName", event.target.value)} /></label>
      <div className="dp-field"><span>Profile Photo</span><MediaPicker value={advisor.profilePhoto} category="profile" compact label="Choose profile photo" onApply={(selection) => onApplyMedia("financial-profile", selection)} supportingText="Upload or choose your profile photo." /></div>
      <div className="dp-field dp-field--wide dp-pandit-rich-text"><Suspense fallback={<Loader variant="inline" label="Loading rich text editor" />}><RichTextEditor name="financial-advisor-about" label="About" value={advisor.about || ""} onChange={(value) => update("about", value)} onUploadImage={onUploadRichTextImage} height={220} /></Suspense></div>
    </div></section>
    <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Financial Services" /><div><h3>Financial Services</h3><p>Describe your services, fees, client options, and images.</p></div></header><FinancialServicesRepeater items={advisor.services || []} onChange={(value) => update("services", value)} onApplyMedia={onApplyMedia} /></section>
    <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Investment Expertise" /><div><h3>Investment Expertise</h3><p>Choose the financial areas and client profiles you advise.</p></div></header><div className="dp-fields">
      <MultiSelectField label="Expertise" value={advisor.expertise} options={financialAdvisorChoices.expertise} onChange={(value) => update("expertise", value)} />
      <MultiSelectField label="Client Category" value={advisor.clientCategories} options={financialAdvisorChoices.clientCategories} onChange={(value) => update("clientCategories", value)} />
      <MultiSelectField label="Risk Profile" value={advisor.riskProfiles} options={financialAdvisorChoices.riskProfiles} onChange={(value) => update("riskProfiles", value)} />
      <SelectField label="Advisory Type" value={advisor.advisoryType} options={financialAdvisorChoices.advisoryTypes} onChange={(value) => update("advisoryType", value)} />
      <MultiSelectField label="Languages" value={advisor.languages} options={financialAdvisorChoices.languages} onChange={(value) => update("languages", value)} />
    </div></section>
    <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Qualifications & Certifications" /><div><h3>Qualifications &amp; Certifications</h3><p>List education, certification, and registration details.</p></div></header><div className="dp-fields">
      <div className="dp-field dp-field--wide"><StringRepeater label="Qualifications" values={advisor.qualifications || []} onChange={(value) => update("qualifications", value)} placeholder="e.g. MBA Finance" /></div>
      <label className="dp-field"><span>Certification Name</span><input value={advisor.certificationName || ""} onChange={(event) => update("certificationName", event.target.value)} /></label>
      <label className="dp-field"><span>Registration Number</span><input value={advisor.registrationNumber || ""} onChange={(event) => update("registrationNumber", event.target.value)} /></label>
      <label className="dp-field"><span>Issuing Authority</span><input value={advisor.issuingAuthority || ""} onChange={(event) => update("issuingAuthority", event.target.value)} /></label>
      <div className="dp-field dp-field--wide"><ArchitectCertificateRepeater items={advisor.certificates || []} onChange={(value) => update("certificates", value)} onUpload={onUploadCertificate} /></div>
    </div></section>
    <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Insights & Resources" /><div><h3>Insights &amp; Resources</h3><p>Publish useful financial planning articles and guides.</p></div></header><FinancialInsightsRepeater items={advisor.insights || []} onChange={(value) => update("insights", value)} onApplyMedia={onApplyMedia} onUploadRichTextImage={onUploadRichTextImage} /></section>
  </div> : null;
}

const insuranceAgentChoices = {
  designations: ["Insurance Agent", "Insurance Advisor", "Insurance Consultant", "Senior Insurance Advisor", "Other"],
  categories: ["Life", "Health", "Motor", "Travel", "Property", "Personal Accident", "Commercial", "Other"],
  frequencies: ["Monthly", "Quarterly", "Half-yearly", "Yearly", "One-time"],
  serviceCategories: ["New Policy", "Renewal", "Claims", "Policy Review", "Other"],
  weekdays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
};

function InsuranceAgentRepeater({ title, items = [], fields, onChange, addLabel, mediaTarget, onApplyMedia, onUploadRichTextImage }) {
  const update = (index, key, value) => onChange(items.map((item, itemIndex) => itemIndex === index ? { ...item, [key]: value } : item));
  return <section className="dp-lawyer-repeater"><header><h4>{title}</h4><button type="button" className="dp-small-button" onClick={() => onChange([...items, fields.initial])}>＋ {addLabel}</button></header>{items.length ? items.map((item, index) => <article className="dp-lawyer-repeater__item" key={item._id || index}><div className="dp-fields">{fields.inputs.map(([key, label, type, options]) => type === "select" ? <SelectField key={key} label={label} value={item[key]} options={options} onChange={(value) => update(index, key, value)} /> : type === "textarea" ? <label key={key} className="dp-field dp-field--wide"><span>{label}</span><textarea rows={3} value={item[key] || ""} onChange={(event) => update(index, key, event.target.value)} /></label> : type === "richText" ? <div key={key} className="dp-field dp-field--wide dp-pandit-rich-text"><Suspense fallback={<Loader variant="inline" label="Loading rich text editor" />}><RichTextEditor name={`${mediaTarget || title}-${key}-${index}`} label={label} value={item[key] || ""} onChange={(value) => update(index, key, value)} onUploadImage={onUploadRichTextImage} height={180} /></Suspense></div> : type === "boolean" ? <label key={key} className="dp-field dp-toggle-field"><input type="checkbox" checked={Boolean(item[key])} onChange={(event) => update(index, key, event.target.checked)} /><span>{label}</span></label> : <label key={key} className="dp-field"><span>{label}</span><input type={type || "text"} min={type === "number" ? "0" : undefined} value={item[key] ?? ""} onChange={(event) => update(index, key, event.target.value)} /></label>)}
    {mediaTarget && <div className="dp-field"><span>{fields.imageLabel || "Image"}</span><MediaPicker value={item[fields.imageKey || "image"]} category="gallery" compact label={`Choose ${fields.imageLabel?.toLowerCase() || "image"}`} onApply={(selection) => onApplyMedia(`${mediaTarget}:${index}`, selection)} supportingText="Upload or choose an image." /></div>}
    {fields.stringList && <div className="dp-field dp-field--wide"><StringRepeater label={fields.stringList.label} values={item[fields.stringList.key] || []} onChange={(value) => update(index, fields.stringList.key, value)} placeholder={fields.stringList.placeholder} /></div>}
    {fields.gallery && <div className="dp-field dp-field--wide"><span>{fields.gallery.label}</span><MediaPicker category="gallery" compact label="＋ Add project image" onApply={(selection) => onApplyMedia(`${mediaTarget}:${index}`, selection)} supportingText="Add one or more images to this project." />{item[fields.gallery.key]?.length > 0 && <div className="dp-gallery-grid">{item[fields.gallery.key].map((entry, imageIndex) => <article className="dp-gallery-item" key={entry._id || `${entry.image}-${imageIndex}`}><img src={apiAssetUrl(entry.image)} alt={entry.title || `Project image ${imageIndex + 1}`} loading="lazy" /><button type="button" onClick={() => update(index, fields.gallery.key, item[fields.gallery.key].filter((_, currentIndex) => currentIndex !== imageIndex))}>Remove image</button></article>)}</div>}</div>}
    {fields.multi && <MultiSelectField label={fields.multi.label} value={item[fields.multi.key]} options={fields.multi.options} onChange={(value) => update(index, fields.multi.key, value)} />}</div><button type="button" className="dp-text-button" onClick={() => onChange(items.filter((_, itemIndex) => itemIndex !== index))}>Remove {addLabel.toLowerCase()}</button></article>) : <p className="dp-empty">Add {addLabel.toLowerCase()} details here.</p>}</section>;
}

function InsuranceAgentProfileSections({ profile, onInsuranceAgentChange, onApplyMedia, onUploadRichTextImage }) {
  const agent = profile.insuranceAgentProfile || {};
  const update = (key, value) => onInsuranceAgentChange({ ...agent, [key]: value });
  return profile.professionCategory === "insurance-agent" ? <div className="dp-lawyer-sections dp-photographer-sections">
    <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Agent Details" /><div><h3>Agent Details</h3><p>Introduce yourself and your insurance agency.</p></div></header><div className="dp-fields">
      <label className="dp-field"><span>Full Name</span><input value={agent.fullName || ""} onChange={(event) => update("fullName", event.target.value)} /></label>
      <SelectField label="Designation" value={agent.designation} options={insuranceAgentChoices.designations} onChange={(value) => update("designation", value)} />
      <label className="dp-field"><span>Agency Name</span><input value={agent.agencyName || ""} onChange={(event) => update("agencyName", event.target.value)} /></label>
      <label className="dp-field"><span>Experience (years)</span><input type="number" min="0" max="100" value={agent.experience ?? ""} onChange={(event) => update("experience", event.target.value)} /></label>
      <label className="dp-field"><span>Agent Registration Number</span><input value={agent.agentRegistrationNumber || ""} onChange={(event) => update("agentRegistrationNumber", event.target.value)} /></label>
      <div className="dp-field"><span>Profile Photo</span><MediaPicker value={agent.profilePhoto} category="profile" compact label="Choose profile photo" onApply={(selection) => onApplyMedia("insurance-agent-profile", selection)} supportingText="Upload or choose your profile photo." /></div>
      <div className="dp-field dp-field--wide dp-pandit-rich-text"><Suspense fallback={<Loader variant="inline" label="Loading rich text editor" />}><RichTextEditor name="insurance-agent-about" label="About" value={agent.about || ""} onChange={(value) => update("about", value)} onUploadImage={onUploadRichTextImage} height={220} /></Suspense></div>
    </div></section>
    <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Insurance Products" /><div><h3>Insurance Products</h3><p>Share the plans and policies you can help clients choose.</p></div></header><InsuranceAgentRepeater title="Insurance products" items={agent.products || []} onChange={(value) => update("products", value)} addLabel="Add product" mediaTarget="insurance-product" onApplyMedia={onApplyMedia} fields={{ initial: { productName: "", insuranceCategory: "", companyName: "", description: "", coverageAmount: "", premiumAmount: "", premiumFrequency: "", benefits: [], image: "" }, imageLabel: "Product image", inputs: [["productName", "Product Name"], ["insuranceCategory", "Insurance Category", "select", insuranceAgentChoices.categories], ["companyName", "Company Name"], ["description", "Product Description", "textarea"], ["coverageAmount", "Coverage Amount (₹)", "number"], ["premiumAmount", "Premium Amount (₹)", "number"], ["premiumFrequency", "Premium Frequency", "select", insuranceAgentChoices.frequencies]], stringList: { key: "benefits", label: "Product Benefits", placeholder: "e.g. Cashless treatment" } }} /></section>
    <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Services" /><div><h3>Services</h3><p>Explain how you support clients through policies and claims.</p></div></header><InsuranceAgentRepeater title="Services" items={agent.services || []} onChange={(value) => update("services", value)} addLabel="Add service" mediaTarget="insurance-service" onApplyMedia={onApplyMedia} fields={{ initial: { name: "", description: "", categories: [], onlineAssistance: false, homeVisit: false, image: "" }, imageLabel: "Service image", inputs: [["name", "Service Name"], ["description", "Description", "textarea"], ["onlineAssistance", "Online Assistance", "boolean"], ["homeVisit", "Home Visit", "boolean"]], multi: { key: "categories", label: "Service Category", options: insuranceAgentChoices.serviceCategories } }} /></section>
    <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Company Details" /><div><h3>Company Details</h3><p>Add the insurer and branch details associated with your work.</p></div></header><div className="dp-fields">
      <label className="dp-field"><span>Insurance Company</span><input value={agent.insuranceCompany || ""} onChange={(event) => update("insuranceCompany", event.target.value)} /></label>
      <div className="dp-field"><span>Company Logo</span><MediaPicker value={agent.companyLogo} category="gallery" compact label="Choose company logo" onApply={(selection) => onApplyMedia("insurance-agent-company-logo", selection)} supportingText="Upload or choose a company logo." /></div>
      <label className="dp-field"><span>Branch Name</span><input value={agent.branchName || ""} onChange={(event) => update("branchName", event.target.value)} /></label>
      <label className="dp-field dp-field--wide"><span>Office Address</span><textarea rows={3} value={agent.officeAddress || ""} onChange={(event) => update("officeAddress", event.target.value)} /></label>
      <label className="dp-field"><span>Website</span><input type="url" value={agent.website || ""} onChange={(event) => update("website", event.target.value)} placeholder="https://example.com" /></label>
    </div></section>
    <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Achievements" /><div><h3>Achievements</h3><p>Highlight awards and professional recognition.</p></div></header><InsuranceAgentRepeater title="Achievements" items={agent.achievements || []} onChange={(value) => update("achievements", value)} addLabel="Add achievement" mediaTarget="insurance-achievement" onApplyMedia={onApplyMedia} fields={{ initial: { title: "", description: "", year: "", image: "" }, imageLabel: "Award image", inputs: [["title", "Achievement Title"], ["description", "Description", "textarea"], ["year", "Achievement Year", "number"]] }} /></section>
    <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Contact & Appointment" /><div><h3>Contact &amp; Appointment</h3><p>Choose how clients can reach you and when you are available.</p></div></header><div className="dp-fields">
      <div className="dp-field"><span>WhatsApp</span><PhoneNumberInput value={agent.whatsAppPhone} countryCode={agent.whatsAppPhoneCountryCode} onValueChange={(value) => update("whatsAppPhone", value)} onCountryCodeChange={(value) => update("whatsAppPhoneCountryCode", value)} /></div>
      <div className="dp-field"><span>Contact Number</span><PhoneNumberInput value={agent.contactNumber} countryCode={agent.contactNumberCountryCode} onValueChange={(value) => update("contactNumber", value)} onCountryCodeChange={(value) => update("contactNumberCountryCode", value)} /></div>
      <label className="dp-field"><span>Appointment Link</span><input type="url" value={agent.appointmentLink || ""} onChange={(event) => update("appointmentLink", event.target.value)} placeholder="https://example.com/booking" /></label>
      <MultiSelectField label="Working Days" value={agent.workingDays} options={insuranceAgentChoices.weekdays} onChange={(value) => update("workingDays", value)} />
    </div></section>
  </div> : null;
}

const astrologerChoices = {
  designations: ["Vedic Astrologer", "Vastu Consultant", "Numerologist", "Astrology Consultant", "Other"],
  traditions: ["Vedic Astrology", "Western Astrology", "Vastu Shastra", "Numerology", "KP Astrology", "Other"],
  serviceCategories: ["Kundli", "Horoscope", "Vastu", "Numerology", "Compatibility", "Muhurta", "Other"],
  specializations: ["Vedic", "Numerology", "Vastu", "Kundli Matching", "Prashna", "Muhurta", "Other"],
  consultationTopics: ["Career", "Marriage", "Education", "Finance", "Health", "Family", "Other"],
  consultationModes: ["Phone", "Video Call", "Online Chat", "In-person"],
  bookingTypes: ["Online", "In-person"],
  weekdays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
  languages: ["Hindi", "English", "Sanskrit", "Punjabi", "Urdu", "Bengali", "Gujarati", "Marathi", "Tamil", "Telugu", "Other"],
  durationUnits: ["Minutes", "Hours", "Days"],
};

function AstrologerProfileSections({ profile, onAstrologerChange, onApplyMedia, onUploadRichTextImage }) {
  const astrologer = profile.astrologerProfile || {};
  const update = (key, value) => onAstrologerChange({ ...astrologer, [key]: value });
  return profile.professionCategory === "astrologer" ? <div className="dp-lawyer-sections dp-photographer-sections">
    <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Astrologer Details" /><div><h3>Astrologer Details</h3><p>Introduce your background, tradition, and consultation style.</p></div></header><div className="dp-fields">
      <label className="dp-field"><span>Full Name</span><input value={astrologer.fullName || ""} onChange={(event) => update("fullName", event.target.value)} /></label>
      <SelectField label="Designation" value={astrologer.designation} options={astrologerChoices.designations} onChange={(value) => update("designation", value)} />
      <label className="dp-field"><span>Experience (years)</span><input type="number" min="0" max="100" value={astrologer.experience ?? ""} onChange={(event) => update("experience", event.target.value)} /></label>
      <SelectField label="Astrology Tradition" value={astrologer.astrologyTradition} options={astrologerChoices.traditions} onChange={(value) => update("astrologyTradition", value)} />
      <MultiSelectField label="Languages" value={astrologer.languages} options={astrologerChoices.languages} onChange={(value) => update("languages", value)} />
      <div className="dp-field"><span>Profile Photo</span><MediaPicker value={astrologer.profilePhoto} category="profile" compact label="Choose profile photo" onApply={(selection) => onApplyMedia("astrologer-profile", selection)} supportingText="Upload or choose your profile photo." /></div>
      <div className="dp-field dp-field--wide dp-pandit-rich-text"><Suspense fallback={<Loader variant="inline" label="Loading rich text editor" />}><RichTextEditor name="astrologer-about" label="About" value={astrologer.about || ""} onChange={(value) => update("about", value)} onUploadImage={onUploadRichTextImage} height={220} /></Suspense></div>
    </div></section>
    <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Astrology Services" /><div><h3>Astrology Services</h3><p>List your readings, consultations, and other services.</p></div></header><InsuranceAgentRepeater title="Astrology services" items={astrologer.services || []} onChange={(value) => update("services", value)} addLabel="Add service" mediaTarget="astrologer-service" onApplyMedia={onApplyMedia} fields={{ initial: { name: "", description: "", categories: [], duration: "", durationUnit: "Minutes", consultationFee: "", image: "" }, imageLabel: "Service image", inputs: [["name", "Service Name"], ["description", "Description", "textarea"], ["duration", "Duration", "number"], ["durationUnit", "Duration Unit", "select", astrologerChoices.durationUnits], ["consultationFee", "Consultation Fee (₹)", "number"]], multi: { key: "categories", label: "Service Category", options: astrologerChoices.serviceCategories } }} /></section>
    <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Specializations" /><div><h3>Specializations</h3><p>Show visitors the topics and tools you work with.</p></div></header><div className="dp-fields">
      <MultiSelectField label="Specialization" value={astrologer.specializations} options={astrologerChoices.specializations} onChange={(value) => update("specializations", value)} />
      <label className="dp-field dp-field--wide"><span>Expertise Description</span><textarea rows={3} value={astrologer.expertiseDescription || ""} onChange={(event) => update("expertiseDescription", event.target.value)} /></label>
      <MultiSelectField label="Consultation Topics" value={astrologer.consultationTopics} options={astrologerChoices.consultationTopics} onChange={(value) => update("consultationTopics", value)} />
      <div className="dp-field dp-field--wide"><StringRepeater label="Astrology Tools" values={astrologer.astrologyTools || []} onChange={(value) => update("astrologyTools", value)} placeholder="e.g. Kundli Software" /></div>
      <MultiSelectField label="Languages" value={astrologer.languages} options={astrologerChoices.languages} onChange={(value) => update("languages", value)} />
    </div></section>
    <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Consultation Packages" /><div><h3>Consultation Packages</h3><p>Describe your packages, pricing, and included guidance.</p></div></header><InsuranceAgentRepeater title="Consultation packages" items={astrologer.consultationPackages || []} onChange={(value) => update("consultationPackages", value)} addLabel="Add package" mediaTarget="astrologer-package" onApplyMedia={onApplyMedia} fields={{ initial: { name: "", price: "", duration: "", durationUnit: "Minutes", features: [], consultationModes: [], image: "" }, imageLabel: "Package image", inputs: [["name", "Package Name"], ["price", "Price (₹)", "number"], ["duration", "Duration", "number"], ["durationUnit", "Duration Unit", "select", astrologerChoices.durationUnits]], stringList: { key: "features", label: "Package Features", placeholder: "e.g. Birth chart analysis" }, multi: { key: "consultationModes", label: "Consultation Mode", options: astrologerChoices.consultationModes } }} /></section>
    <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Booking & Availability" /><div><h3>Booking &amp; Availability</h3><p>Set booking options, availability, and contact details.</p></div></header><div className="dp-fields">
      <MultiSelectField label="Booking Type" value={astrologer.bookingTypes} options={astrologerChoices.bookingTypes} onChange={(value) => update("bookingTypes", value)} />
      <MultiSelectField label="Available Days" value={astrologer.availableDays} options={astrologerChoices.weekdays} onChange={(value) => update("availableDays", value)} />
      <div className="dp-field dp-field--wide"><InsuranceAgentRepeater title="Working Hours" items={astrologer.workingHours || []} onChange={(value) => update("workingHours", value)} addLabel="Add hours" fields={{ initial: { day: "", opensAt: "", closesAt: "" }, inputs: [["day", "Day", "select", astrologerChoices.weekdays], ["opensAt", "Opens at", "time"], ["closesAt", "Closes at", "time"]] }} /></div>
      <label className="dp-field"><span>Appointment Link</span><input type="url" value={astrologer.appointmentLink || ""} onChange={(event) => update("appointmentLink", event.target.value)} placeholder="https://example.com/booking" /></label>
      <div className="dp-field"><span>WhatsApp</span><PhoneNumberInput value={astrologer.whatsAppPhone} countryCode={astrologer.whatsAppPhoneCountryCode} onValueChange={(value) => update("whatsAppPhone", value)} onCountryCodeChange={(value) => update("whatsAppPhoneCountryCode", value)} /></div>
      <label className="dp-field dp-field--wide"><span>Office Address</span><textarea rows={3} value={astrologer.officeAddress || ""} onChange={(event) => update("officeAddress", event.target.value)} /></label>
    </div></section>
    <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Testimonials" /><div><h3>Testimonials</h3><p>Share client feedback and consultation ratings.</p></div></header><InsuranceAgentRepeater title="Testimonials" items={astrologer.testimonials || []} onChange={(value) => update("testimonials", value)} addLabel="Add testimonial" mediaTarget="astrologer-testimonial" onApplyMedia={onApplyMedia} fields={{ initial: { clientName: "", review: "", rating: "", reviewDate: "", clientPhoto: "" }, imageKey: "clientPhoto", imageLabel: "Client photo", inputs: [["clientName", "Client Name"], ["review", "Review", "textarea"], ["rating", "Rating (1–5)", "number"], ["reviewDate", "Review Date", "date"]] }} /></section>
  </div> : null;
}

const graphicDesignerChoices = {
  designations: ["Graphic Designer", "Brand Designer", "UI/UX Designer", "Illustrator", "Creative Director", "Other"],
  designStyles: ["Minimal", "Modern", "Corporate", "Editorial", "Playful", "Luxury", "Other"],
  serviceCategories: ["Branding", "Social Media", "Print", "Logo Design", "UI/UX", "Illustration", "Other"],
  projectCategories: ["Branding", "Social Media", "Print", "UI/UX", "Illustration", "Other"],
  designSkills: ["Logo Design", "Typography", "Brand Identity", "Layout Design", "Illustration", "UI Design", "Other"],
  softwareTools: ["Photoshop", "Illustrator", "Figma", "InDesign", "Canva", "After Effects", "Other"],
  specializations: ["UI Design", "Branding", "Packaging", "Social Media", "Print Design", "Illustration", "Other"],
  experienceLevels: ["Beginner", "Intermediate", "Professional", "Expert"],
  deliveryUnits: ["Hours", "Days", "Weeks"],
  weekdays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
};

function GraphicDesignerProfileSections({ profile, onGraphicDesignerChange, onApplyMedia, onUploadRichTextImage }) {
  const designer = profile.graphicDesignerProfile || {};
  const update = (key, value) => onGraphicDesignerChange({ ...designer, [key]: value });
  return profile.professionCategory === "graphic-designer" ? <div className="dp-lawyer-sections dp-photographer-sections">
    <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Designer Details" /><div><h3>Designer Details</h3><p>Introduce your studio, design style, and creative experience.</p></div></header><div className="dp-fields">
      <label className="dp-field"><span>Full Name</span><input value={designer.fullName || ""} onChange={(event) => update("fullName", event.target.value)} /></label>
      <SelectField label="Designation" value={designer.designation} options={graphicDesignerChoices.designations} onChange={(value) => update("designation", value)} />
      <label className="dp-field"><span>Studio Name</span><input value={designer.studioName || ""} onChange={(event) => update("studioName", event.target.value)} /></label>
      <label className="dp-field"><span>Experience (years)</span><input type="number" min="0" max="100" value={designer.experience ?? ""} onChange={(event) => update("experience", event.target.value)} /></label>
      <MultiSelectField label="Design Style" value={designer.designStyles} options={graphicDesignerChoices.designStyles} onChange={(value) => update("designStyles", value)} />
      <div className="dp-field"><span>Profile Photo</span><MediaPicker value={designer.profilePhoto} category="profile" compact label="Choose profile photo" onApply={(selection) => onApplyMedia("graphic-designer-profile", selection)} supportingText="Upload or choose your profile photo." /></div>
      <div className="dp-field dp-field--wide dp-pandit-rich-text"><Suspense fallback={<Loader variant="inline" label="Loading rich text editor" />}><RichTextEditor name="graphic-designer-about" label="About" value={designer.about || ""} onChange={(value) => update("about", value)} onUploadImage={onUploadRichTextImage} height={220} /></Suspense></div>
    </div></section>
    <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Design Services" /><div><h3>Design Services</h3><p>Describe your services, pricing, and delivery times.</p></div></header><InsuranceAgentRepeater title="Design services" items={designer.services || []} onChange={(value) => update("services", value)} addLabel="Add service" mediaTarget="graphic-service" onApplyMedia={onApplyMedia} fields={{ initial: { name: "", description: "", categories: [], startingPrice: "", deliveryTime: "", deliveryUnit: "Days", image: "" }, imageLabel: "Service image", inputs: [["name", "Service Name"], ["description", "Description", "textarea"], ["startingPrice", "Starting Price (₹)", "number"], ["deliveryTime", "Delivery Time", "number"], ["deliveryUnit", "Delivery Unit", "select", graphicDesignerChoices.deliveryUnits]], multi: { key: "categories", label: "Service Category", options: graphicDesignerChoices.serviceCategories } }} /></section>
    <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Portfolio" /><div><h3>Portfolio</h3><p>Show selected work with project details and images.</p></div></header><InsuranceAgentRepeater title="Portfolio projects" items={designer.projects || []} onChange={(value) => update("projects", value)} addLabel="Add project" mediaTarget="graphic-project" onApplyMedia={onApplyMedia} onUploadRichTextImage={onUploadRichTextImage} fields={{ initial: { name: "", category: "", clientName: "", description: "", images: [], videoUrl: "", projectDate: "", projectLink: "" }, inputs: [["name", "Project Name"], ["category", "Project Category", "select", graphicDesignerChoices.projectCategories], ["clientName", "Client Name"], ["description", "Project Description", "richText"], ["videoUrl", "Project Video URL", "url"], ["projectDate", "Project Date", "date"], ["projectLink", "Project Link", "url"]], gallery: { key: "images", label: "Project Images" } }} /></section>
    <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Tools & Skills" /><div><h3>Tools &amp; Skills</h3><p>List your design skills, software, and credentials.</p></div></header><div className="dp-fields">
      <MultiSelectField label="Design Skills" value={designer.designSkills} options={graphicDesignerChoices.designSkills} onChange={(value) => update("designSkills", value)} />
      <MultiSelectField label="Software Tools" value={designer.softwareTools} options={graphicDesignerChoices.softwareTools} onChange={(value) => update("softwareTools", value)} />
      <MultiSelectField label="Specialization" value={designer.specializations} options={graphicDesignerChoices.specializations} onChange={(value) => update("specializations", value)} />
      <SelectField label="Experience Level" value={designer.experienceLevel} options={graphicDesignerChoices.experienceLevels} onChange={(value) => update("experienceLevel", value)} />
      <div className="dp-field dp-field--wide"><StringRepeater label="Certifications" values={designer.certifications || []} onChange={(value) => update("certifications", value)} placeholder="e.g. Adobe Certified" /></div>
    </div></section>
    <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Packages" /><div><h3>Packages</h3><p>Offer clear creative packages and deliverables.</p></div></header><InsuranceAgentRepeater title="Design packages" items={designer.packages || []} onChange={(value) => update("packages", value)} addLabel="Add package" mediaTarget="graphic-package" onApplyMedia={onApplyMedia} fields={{ initial: { name: "", price: "", features: [], revisions: "", deliveryTime: "", deliveryUnit: "Days", image: "" }, imageLabel: "Package image", inputs: [["name", "Package Name"], ["price", "Price (₹)", "number"], ["revisions", "Revisions", "number"], ["deliveryTime", "Delivery Time", "number"], ["deliveryUnit", "Delivery Unit", "select", graphicDesignerChoices.deliveryUnits]], stringList: { key: "features", label: "Package Features", placeholder: "e.g. Logo, Brand Colors" } }} /></section>
    <section className="dp-lawyer-section"><header><TailoredSectionIcon title="Contact & Enquiry" /><div><h3>Contact &amp; Enquiry</h3><p>Let clients contact you about a project or package.</p></div></header><div className="dp-fields">
      <div className="dp-field"><span>WhatsApp</span><PhoneNumberInput value={designer.whatsAppPhone} countryCode={designer.whatsAppPhoneCountryCode} onValueChange={(value) => update("whatsAppPhone", value)} onCountryCodeChange={(value) => update("whatsAppPhoneCountryCode", value)} /></div>
      <label className="dp-field"><span>Email</span><input type="email" value={designer.email || ""} onChange={(event) => update("email", event.target.value)} /></label>
      <label className="dp-field"><span>Website</span><input type="url" value={designer.website || ""} onChange={(event) => update("website", event.target.value)} placeholder="https://example.com" /></label>
      <label className="dp-field"><span>Project Enquiry Link</span><input type="url" value={designer.projectEnquiryLink || ""} onChange={(event) => update("projectEnquiryLink", event.target.value)} placeholder="https://example.com/enquiry" /></label>
      <MultiSelectField label="Working Days" value={designer.workingDays} options={graphicDesignerChoices.weekdays} onChange={(value) => update("workingDays", value)} />
    </div></section>
  </div> : null;
}

function YearSelect({ value, onChange, label }) {
  const thisYear = new Date().getFullYear();
  return (
    <label className={labelClass}>
      <span>{label}</span>
      <select
        value={value || ""}
        onChange={(event) => onChange(event.target.value)}
        className={inputClass}
      >
        <option value="">Select year</option>
        {Array.from({ length: 81 }, (_, index) => String(thisYear - index)).map(
          (year) => (
            <option key={year} value={year}>
              {year}
            </option>
          )
        )}
        {label.startsWith("End") && <option value="Present">Present</option>}
      </select>
    </label>
  );
}

const inputClass =
  "w-full rounded-[14px] border border-[#e3dac6] bg-[#fffdf8] px-3.5 py-2.5 text-[13.5px] font-medium text-[#1e1d1a] placeholder-[#9c9485] outline-none transition focus:border-[#eab308] focus:bg-white focus:ring-2 focus:ring-[#fde68a]/40";

const labelClass =
  "flex flex-col gap-1.5 text-[12.5px] font-semibold text-[#3c382f]";

const commonSectionMeta = {
  experience: {
    subtitle: "Roles, companies, and career milestones.",
    icon: Briefcase,
    iconBg: "bg-[#dbeafe] text-[#1d4ed8]",
  },
  education: {
    subtitle: "Degrees, institutes, and academic background.",
    icon: GraduationCap,
    iconBg: "bg-[#f2edfe] text-[#7c3aed]",
  },
  skills: {
    subtitle: "Key strengths and areas of expertise.",
    icon: Sparkles,
    iconBg: "bg-[#fef0b8] text-[#92400e]",
  },
  portfolio: {
    subtitle: "Showcase featured work and case studies.",
    icon: FolderKanban,
    iconBg: "bg-[#dff5e8] text-[#059669]",
  },
  certifications: {
    subtitle: "Licenses, credentials, and certificate copies.",
    icon: Award,
    iconBg: "bg-[#fef0b8] text-[#92400e]",
  },
  services: {
    subtitle: "Offerings visitors can inquire about or book.",
    icon: Wrench,
    iconBg: "bg-[#e8f3fe] text-[#2563eb]",
  },
  testimonials: {
    subtitle: "Quotes from clients, patients, or colleagues.",
    icon: MessageSquareQuote,
    iconBg: "bg-[#fcebe6] text-[#dc2626]",
  },
  socialLinks: {
    subtitle: "Add your active social platforms shown in Connect.",
    icon: Share2,
    iconBg: "bg-[#dff5e8] text-[#059669]",
  },
  customLinks: {
    subtitle: "Add booking pages, articles, or resource links.",
    icon: Link2,
    iconBg: "bg-[#dbeafe] text-[#1d4ed8]",
  },
  files: {
    subtitle: "Share brochures, Drive links, or documents.",
    icon: FileText,
    iconBg: "bg-[#f2edfe] text-[#7c3aed]",
  },
  faqs: {
    subtitle: "Answer common questions visitors ask.",
    icon: HelpCircle,
    iconBg: "bg-[#fef0b8] text-[#92400e]",
  },
  languages: {
    subtitle: "Languages you consult or communicate in.",
    icon: Globe,
    iconBg: "bg-[#e8f3fe] text-[#2563eb]",
  },
};

function platformSymbol(platform) {
  return (
    {
      Instagram: "◎",
      YouTube: "▶",
      TikTok: "♪",
      X: "𝕏",
      Threads: "@",
      Snapchat: "◉",
      Twitch: "▣",
      Facebook: "f",
      LinkedIn: "in",
      Pinterest: "P",
      Discord: "◉",
      Spotify: "●",
      SoundCloud: "☁",
      GitHub: "⌘",
    }[platform] || "↗"
  );
}

const EMPTY_ITEMS = [];

const ProfessionalSection = memo(function ProfessionalSection({ name, items = EMPTY_ITEMS, onChange, applyMedia }) {
  const fields = professionalFields[name] || collectionConfig[name] || ["title", "url"];
  const meta = commonSectionMeta[name] || {
    subtitle: "Shown on your public profile when provided.",
    icon: Layers,
    iconBg: "bg-[#fef0b8] text-[#92400e]",
  };
  const Icon = meta.icon;
  const title = sectionTitles[name] || name;

  const add = () =>
    onChange(name, [
      ...items,
      Object.fromEntries(
        fields
          .filter((field) => Array.isArray(field))
          .map(([key]) => [key, key === "platform" ? "Instagram" : ""])
      ),
    ]);
  const update = (index, key, value) =>
    onChange(
      name,
      items.map((item, i) => (i === index ? { ...item, [key]: value } : item))
    );
  const yearLabel = (key) => (key === "from" ? "Start year *" : "End year");

  return (
    <article className="bq-bento flex flex-col gap-4 p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${meta.iconBg}`}
          >
            <Icon size={18} />
          </span>
          <div>
            <h2 className="text-[16.5px] font-bold text-[#1e1d1a]">{title}</h2>
            <p className="text-[12.5px] text-[#6f6a5f]">{meta.subtitle}</p>
          </div>
        </div>
        <SecondaryButton onClick={add}>
          <Plus size={15} /> Add item
        </SecondaryButton>
      </div>

      {items.length ? (
        <div className="flex flex-col gap-3">
          {items.map((item, index) => (
            <div
              key={item._id || index}
              className="flex flex-col gap-3 rounded-2xl border border-[#ece4d2] bg-[#f8f3e6]/75 p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <strong className="truncate text-[13.5px] font-bold text-[#1e1d1a]">
                  {item.role ||
                    item.qualification ||
                    item.name ||
                    item.title ||
                    item.platform ||
                    `${title} ${index + 1}`}
                </strong>
                <button
                  type="button"
                  aria-label={`Remove ${title} item ${index + 1}`}
                  onClick={async () => {
                    if (
                      await confirmAction({
                        title: `Remove ${title}?`,
                        message:
                          "This item will be removed from your profile draft.",
                        confirmLabel: "Remove item",
                        tone: "danger",
                      })
                    ) {
                      onChange(
                        name,
                        items.filter((_, i) => i !== index)
                      );
                    }
                  }}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#f3c5c5] bg-[#fdf0f0] px-2.5 py-1 text-[11.5px] font-semibold text-[#b91c1c] transition hover:bg-[#fbe1e1]"
                >
                  <Trash2 size={12} /> Remove
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {fields.map(([key, label, type]) =>
                  type === "year" ? (
                    <YearSelect
                      key={key}
                      value={item[key] || (key === "to" && name === "education" ? item.year : "")}
                      label={yearLabel(key)}
                      onChange={(value) => update(index, key, value)}
                    />
                  ) : (
                    <label
                      key={key}
                      className={`${labelClass} ${type === "textarea" ? "md:col-span-2" : ""}`}
                    >
                      <span>{label}</span>
                      {type === "textarea" ? (
                        <textarea
                          rows={3}
                          value={item[key] || ""}
                          onChange={(event) =>
                            update(index, key, event.target.value)
                          }
                          className={`${inputClass} resize-y`}
                        />
                      ) : type === "select" ? (
                        <div className="flex items-center overflow-hidden rounded-[14px] border border-[#e3dac6] bg-[#fffdf8] focus-within:border-[#eab308]">
                          <span className="border-r border-[#ece4d2] bg-[#f4ede0]/80 px-3 py-2.5 text-[14px] font-bold text-[#1e1d1a]">
                            {platformSymbol(item[key] || "Instagram")}
                          </span>
                          <select
                            value={item[key] || "Instagram"}
                            onChange={(event) =>
                              update(index, key, event.target.value)
                            }
                            className="w-full border-0 bg-transparent px-3 py-2.5 text-[13.5px] font-medium text-[#1e1d1a] outline-none"
                          >
                            {professionalPlatforms.map((platform) => (
                              <option key={platform}>{platform}</option>
                            ))}
                          </select>
                        </div>
                      ) : key === "phone" ? (
                        <PhoneNumberInput
                          value={item.phone}
                          countryCode={item.phoneCountryCode}
                          onValueChange={(value) => update(index, "phone", value)}
                          onCountryCodeChange={(value) =>
                            update(index, "phoneCountryCode", value)
                          }
                        />
                      ) : (
                        <input
                          type={type || "text"}
                          value={item[key] || ""}
                          onChange={(event) =>
                            update(index, key, event.target.value)
                          }
                          className={inputClass}
                        />
                      )}
                    </label>
                  )
                )}

                {name === "portfolio" && (
                  <div className={`${labelClass} md:col-span-2`}>
                    <span>Project image</span>
                    <MediaPicker
                      value={item.image}
                      category="gallery"
                      onApply={(selection) =>
                        applyMedia(`portfolio:${index}`, selection)
                      }
                      supportingText="Upload an image for this project."
                    />
                  </div>
                )}

                {name === "certifications" && (
                  <div className={`${labelClass} md:col-span-2`}>
                    <span>Certificate image</span>
                    <MediaPicker
                      value={item.certificateFile}
                      category="gallery"
                      onApply={(selection) =>
                        applyMedia(`certification:${index}`, selection)
                      }
                      supportingText="Upload a JPG, PNG, or WebP certificate image."
                    />
                  </div>
                )}

                {name === "testimonials" && (
                  <div className={`${labelClass} md:col-span-2`}>
                    <span>Author photo</span>
                    <MediaPicker
                      value={item.image}
                      category="profile"
                      onApply={(selection) =>
                        applyMedia(`testimonial:${index}`, selection)
                      }
                      supportingText="Upload the testimonial author’s photo."
                    />
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-[#dfd6c1] bg-[#f8f3e6]/60 px-4 py-6 text-center text-[13px] text-[#6f6a5f]">
          No items yet. Click Add item to show it on your profile.
        </div>
      )}
    </article>
  );
});

function ScalarFields({ fields, data, onChange, readOnly = false }) {
  return <div className="dp-fields">{fields.map(([label, key, type = "text"]) => <label className={`dp-field ${type === "textarea" ? "dp-field--wide" : ""}`} key={key}><span>{label}</span>{type === "textarea" ? <textarea rows={4} value={data[key] || ""} disabled={readOnly} onChange={(event) => onChange(key, event.target.value)} /> : type === "tel" ? <PhoneNumberInput value={data[key]} countryCode={data[`${key}CountryCode`]} onValueChange={(value) => onChange(key, value)} onCountryCodeChange={(value) => onChange(`${key}CountryCode`, value)} disabled={readOnly} /> : <input type={type} value={data[key] || ""} disabled={readOnly} onChange={(event) => onChange(key, event.target.value)} />}</label>)}</div>;
}

function CompanyContentEditor({ company, updateCompany }) {
  return <section className="dp-card dp-section"><div className="dp-section-heading"><div><p className="dp-eyebrow">BUSINESS CONTENT</p><h2>Company information and sections</h2><p>Manage the shared content displayed on your business and employee profiles.</p></div></div><div className="dp-company-content">{[...companyCollectionKeys].map((key) => <label className="dp-field" key={key}><span>{companyFieldLabels[key]}</span><textarea rows={4} value={Array.isArray(company[key]) || (company[key] && typeof company[key] === "object") ? JSON.stringify(company[key], null, 2) : company[key] || ""} onChange={(event) => { const value = event.target.value; if (["contact", "location"].includes(key)) { try { updateCompany(key, JSON.parse(value || "{}")); } catch { updateCompany(key, value); } } else { try { updateCompany(key, JSON.parse(value || "[]")); } catch { updateCompany(key, value); } } }} placeholder={["contact", "location"].includes(key) ? "Enter valid JSON object" : "Enter a JSON list"} /></label>)}</div></section>;
}

const productSlug = "professional-profile";
const kind = "professional";
const packageTemplates = templateOptions[kind];

const categoryProfileKeyMap = {
  lawyer: "lawyerProfile",
  pandit: "panditProfile",
  doctor: "doctorProfile",
  photographer: "photographerProfile",
  "interior-designer": "interiorDesignerProfile",
  architect: "architectProfile",
  "makeup-artist": "makeupArtistProfile",
  physiotherapist: "physiotherapistProfile",
  "lic-agent": "licAgentProfile",
  dentist: "dentistProfile",
  engineer: "engineerProfile",
  "financial-advisor": "financialAdvisorProfile",
  "insurance-agent": "insuranceAgentProfile",
  astrologer: "astrologerProfile",
  "graphic-designer": "graphicDesignerProfile",
};

const insightWindows = [
  ["week", "7 days"],
  ["month", "30 days"],
  ["year", "12 months"],
];

function countFilledKeys(obj) {
  if (!obj || typeof obj !== "object") return 0;
  return Object.values(obj).filter((value) => {
    if (Array.isArray(value)) return value.length > 0;
    if (typeof value === "boolean") return value;
    if (value && typeof value === "object") return Object.keys(value).length > 0;
    return String(value ?? "").trim().length > 0;
  }).length;
}

export default function ProfessionalDashboard() {
  const location = useLocation();
  const navigate = useNavigate();
  const { session, signOut } = useAuth();
  const config = configs[kind];

  const [dashboard, setDashboard] = useState(null);
  const [profile, setProfile] = useState({});
  const [builderConfig, setBuilderConfig] = useState(() =>
    normalizeBuilderConfig({})
  );
  const [savedBuilderJson, setSavedBuilderJson] = useState("");
  const [savedProfileJson, setSavedProfileJson] = useState("");
  const [activeTab, setActiveTab] = useState("home");
  const [builderTab, setBuilderTab] = useState("content");
  const [tourOpen, setTourOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savingCategory, setSavingCategory] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [slugAvailability, setSlugAvailability] = useState({
    status: "idle",
    suggestion: "",
  });

  const token = session?.accessToken;
  const currentTheme = profile.theme || dashboard?.profile?.theme;
  const selectedTheme = packageTemplates.some((template) => template.id === currentTheme)
    ? currentTheme
    : packageTemplates[0].id;
  const selectedColor = profileColors.some((color) => color.value === profile.themeColor)
    ? profile.themeColor
    : "#788879";

  // Permanently locked strictly to the saved backend category
  const savedCategory = String(dashboard?.profile?.data?.professionCategory || "").trim();
  const categoryMeta = getProfessionalCategoryMeta(savedCategory);

  const refresh = useCallback(async () => {
    const result = await apiRequest(`/profile-cards/${productSlug}/dashboard`, { token });
    setDashboard(result.data);
    const nextProfile = {
      ...(result.data.profile?.data || {}),
      slug: result.data.profile?.slug || result.data.profile?.data?.slug || "",
    };
    setProfile(nextProfile);
    const nextBuilder = normalizeBuilderConfig(nextProfile);
    setBuilderConfig(nextBuilder);
    setSavedBuilderJson(JSON.stringify(nextBuilder));
    setSavedProfileJson(JSON.stringify(nextProfile));
    return result.data;
  }, [token]);

  useEffect(() => {
    if (!token) {
      navigate("/signin", { replace: true, state: { from: { pathname: location.pathname } } });
      return;
    }
    let cancelled = false;
    refresh()
      .catch((requestError) => {
        if (cancelled) return;
        if (requestError.message?.includes("active subscription")) {
          navigate("/dashboard", { replace: true });
        } else {
          notifyError(requestError.message || "Could not load this profile workspace.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [token, navigate, location.pathname, refresh]);

  useEffect(() => {
    const slug = String(profile.slug || "").trim().toLowerCase();
    if (slug.length < 3 || slug.length > 40 || !/^[a-z0-9]+(?:[-.][a-z0-9]+)*$/.test(slug)) {
      setSlugAvailability({ status: slug ? "invalid" : "empty", suggestion: "" });
      return undefined;
    }
    let cancelled = false;
    setSlugAvailability({ status: "checking", suggestion: "" });
    const timer = window.setTimeout(async () => {
      try {
        const result = await apiRequest(
          `/profile-cards/${productSlug}/slug-availability?slug=${encodeURIComponent(slug)}`,
          { token }
        );
        if (!cancelled) {
          setSlugAvailability({
            status: result.data.available ? "available" : result.data.reason || "taken",
            suggestion: result.data.suggestion || "",
          });
        }
      } catch {
        if (!cancelled) setSlugAvailability({ status: "error", suggestion: "" });
      }
    }, 400);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [profile.slug, token]);

  const updateProfile = useCallback(
    (key, value) => setProfile((current) => ({ ...current, [key]: value })),
    []
  );

  async function handleManualRefresh() {
    setRefreshing(true);
    try {
      await refresh();
      notifySuccess("Workspace refreshed.");
    } catch (requestError) {
      notifyError(requestError.message || "Could not refresh workspace.");
    } finally {
      setRefreshing(false);
    }
  }

  async function handleLockCategory(categoryId) {
    if (!categoryId || savedCategory) return;
    const meta = getProfessionalCategoryMeta(categoryId);
    setSavingCategory(true);
    try {
      const fallbackName = String(
        profile.displayName || session?.user?.name || meta?.label || "Professional"
      ).trim();
      await apiRequest(`/profile-cards/${productSlug}/profile`, {
        method: "PUT",
        token,
        body: {
          profile: {
            ...profile,
            displayName: fallbackName,
            professionCategory: categoryId,
            theme: selectedTheme,
            themeColor: selectedColor,
          },
        },
      });
      await refresh();
      notifySuccess(
        `${meta?.label || "Category"} locked! Your tailored sections are now ready.`
      );
    } catch (requestError) {
      notifyError(requestError.message || "Could not lock this profession category.");
    } finally {
      setSavingCategory(false);
    }
  }

  async function applyMedia(target, selection, blockId = null) {
    setUploading(true); 
    try {
      let imageUrl = selection.url;
      if (selection.file) {
        const form = new FormData(); form.append("photo", selection.file);
        const result = await apiRequest(`/profile-cards/${productSlug}/media`, { method: "POST", token, body: form }); imageUrl = result.data.url;
      }
      if (target === "gallery-block" && blockId) {
        setBuilderConfig((current) => ({
          ...current,
          blocks: current.blocks.map((block) =>
            block.id === blockId
              ? {
                  ...block,
                  data: {
                    ...(block.data || {}),
                    items: [
                      ...(Array.isArray(block.data?.items) ? block.data.items : []),
                      {
                        title: selection.file?.name?.replace(/\.[^.]+$/, "") || "Gallery image",
                        image: imageUrl,
                        caption: "",
                      },
                    ],
                  },
                }
              : block
          ),
        }));
      } else if (target === "companyLogo") updateCompany("logo", imageUrl);
      else if (target === "companyCover") updateCompany("coverImages", [imageUrl, ...(company.coverImages || []).filter((item) => (item?.image || item) !== imageUrl)]);
      else if (target === "gallery") updateProfile("gallery", [...(profile.gallery || []), { title: selection.file?.name?.replace(/\.[^.]+$/, "") || "Gallery image", image: imageUrl, caption: "" }]);
      else if (target.startsWith("pandit-service:")) {
        const index = Number(target.split(":")[1]);
        setProfile((current) => ({ ...current, panditProfile: { ...(current.panditProfile || {}), services: (current.panditProfile?.services || []).map((item, itemIndex) => itemIndex === index ? { ...item, image: imageUrl } : item) } }));
      }
      else if (target.startsWith("pandit-gallery:")) {
        const key = target.split(":")[1];
        setProfile((current) => ({ ...current, panditProfile: { ...(current.panditProfile || {}), [key]: [...(current.panditProfile?.[key] || []), { title: selection.file?.name?.replace(/\.[^.]+$/, "") || "Profile photo", image: imageUrl }] } }));
      }
      else if (target.startsWith("doctor-gallery:")) {
        const key = target.split(":")[1];
        setProfile((current) => ({ ...current, doctorProfile: { ...(current.doctorProfile || {}), [key]: [...(current.doctorProfile?.[key] || []), { title: selection.file?.name?.replace(/\.[^.]+$/, "") || "Clinic image", image: imageUrl }] } }));
      }
      else if (/^photographer-(service|package):\d+$/.test(target)) {
        const [mediaType, indexValue] = target.split(":");
        const index = Number(indexValue);
        const field = mediaType === "photographer-service" ? "services" : "packages";
        const imageField = mediaType === "photographer-service" ? "serviceImage" : "packageImage";
        setProfile((current) => ({ ...current, photographerProfile: { ...(current.photographerProfile || {}), [field]: (current.photographerProfile?.[field] || []).map((item, itemIndex) => itemIndex === index ? { ...item, [imageField]: imageUrl } : item) } }));
      }
      else if (/^photographer-project:\d+$/.test(target)) {
        const index = Number(target.split(":")[1]);
        setProfile((current) => ({ ...current, photographerProfile: { ...(current.photographerProfile || {}), projects: (current.photographerProfile?.projects || []).map((item, itemIndex) => itemIndex === index ? { ...item, images: [...(item.images || []), { title: selection.file?.name?.replace(/\.[^.]+$/, "") || "Project photo", image: imageUrl }] } : item) } }));
      }
      else if (/^interior-service:\d+$/.test(target)) {
        const index = Number(target.split(":")[1]);
        setProfile((current) => ({ ...current, interiorDesignerProfile: { ...(current.interiorDesignerProfile || {}), services: (current.interiorDesignerProfile?.services || []).map((item, itemIndex) => itemIndex === index ? { ...item, serviceImage: imageUrl } : item) } }));
      }
      else if (/^interior-(before|after):\d+$/.test(target)) {
        const [mediaType, indexValue] = target.split(":");
        const index = Number(indexValue);
        const galleryKey = mediaType === "interior-before" ? "beforeImages" : "afterImages";
        setProfile((current) => ({ ...current, interiorDesignerProfile: { ...(current.interiorDesignerProfile || {}), projects: (current.interiorDesignerProfile?.projects || []).map((item, itemIndex) => itemIndex === index ? { ...item, [galleryKey]: [...(item[galleryKey] || []), { title: selection.file?.name?.replace(/\.[^.]+$/, "") || "Project photo", image: imageUrl }] } : item) } }));
      }
      else if (target === "architect-profile") {
        setProfile((current) => ({ ...current, architectProfile: { ...(current.architectProfile || {}), profilePhoto: imageUrl } }));
      }
      else if (/^architect-service:\d+$/.test(target)) {
        const index = Number(target.split(":")[1]);
        setProfile((current) => ({ ...current, architectProfile: { ...(current.architectProfile || {}), services: (current.architectProfile?.services || []).map((item, itemIndex) => itemIndex === index ? { ...item, serviceImage: imageUrl } : item) } }));
      }
      else if (/^architect-project:\d+$/.test(target)) {
        const index = Number(target.split(":")[1]);
        setProfile((current) => ({ ...current, architectProfile: { ...(current.architectProfile || {}), projects: (current.architectProfile?.projects || []).map((item, itemIndex) => itemIndex === index ? { ...item, images: [...(item.images || []), { title: selection.file?.name?.replace(/\.[^.]+$/, "") || "Project photo", image: imageUrl }] } : item) } }));
      }
      else if (target === "makeup-profile") {
        setProfile((current) => ({ ...current, makeupArtistProfile: { ...(current.makeupArtistProfile || {}), profilePhoto: imageUrl } }));
      }
      else if (/^makeup-(service|package):\d+$/.test(target)) {
        const [mediaType, indexValue] = target.split(":");
        const index = Number(indexValue);
        const field = mediaType === "makeup-service" ? "services" : "packages";
        const imageField = mediaType === "makeup-service" ? "serviceImage" : "packageImage";
        setProfile((current) => ({ ...current, makeupArtistProfile: { ...(current.makeupArtistProfile || {}), [field]: (current.makeupArtistProfile?.[field] || []).map((item, itemIndex) => itemIndex === index ? { ...item, [imageField]: imageUrl } : item) } }));
      }
      else if (/^makeup-project:\d+$/.test(target)) {
        const index = Number(target.split(":")[1]);
        setProfile((current) => ({ ...current, makeupArtistProfile: { ...(current.makeupArtistProfile || {}), projects: (current.makeupArtistProfile?.projects || []).map((item, itemIndex) => itemIndex === index ? { ...item, images: [...(item.images || []), { title: selection.file?.name?.replace(/\.[^.]+$/, "") || "Portfolio photo", image: imageUrl }] } : item) } }));
      }
      else if (target === "physio-profile") {
        setProfile((current) => ({ ...current, physiotherapistProfile: { ...(current.physiotherapistProfile || {}), profilePhoto: imageUrl } }));
      }
      else if (/^physio-treatment:\d+$/.test(target)) {
        const index = Number(target.split(":")[1]);
        setProfile((current) => ({ ...current, physiotherapistProfile: { ...(current.physiotherapistProfile || {}), treatments: (current.physiotherapistProfile?.treatments || []).map((item, itemIndex) => itemIndex === index ? { ...item, image: imageUrl } : item) } }));
      }
      else if (target.startsWith("physio-clinic:")) {
        const key = target.split(":")[1];
        setProfile((current) => ({ ...current, physiotherapistProfile: { ...(current.physiotherapistProfile || {}), [key]: [...(current.physiotherapistProfile?.[key] || []), { title: selection.file?.name?.replace(/\.[^.]+$/, "") || "Clinic image", image: imageUrl }] } }));
      }
      else if (target === "lic-profile") {
        setProfile((current) => ({ ...current, licAgentProfile: { ...(current.licAgentProfile || {}), profilePhoto: imageUrl } }));
      }
      else if (/^lic-(plan|achievement):\d+$/.test(target)) {
        const [mediaType, indexValue] = target.split(":");
        const index = Number(indexValue);
        const key = mediaType === "lic-plan" ? "plans" : "achievements";
        const imageField = "image";
        setProfile((current) => ({ ...current, licAgentProfile: { ...(current.licAgentProfile || {}), [key]: (current.licAgentProfile?.[key] || []).map((item, itemIndex) => itemIndex === index ? { ...item, [imageField]: imageUrl } : item) } }));
      }
      else if (target === "dentist-profile") {
        setProfile((current) => ({ ...current, dentistProfile: { ...(current.dentistProfile || {}), profilePhoto: imageUrl } }));
      }
      else if (/^dentist-treatment:\d+$/.test(target)) {
        const index = Number(target.split(":")[1]);
        setProfile((current) => ({ ...current, dentistProfile: { ...(current.dentistProfile || {}), treatments: (current.dentistProfile?.treatments || []).map((item, itemIndex) => itemIndex === index ? { ...item, image: imageUrl } : item) } }));
      }
      else if (target.startsWith("dentist-clinic:")) {
        const key = target.split(":")[1];
        setProfile((current) => ({ ...current, dentistProfile: { ...(current.dentistProfile || {}), [key]: [...(current.dentistProfile?.[key] || []), { title: selection.file?.name?.replace(/\.[^.]+$/, "") || "Clinic image", image: imageUrl }] } }));
      }
      else if (target === "engineer-profile") {
        setProfile((current) => ({ ...current, engineerProfile: { ...(current.engineerProfile || {}), profilePhoto: imageUrl } }));
      }
      else if (/^engineer-service:\d+$/.test(target)) {
        const index = Number(target.split(":")[1]);
        setProfile((current) => ({ ...current, engineerProfile: { ...(current.engineerProfile || {}), services: (current.engineerProfile?.services || []).map((item, itemIndex) => itemIndex === index ? { ...item, image: imageUrl } : item) } }));
      }
      else if (/^engineer-project:\d+$/.test(target)) {
        const index = Number(target.split(":")[1]);
        setProfile((current) => ({ ...current, engineerProfile: { ...(current.engineerProfile || {}), projects: (current.engineerProfile?.projects || []).map((item, itemIndex) => itemIndex === index ? { ...item, images: [...(item.images || []), { title: selection.file?.name?.replace(/\.[^.]+$/, "") || "Project photo", image: imageUrl }] } : item) } }));
      }
      else if (target === "financial-profile") {
        setProfile((current) => ({ ...current, financialAdvisorProfile: { ...(current.financialAdvisorProfile || {}), profilePhoto: imageUrl } }));
      }
      else if (/^financial-(service|insight):\d+$/.test(target)) {
        const [mediaType, indexValue] = target.split(":");
        const index = Number(indexValue);
        const key = mediaType === "financial-service" ? "services" : "insights";
        setProfile((current) => ({ ...current, financialAdvisorProfile: { ...(current.financialAdvisorProfile || {}), [key]: (current.financialAdvisorProfile?.[key] || []).map((item, itemIndex) => itemIndex === index ? { ...item, image: imageUrl } : item) } }));
      }
      else if (target === "insurance-agent-profile") {
        setProfile((current) => ({ ...current, insuranceAgentProfile: { ...(current.insuranceAgentProfile || {}), profilePhoto: imageUrl } }));
      }
      else if (target === "insurance-agent-company-logo") {
        setProfile((current) => ({ ...current, insuranceAgentProfile: { ...(current.insuranceAgentProfile || {}), companyLogo: imageUrl } }));
      }
      else if (/^insurance-(product|service|achievement):\d+$/.test(target)) {
        const [mediaType, indexValue] = target.split(":");
        const index = Number(indexValue);
        const key = mediaType === "insurance-product" ? "products" : mediaType === "insurance-service" ? "services" : "achievements";
        const imageField = key === "products" ? "image" : "image";
        setProfile((current) => ({ ...current, insuranceAgentProfile: { ...(current.insuranceAgentProfile || {}), [key]: (current.insuranceAgentProfile?.[key] || []).map((item, itemIndex) => itemIndex === index ? { ...item, [imageField]: imageUrl } : item) } }));
      }
      else if (target === "astrologer-profile") {
        setProfile((current) => ({ ...current, astrologerProfile: { ...(current.astrologerProfile || {}), profilePhoto: imageUrl } }));
      }
      else if (/^astrologer-(service|package|testimonial):\d+$/.test(target)) {
        const [mediaType, indexValue] = target.split(":");
        const index = Number(indexValue);
        const key = mediaType === "astrologer-service" ? "services" : mediaType === "astrologer-package" ? "consultationPackages" : "testimonials";
        const imageKey = key === "testimonials" ? "clientPhoto" : "image";
        setProfile((current) => ({ ...current, astrologerProfile: { ...(current.astrologerProfile || {}), [key]: (current.astrologerProfile?.[key] || []).map((item, itemIndex) => itemIndex === index ? { ...item, [imageKey]: imageUrl } : item) } }));
      }
      else if (target === "graphic-designer-profile") {
        setProfile((current) => ({ ...current, graphicDesignerProfile: { ...(current.graphicDesignerProfile || {}), profilePhoto: imageUrl } }));
      }
      else if (/^graphic-(service|package):\d+$/.test(target)) {
        const [mediaType, indexValue] = target.split(":");
        const index = Number(indexValue);
        const key = mediaType === "graphic-service" ? "services" : "packages";
        setProfile((current) => ({ ...current, graphicDesignerProfile: { ...(current.graphicDesignerProfile || {}), [key]: (current.graphicDesignerProfile?.[key] || []).map((item, itemIndex) => itemIndex === index ? { ...item, image: imageUrl } : item) } }));
      }
      else if (/^graphic-project:\d+$/.test(target)) {
        const index = Number(target.split(":")[1]);
        setProfile((current) => ({ ...current, graphicDesignerProfile: { ...(current.graphicDesignerProfile || {}), projects: (current.graphicDesignerProfile?.projects || []).map((item, itemIndex) => itemIndex === index ? { ...item, images: [...(item.images || []), { title: selection.file?.name?.replace(/\.[^.]+$/, "") || "Project image", image: imageUrl }] } : item) } }));
      }
      else if (/^(portfolio|certification|testimonial):\d+$/.test(target)) {
        const [key, index] = target.split(":");
        const field = key === "certification" ? "certificateFile" : key === "testimonial" ? "image" : "image";
        updateProfile(key === "certification" ? "certifications" : key === "testimonial" ? "testimonials" : "portfolio", (profile[key === "certification" ? "certifications" : key === "testimonial" ? "testimonials" : "portfolio"] || []).map((item, itemIndex) => itemIndex === Number(index) ? { ...item, [field]: imageUrl } : item));
      }
      else updateProfile(target, imageUrl);
      notifySuccess("Image selected. Save changes to publish it.");
    } catch (requestError) { notifyError(requestError.message || "Could not upload this image."); }
    finally { setUploading(false); }
  }


  async function uploadResume(file) {
    if (!file) return;
    if (file.type !== "application/pdf") {
      notifyError("Please choose a PDF file.");
      return;
    }
    setUploading(true);
    try {
      const form = new FormData();
      form.append("resume", file);
      const result = await apiRequest(`/profile-cards/${productSlug}/resume`, {
        method: "POST",
        token,
        body: form,
      });
      updateProfile("resumeUrl", result.data.url);
      updateProfile("resumeFileName", file.name);
      notifySuccess("Resume uploaded. Save changes to publish it.");
    } catch (requestError) {
      notifyError(requestError.message || "Could not upload this PDF.");
    } finally {
      setUploading(false);
    }
  }

  async function uploadPdfFor(sectionKey, index, file) {
    if (!file) return;
    if (file.type !== "application/pdf") {
      notifyError("Choose a PDF file for this certificate.");
      return;
    }
    setUploading(true);
    try {
      const form = new FormData();
      form.append("resume", file);
      const result = await apiRequest(`/profile-cards/${productSlug}/resume`, {
        method: "POST",
        token,
        body: form,
      });
      setProfile((current) => ({
        ...current,
        [sectionKey]: {
          ...(current[sectionKey] || {}),
          certificates: (current[sectionKey]?.certificates || []).map((item, itemIndex) =>
            itemIndex === index
              ? { ...item, url: result.data.url, fileName: file.name }
              : item
          ),
        },
      }));
      notifySuccess("Certificate uploaded. Save changes to publish it.");
    } catch (requestError) {
      notifyError(requestError.message || "Could not upload this certificate.");
    } finally {
      setUploading(false);
    }
  }

  async function uploadRichTextImage(file) {
    if (!file) return "";
    setUploading(true);
    try {
      const form = new FormData();
      form.append("photo", file);
      const result = await apiRequest(`/profile-cards/${productSlug}/media`, {
        method: "POST",
        token,
        body: form,
      });
      return result.data.url;
    } finally {
      setUploading(false);
    }
  }

  async function saveProfile() {
    if (!["available", "error"].includes(slugAvailability.status)) {
      notifyError("Choose an available profile URL slug before saving.");
      return;
    }
    const invalidExperience = (profile.experience || []).find(
      (item) =>
        (item.role || item.company || item.from || item.city || item.country) &&
        ![item.role, item.company, item.from, item.city, item.country].every((value) =>
          String(value || "").trim()
        )
    );
    const invalidEducation = (profile.education || []).find(
      (item) =>
        (item.qualification || item.school) &&
        ![item.qualification, item.school].every((value) => String(value || "").trim())
    );
    const invalidCertification = (profile.certifications || []).find(
      (item) =>
        (item.name || item.issuer) &&
        ![item.name, item.issuer].every((value) => String(value || "").trim())
    );
    if (invalidExperience || invalidEducation || invalidCertification) {
      notifyError(
        "Complete the required fields in your experience, education, and certification entries before saving."
      );
      return;
    }
    setSaving(true);
    try {
      const synced = syncBuilderIntoProfile(profile, builderConfig);
      const result = await apiRequest(`/profile-cards/${productSlug}/profile`, {
        method: "PUT",
        token,
        body: {
          profile: {
            ...synced,
            professionCategory: savedCategory || profile.professionCategory,
            theme: selectedTheme,
            themeColor: synced.themeColor || selectedColor,
          },
        },
      });
      await refresh();
      notifySuccess(result.message || "Profile saved.");
    } catch (requestError) {
      notifyError(requestError.message || "Could not save profile changes.");
    } finally {
      setSaving(false);
    }
  }

  const navItems = [
    { id: "home", label: "Home", icon: Home },
    {
      id: "edit-content",
      label: "Professional Studio",
      icon: LayoutDashboard,
      ...(!savedCategory ? { badge: "Setup" } : {}),
    },
    { id: "leads", label: "Leads", icon: Inbox },
    { id: "email-signature", label: "Email Signature", icon: Mail },
    { id: "analytics", label: "Analytics", icon: BarChart3 },
    ...(dashboard?.canManageSubscription
      ? [{ id: "plan", label: "Plan details", icon: Receipt }]
      : []),
  ];

  const handleResetBuilder = () => {
    try {
      if (savedBuilderJson) setBuilderConfig(JSON.parse(savedBuilderJson));
      if (savedProfileJson) setProfile(JSON.parse(savedProfileJson));
    } catch {
      // Ignore parse errors
    }
  };

  const dirtyCount =
    (savedBuilderJson && JSON.stringify(builderConfig) !== savedBuilderJson ? 1 : 0) +
    (savedProfileJson && JSON.stringify(profile) !== savedProfileJson ? 1 : 0);

  const handleStartTour = useCallback(() => {
    setActiveTab("edit-content");
    setBuilderTab("content");
    window.setTimeout(() => setTourOpen(true), 80);
  }, []);

  const handleTourBeforeStep = useCallback((step) => {
    if (step?.builderTab) setBuilderTab(step.builderTab);
  }, []);

  const navGroups = [
    {
      label: "Workspace",
      items: navItems,
    },
    ...(savedCategory
      ? [
          {
            label: "Help",
            items: [
              {
                id: "quick-tour",
                label: "Quick tour",
                icon: HelpCircle,
                hasChevron: false,
                onClick: handleStartTour,
              },
            ],
          },
        ]
      : []),
  ];

  const visibleContent = config.sections.filter(
    (key) =>
      ![
        "products",
        "openingHours",
        "articles",
        "testimonials",
        "socialLinks",
        "customLinks",
        "faqs",
        "languages",
        "socialPosts",
        "gallery",
      ].includes(key)
  );

  const subStatus = dashboard?.subscription?.cancelAtPeriodEnd
    ? "cancels soon"
    : dashboard?.subscription?.status || "active";

  const displayName =
    profile.displayName || session?.user?.name || "Professional";
  const accountEmail =
    session?.user?.email || profile.contactEmail || "";
  const savedSlug = dashboard?.profile?.slug || profile.slug || "your-name";
  const savedPublicUrl = `${window.location.origin}/${encodeURIComponent(savedSlug)}`;

  const tailoredKey = categoryProfileKeyMap[savedCategory];
  const tailoredFilledCount = tailoredKey ? countFilledKeys(profile[tailoredKey]) : 0;
  const commonFilledCount = visibleContent.filter(
    (key) => Array.isArray(profile[key]) && profile[key].length > 0
  ).length;
  const CategoryIcon = categoryMeta?.icon || ShieldCheck;

  // Build unified category block definitions so ALL 15 tailored categories appear inside
  // DynamicBuilderPanel's "Add section to Body" popup & Body list (instead of separate cards above!)
  const renderActiveCategorySections = useCallback(() => {
    switch (savedCategory) {
      case "lawyer":
        return (
          <LawyerProfileSections
            profile={profile}
            onLawyerChange={(value) => updateProfile("lawyerProfile", value)}
          />
        );
      case "pandit":
        return (
          <PanditProfileSections
            profile={profile}
            onPanditChange={(value) => updateProfile("panditProfile", value)}
            onApplyMedia={applyMedia}
            onUploadCertificate={(index, file) => uploadPdfFor("panditProfile", index, file)}
            onUploadRichTextImage={uploadRichTextImage}
          />
        );
      case "doctor":
        return (
          <DoctorProfileSections
            profile={profile}
            onDoctorChange={(value) => updateProfile("doctorProfile", value)}
            onApplyMedia={applyMedia}
          />
        );
      case "photographer":
        return (
          <PhotographerProfileSections
            profile={profile}
            onPhotographerChange={(value) => updateProfile("photographerProfile", value)}
            onApplyMedia={applyMedia}
            onUploadRichTextImage={uploadRichTextImage}
          />
        );
      case "interior-designer":
        return (
          <InteriorDesignerProfileSections
            profile={profile}
            onInteriorDesignerChange={(value) =>
              updateProfile("interiorDesignerProfile", value)
            }
            onApplyMedia={applyMedia}
            onUploadRichTextImage={uploadRichTextImage}
          />
        );
      case "architect":
        return (
          <ArchitectProfileSections
            profile={profile}
            onArchitectChange={(value) => updateProfile("architectProfile", value)}
            onApplyMedia={applyMedia}
            onUploadCertificate={(index, file) => uploadPdfFor("architectProfile", index, file)}
            onUploadRichTextImage={uploadRichTextImage}
          />
        );
      case "makeup-artist":
        return (
          <MakeupArtistProfileSections
            profile={profile}
            onMakeupArtistChange={(value) => updateProfile("makeupArtistProfile", value)}
            onApplyMedia={applyMedia}
            onUploadRichTextImage={uploadRichTextImage}
          />
        );
      case "physiotherapist":
        return (
          <PhysiotherapistProfileSections
            profile={profile}
            onPhysiotherapistChange={(value) =>
              updateProfile("physiotherapistProfile", value)
            }
            onApplyMedia={applyMedia}
            onUploadCertificate={(index, file) =>
              uploadPdfFor("physiotherapistProfile", index, file)
            }
            onUploadRichTextImage={uploadRichTextImage}
          />
        );
      case "lic-agent":
        return (
          <LICAgentProfileSections
            profile={profile}
            onLICAgentChange={(value) => updateProfile("licAgentProfile", value)}
            onApplyMedia={applyMedia}
            onUploadRichTextImage={uploadRichTextImage}
          />
        );
      case "dentist":
        return (
          <DentistProfileSections
            profile={profile}
            onDentistChange={(value) => updateProfile("dentistProfile", value)}
            onApplyMedia={applyMedia}
            onUploadCertificate={(index, file) => uploadPdfFor("dentistProfile", index, file)}
            onUploadRichTextImage={uploadRichTextImage}
          />
        );
      case "engineer":
        return (
          <EngineerProfileSections
            profile={profile}
            onEngineerChange={(value) => updateProfile("engineerProfile", value)}
            onApplyMedia={applyMedia}
            onUploadRichTextImage={uploadRichTextImage}
          />
        );
      case "financial-advisor":
        return (
          <FinancialAdvisorProfileSections
            profile={profile}
            onFinancialAdvisorChange={(value) =>
              updateProfile("financialAdvisorProfile", value)
            }
            onApplyMedia={applyMedia}
            onUploadCertificate={(index, file) =>
              uploadPdfFor("financialAdvisorProfile", index, file)
            }
            onUploadRichTextImage={uploadRichTextImage}
          />
        );
      case "insurance-agent":
        return (
          <InsuranceAgentProfileSections
            profile={profile}
            onInsuranceAgentChange={(value) =>
              updateProfile("insuranceAgentProfile", value)
            }
            onApplyMedia={applyMedia}
            onUploadRichTextImage={uploadRichTextImage}
          />
        );
      case "astrologer":
        return (
          <AstrologerProfileSections
            profile={profile}
            onAstrologerChange={(value) => updateProfile("astrologerProfile", value)}
            onApplyMedia={applyMedia}
            onUploadRichTextImage={uploadRichTextImage}
          />
        );
      case "graphic-designer":
        return (
          <GraphicDesignerProfileSections
            profile={profile}
            onGraphicDesignerChange={(value) =>
              updateProfile("graphicDesignerProfile", value)
            }
            onApplyMedia={applyMedia}
            onUploadRichTextImage={uploadRichTextImage}
          />
        );
      default:
        return null;
    }
  }, [savedCategory, profile, updateProfile, applyMedia, uploadPdfFor, uploadRichTextImage]);

  const categorySpecs = useMemo(
    () => getCategorySectionSpecs(savedCategory),
    [savedCategory]
  );

  const categoryExtraBlockDefs = useMemo(
    () =>
      categorySpecs.map((sec) => ({
        ...sec,
        countItems: () => countCategorySectionFilled(sec, profile[sec.profileKey]),
        renderEditor: () => (
          <div className="dp-cat-single-view" data-cat-idx={sec.index}>
            {renderActiveCategorySections()}
          </div>
        ),
      })),
    [categorySpecs, profile, renderActiveCategorySections]
  );

  // Auto-seed the selected category's sections into builderConfig.blocks once on initial load
  const seededCategoryRef = useRef(new Set());
  useEffect(() => {
    if (loading || !savedCategory || !categorySpecs.length) return;
    if (seededCategoryRef.current.has(savedCategory)) return;
    const prefix = `cat-${savedCategory}-`;
    const alreadyHas = Array.isArray(builderConfig?.blocks) &&
      builderConfig.blocks.some((b) => String(b?.type || "").startsWith(prefix));
    seededCategoryRef.current.add(savedCategory);
    if (!alreadyHas) {
      const catBlocks = categorySpecs.map((sec) => ({
        id: `blk-${sec.type}`,
        type: sec.type,
        title: sec.title,
        variant: "card",
        visible: true,
        data: {},
      }));
      setBuilderConfig((current) => ({
        ...current,
        blocks: [...catBlocks, ...(Array.isArray(current?.blocks) ? current.blocks : [])],
      }));
    }
  }, [loading, savedCategory, categorySpecs, builderConfig?.blocks]);

  if (loading) {
    return (
      <>
        <SEO
          title="Professional Profile Studio | Blinq"
          description="Manage your tailored professional digital profile, portfolio, leads, and analytics."
          robots="noindex,nofollow"
        />
        <div className="bq-shell flex min-h-screen items-center justify-center p-6">
          <div className="bq-bento px-8 py-10">
            <Loader label="Loading your Professional Profile" />
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <SEO
        title="Professional Profile Studio | Blinq"
        description="Manage your tailored professional digital profile, portfolio, leads, and analytics."
        robots="noindex,nofollow"
      />

      <DashboardShell
        brandName="Blinq"
        brandTagline="Professional Profile"
        navGroups={navGroups}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        searchPlaceholder="Search workspace sections…"
        topStats={[
          {
            label: "Category",
            value: categoryMeta ? categoryMeta.label : "Unset",
            icon: CategoryIcon,
            tone: categoryMeta ? "mint" : "butter",
          },
          {
            label: "Profile",
            value: dashboard?.profile?.slug ? "Live" : "Draft",
            icon: Layers,
            tone: dashboard?.profile?.slug ? "sky" : "peach",
          },
          {
            label: "Plan",
            value: subStatus,
            icon: Sparkles,
            tone: subStatus === "active" ? "mint" : "peach",
          },
        ]}
        user={{
          name: displayName,
          email: accountEmail,
          profilePhoto: profile.profilePhoto || session?.user?.profilePhoto,
          role: categoryMeta ? categoryMeta.label : "Professional Profile",
        }}
        profileMenuItems={[
          ...navItems.map((item) => ({
            label: item.label,
            icon: item.icon,
            onClick: () => setActiveTab(item.id),
            arrow: item.id === "edit-content",
          })),
          {
            label: "Master Dashboard",
            icon: ExternalLink,
            onClick: () => navigate("/dashboard"),
          },
        ]}
        backToStoreTo="/dashboard"
        backToStoreLabel="Master Dashboard"
        onSignOut={() => {
          void signOut({ redirectToHome: true });
          navigate("/", { replace: true });
        }}
      >
        {activeTab === "home" && (
          <DashboardHome dashboardName="Professional Profile" />
        )}

        {activeTab === "edit-content" && !savedCategory && (
          <div className="flex flex-col gap-5">
            <PageHeader
              breadcrumbs={["Workspace", "Choose Category"]}
              title="Professional Studio"
              actions={
                <SecondaryButton onClick={handleManualRefresh} disabled={refreshing}>
                  <RefreshCw size={15} className={refreshing ? "animate-spin" : ""} />
                  {refreshing ? "Refreshing" : "Refresh"}
                </SecondaryButton>
              }
            />
            <ProfessionalCategoryPicker
              onConfirmCategory={handleLockCategory}
              saving={savingCategory}
            />
          </div>
        )}

        {activeTab === "edit-content" && savedCategory && (
          <section className="flex flex-col gap-5">
            <PageHeader
              breadcrumbs={["Workspace", "Professional Studio"]}
              title="Professional Studio"
              actions={
                <>
                  <SecondaryButton onClick={handleManualRefresh} disabled={refreshing}>
                    <RefreshCw size={15} className={refreshing ? "animate-spin" : ""} />
                    {refreshing ? "Refreshing" : "Refresh"}
                  </SecondaryButton>
                  <span data-tour="save-btn" className="inline-flex">
                    <PrimaryButton
                      onClick={saveProfile}
                      disabled={
                        saving ||
                        uploading ||
                        !["available", "error"].includes(slugAvailability.status)
                      }
                    >
                      {saving ? (
                        <Loader variant="button" label="Saving…" />
                      ) : (
                        <>
                          <Check size={16} /> Save changes
                        </>
                      )}
                    </PrimaryButton>
                  </span>
                </>
              }
            />

            {/* Locked Category Banner */}
            <article className="bq-bento flex flex-wrap items-center justify-between gap-4 border-[#e5bd4a]/45 px-6 py-4">
              <div className="flex min-w-0 items-center gap-4">
                <span
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white shadow-sm"
                  style={{
                    background:
                      categoryMeta?.banner ||
                      "linear-gradient(145deg, #2d261e 0%, #9c7946 100%)",
                  }}
                >
                  <CategoryIcon size={22} />
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-[17px] font-extrabold tracking-tight text-[#1e1d1a]">
                      {categoryMeta?.label || savedCategory} Profile
                    </h2>
                    <StatusPill tone="butter">
                      <span className="inline-flex items-center gap-1">
                        <Lock size={11} /> Locked
                      </span>
                    </StatusPill>
                  </div>
                  <p className="mt-0.5 text-[12.5px] text-[#6f6a5f]">
                    {categoryMeta?.sectionsHint ||
                      "Your profession category is permanently locked to keep your tailored sections consistent."}
                  </p>
                </div>
              </div>
              <span className="text-[11.5px] font-medium text-[#7a7364]">
                Category cannot be changed once selected
              </span>
            </article>

            {/* Quick KPI Bento */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <SummaryStatCard
                icon={CategoryIcon}
                label="Profession category"
                value={categoryMeta?.label || savedCategory}
                meta="Permanently locked"
                tone="butter"
              />
              <SummaryStatCard
                icon={Layers}
                label="Sections filled"
                value={String(tailoredFilledCount + commonFilledCount)}
                meta={`${tailoredFilledCount} tailored · ${commonFilledCount} common`}
                tone="mint"
              />
              <SummaryStatCard
                icon={Globe}
                label="Profile status"
                value={dashboard?.profile?.slug ? "Live" : "Draft"}
                meta={`/${savedSlug}`}
                tone={dashboard?.profile?.slug ? "sky" : "peach"}
              />
            </div>

            {/* Main Workspace + Sticky Standardized Mobile Preview */}
            <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-12">
              <div className="flex flex-col gap-5 xl:col-span-8">
                {/* Identity & Media Card (matches Creator/Business Studio) */}
                <article className="bq-bento flex flex-col gap-5 p-6">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#fef0b8] text-[#92400e]">
                        <User size={18} />
                      </span>
                      <div>
                        <h2 className="text-[17px] font-bold text-[#1e1d1a]">
                          Professional identity &amp; contact
                        </h2>
                        <p className="text-[12.5px] text-[#6f6a5f]">
                          Personal details shown at the top of your public profile.
                        </p>
                      </div>
                    </div>
                    <StatusPill tone={dashboard?.profile?.slug ? "mint" : "neutral"}>
                      {dashboard?.profile?.slug ? "Live" : "Draft"}
                    </StatusPill>
                  </div>

                  {/* Photo & Cover Row */}
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#ece4d2] bg-[#f8f3e6]/75 p-3.5">
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="bq-avatar-gold flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl text-[18px] font-bold text-[#1e1d1a]">
                          {profile.profilePhoto ? (
                            <img
                              src={apiAssetUrl(profile.profilePhoto)}
                              alt="Profile"
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            displayName.charAt(0).toUpperCase()
                          )}
                        </span>
                        <div className="min-w-0 leading-tight">
                          <strong className="block truncate text-[13.5px] font-bold text-[#1e1d1a]">
                            Profile photo
                          </strong>
                          <span className="text-[11.5px] text-[#6f6a5f]">
                            Avatar image
                          </span>
                        </div>
                      </div>
                      <MediaPicker
                        value={profile.profilePhoto}
                        category="profile"
                        compact
                        label={uploading ? "Uploading…" : "Change"}
                        onApply={(selection) => applyMedia("profilePhoto", selection)}
                        disabled={uploading}
                        supportingText=""
                      />
                    </div>
                  </div>

                  {/* Scalar Fields */}
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {config.fields.map(([label, key, type = "text"]) => (
                      <label
                        key={key}
                        className={`${labelClass} ${type === "textarea" ? "md:col-span-2" : ""}`}
                      >
                        <span>{label}</span>
                        {type === "textarea" ? (
                          <textarea
                            rows={3}
                            value={profile[key] || ""}
                            onChange={(event) =>
                              updateProfile(key, event.target.value)
                            }
                            className={`${inputClass} resize-y`}
                          />
                        ) : type === "tel" ? (
                          <PhoneNumberInput
                            value={profile[key]}
                            countryCode={profile[`${key}CountryCode`]}
                            onValueChange={(value) => updateProfile(key, value)}
                            onCountryCodeChange={(value) =>
                              updateProfile(`${key}CountryCode`, value)
                            }
                          />
                        ) : (
                          <input
                            type={type}
                            value={profile[key] || ""}
                            onChange={(event) =>
                              updateProfile(key, event.target.value)
                            }
                            className={inputClass}
                          />
                        )}
                      </label>
                    ))}

                    {/* Slug */}
                    <label className={`${labelClass} md:col-span-2`}>
                      <span>
                        Profile URL slug{" "}
                        <span className="text-[#b45309]">*</span>
                      </span>
                      <div className="flex items-center overflow-hidden rounded-[14px] border border-[#e3dac6] bg-[#fffdf8] transition focus-within:border-[#eab308] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#fde68a]/40">
                        <span className="border-r border-[#ece4d2] bg-[#f4ede0]/80 px-3 py-2.5 text-[13px] font-semibold text-[#6f6a5f]">
                          {window.location.host}/
                        </span>
                        <input
                          required
                          minLength={3}
                          maxLength={40}
                          pattern="[a-z0-9]+([-.][a-z0-9]+)*"
                          autoCapitalize="none"
                          autoComplete="off"
                          spellCheck="false"
                          value={profile.slug || ""}
                          onChange={(event) =>
                            updateProfile(
                              "slug",
                              event.target.value.toLowerCase()
                            )
                          }
                          placeholder="your.name"
                          className="w-full border-0 bg-transparent px-3 py-2.5 text-[13.5px] font-medium text-[#1e1d1a] outline-none"
                        />
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11.5px]">
                        <span
                          className={
                            slugAvailability.status === "available"
                              ? "font-semibold text-[#047857]"
                              : ["taken", "reserved", "format", "invalid", "error"].includes(
                                    slugAvailability.status
                                  )
                                ? "font-semibold text-[#b91c1c]"
                                : "text-[#7a7364]"
                          }
                        >
                          {slugAvailability.status === "checking" &&
                            "Checking availability…"}
                          {slugAvailability.status === "available" &&
                            "✓ This slug is available."}
                          {slugAvailability.status === "taken" &&
                            `Already taken.${slugAvailability.suggestion ? ` Try ${slugAvailability.suggestion}.` : ""}`}
                          {slugAvailability.status === "reserved" &&
                            "This slug is reserved. Choose another."}
                          {(slugAvailability.status === "format" ||
                            slugAvailability.status === "invalid") &&
                            "Use 3–40 lowercase letters, numbers, dots, or hyphens."}
                          {slugAvailability.status === "error" &&
                            "Could not check availability. Saving will validate it on the server."}
                          {["idle", "empty"].includes(slugAvailability.status) &&
                            "3–40 lowercase letters, numbers, dots, or hyphens."}
                        </span>
                        {slugAvailability.suggestion &&
                          slugAvailability.status === "taken" && (
                            <button
                              type="button"
                              onClick={() =>
                                updateProfile(
                                  "slug",
                                  slugAvailability.suggestion
                                )
                              }
                              className="rounded-lg border border-[#f2d079] bg-[#fef4d1] px-2.5 py-0.5 text-[11.5px] font-semibold text-[#92400e]"
                            >
                              Use {slugAvailability.suggestion}
                            </button>
                          )}
                      </div>
                    </label>
                  </div>

                  {/* Resume / CV PDF Row */}
                  <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#ece4d2] bg-[#f8f3e6]/75 px-4 py-3.5">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#fef0b8] text-[#92400e]">
                        <FileText size={18} />
                      </span>
                      <div className="min-w-0">
                        <strong className="block text-[13.5px] font-bold text-[#1e1d1a]">
                          Resume / CV (PDF)
                        </strong>
                        <span className="block text-[12px] text-[#6f6a5f]">
                          Upload a PDF file, up to 12 MB.
                        </span>
                        {profile.resumeUrl && (
                          <a
                            href={apiAssetUrl(profile.resumeUrl)}
                            target="_blank"
                            rel="noreferrer"
                            className="mt-0.5 inline-flex items-center gap-1 text-[12px] font-semibold text-[#9a7b2c] hover:underline"
                          >
                            {profile.resumeFileName || "View current resume"}
                            <ExternalLink size={12} />
                          </a>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#e3dac6] bg-[#fffdf8] px-4 py-2 text-[12.5px] font-semibold text-[#1e1d1a] transition hover:border-[#eab308] hover:bg-[#fef4d1]">
                        <Upload size={13} />
                        {uploading
                          ? "Uploading…"
                          : profile.resumeUrl
                          ? "Replace PDF"
                          : "Upload PDF"}
                        <input
                          type="file"
                          accept="application/pdf,.pdf"
                          disabled={uploading}
                          hidden
                          onChange={(event) => {
                            uploadResume(event.target.files?.[0]);
                            event.target.value = "";
                          }}
                        />
                      </label>
                      {profile.resumeUrl && (
                        <button
                          type="button"
                          onClick={async () => {
                            if (
                              await confirmAction({
                                title: "Remove your resume?",
                                message:
                                  "The PDF will be removed from your profile draft.",
                                confirmLabel: "Remove PDF",
                                tone: "danger",
                              })
                            ) {
                              updateProfile("resumeUrl", "");
                              updateProfile("resumeFileName", "");
                            }
                          }}
                          className="inline-flex items-center gap-1 rounded-xl border border-[#f3c5c5] bg-[#fdf0f0] px-2.5 py-1.5 text-[11.5px] font-semibold text-[#b91c1c] transition hover:bg-[#fbe1e1]"
                        >
                          <Trash2 size={12} /> Remove
                        </button>
                      )}
                    </div>
                  </div>
                </article>

                {/* Unified Profile Builder (Category Sections + Common Sections + 31 Templates + Drag-drop & Popup) */}
                <section className="flex flex-col gap-3">
                  <div className="px-1">
                    <p className="text-[10.5px] font-bold tracking-[0.14em] text-[#9a7b2c] uppercase">
                      {categoryMeta ? `${categoryMeta.label} & common builder` : "Shared across all professions"}
                    </p>
                    <h3 className="text-[18px] font-extrabold tracking-tight text-[#1e1d1a]">
                      Design &amp; profile sections
                    </h3>
                  </div>

                  <div className="dp-content-stack">
                    <DynamicBuilderPanel
                      profile={profile}
                      config={builderConfig}
                      onConfigChange={setBuilderConfig}
                      onProfileChange={updateProfile}
                      onApplyMedia={applyMedia}
                      uploading={uploading}
                      dirtyCount={dirtyCount}
                      saving={saving}
                      canSave={["available", "error"].includes(slugAvailability.status)}
                      onSave={saveProfile}
                      onReset={handleResetBuilder}
                      activeTab={builderTab}
                      onTabChange={setBuilderTab}
                      profileType="professional"
                      extraBlockDefs={categoryExtraBlockDefs}
                      addFieldHint={
                        categoryMeta
                          ? `Add ${categoryMeta.label} sections, experience, skills, maps & FAQs`
                          : "Add experience, education, skills, portfolio, services, maps & more"
                      }
                    />
                  </div>
                </section>
              </div>

              {/* Right Standardized Sticky Mobile Preview */}
              <aside className="flex flex-col items-center gap-5 xl:sticky xl:top-[96px] xl:col-span-4">
                <div data-tour="preview" className="flex justify-center">
                  <MobilePreviewFrame publicUrl={savedPublicUrl}>
                    <DynamicProfileView
                      profile={profile}
                      builderConfig={builderConfig}
                      preview
                      customBlockRenderer={(block, opts) =>
                        renderCategoryBlockContent(block, profile, opts)
                      }
                    />
                  </MobilePreviewFrame>
                </div>
              </aside>
            </div>
          </section>
        )}

        {activeTab === "leads" && (
          <DigitalProfileLeads productSlug={productSlug} />
        )}

        {activeTab === "email-signature" && (
          <EmailSignaturePanel
            breadcrumbs={["Workspace", "Email Signature"]}
            data={{
              name: profile.displayName || dashboard?.user?.name || "",
              title: profile.headline || profile.designation || savedCategory || "",
              company: profile.companyName || profile.firmName || profile.clinicName || profile.studioName || "",
              phone: profile.contactPhone
                ? `${profile.contactPhoneCountryCode || "+91"} ${profile.contactPhone}`.trim()
                : "",
              email: profile.contactEmail || dashboard?.user?.email || "",
              website: savedPublicUrl || profile.website || "",
              address:
                typeof profile.location === "string"
                  ? profile.location
                  : profile.address || "",
              photoUrl: profile.profilePhoto ? apiAssetUrl(profile.profilePhoto) : "",
              logoUrl: profile.logo ? apiAssetUrl(profile.logo) : "",
              coverUrl: profile.coverPhoto ? apiAssetUrl(profile.coverPhoto) : "",
              tagline: profile.tagline || "",
              qrCodeImage: dashboard?.qrCodeImage || "",
              socials: (builderConfig?.actions || [])
                .filter((a) => a.visible !== false && a.value)
                .map((a) => ({ platform: a.type || a.label, url: a.value })),
            }}
          />
        )}

        {activeTab === "analytics" && (
        <ProfileAnalyticsPanel productSlug={productSlug} profileUrl={savedPublicUrl} />
      )}

        {activeTab === "plan" && dashboard?.canManageSubscription && (
          <PlanDetailsPanel
            productSlug={productSlug}
            fallbackProductName="Professional Profile"
          />
        )}
      </DashboardShell>

      <QuickTourOverlay
        open={tourOpen}
        onClose={() => setTourOpen(false)}
        onBeforeStep={handleTourBeforeStep}
      />
    </>
  );
}

function ProfessionalInsights() {
  const { session } = useAuth();
  const [period, setPeriod] = useState("month");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    apiRequest(`/profile-cards/${productSlug}/insights?period=${period}`, {
      token: session?.accessToken,
    })
      .then((result) => {
        if (!cancelled) setData(result.data);
      })
      .catch((requestError) => {
        if (!cancelled) {
          notifyError(requestError.message || "Could not load profile analytics.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [period, session?.accessToken]);

  const totals = data?.totals || {};
  const chart = data?.chart || [];
  const countries = data?.countries || [];
  const maxCountry = Math.max(1, ...countries.map((item) => Number(item.count) || 0));
  const periodLabel =
    insightWindows.find(([key]) => key === period)?.[1] || "30 days";

  return (
    <section className="flex flex-col gap-5">
      <PageHeader
        breadcrumbs={["Workspace", "Analytics"]}
        title="Profile Analytics"
        actions={
          <div
            role="tablist"
            aria-label="Analytics time range"
            className="inline-flex rounded-full border border-[#e3dac6] bg-[#fffdf8]/90 p-1"
          >
            {insightWindows.map(([key, label]) => {
              const active = period === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setPeriod(key)}
                  className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold transition ${
                    active
                      ? "bg-gradient-to-r from-[#ffe88c] to-[#f8cf58] text-[#1e1d1a] shadow-2xs"
                      : "text-[#6f6a5f] hover:text-[#1e1d1a]"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        }
      />

      {loading && !data ? (
        <Loader variant="inline" label="Loading analytics..." />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <SummaryStatCard
              icon={Eye}
              label="Profile views"
              value={Number(totals.views || 0).toLocaleString("en-IN")}
              meta={`Last ${periodLabel}`}
              tone="mint"
            />
            <SummaryStatCard
              icon={Users}
              label="Unique visitors"
              value={Number(totals.uniqueVisitors || 0).toLocaleString("en-IN")}
              meta="Distinct sessions"
              tone="sky"
            />
            <SummaryStatCard
              icon={MousePointerClick}
              label="Link & CTA clicks"
              value={(
                (Number(totals.linkClicks) || 0) +
                (Number(totals.ctaClicks) || 0)
              ).toLocaleString("en-IN")}
              meta="Outgoing engagement"
              tone="butter"
            />
            <SummaryStatCard
              icon={Mail}
              label="Leads"
              value={Number(totals.leads || 0).toLocaleString("en-IN")}
              meta="Inquiries received"
              tone="violet"
            />
            <SummaryStatCard
              icon={Bookmark}
              label="Saves"
              value={Number(totals.saves || 0).toLocaleString("en-IN")}
              meta="Contact saves"
              tone="emerald"
            />
            <SummaryStatCard
              icon={Download}
              label="vCard downloads"
              value={Number(totals.vcardDownloads || 0).toLocaleString("en-IN")}
              meta="Saved to address book"
              tone="peach"
            />
          </div>

          <TrendAreaCard
            title={`Views & QR/NFC activity (${periodLabel})`}
            primaryLabel="Profile views"
            secondaryLabel="QR + NFC scans"
            data={chart.map((row) => ({
              label: row.label || "",
              views: Number(row.views) || 0,
              scans: (Number(row.qr) || 0) + (Number(row.nfc) || 0),
            }))}
            primaryKey="views"
            secondaryKey="scans"
            formatValue={(v) => Number(v || 0).toLocaleString("en-IN")}
          />

          <ProgressListCard
            title="Top visitor countries"
            items={countries.map((country, idx) => {
              const count = Number(country.count) || 0;
              const tones = ["mint", "sky", "butter", "violet", "peach"];
              return {
                key: `${country.name}-${idx}`,
                icon: Globe,
                label: country.name || "Unknown",
                value: count.toLocaleString("en-IN"),
                percent: Math.min(100, (count / maxCountry) * 100),
                tone: tones[idx % tones.length],
              };
            })}
            emptyText="Country breakdown appears when requests include location headers."
          />
        </>
      )}
    </section>
  );
}

function ProfessionalMobilePreview({
  profile = {},
  categoryMeta = null,
  theme = "clean",
  color = "#788879",
}) {
  const isDark = theme === "midnight";
  const accent = categoryMeta?.accent || getReadableAccent(color, theme);
  const btnFg = categoryMeta?.btnText || getAccentTextColor(color);
  const bannerBg =
    categoryMeta?.banner ||
    `linear-gradient(145deg, #2d261e 0%, ${color} 100%)`;
  const surfaceBg = isDark ? "#191917" : categoryMeta?.surface || "#faf7f0";
  const name = profile.displayName || categoryMeta?.sampleName || "Your name";
  const subtitle =
    profile.headline ||
    profile.companyName ||
    categoryMeta?.sampleRole ||
    "Professional profile";
  const links = (profile.socialLinks || [])
    .filter((link) => link?.url)
    .slice(0, 4);

  return (
    <div
      className={`flex min-h-full flex-col pb-5 ${isDark ? "text-[#f5f4ef]" : "text-[#1e1d1a]"}`}
      style={{ backgroundColor: surfaceBg }}
    >
      {/* Cover */}
      <div
        className="relative h-[104px] w-full overflow-hidden"
        style={{ background: bannerBg }}
      >
        {profile.coverPhoto && (
          <img
            src={apiAssetUrl(profile.coverPhoto)}
            alt="Professional profile cover banner"
            className="h-full w-full object-cover"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
        {categoryMeta?.label && (
          <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-0.5 text-[9.5px] font-bold text-[#1e1d1a] shadow-xs">
            <categoryMeta.icon size={10} />
            {categoryMeta.label}
          </span>
        )}
      </div>

      {/* Avatar & Identity */}
      <div className="relative -mt-9 flex flex-col items-center px-4 text-center">
        <div className="h-[68px] w-[68px] overflow-hidden rounded-full border-[3px] border-white bg-white shadow-md">
          {profile.profilePhoto ? (
            <img
              src={apiAssetUrl(profile.profilePhoto)}
              alt={name}
              className="h-full w-full object-cover"
            />
          ) : (
            <span
              className="flex h-full w-full items-center justify-center text-[24px] font-extrabold text-white"
              style={{ background: bannerBg }}
            >
              {name.slice(0, 1).toUpperCase()}
            </span>
          )}
        </div>

        <h1 className="mt-2.5 text-[16px] font-extrabold leading-tight tracking-tight">
          {name}
        </h1>
        <p
          className={`mt-0.5 text-[11px] font-medium ${
            isDark ? "text-[#b6b4ad]" : "text-[#6f6a5f]"
          }`}
        >
          {subtitle}
        </p>

        {profile.location && (
          <p
            className={`mt-0.5 text-[10px] ${
              isDark ? "text-[#9f9d95]" : "text-[#8a8375]"
            }`}
          >
            {profile.location}
          </p>
        )}

        {/* Primary CTA */}
        <div
          className="mt-3 w-full rounded-xl py-2 text-center text-[11.5px] font-bold shadow-xs"
          style={{ backgroundColor: accent, color: btnFg }}
        >
          {categoryMeta?.cta || "Save Contact"}
        </div>

        {profile.bio && (
          <p
            className={`mt-3 line-clamp-3 text-[11px] leading-relaxed ${
              isDark ? "text-[#cfcdc6]" : "text-[#4e4a41]"
            }`}
          >
            {profile.bio}
          </p>
        )}
      </div>

      {/* Quick Connect Links */}
      {links.length > 0 && (
        <div className="mt-3.5 px-4">
          <p className="mb-1.5 text-[9px] font-bold tracking-[0.14em] text-[#8a8375] uppercase">
            Connect
          </p>
          <div className="flex flex-wrap gap-1.5">
            {links.map((link, idx) => (
              <span
                key={link.url || idx}
                className={`rounded-lg border px-2.5 py-1 text-[10px] font-semibold ${
                  isDark
                    ? "border-white/10 bg-white/5 text-white"
                    : "border-[#e3dac6] bg-white text-[#1e1d1a]"
                }`}
              >
                {link.platform || "Link"} ↗
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Experience Snapshot */}
      {profile.experience?.length > 0 && (
        <div className="mt-3.5 px-4">
          <p className="mb-1.5 text-[9px] font-bold tracking-[0.14em] text-[#8a8375] uppercase">
            Experience
          </p>
          <div className="flex flex-col gap-1.5">
            {profile.experience.slice(0, 2).map((item, idx) => (
              <div
                key={idx}
                className={`rounded-xl border px-3 py-2 text-left ${
                  isDark
                    ? "border-white/10 bg-white/5"
                    : "border-[#e3dac6] bg-white"
                }`}
              >
                <strong className="block truncate text-[11px] font-bold">
                  {item.role || "Role"}
                </strong>
                <span className="block truncate text-[9.5px] opacity-70">
                  {item.company}
                  {item.from ? ` · ${item.from} – ${item.to || "Present"}` : ""}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Services / Skills Chips */}
      {profile.skills?.length > 0 && (
        <div className="mt-3.5 px-4">
          <p className="mb-1.5 text-[9px] font-bold tracking-[0.14em] text-[#8a8375] uppercase">
            Skills
          </p>
          <div className="flex flex-wrap gap-1">
            {profile.skills.slice(0, 5).map((item, idx) => (
              <span
                key={idx}
                className="rounded-full px-2 py-0.5 text-[9.5px] font-semibold"
                style={{ backgroundColor: `${accent}18`, color: accent }}
              >
                {typeof item === "string" ? item : item?.name}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Gallery */}
      {profile.gallery?.length > 0 && (
        <div className="mt-3.5 px-4">
          <p className="mb-1.5 text-[9px] font-bold tracking-[0.14em] text-[#8a8375] uppercase">
            Gallery
          </p>
          <div className="grid grid-cols-3 gap-1">
            {profile.gallery.slice(0, 3).map((item, idx) => (
              <img
                key={item._id || idx}
                src={apiAssetUrl(item.image)}
                alt={item.title || "Gallery"}
                className="aspect-square w-full rounded-lg object-cover"
              />
            ))}
          </div>
        </div>
      )}

      {/* Resume / Contact */}
      {(profile.resumeUrl || profile.contactEmail) && (
        <div className="mt-3.5 flex flex-col items-center gap-1 px-4 text-center text-[10px] opacity-75">
          {profile.resumeUrl && (
            <span className="inline-flex items-center gap-1 font-semibold">
              <FileText size={10} /> Resume PDF attached
            </span>
          )}
          {profile.contactEmail && (
            <span className="truncate">{profile.contactEmail}</span>
          )}
        </div>
      )}

      <footer className="mt-auto pt-6 text-center text-[9.5px] opacity-55">
        Blinq · Tap or scan to connect
      </footer>
    </div>
  );
}
