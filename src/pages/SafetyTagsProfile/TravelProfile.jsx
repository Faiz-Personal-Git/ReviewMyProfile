import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  QrCode,
  Package,
  UserRound,
  Truck,
  Plane,
  TrainFront,
  School,
  BriefcaseBusiness,
  Bell,
  MapPin,
  Image as ImageIcon,
  LockKeyhole,
  RefreshCw,
  ShieldCheck,
  Check,
} from "lucide-react";
import SEO from "../../components/common/SEO.jsx";
import "./TravelProfile.css";

const TRAVEL_ASSETS = "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets";
const TRAVEL_PAGE_ASSETS = `${TRAVEL_ASSETS}/travel-profile`;

const travelPacks = [
  {
    title: "Travel Safety Kit — Pack of 2",
    description: "One tag for your checked suitcase and one for your cabin bag.",
    price: 899,
    originalPrice: 1249,
    saving: 350,
    image: `${TRAVEL_ASSETS}/1784628678982-chatgpt_image_jul_21_2026_03_40_01_pm.webp`,
    href: "/products/travel-safety-kit",
    label: "PACK OF 2",
  },
  {
    title: "Travel Safety Kit — Pack of 3",
    description: "Cover a family case, cabin bag and a stroller or laptop bag — with a spare.",
    price: 1099,
    originalPrice: 1549,
    saving: 450,
    image: `${TRAVEL_ASSETS}/1793180161680-profiletap-luggage-tags-and-suitcases.webp`,
    href: "/products/travel-safety-kit",
    label: "PACK OF 3",
  },
];

const trustLogos = [
  { name: "Axis Bank", image: `${TRAVEL_ASSETS}/1792668186767-logo-7artboard-30.png` },
  { name: "ChessMates", image: `${TRAVEL_ASSETS}/1792668187145-logo-7artboard-40.png` },
  { name: "House of Pras", image: `${TRAVEL_ASSETS}/1792668187213-logo-7artboard-60.png` },
  { name: "Media Barn", image: `${TRAVEL_ASSETS}/1792668187280-logo-7artboard-20.png` },
  { name: "United Registrar of Systems", image: `${TRAVEL_ASSETS}/1792668187361-logo-3artboard-100.png` },
  { name: "Dream Design Infra", image: `${TRAVEL_ASSETS}/1792668187444-logo-3artboard-90.png` },
  { name: "Gee Carbons", image: `${TRAVEL_ASSETS}/1792668187514-logo-3artboard-80.png` },
  { name: "Learning Labs & Studio", image: `${TRAVEL_ASSETS}/1792668187630-learning-labsartboard-10.png` },
  { name: "C99 Media", image: `${TRAVEL_ASSETS}/1792668187729-c99artboard-10.png` },
];

const travelUseCases = [
  {
    eyebrow: "AIR TRAVEL",
    title: "Suitcases & cabin bags",
    text: "Bags get swapped at the carousel or sent on the wrong flight. With a tag on the handle, an airline desk or another passenger can reach you without your number printed on it.",
    image: `${TRAVEL_ASSETS}/1783061893292-luggage-pickup.webp`,
    alt: "Traveller reaching for a suitcase with a QR luggage tag at an airport baggage carousel",
    icon: Plane,
    points: ["Reach you without your number on the bag", "Works on domestic and international flights"],
  },
  {
    eyebrow: "TRAINS & BUSES",
    title: "Backpacks on trains and buses",
    text: "Overnight trains and long bus rides are where backpacks get left behind. Clip a tag to the strap and whoever finds it can call you from your profile.",
    image: `${TRAVEL_ASSETS}/1783063681965-traveler-station.webp`,
    alt: "Traveller carrying a backpack with a QR luggage tag at a train station",
    icon: TrainFront,
    points: ["Fits straps, zips and handles", "Finder reaches you in one scan"],
  },
  {
    eyebrow: "SCHOOL & KIDS",
    title: "School bags and kids' gear",
    text: "A lost school bag, water bottle or lunch box can come back without a child's name and number printed on it. A teacher can reach a parent in one scan.",
    image: `${TRAVEL_ASSETS}/1783064378171-student.png`,
    alt: "School student carrying a backpack with a QR tag attached",
    icon: School,
    points: ["Child's details stay off the bag", "A teacher reaches a parent in one scan"],
  },
  {
    eyebrow: "EVERYDAY",
    title: "Gym, laptop and handbags",
    text: "Left a laptop bag in a cab boot or a gym bag at a cafe? A lost-and-found QR tag turns an everyday bag into one a stranger can return.",
    image: `${TRAVEL_ASSETS}/1783073894294-gym-rat.webp`,
    alt: "Gym user carrying a sports bag with a QR luggage tag",
    icon: BriefcaseBusiness,
    points: ["One account for every bag", "Call or WhatsApp you after one scan"],
  },
];

