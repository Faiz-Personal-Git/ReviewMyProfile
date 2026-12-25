import {
  Award,
  Briefcase,
  CalendarClock,
  Car,
  ChevronRight,
  FileText,
  FolderKanban,
  Globe,
  GraduationCap,
  Handshake,
  HeartPulse,
  HelpCircle,
  Image as ImageIcon,
  IndianRupee,
  Languages,
  Link2,
  Luggage,
  Mail,
  Map as MapIcon,
  MapPin,
  MessageSquareQuote,
  Music,
  PawPrint,
  Phone,
  Play,
  ShoppingBag,
  Sparkles,
  Tag,
  User,
  Video,
  Wifi,
  Wrench,
} from "lucide-react";

function InstagramSvg({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function LinkedInSvg({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.05 8.22C14.37 8.22 13.43 9.14 12.97 9.89V8.5H9.6C9.64 9.39 9.6 19.5 9.6 19.5H12.97V13.36C12.97 13.02 13 12.69 13.1 12.45C13.37 11.78 13.98 11.09 15.02 11.09C16.37 11.09 17.07 12.12 17.07 13.62V19.5H20.44V13.02Z" />
    </svg>
  );
}

export function BrandGlyph({ type, size = 18 }) {
  switch (type) {
    case "phone":
      return <Phone size={size} strokeWidth={2.1} />;
    case "whatsapp":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M20 11.6a8 8 0 0 1-11.8 7L4 20l1.4-4.1A8 8 0 1 1 20 11.6Z" />
          <path d="M9.1 8.8c.2-.3.5-.3.7-.1l1.1 1.4c.1.2.1.5-.1.7l-.5.5c.4.8 1.2 1.6 2.1 2l.6-.6c.2-.2.5-.2.7-.1l1.4 1c.2.2.2.5.1.7-.4.6-1 .9-1.6.9-1.8-.1-4.3-2.5-4.7-4.7 0-.6.1-1.2.2-1.7Z" fill="currentColor" stroke="none" />
        </svg>
      );
    case "email":
      return <Mail size={size} strokeWidth={2.1} />;
    case "website":
      return <Globe size={size} strokeWidth={2.1} />;
    case "instagram":
      return <InstagramSvg size={size} />;
    case "youtube":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M21.6 7.2a2.7 2.7 0 0 0-1.9-1.9C18 4.8 12 4.8 12 4.8s-6 0-7.7.5a2.7 2.7 0 0 0-1.9 1.9C2 8.9 2 12 2 12s0 3.1.4 4.8a2.7 2.7 0 0 0 1.9 1.9c1.7.5 7.7.5 7.7.5s6 0 7.7-.5a2.7 2.7 0 0 0 1.9-1.9c.4-1.7.4-4.8.4-4.8s0-3.1-.4-4.8ZM10 15V9l5.2 3L10 15Z" />
        </svg>
      );
    case "linkedin":
      return <LinkedInSvg size={size} />;
    case "facebook":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.33-.04-1.56-.14-2.86-.14C11.93 2 10 3.66 10 6.7v2.8H7v4h3V22h4v-8.5Z" />
        </svg>
      );
    case "pinterest":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12.2 2C6.8 2 4 5.9 4 9.2c0 2 .8 3.8 2.4 4.4.3.1.5 0 .6-.3l.3-1.2c.1-.3 0-.4-.2-.7-.5-.6-.8-1.3-.8-2.3 0-3 2.2-5.6 5.8-5.6 3.2 0 4.9 1.9 4.9 4.5 0 3.4-1.5 6.3-3.7 6.3-1.2 0-2.1-1-1.8-2.3.3-1.5 1-3.1 1-4.1 0-1-.5-1.7-1.6-1.7-1.2 0-2.2 1.3-2.2 3 0 1.1.4 1.8.4 1.8L7.7 19c-.4 1.7-.1 3.7 0 3.9 0 .1.2.1.2 0 .1-.1 1.4-1.7 1.8-3.3l.7-2.6c.4.7 1.4 1.3 2.6 1.3 3.4 0 5.7-3.1 5.7-7.2C18.7 5.9 16 2 12.2 2Z" />
        </svg>
      );
    case "x":
      return (
        <svg width={size - 1} height={size - 1} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M18.2 2H21l-6.1 7L22 22h-5.6l-4.4-5.7L7 22H4.2l6.5-7.4L4 2h5.7l4 5.2L18.2 2Zm-1 18h1.5L8.9 3.9H7.3L17.2 20Z" />
        </svg>
      );
    case "appleMusic":
    case "spotify":
      return <Music size={size} strokeWidth={2} />;
    case "tiktok":
      return <Play size={size} strokeWidth={2} />;
    default:
      return <Link2 size={size} strokeWidth={2} />;
  }
}

export function BlockTypeIcon({ type, size = 18 }) {
  const icons = {
    about: User,
    socialPosts: Sparkles,
    gallery: ImageIcon,
    faq: HelpCircle,
    testimonials: MessageSquareQuote,
    languages: Languages,
    // Pet Safety
    petDetails: PawPrint,
    petHealth: HeartPulse,
    petNotes: FileText,
    // Family Safety
    familyMedical: HeartPulse,
    familyNotes: FileText,
    // Luggage Safety
    luggageDetails: Luggage,
    luggageIdentification: Tag,
    luggageNotes: FileText,
    // Vehicle Safety
    vehicleDetails: Car,
    vehicleNotes: FileText,
    // Business / Professional Profile
    experience: Briefcase,
    education: GraduationCap,
    certifications: Award,
    medicalInfo: HeartPulse,
    skills: Wrench,
    portfolio: FolderKanban,
    services: Sparkles,
    files: FileText,
    serviceAreas: MapPin,
    locationMap: MapIcon,
    // Interactive Utility Features
    upiPayment: IndianRupee,
    wifiShare: Wifi,
    catalogue: ShoppingBag,
    booking: CalendarClock,
    rateCard: Handshake,
    videos: Video,
  };
  const Icon = icons[type] || ChevronRight;
  return <Icon size={size} strokeWidth={1.9} />;
}
