import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  QrCode,
  ShieldCheck,
  Smartphone,
  Stethoscope,
  MessageCircle,
  RefreshCw,
  PawPrint,
  Droplets,
  MapPin,
  Clock3,
  UserRound,
  Package,
  Truck,
  Check,
  LockKeyhole,
} from "lucide-react";
import SEO from "../../components/common/SEO.jsx";
import DirectoryCardGrid from "../../components/common/DirectoryCardGrid.jsx";
import "./PetProfile.css";

const PET_ASSETS = "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets";

const petTags = [
  {
    title: "QR Pet Safety Tag — Round",
    shape: "Round",
    image: `${PET_ASSETS}/1793092100606-pet-tag-v1-.webp`,
    price: 599,
    originalPrice: 849,
    saving: 250,
    variant: "round",
    description: "Round metal tag · Silver, gold or rose gold",
    href: "/products/pet-safety-tag?variant=round",
  },
  {
    title: "QR Pet Safety Tag — Paw",
    shape: "Paw shape",
    image: `${PET_ASSETS}/1793092074799-pet-tag-v2.webp`,
    price: 899,
    originalPrice: 1249,
    saving: 350,
    variant: "paw",
    description: "Silver bone shape with a paw cut-out",
    href: "/products/pet-safety-tag?variant=paw",
  },
  {
    title: "QR Pet Safety Tag — Dual Heart",
    shape: "Dual heart",
    image: `${PET_ASSETS}/1793092118655-pet-tag-v3.webp`,
    price: 1099,
    originalPrice: 1549,
    saving: 450,
    variant: "dual-heart",
    description: "Silver heart tag with a separate name charm",
    href: "/products/pet-safety-tag?variant=dual-heart",
  },
];

const petTypes = [
  {
    eyebrow: "DOGS",
    title: "Dogs of every size",
    text: "From pups to large breeds, this dog ID tag clips to any collar and opens your dog's profile in one scan.",
    image: `${PET_ASSETS}/1782987346435-petdog.webp`,
    bullets: ["Fits any collar", "Survives walks, baths & rain"],
  },
  {
    eyebrow: "CATS",
    title: "Cats & kittens",
    text: "A lightweight cat QR ID tag that's comfortable for daily wear and gets your cat home fast if they slip outdoors.",
    image: `${PET_ASSETS}/1782987876633-pet-cat.webp`,
    bullets: ["Light & comfortable", "No bulky hardware"],
  },
  {
    eyebrow: "MEDICAL",
    title: "Pets with medical needs",
    text: "Add allergies, medication and your vet's number so a finder or clinic can act fast when it counts.",
    image: `${PET_ASSETS}/1782989482520-vet-pet-dog.webp`,
    bullets: ["Vet & medical notes", "Multiple emergency contacts"],
  },
  {
    eyebrow: "PREMIUM",
    title: "A metal tag built to last",
    text: "Every metal dog tag carries a QR code that any phone camera can scan, engraved with your pet's name and photo.",
    image: `${PET_ASSETS}/1782990039957-pet-dog-collar.webp`,
    bullets: ["Scans with any phone camera", "Built for years of daily wear"],
  },
];

const petBenefits = [
  {
    icon: Clock3,
    title: "One-time price, valid 7 years",
    text: "Pay once, with no monthly fees. The tag and its free pet safety profile stay active for 7 years.",
  },
  {
    icon: Smartphone,
    title: "No app, no battery",
    text: "Any phone camera opens your QR code pet ID tag. There is nothing to install and nothing to charge.",
  },
  {
    icon: LockKeyhole,
    title: "Your number stays off the collar",
    text: "Only your pet's name and photo are engraved, never your number. A finder reaches you through your pet's profile instead.",
  },
  {
    icon: Stethoscope,
    title: "Vet and medical notes",
    text: "Add allergies, medication and your vet's number so a finder or clinic can act fast.",
  },
  {
    icon: MessageCircle,
    title: "WhatsApp in one tap",
    text: "A finder can call or message you on WhatsApp straight from the profile, without saving your number.",
  },
  {
    icon: RefreshCw,
    title: "Edit anytime, no re-engraving",
    text: "Moved house or changed your number? Update the profile and every scan shows the latest details.",
  },
  {
    icon: PawPrint,
    title: "One QR scan, for dogs and cats",
    text: "Every tag opens with a QR scan from any phone camera, in designs for large dogs and kittens alike.",
  },
  {
    icon: Droplets,
    title: "Waterproof, built for daily wear",
    text: "It survives walks, baths and monsoon rain, in a metal finish made for years of daily wear.",
  },
  {
    icon: MapPin,
    title: "Finders can share their location",
    text: "On WhatsApp, a finder can send you their location, so you know where to come.",
  },
];