const travelFeatures = [
  {
    icon: QrCode,
    title: "QR on both sides, NFC inside",
    text: "Whichever side faces up on the belt can be scanned with any phone camera. An NFC phone can open the same profile with a tap.",
    image: `${TRAVEL_ASSETS}/1793180532727-profiletap-smart-tag-system.webp`,
    alt: "Smart luggage tags showing QR codes on both sides and NFC tap functionality",
  },
  {
    icon: Bell,
    title: "Know when it's scanned",
    text: "Get a scan alert with the location, and see how often your travel profile is viewed.",
    image: `${TRAVEL_ASSETS}/1793180540358-smart-luggage-tracking-alert.webp`,
    alt: "Phone showing an instant luggage tag scan alert and scan location",
  },
  {
    icon: ImageIcon,
    title: "A bag photo for the finder",
    text: "Add a photo of each bag so a finder or airline desk can confirm it is the right case before contacting you.",
    image: `${TRAVEL_ASSETS}/1793180742836-smart-luggage-tag-and-matching-app-interface.webp`,
    alt: "Travel profile with a photo of the suitcase and a call owner button",
  },
  {
    icon: LockKeyhole,
    title: "Nothing personal printed",
    text: "Your name, number and address are not printed on the tag. They sit on the profile you control, and you choose what a finder sees.",
    image: `${TRAVEL_ASSETS}/1793180789980-jungle-themed-privacy-luggage-tag.webp`,
    alt: "QR luggage tag showing that no name or address is printed on the tag",
  },
  {
    icon: RefreshCw,
    title: "Update details mid-trip",
    text: "Change the contact number or hotel address from your phone, and the tag stays the same. The next scan shows the updated details.",
    image: `${TRAVEL_ASSETS}/1793180930980-edit-travel-profile-tag-mockup.webp`,
    alt: "Phone interface for editing a travel profile while keeping the same luggage tag",
  },
  {
    icon: ShieldCheck,
    title: "Waterproof PVC for baggage belts",
    text: "The durable PVC tag is built for rain, rough handling and baggage carousels, with a QR code on both sides.",
    image: `${TRAVEL_ASSETS}/1793180975108-durable-pvc-luggage-tag-on-carousel.webp`,
    alt: "Durable PVC QR luggage tag attached to a suitcase on a baggage carousel",
  },
];

const travelSteps = [
  {
    number: "01",
    title: "Set Up Your Travel Profile",
    text: "Add your contact details, a backup contact, a bag photo and the address you want the bag returned to. It takes about 2 minutes, with no app.",
    image: `${TRAVEL_ASSETS}/1793180150259-my-bags-app-and-colorful-luggage-tag.webp`,
    alt: "Travel profile on a phone with bag photo and contact options",
  },
  {
    number: "02",
    title: "Loop a Tag Onto Each Bag",
    text: "Thread it through the handle of the suitcase, backpack or school bag. One tag per bag, with a spare in the pack of 3.",
    image: `${TRAVEL_ASSETS}/1793180161680-profiletap-luggage-tags-and-suitcases.webp`,
    alt: "Two suitcases carrying smart QR luggage tags with a spare tag",
  },
  {
    number: "03",
    title: "A Finder Scans and Calls You",
    text: "They scan the QR code or tap the tag, see your profile and bag photo, and call or WhatsApp you from there. On WhatsApp they can also send you their location.",
    image: `${TRAVEL_ASSETS}/1793180174392-qr-luggage-tag-lost-item-profile.webp`,
    alt: "Finder scanning a QR luggage tag and viewing the bag owner contact profile",
  },
];

const moreSafetyTags = [
  {
    title: "Vehicle Safety QR Sticker",
    price: 549,
    originalPrice: 699,
    saving: 150,
    image: `${TRAVEL_ASSETS}/1784290596153-product-images-7.webp`,
    href: "/products/vehicle-safety-qr-sticker",
  },
  {
    title: "QR Pet Safety Tag",
    price: 899,
    originalPrice: 1249,
    saving: 350,
    image: `${TRAVEL_ASSETS}/1793092106087-pet-tag-v1-.webp`,
    href: "/products/pet-safety-tag?variant=round",
  },
  {
    title: "Child Safety QR Tags",
    price: 599,
    originalPrice: 849,
    saving: 250,
    image: `${TRAVEL_ASSETS}/1783498928604-kids-safety-qr-bag-tag.webp`,
    href: "/products/child-safety-tags",
  },
];

const travelFAQs = [
  {
    question: "What is in the Travel Safety Kit?",
    answer: "Two or three smart luggage tags, depending on the pack. Each is durable PVC with an NFC chip and a QR code on both sides, linked to a travel profile you edit from your phone. One payment covers the pack for 7 years, with nothing to renew.",
  },
  {
    question: "What does a finder see when they scan my luggage tag?",
    answer: "The contact options you chose and a photo of the bag, so they can confirm it is yours before calling. Your address is not printed on the tag, and it only appears on the profile if you add it. A finder can call or WhatsApp you straight from the page.",
  },
  {
    question: "Does the luggage tag work abroad?",
    answer: "Yes, wherever the finder's phone has an internet connection. The QR code opens with any phone camera and the NFC chip opens with an NFC phone, so a porter or hotel staff member in another country can reach you the same way as someone in India.",
  },
  {
    question: "How does an NFC luggage tag work on international trips?",
    answer: "The chip inside the tag and the QR code on both sides open the same travel profile. A finder's phone opens it in the browser, and they can call or WhatsApp you from there. No app is required.",
  },
  {
    question: "Can I change my contact details mid-trip?",
    answer: "Yes. Edit the number, hotel address or bag photo from your phone at any point in the trip. The tag stays the same, and the next person who scans it sees the update.",
  },
  {
    question: "Pack of 2 or pack of 3: which should I buy?",
    answer: "Pick by the number of bags that usually travel with you. Two suits a check-in case and a cabin bag; three covers a family case, a cabin bag and a stroller or laptop bag, or leaves you a spare. The tags are identical in both packs.",
  },
  {
    question: "Does a QR luggage tag work with airline baggage tracking?",
    answer: "No. Airlines track bags through their own barcode tag, and a QR luggage tag is not linked to that system. It helps in a different situation: when a person finds your bag at a carousel, on a train or in a cab, they can scan it and contact you. Pair it with an airline tag or tracker when you need location tracking.",
  },
  {
    question: "Does the travel luggage tag need a battery or an app?",
    answer: "No. The QR code is printed on the tag, so there is nothing to charge. The NFC chip is powered by the phone that taps it. Any phone camera opens the profile in a browser, and the person who finds your bag does not need to install an app.",
  },
  {
    question: "Is the travel luggage tag waterproof enough for rough baggage handling?",
    answer: "The tag is made from flat PVC, and the QR code is printed on both sides so it can still be scanned if one side gets scuffed. It is designed for rain and the handling that happens around baggage belts.",
  },
  {
    question: "How does a QR luggage tag keep my details private?",
    answer: "Nothing personal is printed on the tag, so a porter or stranger sees only a code. Scanning opens your profile, where you choose what to show. You can keep your home address off the profile while still allowing a finder to call or message you.",
  },
];