const howItWorks = [
  {
    number: "01",
    title: "Create Your Free Pet Profile",
    text: "Sign up free and add your pet's name, your contact, vet details and medical notes. It takes about 2 minutes, with no app to install.",
    image: `${PET_ASSETS}/1782994813785-pet-dog-profile.webp`,
    alt: "A pet owner viewing a digital pet safety profile on a phone",
  },
  {
    number: "02",
    title: "Attach the Tag to the Collar",
    text: "Clip the waterproof tag onto any collar. It's built to survive daily walks, baths and rain, year after year.",
    image: `${PET_ASSETS}/1782990039957-pet-dog-collar.webp`,
    alt: "A QR pet safety tag attached to a dog's collar",
  },
  {
    number: "03",
    title: "A Finder Scans & Reaches You",
    text: "Anyone who finds your pet scans the tag with a phone camera — no app — and opens the profile to call or WhatsApp you in one tap.",
    image: `${PET_ASSETS}/1782994114467-pet-lost-rescued.webp`,
    alt: "A pet owner reunited with a dog after finding it",
  },
];

const otherSafetyTags = [
  {
    title: "Vehicle Safety QR Sticker",
    image: `${PET_ASSETS}/1784290596153-product-images-7.webp`,
    price: 549,
    originalPrice: 699,
    saving: 150,
    href: "/products/vehicle-safety-qr-sticker",
  },
  {
    title: "Travel Safety Kit",
    image: `${PET_ASSETS}/1784628678982-chatgpt_image_jul_21_2026_03_40_01_pm.webp`,
    price: 899,
    originalPrice: 1249,
    saving: 350,
    href: "/products/travel-safety-kit?variant=pack-of-2",
  },
  {
    title: "Child Safety QR Tags",
    image: `${PET_ASSETS}/1783498928604-kids-safety-qr-bag-tag.webp`,
    price: 599,
    originalPrice: 849,
    saving: 250,
    href: "/products/child-safety-tags?variant=pack-of-2",
  },
];

const petFAQs = [
  {
    question: "What is a QR code pet ID tag?",
    answer: "A QR code pet ID tag is a waterproof collar tag linked to your pet's live digital profile. Its pet QR code opens with any phone camera, with no app, so a finder can see how to reach you and read your vet or medical notes.",
  },
  {
    question: "Does it work for both dogs and cats?",
    answer: "Yes. The same tag works for dogs of any size and for cats and kittens. Just pick the size and style that suits your pet.",
  },
  {
    question: "Are QR code pet ID tags more reliable than microchips?",
    answer: "They do different jobs, and many owners use both. A microchip can only be read by a vet or shelter scanner, so it helps once your pet reaches one. A QR code pet ID tag works with any phone camera, so the person who first finds your pet can call or WhatsApp you straight away. A tag can come off a collar while a chip can't, so a chip plus a tag covers both cases.",
  },
  {
    question: "Can I get QR code pet ID tags for multiple pets?",
    answer: "Yes. One Blinq account can hold a separate profile for each pet, and each tag opens its own pet's profile with their name, photo and needs. You can also see the profile views for each one.",
  },
  {
    question: "Can a QR code pet ID tag hold my pet's medical information?",
    answer: "Yes. Add allergies, medication and your vet's number to your pet's profile, and anyone who scans the tag can see them and pass them on to a clinic. You choose what is shown, and you can edit it anytime from your phone.",
  },
  {
    question: "Do you offer an NFC version?",
    answer: "No. Blinq pet tags are QR only, with no NFC chip inside. If you were looking for an NFC dog tag India-wide, a QR tag does the same job: any phone camera opens your pet's profile with no app, so almost every finder can use it.",
  },
  {
    question: "Which pet ID tag is most durable for active dogs and cats?",
    answer: "Every tag is engraved metal and waterproof for daily walks, baths and rain, with a QR code any phone camera can scan, so one tag suits active dogs and cats alike.",
  },
  {
    question: "Can I get a personalized pet tag?",
    answer: "Yes. Each tag carries your pet's own profile with their name, photo, your contact, and vet and medical details, all editable anytime from your phone. That makes it a personalized QR pet tag India-wide, without engraving your number on the collar.",
  },
  {
    question: "Which pet tag should I choose?",
    answer: "Pick the design you like: round from ₹599, paw at ₹899 or dual heart at ₹1,099. All three are engraved metal with a QR code and the same free profile. When people ask us for the best pet QR tag India buyers can get, the answer is whichever design suits your pet's collar.",
  },
  {
    question: "What happens if my pet is lost?",
    answer: "A finder scans the tag, opens your pet's profile and reaches you in one tap. That one scan turns a stranger into the reason your pet comes home. While you wait for the call, follow this first 24 hours plan for a lost pet.",
  },
  {
    question: "Where can I buy affordable QR code pet ID tags in India?",
    answer: "Online from Blinq. Each pet tag is a one-time buy, with prepaid checkout in INR and shipping across India. Order the pet QR tag online and set up your free profile in minutes.",
  },
  {
    question: "Do you ship the pet QR tag anywhere in India?",
    answer: "Yes. We ship the lost pet QR tag India-wide to any pin code. Orders are prepaid, the tag ships within 3 to 7 days, and your pet's profile goes live the moment you order.",
  },
  {
    question: "Is a QR pet tag better than a normal dog name tag?",
    answer: "A normal dog name tag only shows what was engraved, and the day your number changes, it is wrong. A QR code pet ID tag works as a smart pet ID tag for dogs and cats: it opens a live profile you can edit anytime, carries vet and medical notes, and lets a finder WhatsApp you in one tap. Many owners keep both: the engraved name for a quick read, the QR tag for everything else.",
  },
];

const petGuides = [
  {
    category: "PET SAFETY GUIDE",
    title: "How Pet QR Tags Work: Complete Guide to Smart Pet ID",
    description: "How pet QR tags work, explained step by step: what they are, what goes in the profile, and how QR tags beat traditional engraved pet tags at keeping details current.",
    date: "10 Apr 2026 · 5 min read",
    href: "/blog/how-pet-qr-tags-work",
  },
  {
    category: "COMPARISON",
    title: "QR Pet Tag vs GPS Tracker: Which Brings a Lost Dog Home in India?",
    description: "QR pet tag vs GPS tracker: what each one does, what a GPS tracker for dogs costs to run in India, and when one tag is enough.",
    date: "13 Nov 2026 · 5 min read",
    href: "/blog/qr-vs-gps-pet-tracker",
  },
  {
    category: "HOW-TO",
    title: "How to Make a Dog ID Tag with QR Code (No Technical Skills Needed)",
    description: "How to make a dog ID tag with a QR code in under 15 minutes: six steps, what to include on the profile, and where to print and attach the code.",
    date: "10 Apr 2026 · 4 min read",
    href: "/guides/how-to-make-dog-id-tag-qr",
  },
];