const travelGuides = [
  {
    category: "TRAVEL TECHNOLOGY",
    title: "Smart Luggage Tags: QR vs Bluetooth vs AirTag. Which Is Right for You?",
    description: "Compare QR, Bluetooth, AirTag and GPS options, what each one does, and how to choose a tag for the way you travel.",
    date: "11 Apr 2026 · 5 min read",
    href: "/guides/smart-luggage-tag-guide",
  },
  {
    category: "TRAVEL SAFETY",
    title: "Travel Safety Tips: How QR Codes Keep You Safe on Every Journey",
    description: "Five useful places to keep a travel safety QR code, from luggage to a wallet, and the details worth adding before you leave.",
    date: "11 Apr 2026 · 4 min read",
    href: "/blog/travel-safety-tips-qr-codes",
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

function WhyBlinq() {
  return (
    <section className="rp-why">
      <div className="rp-why__container">
        <div className="rp-why__heading">
          <span className="rp-eyebrow">THE BLINQ DIFFERENCE</span>
          <h2>Why Blinq</h2>
          <p>More than a paper card or a link page: Blinq is an NFC digital identity platform for India's small businesses, professionals and families.</p>
        </div>
        <div className="rp-compare-wrap">
          <table className="rp-compare">
            <thead>
              <tr>
                <th>Capability</th>
                <th className="rp-compare-featured"><span className="rp-compare-brand">◉ Blinq</span><small>All-in-One</small></th>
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
                    <td key={`${feature.name}-${index}`} className={index === 0 ? "rp-compare-featured" : ""}>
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

function EarlyTraction() {
  const sectionRef = useRef(null);
  const [started, setStarted] = useState(false);
  const [counts, setCounts] = useState([0, 0, 0]);

  useEffect(() => {
    const element = sectionRef.current;
    if (!element || typeof IntersectionObserver === "undefined") {
      setStarted(true);
      return undefined;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !started) setStarted(true);
    }, { threshold: 0.35 });
    observer.observe(element);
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
      setCounts([Math.round(1000 * eased), Math.round(750 * eased), Math.round(7 * eased)]);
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

function TravelKit() {
  return (
    <section className="travel-kit" id="travel-kit">
      <div className="travel-kit__container">
        <div className="travel-kit__intro">
          <span className="rp-eyebrow">THE TRAVEL SAFETY KIT</span>
          <h2>Get a QR Luggage Tag for Every Bag</h2>
          <p>Choose a pack of 2 or 3 luggage tags, paid once, with a free travel profile for every bag. Set up your profile before the tags arrive.</p>
          <div className="travel-kit__assurances">
            <span><Check size={14} /> One-time purchase</span>
            <span><Check size={14} /> No subscription</span>
            <span><Check size={14} /> Ships in 3–7 days</span>
          </div>
          <div className="travel-kit__main-visual">
            <img src={`${TRAVEL_ASSETS}/1793179389719-family-airport-departure-with-tagged-luggage.webp`} alt="Family preparing luggage with QR safety tags for a trip" loading="lazy" />
            <span>READY BEFORE YOUR NEXT FLIGHT</span>
          </div>
        </div>
        <div className="travel-kit__options">
          {travelPacks.map((pack, index) => {
            const discount = Math.round(((pack.originalPrice - pack.price) / pack.originalPrice) * 100);
            return (
              <article className={`travel-pack ${index === 1 ? "travel-pack--featured" : ""}`} key={pack.label}>
                <Link to={pack.href} className="travel-pack__image" aria-label={`View ${pack.title}`}>
                  <img src={pack.image} alt={pack.title} loading="lazy" />
                  <span className="travel-pack__badge">{pack.label}</span>
                  <span className="travel-pack__discount">SAVE {discount}%</span>
                </Link>
                <div className="travel-pack__content">
                  <h3>{pack.title}</h3>
                  <p>{pack.description}</p>
                  <div className="travel-pack__price"><strong>₹{pack.price.toLocaleString("en-IN")}</strong><del>₹{pack.originalPrice.toLocaleString("en-IN")}</del></div>
                  <span className="travel-pack__saving">You save ₹{pack.saving.toLocaleString("en-IN")}</span>
                  <Link className="travel-pack__link" to={pack.href}>View travel kit <ArrowUpRight size={15} /></Link>
                </div>
              </article>
            );
          })}
          <p className="travel-kit__note">Every tag has an NFC chip inside and a QR code on both sides. Your travel profile is ready to set up as soon as you order.</p>
        </div>
      </div>
    </section>
  );
}


function TravelPrivacyCompare() {
  return (
    <section className="travel-compare">
      <div className="travel-compare__container">
        <div className="travel-section-heading travel-section-heading--split">
          <span className="rp-eyebrow">PRIVACY THAT TRAVELS WITH YOU</span>
          <h2>A Paper Luggage Tag Shows Your Address to Everyone</h2>
          <p>A paper tag shows your name, number and home address to every porter, cab driver and stranger in the queue. A travel QR luggage tag keeps those details on a profile you control, so the bag is still easy to return and your address stays off the handle.</p>
        </div>
        <div className="travel-compare__grid">
          <article className="travel-compare-card travel-compare-card--old">
            <div className="travel-compare-card__image"><img src={`${TRAVEL_PAGE_ASSETS}/travelOld.webp`} alt="Traditional luggage tag problems: exposed personal details and lost luggage" loading="lazy" /></div>
            <div className="travel-compare-card__content">
              <span className="travel-compare-card__eyebrow">THE OLD WAY</span>
              <h3>A paper luggage tag</h3>
              <h4>Anyone can read it</h4>
              <ul>
                <li>Your name, number and address printed for all to see.</li>
                <li>No way to trace a bag once it is lost.</li>
                <li>Details change? Re-write or re-print every tag.</li>
                <li>Paper tears and smudges in the rain.</li>
              </ul>
              <strong>EXPOSED. UNTRACEABLE. FRAGILE.</strong>
            </div>
          </article>
          <article className="travel-compare-card travel-compare-card--new">
            <div className="travel-compare-card__image"><img src={`${TRAVEL_PAGE_ASSETS}/travelNew.webp`} alt="Smart QR luggage tag with a travel profile and private contact options" loading="lazy" /></div>
            <div className="travel-compare-card__content">
              <span className="travel-compare-card__eyebrow">THE NEW WAY</span>
              <h3>One scan returns your bag</h3>
              <h4>Details stay private</h4>
              <ul>
                <li>A finder scans the tag to return your lost luggage.</li>
                <li>Your number and address are never printed on the tag.</li>
                <li>Waterproof and tear-resistant for real travel.</li>
                <li>Update details anytime, no re-printing.</li>
              </ul>
              <strong>PRIVATE. TRACEABLE. DURABLE.</strong>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}

function TravelUseCases() {
  return (
    <section className="travel-use-cases">
      <div className="travel-use-cases__container">
        <div className="travel-section-heading">
          <span className="rp-eyebrow">WHERE IT WORKS</span>
          <h2>One Tag for Each Bag on the Trip</h2>
          <p>Checked suitcase, cabin trolley, the backpack on the train: each travel bag tag gets its own profile under one account.</p>
        </div>
        <div className="travel-use-cases__grid">
          {travelUseCases.map((item) => {
            const Icon = item.icon;
            return (
              <article className="travel-use-card" key={item.eyebrow}>
                <div className="travel-use-card__image"><img src={item.image} alt={item.alt} loading="lazy" /></div>
                <div className="travel-use-card__content">
                  <span className="travel-use-card__eyebrow"><Icon size={14} /> {item.eyebrow}</span>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                  <ul>{item.points.map((point) => <li key={point}><Check size={13} />{point}</li>)}</ul>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function TravelFeatures() {
  return (
    <section className="travel-features">
      <div className="travel-features__container">
        <div className="travel-section-heading travel-section-heading--split">
          <span className="rp-eyebrow">BUILT FOR REAL TRAVEL</span>
          <h2>What You Get With a Blinq Travel Luggage Tag</h2>
          <p>Each pack has two or three travel QR luggage tags, and every tag links to a profile you can manage from your phone.</p>
        </div>
        <div className="travel-features__grid">
          {travelFeatures.map((item, index) => {
            const Icon = item.icon;
            return (
              <article className="travel-feature" key={item.title}>
                <div className="travel-feature__image"><img src={item.image} alt={item.alt} loading="lazy" /></div>
                <div className="travel-feature__content">
                  <span className="travel-feature__number">0{index + 1}</span>
                  <div className="travel-feature__icon"><Icon size={18} /></div>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function TravelHowItWorks() {
  return (
    <section className="travel-how" id="how-it-works">
      <div className="travel-how__container">
        <div className="travel-section-heading travel-section-heading--split">
          <span className="rp-eyebrow">READY BEFORE YOUR NEXT FLIGHT</span>
          <h2>How a Travel QR Luggage Tag Works</h2>
          <p>Your travel profile goes live when you order, so you can set it up before the tags arrive.</p>
        </div>
        <div className="travel-how__steps">
          {travelSteps.map((step) => (
            <article className="travel-step" key={step.number}>
              <div className="travel-step__image"><img src={step.image} alt={step.alt} loading="lazy" /></div>
              <div className="travel-step__content">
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
    <section className="travel-related" id="more-safety-tags">
      <div className="travel-related__container">
        <div className="travel-section-heading travel-section-heading--split">
          <span className="rp-eyebrow">EXPLORE MORE</span>
          <h2>More Safety Tags</h2>
          <p>Keep the things and people that matter connected with QR and NFC safety profiles.</p>
        </div>
        <div className="travel-related__grid">
          {moreSafetyTags.map((product) => {
            const discount = Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);
            return (
              <article className="travel-related-card" key={product.title}>
                <Link to={product.href} className="travel-related-card__image"><img src={product.image} alt={product.title} loading="lazy" /><span>SAFETY</span><b>SAVE {discount}%</b></Link>
                <div className="travel-related-card__content">
                  <h3><Link to={product.href}>{product.title}</Link></h3>
                  <div><strong>₹{product.price.toLocaleString("en-IN")}</strong><del>₹{product.originalPrice.toLocaleString("en-IN")}</del></div>
                  <small>Save ₹{product.saving}</small>
                  <Link className="travel-related-card__link" to={product.href}>Explore product <ArrowUpRight size={14} /></Link>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function TravelFAQ() {
  return (
    <section className="rp-faq travel-faq" id="faqs">
      <div className="rp-faq__container">
        <div className="rp-faq__heading">
          <span className="rp-eyebrow">NEED TO KNOW MORE?</span>
          <h2>Travel Luggage Tag FAQs</h2>
        </div>
        <div className="rp-faq__list">
          {travelFAQs.map((faq) => (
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

function TravelGuides() {
  return (
    <section className="travel-guides">
      <div className="travel-guides__container">
        <div className="travel-section-heading travel-section-heading--split">
          <span className="rp-eyebrow">READ BEFORE YOU GO</span>
          <h2>Guides for Safer Travel</h2>
          <p>How QR, Bluetooth and AirTag luggage tags compare, and simple ways to travel safer.</p>
        </div>
        <div className="travel-guides__grid">
          {travelGuides.map((guide) => (
            <article className="travel-guide-card" key={guide.title}>
              <span>{guide.category}</span>
              <h3><a href={guide.href}>{guide.title}</a></h3>
              <p>{guide.description}</p>
              <div><small>{guide.date}</small><a href={guide.href} aria-label={`Read ${guide.title}`}><ArrowUpRight size={15} /></a></div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function TravelCTA() {
  return (
    <section className="rp-identity-cta travel-final-cta">
      <div className="rp-identity-cta__inner">
        <div className="rp-identity-cta__content">
          <span className="rp-eyebrow">TRAVEL WITH A LITTLE MORE PEACE OF MIND</span>
          <h2>Get a Travel Luggage Tag for Every Bag</h2>
          <p>Pack of 2 or pack of 3, paid once. Set up the profile today, and your travel tags ship within 3 to 7 days.</p>
          <div className="rp-identity-cta__actions">
            <Link to="/products/travel-safety-kit" className="rp-cta-button rp-cta-button--light">Get the Travel Safety Kit <ArrowRight size={15} /></Link>
            <Link to="/products" className="rp-cta-button rp-cta-button--outline">Explore all products</Link>
          </div>
          <div className="rp-identity-cta__note">One-time price <span>·</span> No subscription <span>·</span> Multi-language profiles</div>
        </div>
        <div className="rp-identity-cta__visual">
          <img src={`${TRAVEL_ASSETS}/1784628678982-chatgpt_image_jul_21_2026_03_40_01_pm.webp`} alt="Travel luggage tags from Blinq" loading="lazy" />
        </div>
      </div>
    </section>
  );
}

export default function TravelProfile() {
  const pageSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Travel Luggage Tag with a QR Code: Get a Lost Bag Back",
    description: "Smart luggage tags with QR on both sides and NFC inside. Let a finder reach you without printing your name, number or address on the bag.",
    url: `${import.meta.env.VITE_SITE_URL || window.location.origin}/travel-profile`,
  };

  return (
    <>
      <SEO
        title="Travel Luggage Tag with QR Code | Blinq Travel Safety Kit"
        description="A QR luggage tag with NFC, scan-location alerts and a travel profile you can update mid-trip. Choose a pack of 2 or 3, with no subscription."
        path="/travel-profile"
        image={`${TRAVEL_ASSETS}/HeroPages-Section/travel-safety.png`}
        structuredData={pageSchema}
      />
      <main className="rp-travel-page">
        <section className="rp-hero travel-hero">
          <div className="rp-hero__copy">
            <div className="rp-eyebrow"><span className="rp-eyebrow__dot" />SMART QR + NFC LUGGAGE TAGS</div>
            <h1>Travel Luggage Tag with a QR Code: <em>Get a Lost Bag Back.</em></h1>
            <p>A Blinq travel luggage tag carries a QR code on both sides and an NFC chip inside, but no name, phone number or address. Whoever finds your suitcase scans the tag and sees the profile you set up, with a photo of the bag and a Call Owner button.</p>
            <div className="rp-hero__actions">
              <a href="#travel-kit" className="rp-button rp-button--dark">Get the Travel Safety Kit <ArrowRight size={16} /></a>
              <a href="#how-it-works" className="rp-button rp-button--outline">See how it works</a>
            </div>
            <div className="rp-hero__footnote"><QrCode size={15} />QR ON BOTH SIDES · NFC INSIDE · NO APP REQUIRED</div>
            <div className="travel-hero__assurances">
              <span><LockKeyhole size={14} /> No number on the tag</span>
              <span><MapPin size={14} /> Scan-location alerts</span>
              <span><Package size={14} /> Packs of 2 or 3</span>
            </div>
          </div>
          <div className="rp-hero__visual travel-hero__visual">
            <img src={`${TRAVEL_ASSETS}/HeroPages-Section/travel-safety.png`} alt="Blinq QR luggage tags attached to a suitcase, backpack and travel bags" loading="eager" fetchPriority="high" decoding="async" />
            <div className="rp-hero__image-note"><span>SMART TAGS. SAFER JOURNEYS.</span><b>Travel without worry.</b></div>
          </div>
        </section>

        <section className="rp-intro-strip travel-intro-strip">
          <div><span className="rp-eyebrow">A BETTER WAY TO LABEL YOUR BAGS</span><p>Keep your details private.<br /><em>Keep your bags returnable.</em></p></div>
          <div className="rp-intro-strip__right"><span>01</span><i /><span>02</span><i /><span>03</span><small>SCAN · CONTACT · RETURN</small></div>
        </section>

        <TravelKit />
        <TravelPrivacyCompare />
        <TravelUseCases />
        <TravelFeatures />
        <TravelHowItWorks />
        <MoreSafetyTags />
        <EarlyTraction />
        <TravelFAQ />
        <TravelGuides />
        <WhyBlinq />
        <TravelCTA />
      </main>
    </>
  );
}