const comparisonFeatures = [
  { name: "Updated live, no reprinting", values: ["yes", "no", "yes", "yes"] },
  { name: "NFC tap + QR + link sharing", values: ["yes", "no", "no", "partial"] },
  { name: "Multiple profile types", values: ["yes", "no", "no", "partial"] },
  { name: "Multi-language profile", values: ["yes", "no", "partial", "no"] },
  { name: "Lead capture", values: ["yes", "no", "no", "no"] },
  { name: "Team / multi-user dashboard", values: ["yes", "no", "partial", "partial"] },
  { name: "Real-time analytics", values: ["yes", "no", "yes", "yes"] },
  { name: "One-time payment, no subscription", values: ["partial", "no", "yes", "yes"] },
];

function ComparisonValue({ value }) {
  if (value === "yes") return <span className="rp-compare-check">✓</span>;
  if (value === "partial") return <span className="rp-compare-partial">Partially</span>;
  return <span className="rp-compare-cross">×</span>;
}

/* This is the same Why Blinq comparison component used on Home.jsx. */
function WhyBlinq() {
  return (
    <section className="rp-why">
      <div className="rp-why__container">
        <div className="rp-why__heading">
          <span className="rp-eyebrow">THE BLINQ DIFFERENCE</span>
          <h2>Why Blinq</h2>
          <p>
            More than a paper card or a link page: Blinq is an NFC
            digital identity platform for India's small businesses,
            professionals and families.
          </p>
        </div>
        <div className="rp-compare-wrap">
          <table className="rp-compare">
            <thead>
              <tr>
                <th>Capability</th>
                <th className="rp-compare-featured">
                  <span className="rp-compare-brand">◉ Blinq</span>
                  <small>All-in-One</small>
                </th>
                <th>Paper Card<small>Printed</small></th>
                <th>Link-in-Bio<small>Linktree</small></th>
                <th>Other NFC Apps<small>Bling, Popl, etc.</small></th>
              </tr>
            </thead>
            <tbody>
              {comparisonFeatures.map((feature) => (
                <tr key={feature.name}>
                  <td>{feature.name}</td>
                  {feature.values.map((value, index) => (
                    <td
                      key={`${feature.name}-${index}`}
                      className={index === 0 ? "rp-compare-featured" : ""}
                    >
                      <ComparisonValue value={value} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

/* Same scroll-triggered counter component and homepage values. */
function EarlyTraction() {
  const sectionRef = useRef(null);
  const [started, setStarted] = useState(false);
  const [counts, setCounts] = useState([0, 0, 0]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started) setStarted(true);
      },
      { threshold: 0.35 }
    );
    const element = sectionRef.current;
    if (element) observer.observe(element);
    return () => observer.disconnect();
  }, [started]);

  useEffect(() => {
    if (!started) return undefined;
    const duration = 1800;
    const startTime = performance.now();
    let frame;
    const animate = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCounts([
        Math.round(1000 * eased),
        Math.round(750 * eased),
        Math.round(7 * eased),
      ]);
      if (progress < 1) frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [started]);

  const milestones = [
    { icon: UserRound, value: `${counts[0].toLocaleString("en-IN")}+`, label: "Identities created", note: "As of Nov 2026" },
    { icon: Package, value: `${counts[1].toLocaleString("en-IN")}+`, label: "Products shipped", note: "As of Nov 2026" },
    { icon: Truck, value: `${counts[2]}–10`, label: "Days to deliver", note: "Order to doorstep" },
  ];

  return (
    <section className={`rp-traction ${started ? "is-active" : ""}`} ref={sectionRef}>
      <div className="rp-traction__container">
        <div className="rp-traction__heading">
          <span className="rp-eyebrow">OUR JOURNEY SO FAR</span>
          <h2>Early Traction</h2>
          <p>Small steps. Meaningful connections.</p>
        </div>
        <div className="rp-traction__timeline">
          <div className="rp-traction__track" />
          <div className="rp-traction__progress" />
          {milestones.map((item, index) => {
            const Icon = item.icon;
            return (
              <article className={`rp-traction__item rp-traction__item--${index + 1}`} key={item.label}>
                <div className="rp-traction__icon"><Icon size={23} strokeWidth={1.8} /></div>
                <strong>{item.value}</strong>
                <h3>{item.label}</h3>
                <p>{item.note}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function ProductCard({ product }) {
  const discount = Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);
  return (
    <article className="catalog-product pet-product-card">
      <Link to={product.href} className="catalog-product__image" aria-label={`View ${product.title}`}>
        <img src={product.image} alt={`${product.title} engraved metal pet tag`} loading="lazy" decoding="async" />
        <span className="catalog-product__discount">SAVE {discount}%</span>
      </Link>
      <div className="catalog-product__info">
        <h3><Link to={product.href}>{product.title}</Link></h3>
        <p className="pet-product-card__shape">{product.description}</p>
        <div className="catalog-product__price">
          <strong>₹{product.price.toLocaleString("en-IN")}</strong>
          <del>₹{product.originalPrice.toLocaleString("en-IN")}</del>
        </div>
        <div className="catalog-product__saving">Save ₹{product.saving.toLocaleString("en-IN")}</div>
        <Link to={product.href} className="pet-product-card__link">Choose this design <ArrowUpRight size={14} /></Link>
      </div>
    </article>
  );
}

function PetTagCatalogue() {
  return (
    <section className="rp-catalogue pet-catalogue" id="pet-tags">
      <div className="rp-catalogue__container">
        <div className="rp-catalogue__header">
          <div>
            <span className="rp-eyebrow">THE PET SAFETY COLLECTION</span>
            <h2>Choose Your Pet Tag</h2>
            <p>Every tag is engraved metal with a QR code, in round, paw or dual-heart designs, each a one-time price with a free pet safety profile.</p>
          </div>
          <span className="rp-catalogue__count">3 DESIGNS</span>
        </div>
        <div className="rp-catalogue__grid">
          {petTags.map((product) => <ProductCard product={product} key={product.variant} />)}
        </div>
      </div>
    </section>
  );
}

function PetTagSpotlight() {
  return (
    <section className="pet-tag-spotlight">
      <div className="pet-tag-spotlight__visual">
        <img
          src={`${PET_ASSETS}/1793092083973-pet-tag-v2.webp`}
          alt="Custom engraved QR pet safety tag with a pet portrait"
          loading="lazy"
          decoding="async"
        />
        <span className="pet-tag-spotlight__badge">CUSTOM ENGRAVING</span>
      </div>
      <div className="pet-tag-spotlight__content">
        <span className="rp-eyebrow">MADE PERSONAL, MADE TO LAST</span>
        <h2>QR Pet Safety Tag</h2>
        <p>
          This custom pet tag is engraved with your pet's name and a photo portrait or ear outline. If your pet goes missing, a finder can open its safety profile by scanning the QR code with a phone camera, and no app is required.
        </p>
        <ul>
          <li><Check size={15} /> Paw (bone shape with a paw cut-out) or dual heart in silver; round in silver, gold or rose gold</li>
          <li><Check size={15} /> Engraved photo portrait or ear outline, with your pet's name</li>
          <li><Check size={15} /> A QR scan with any phone camera opens your pet's safety profile</li>
          <li><Check size={15} /> Finders can call or WhatsApp you, and you control what they see</li>
          <li><Check size={15} /> Pay once, with 7 years of validity and nothing to renew</li>
        </ul>
        <div className="pet-tag-spotlight__actions">
          <Link to="/products/pet-safety-tag?variant=paw" className="rp-button rp-button--dark">Explore pet tags <ArrowRight size={15} /></Link>
          <span>One-time purchase · 7-year validity</span>
        </div>
      </div>
    </section>
  );
}


function LostPetComparison() {
  const rows = [
    { oldTitle: "Exposed", oldText: "Phone number engraved for everyone to see.", newTitle: "Private", newText: "A finder scans the tag to open your pet's profile." },
    { oldTitle: "Medical", oldText: "No room for vet or medical details.", newTitle: "On file", newText: "Your contact, vet and medical notes in one place." },
    { oldTitle: "New number", oldText: "Number changes? Buy and engrave a new tag.", newTitle: "Same tag", newText: "Update details anytime, no re-printing." },
    { oldTitle: "Unreachable", oldText: "Nothing happens if the finder can't call right away.", newTitle: "Reachable", newText: "Call or WhatsApp you in one tap, no saved contact." },
  ];
  return (
    <section className="pet-compare-section">
      <div className="pet-compare-section__container">
        <div className="pet-compare-section__heading">
          <span className="rp-eyebrow">A SMARTER KIND OF PET ID</span>
          <h2>If Your Pet Is Lost, <em>Every Second Counts</em></h2>
          <p>A plain engraved tag exposes your number and can't carry medical details. A lost pet QR tag opens a full profile the moment it's scanned, so a finder knows exactly how to help.</p>
        </div>
        <div className="pet-compare-table">
          {rows.map((row) => (
            <div className="pet-compare-row" key={row.oldTitle}>
              <div className="pet-compare-row__old"><span>TRADITIONAL TAG</span><strong>{row.oldTitle}</strong><p>{row.oldText}</p></div>
              <div className="pet-compare-row__arrow" aria-hidden="true">→</div>
              <div className="pet-compare-row__new"><span>QR PET ID TAG</span><strong>{row.newTitle}</strong><p>{row.newText}</p></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function PetUseCases() {
  return (
    <section className="pet-use-cases">
      <div className="pet-use-cases__container">
        <div className="pet-section-heading">
          <span className="rp-eyebrow">WHERE IT FITS</span>
          <h2>One Tag for <em>Every Pet</em> at Home</h2>
          <p>From playful pups to indoor cats and pets with medical needs — there's a tag and a profile that fits.</p>
        </div>
        <div className="pet-use-cases__grid">
          {petTypes.map((item) => (
            <article className="pet-use-card" key={item.eyebrow}>
              <div className="pet-use-card__image"><img src={item.image} alt={item.title} loading="lazy" /></div>
              <div className="pet-use-card__content">
                <span>{item.eyebrow}</span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
                <ul>{item.bullets.map((bullet) => <li key={bullet}><Check size={13} />{bullet}</li>)}</ul>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function PetBenefits() {
  return (
    <section className="pet-benefits">
      <div className="pet-benefits__container">
        <div className="pet-section-heading pet-section-heading--dark">
          <span className="rp-eyebrow">MADE FOR INDIAN PET PARENTS</span>
          <h2>Why It's the Best Pet QR Tag <em>in India</em></h2>
          <p>Everything your dog or cat needs to get home fast — with a profile you control and a tag built for daily life.</p>
        </div>
        <div className="pet-benefits__grid">
          {petBenefits.map((item, index) => {
            const Icon = item.icon;
            return (
              <article className="pet-benefit" key={item.title}>
                <span className="pet-benefit__number">{String(index + 1).padStart(2, "0")}</span>
                <div className="pet-benefit__icon"><Icon size={20} strokeWidth={1.7} /></div>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function HowItWorks() {
  return (
    <section className="pet-how" id="how-it-works">
      <div className="pet-how__container">
        <div className="pet-section-heading">
          <span className="rp-eyebrow">THREE SIMPLE STEPS</span>
          <h2>How a QR Code Pet ID Tag <em>Works</em></h2>
        </div>
        <div className="pet-how__grid">
          {howItWorks.map((step) => (
            <article className="pet-how-card" key={step.number}>
              <div className="pet-how-card__image"><img src={step.image} alt={step.alt} loading="lazy" /></div>
              <div className="pet-how-card__content">
                <span>{step.number}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function MoreSafetyTags() {
  return (
    <section className="rp-catalogue pet-more-tags">
      <div className="rp-catalogue__container">
        <div className="rp-catalogue__header">
          <div>
            <span className="rp-eyebrow">EXPLORE THE SAFETY RANGE</span>
            <h2>More Safety Tags</h2>
          </div>
          <span className="rp-catalogue__count">3 PRODUCTS</span>
        </div>
        <div className="rp-catalogue__grid">
          {otherSafetyTags.map((product) => {
            const discount = Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);
            return (
              <article className="catalog-product pet-product-card" key={product.title}>
                <Link to={product.href} className="catalog-product__image" aria-label={`View ${product.title}`}>
                  <img src={product.image} alt={product.title} loading="lazy" />
                  <span className="catalog-product__discount">SAVE {discount}%</span>
                </Link>
                <div className="catalog-product__info">
                  <h3><Link to={product.href}>{product.title}</Link></h3>
                  <div className="catalog-product__price"><strong>₹{product.price.toLocaleString("en-IN")}</strong><del>₹{product.originalPrice.toLocaleString("en-IN")}</del></div>
                  <div className="catalog-product__saving">Save ₹{product.saving.toLocaleString("en-IN")}</div>
                  <Link to={product.href} className="pet-product-card__link">Explore product <ArrowUpRight size={14} /></Link>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function PetFAQ() {
  return (
    <section className="rp-faq pet-faq" id="faqs">
      <div className="rp-faq__container">
        <div className="rp-faq__heading">
          <span className="rp-eyebrow">NEED TO KNOW MORE?</span>
          <h2>QR Code Pet ID Tag FAQs</h2>
        </div>
        <div className="rp-faq__list">
          {petFAQs.map((faq) => (
            <details className="rp-faq__item" key={faq.question}>
              <summary><span>{faq.question}</span><span className="faq-toggle-icon" aria-hidden="true" /></summary>
              <div className="rp-faq__answer">{faq.answer}</div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function PetGuides() {
  return (
    <section className="pet-guides">
      <div className="pet-guides__container">
        <div className="pet-guides__heading">
          <div>
            <span className="rp-eyebrow">LEARN MORE</span>
            <h2>Guides for Pet Owners</h2>
            <p>How pet QR tags work, how they compare with GPS trackers and how to set one up.</p>
          </div>
          <span className="pet-guides__note">TIPS FOR PET PARENTS</span>
        </div>
        <div className="pet-guides__grid">
          {petGuides.map((guide) => (
            <article className="pet-guide-card" key={guide.title}>
              <span className="pet-guide-card__category">{guide.category}</span>
              <h3><Link to={guide.href}>{guide.title}</Link></h3>
              <p>{guide.description}</p>
              <div className="pet-guide-card__footer"><span>{guide.date}</span><Link to={guide.href} aria-label={`Read ${guide.title}`}><ArrowUpRight size={16} /></Link></div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function PetResources() {
  const resources = [
    { title: "QR Pet Tag", subtitle: "Pet safety product", href: "/products/pet-safety-tag" },
    { title: "How Pet QR Tags Work", subtitle: "Helpful guide", href: "/blog/how-pet-qr-tags-work" },
    { title: "Lost Pet Prevention Tips", subtitle: "Pet safety guide", href: "/lost-pet-prevention-tips" },
    { title: "All QR Safety Tags", subtitle: "Browse products", href: "/products" },
    { title: "Best Pet ID Options in India", subtitle: "Buying guide", href: "/best-pet-id-options-india" },
    { title: "Make a Dog ID Tag With QR", subtitle: "Step-by-step guide", href: "/guides/how-to-make-dog-id-tag-qr" },
    { title: "Family Safety Profile", subtitle: "Family safety", href: "/family-safety" },
  ];
  return <DirectoryCardGrid eyebrow="EXPLORE MORE" title="More Pet Safety" accentTitle="from Blinq." description="Find pet tags, practical advice and related safety profiles for your companion." countLabel={`${resources.length} RESOURCES`} items={resources} />;
}

function PetCTA() {
  return (
    <section className="rp-identity-cta pet-final-cta">
      <div className="rp-identity-cta__inner">
        <div className="rp-identity-cta__content">
          <span className="rp-eyebrow">A SAFER WAY HOME</span>
          <h2>Get Your Pet's QR ID Tag Today</h2>
          <p>Give your dog or cat the fastest way home. Choose a design, share your pet's photo and set up the free safety profile.</p>
          <div className="rp-identity-cta__actions">
            <Link to="/products/pet-safety-tag?variant=round" className="rp-cta-button rp-cta-button--light">Get your pet's tag <ArrowRight size={15} /></Link>
            <Link to="/products/pet-safety-tag" className="rp-cta-button rp-cta-button--outline">Explore all designs</Link>
          </div>
          <div className="rp-identity-cta__note">One-time price <span>·</span> Ships across India <span>·</span> Multi-language support</div>
        </div>
        <div className="rp-identity-cta__visual">
          <img src="https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1795087830372-pet.webp" alt="A pet safety profile displayed on a phone" loading="lazy" />
        </div>
      </div>
    </section>
  );
}

export default function PetProfile() {
  const pageSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "QR Code Pet ID Tag: One Scan Brings Your Dog or Cat Home",
    description: "A QR code pet ID tag linked to your pet's digital safety profile, with contact details, vet information and medical notes.",
    url: `${import.meta.env.VITE_SITE_URL || window.location.origin}/pet-id-profile`,
  };

  return (
    <>
      <SEO
        title="QR Code Pet ID Tag | Dog & Cat Safety Profile"
        description="Clip a QR code pet ID tag to your dog's or cat's collar. A finder scans it with any phone camera, sees your contact, vet and medical notes, and reaches you in one tap."
        path="/pet-id-profile"
        image={`${PET_ASSETS}/pet-id/Pet%20%281%29.webp`}
        structuredData={pageSchema}
      />

      <main className="rp-home rp-pet-page">
        <section className="rp-hero">
          <div className="rp-hero__copy">
            <div className="rp-eyebrow"><span className="rp-eyebrow__dot" />PET SAFETY QR TAGS</div>
            <h1>One scan brings your <em>pet home.</em></h1>
            <p>Clip a QR code pet ID tag to your dog's or cat's collar. A finder scans it with any phone camera, sees your contact, vet and medical notes, and reaches you in one tap. Update the free profile anytime.</p>
            <div className="rp-hero__actions">
              <a href="#pet-tags" className="rp-button rp-button--dark">Choose your pet tag <ArrowRight size={16} /></a>
              <a href="#how-it-works" className="rp-button rp-button--outline">See how it works</a>
            </div>
            <div className="rp-hero__footnote"><QrCode size={15} />SCAN TO OPEN PET PROFILE · NO APP REQUIRED</div>
            <div className="pet-hero__assurances"><span><ShieldCheck size={14} /> Waterproof & daily-wear</span><span><Smartphone size={14} /> No app · No battery</span><span><MessageCircle size={14} /> WhatsApp + multi-language</span></div>
          </div>
          <div className="rp-hero__visual pet-hero__visual">
            <img src="https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/pet-id/Pet%20%281%29.webp" alt="Dogs, cats and other pets wearing QR code safety tags" loading="eager" fetchPriority="high" decoding="async" />
            <div className="rp-hero__image-note"><span>MADE FOR EVERY PET</span><b>A safer way home.</b></div>
          </div>
        </section>

        <section className="rp-intro-strip pet-intro-strip">
          <div><span className="rp-eyebrow">MADE FOR PETS & THEIR PEOPLE</span><p>A little tag.<br /><em>A faster way home.</em></p></div>
          <div className="rp-intro-strip__right"><span>01</span><i /><span>02</span><i /><span>03</span><small>SCAN · CONNECT · REUNITE</small></div>
        </section>

        <PetTagCatalogue />
        <PetTagSpotlight />
        <LostPetComparison />
        <PetUseCases />
        <PetBenefits />
        <HowItWorks />
        <MoreSafetyTags />
        <EarlyTraction />
        <PetFAQ />
        <PetGuides />
        <PetResources />
        <WhyBlinq />
        <PetCTA />
      </main>
    </>
  );
}
