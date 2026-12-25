import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  BarChart3,
  Check,
  ChevronDown,
  CreditCard,
  Globe2,
  Languages,
  Layers3,
  MessageCircle,
  Phone,
  QrCode,
  ScanLine,
  ShieldCheck,
  Sparkles,
  Users,
  X,
  Zap,
  UserRound,
  Package,
  Truck,
} from "lucide-react";
import "./TapMoAlternative.css";
import SEO from "../../components/common/SEO.jsx";

const ASSETS = {
  reference: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1782983404885-pvc-card-student.webp",
  professional: "/src/assets/images/Professional Blinq NFC Card Close-Up.png",
  gold: "/src/assets/images/Gold Blinq Card on Concrete.png",
  creator: "/src/assets/images/digital-business-card-for-freelancer.webp",
  review: "/src/assets/images/Blinq Scan to Review Desk Display.png",
};

const differences = [
  {
    oldTitle: "Card before profile",
    oldText: "A card-first purchase before you can start sharing a digital identity.",
    newTitle: "Free profile, no card needed",
    newText: "Create a digital profile first. Add a physical NFC card whenever you are ready.",
  },
  {
    oldTitle: "No native one-tap WhatsApp",
    oldText: "A contact journey that does not put WhatsApp directly at the centre.",
    newTitle: "WhatsApp built in",
    newText: "Let people open WhatsApp, call you or save your contact from your profile.",
  },
  {
    oldTitle: "Business cards only",
    oldText: "A focused card and standee experience for professional networking.",
    newTitle: "One identity, more possibilities",
    newText: "Use connected profiles for work, creators, pets, vehicles, travel and family safety.",
  },
  {
    oldTitle: "Single-language only",
    oldText: "One profile language for an audience that may speak many.",
    newTitle: "Multi-language profiles",
    newText: "Make your information easier to understand for more of your audience.",
  },
];

const comparisonRows = [
  { label: "NFC cards in metal, PVC and wood", values: ["Available", "Available", "Available"] },
  { label: "QR code and link sharing", values: ["Available", "Not stated", "Not stated"] },
  { label: "Save Contact (vCard)", values: ["Built in", "Not stated", "Not stated"] },
  { label: "Free profile before buying a card", values: ["Yes", "Card first", "Card first"] },
  { label: "Native WhatsApp button", values: ["Built in", "Not native", "Not native"] },
  { label: "Call button", values: ["Built in", "Not stated", "Not stated"] },
  { label: "Tap and click analytics", values: ["Insights + lead capture", "Basic", "Basic"] },
  { label: "Multi-language profile", values: ["Yes", "Single language", "Single language"] },
  { label: "Creator, pet, vehicle and family profiles", values: ["Yes", "Business focused", "Business focused"] },
  { label: "Corporate bulk orders", values: ["Contact Blinq", "—", "Available"] },
  { label: "INR pricing and GST invoice", values: ["Yes", "Yes", "Yes"] },
  { label: "Free forever profile plan", values: ["Yes", "Not stated", "Not stated"] },
];

const advantages = [
  {
    number: "01",
    icon: CreditCard,
    title: "Free profile, no card needed",
    text: "Start with a free digital profile the moment you sign up. Add an NFC card when it makes sense for you.",
    tag: "START FREE",
  },
  {
    number: "02",
    icon: MessageCircle,
    title: "WhatsApp-native buttons",
    text: "Give visitors one-tap access to WhatsApp, calls and Save Contact from a single profile.",
    tag: "MADE FOR INDIA",
  },
  {
    number: "03",
    icon: Layers3,
    title: "One identity, many profiles",
    text: "Bring business, creator, pet, vehicle, travel and family safety identities together.",
    tag: "ONE ACCOUNT",
  },
  {
    number: "04",
    icon: Languages,
    title: "Multi-language support",
    text: "Present your information in more than one language for a wider, more inclusive audience.",
    tag: "MORE REACH",
  },
  {
    number: "05",
    icon: BarChart3,
    title: "Analytics and lead capture",
    text: "Understand profile activity across taps, scans and clicks, and collect contacts with a lead form.",
    tag: "USEFUL INSIGHTS",
  },
  {
    number: "06",
    icon: BadgeCheck,
    title: "One-time card purchase",
    text: "Choose a physical card when you need one. The reference offer describes Pro features included with the card and no monthly fee.",
    tag: "NO MONTHLY WALL",
  },
];

const faqs = [
  {
    q: "Is Blinq a good alternative to TapMo?",
    a: "Blinq is a strong alternative when you want to start with a free digital profile before buying a card, with WhatsApp and Call buttons, multi-language support and identities beyond business cards. Both businesses offer products in India with INR pricing and GST.",
  },
  {
    q: "TapMo vs Blinq — what is the real difference?",
    a: "TapMo focuses on NFC cards in metal, wood and PVC, design services and corporate bulk orders. Blinq starts with a free digital profile and adds WhatsApp-native buttons, multi-language support and more identity types.",
  },
  {
    q: "Which platform is better for Indian businesses?",
    a: "Blinq suits businesses that want to trial a free profile, use WhatsApp-native contact actions and support multiple languages. TapMo may suit buyers whose primary requirement is premium printed NFC cards and standees in bulk.",
  },
  {
    q: "Can my whole team use Blinq?",
    a: "Blinq is designed for individual and business use. Team requirements, roles and bulk card orders can be discussed with the Blinq team before placing an order.",
  },
  {
    q: "Does Blinq offer metal and wooden NFC cards like TapMo?",
    a: "Blinq offers PVC, metal and premium card material options, with delivery across India and GST invoicing. Check the current product catalogue for available finishes and designs.",
  },
  {
    q: "Who is TapMo still a good fit for?",
    a: "TapMo can be a good fit when the priority is premium printed NFC cards, wooden cards, standees, design services or corporate orders in bulk. Blinq is a better fit when you want a free profile, WhatsApp-native actions, multiple languages or identity types beyond networking.",
  },
];

const whyRows = [
  { name: "Updated live, no reprinting", values: ["yes", "no", "yes", "yes"] },
  { name: "NFC tap + QR + link sharing", values: ["yes", "no", "no", "partial"] },
  { name: "Multiple profile types", values: ["yes", "no", "no", "partial"] },
  { name: "Multi-language profile", values: ["yes", "no", "partial", "no"] },
  { name: "Lead capture", values: ["yes", "no", "no", "no"] },
  { name: "Team / multi-user dashboard", values: ["yes", "no", "partial", "partial"] },
  { name: "Real-time analytics", values: ["yes", "no", "yes", "yes"] },
  { name: "One-time payment, no subscription", values: ["partial", "no", "yes", "yes"] },
];

function Reveal({ children, className = "", delay = 0 }) {
  return (
    <div className={`tm-reveal ${className}`} data-reveal style={{ "--tm-delay": `${delay}ms` }}>
      {children}
    </div>
  );
}

function ComparisonMark({ value }) {
  if (value === "yes") return <span className="tm-mark tm-mark--yes"><Check size={14} /></span>;
  if (value === "partial") return <span className="tm-mark tm-mark--partial">Partially</span>;
  return <span className="tm-mark tm-mark--no"><X size={13} /></span>;
}

function WhyBlinq() {
  return (
    <section className="tm-why" aria-labelledby="tm-why-title">
      <div className="tm-wrap">
        <div className="tm-why__head">
          <span className="tm-kicker">THE BLINQ DIFFERENCE</span>
          <h2 id="tm-why-title">Why <em>Blinq.</em></h2>
          <p>More than a card or a link page. One connected digital identity platform for businesses, professionals and families.</p>
        </div>
        <div className="tm-why__table-wrap">
          <table className="tm-why__table">
            <thead>
              <tr>
                <th>Capability</th>
                <th className="is-featured"><span className="tm-brand-dot">◉</span> Blinq <small>All-in-one</small></th>
                <th>Paper Card <small>Printed</small></th>
                <th>Link-in-Bio <small>Linktree</small></th>
                <th>Other NFC Apps <small>Bling, Popl, etc.</small></th>
              </tr>
            </thead>
            <tbody>
              {whyRows.map((row) => (
                <tr key={row.name}>
                  <td>{row.name}</td>
                  {row.values.map((value, index) => <td key={`${row.name}-${index}`} className={index === 0 ? "is-featured" : ""}><ComparisonMark value={value} /></td>)}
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
    const node = sectionRef.current;
    if (!node) return undefined;
    if (typeof IntersectionObserver === "undefined") {
      setStarted(true);
      return undefined;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setStarted(true);
        observer.disconnect();
      }
    }, { threshold: 0.3 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!started) return undefined;
    const duration = 1800;
    const start = performance.now();
    let frame;
    const animate = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCounts([Math.round(1000 * eased), Math.round(750 * eased), Math.round(7 * eased)]);
      if (progress < 1) frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [started]);

  return (
    <section className={`tm-traction ${started ? "is-active" : ""}`} ref={sectionRef}>
      <div className="tm-wrap tm-traction__inner">
        <div className="tm-traction__intro">
          <span className="tm-kicker">OUR JOURNEY SO FAR</span>
          <h2>Early <em>Traction.</em></h2>
          <p>Small steps. Meaningful connections.</p>
        </div>
        <div className="tm-traction__stats">
          <article className="tm-stat">
            <span className="tm-stat__icon"><UserRound size={20} /></span>
            <strong>{counts[0].toLocaleString("en-IN")}+</strong>
            <span>Identities created</span>
            <small>As of Nov 2026</small>
          </article>
          <article className="tm-stat">
            <span className="tm-stat__icon"><Package size={20} /></span>
            <strong>{counts[1].toLocaleString("en-IN")}+</strong>
            <span>Products shipped</span>
            <small>As of Nov 2026</small>
          </article>
          <article className="tm-stat">
            <span className="tm-stat__icon"><Truck size={20} /></span>
            <strong>{counts[2]}–10</strong>
            <span>Days to deliver</span>
            <small>Order to doorstep</small>
          </article>
        </div>
      </div>
    </section>
  );
}

function TapMoFAQ() {
  const [openIndex, setOpenIndex] = useState(0);
  return (
    <section className="tm-faq" id="faqs">
      <div className="tm-wrap tm-faq__grid">
        <Reveal className="tm-faq__intro">
          <span className="tm-kicker">GOOD TO KNOW</span>
          <h2>TapMo alternative, <em>answered.</em></h2>
          <p>Clear answers to help you decide which digital identity experience fits your business.</p>
          <span className="tm-faq__index">06 / QUESTIONS</span>
        </Reveal>
        <div className="tm-faq__list">
          {faqs.map((faq, index) => (
            <div className={`tm-faq__item ${openIndex === index ? "is-open" : ""}`} key={faq.q}>
              <button type="button" className="tm-faq__question" aria-expanded={openIndex === index} onClick={() => setOpenIndex(openIndex === index ? -1 : index)}>
                <span className="tm-faq__number">0{index + 1}</span>
                <span>{faq.q}</span>
                <span className="faq-toggle-icon" aria-hidden="true" />
              </button>
              {openIndex === index && <div className="tm-faq__answer">{faq.a}</div>}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function TapMoAlternative() {
  useEffect(() => {
    const nodes = document.querySelectorAll(".tm-page [data-reveal]");
    if (typeof IntersectionObserver === "undefined") {
      nodes.forEach((node) => node.classList.add("is-visible"));
      return undefined;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  return (
    <main className="tm-page">
      <SEO
        title="Best TapMo Alternative in India — Blinq Smart NFC Cards"
        description="Compare Blinq vs TapMo in India. Get smart NFC cards with free digital profiles, WhatsApp-native sharing, multi-language support, and safety tags."
        path="/creator-identity/tapmo-alternative-india"
      />
      {/* HERO */}
      <section className="tm-hero">
        <div className="tm-hero__grain" aria-hidden="true" />
        <div className="tm-wrap tm-hero__grid">
          <div className="tm-hero__copy">
            <Reveal>
              <span className="tm-kicker"><i /> A SMARTER START FOR INDIAN BUSINESSES</span>
              <h1>The TapMo alternative, <em>built around you.</em></h1>
              <p>TapMo makes quality NFC cards. Blinq starts one step earlier — with a free digital profile, WhatsApp-native contact buttons, multiple languages and one identity for more than business.</p>
              <div className="tm-hero__actions">
                <Link to="/signup" className="tm-btn tm-btn--dark">Create your free profile <ArrowRight size={16} /></Link>
                <a href="#comparison" className="tm-text-link">Compare the difference <ArrowUpRight size={15} /></a>
              </div>
              <div className="tm-hero__pills">
                <span><Check size={13} /> Free profile</span>
                <span><MessageCircle size={13} /> WhatsApp-native</span>
                <span><Languages size={13} /> Multi-language</span>
              </div>
            </Reveal>
          </div>
          <Reveal className="tm-hero__visual" delay={120}>
            <div className="tm-hero__photo"><img src={ASSETS.reference} alt="Professional sharing a digital profile using an NFC card" /></div>
            <div className="tm-float tm-float--profile">
              <div className="tm-float__avatar">FA</div>
              <div><strong>Your profile.</strong><small>Ready before your card.</small></div>
              <span className="tm-live-dot" />
            </div>
            <div className="tm-float tm-float--actions">
              <span className="tm-action-icon"><MessageCircle size={15} /></span>
              <span className="tm-action-icon"><Phone size={15} /></span>
              <span className="tm-action-icon"><UserRound size={15} /></span>
              <small>One tap to connect</small>
            </div>
            <div className="tm-hero__stamp"><span>01</span><b>PROFILE<br />FIRST</b></div>
          </Reveal>
        </div>
        <div className="tm-hero__bottom tm-wrap">
          <span>DESIGNED FOR INDIA</span><i /><span>INR + GST</span><i /><span>BUILT FOR MORE THAN BUSINESS CARDS</span>
        </div>
      </section>

      {/* INTRO BAND */}
      <section className="tm-intro-band">
        <div className="tm-wrap tm-intro-band__inner">
          <p>Don't wait for a card.<br /><em>Start connecting today.</em></p>
          <div className="tm-intro-band__note"><span>THE BLINQ APPROACH</span><strong>Profile first. Card when you're ready.</strong></div>
          <ArrowDownMark />
        </div>
      </section>

      {/* OLD WAY VS BLINQ */}
      <section className="tm-difference" id="difference">
        <div className="tm-wrap">
          <Reveal className="tm-section-head tm-section-head--split">
            <div><span className="tm-kicker">A DIFFERENT WAY TO CONNECT</span><h2>A free profile, <em>not just a card.</em></h2></div>
            <p>Both platforms understand the value of an NFC card. The difference is where your digital identity begins — and how far it can go.</p>
          </Reveal>
          <div className="tm-difference__list">
            {differences.map((item, index) => (
              <Reveal className="tm-difference__row" key={item.oldTitle} delay={index * 65}>
                <div className="tm-difference__old"><span>THE CARD-FIRST WAY · 0{index + 1}</span><h3>{item.oldTitle}</h3><p>{item.oldText}</p></div>
                <div className="tm-difference__arrow"><ArrowRight size={19} /></div>
                <div className="tm-difference__new"><span>THE BLINQ WAY</span><h3>{item.newTitle}</h3><p>{item.newText}</p><i><Check size={14} /></i></div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* COMPARISON */}
      <section className="tm-compare" id="comparison">
        <div className="tm-wrap">
          <Reveal className="tm-section-head tm-section-head--center">
            <span className="tm-kicker">THE DETAILS, SIDE BY SIDE</span>
            <h2>TapMo vs Blinq.<br /><em>Print first or profile first?</em></h2>
            <p>TapMo has a strong focus on premium printed cards and corporate orders. Blinq combines physical cards with a digital identity you can start using first.</p>
          </Reveal>
          <Reveal className="tm-compare__frame">
            <div className="tm-compare__topline"><span>CAPABILITY COMPARISON</span><span>INDIA · INR + GST</span></div>
            <div className="tm-compare__scroll">
              <table className="tm-compare__table">
                <thead><tr><th>Capability</th><th className="is-blinq"><b>◉ Blinq</b><small>Free profile + card</small></th><th>TapMo Card<small>One-time</small></th><th>TapMo Corporate<small>Bulk / teams</small></th></tr></thead>
                <tbody>{comparisonRows.map((row) => <tr key={row.label}><td>{row.label}</td>{row.values.map((value, i) => <td key={`${row.label}-${i}`} className={i === 0 ? "is-blinq" : ""}>{value}</td>)}</tr>)}</tbody>
              </table>
            </div>
            <p className="tm-compare__note">“Not stated” means the reference page does not explicitly describe that capability for the TapMo offer. Please confirm current product terms with each provider before purchasing.</p>
          </Reveal>
        </div>
      </section>

      {/* FEATURES */}
      <section className="tm-advantages">
        <div className="tm-wrap">
          <Reveal className="tm-section-head tm-section-head--split">
            <div><span className="tm-kicker">WHAT YOU GET FIRST</span><h2>More than a card.<br /><em>A complete connection.</em></h2></div>
            <p>Start with the digital tools people can use immediately. Bring the physical card into the picture when you're ready.</p>
          </Reveal>
          <div className="tm-advantages__grid">
            {advantages.map((item, index) => {
              const Icon = item.icon;
              return <Reveal className={`tm-advantage tm-advantage--${index + 1}`} key={item.number} delay={index * 55}>
                <div className="tm-advantage__top"><span>{item.number}</span><Icon size={20} strokeWidth={1.65} /></div>
                <span className="tm-advantage__tag">{item.tag}</span>
                <h3>{item.title}</h3><p>{item.text}</p>
                <span className="tm-advantage__line" />
              </Reveal>;
            })}
          </div>
        </div>
      </section>

      {/* IDENTITY ECOSYSTEM COLLAGE */}
      <section className="tm-ecosystem">
        <div className="tm-wrap tm-ecosystem__grid">
          <Reveal className="tm-ecosystem__visual">
            <div className="tm-ecosystem__main"><img src={ASSETS.professional} alt="Blinq NFC business card" /></div>
            <div className="tm-ecosystem__tile tm-ecosystem__tile--creator"><img src={ASSETS.creator} alt="Digital creator profile example" /><span>CREATOR</span></div>
            <div className="tm-ecosystem__tile tm-ecosystem__tile--review"><img src={ASSETS.review} alt="Blinq QR review product" /><span>BUSINESS</span></div>
            <div className="tm-ecosystem__orbit"><span>ONE IDENTITY</span><b>∞</b></div>
          </Reveal>
          <Reveal className="tm-ecosystem__copy" delay={100}>
            <span className="tm-kicker">ONE IDENTITY, MORE POSSIBILITIES</span>
            <h2>Your world doesn't fit inside <em>one business card.</em></h2>
            <p>Work is one part of who you are. Blinq is designed to support identities for the different roles and relationships in your life.</p>
            <div className="tm-ecosystem__types">
              {["Business", "Professional", "Creator", "Pet ID", "Vehicle", "Travel", "Family safety"].map((name, i) => <span key={name}><b>0{i + 1}</b>{name}</span>)}
            </div>
            <Link to="/products" className="tm-text-link">Explore Blinq products <ArrowUpRight size={15} /></Link>
          </Reveal>
        </div>
      </section>

      {/* PROFILE FIRST FLOW */}
      <section className="tm-flow">
        <div className="tm-wrap">
          <Reveal className="tm-section-head tm-section-head--center">
            <span className="tm-kicker">A SIMPLE WAY TO GET STARTED</span>
            <h2>Start free.<br /><em>Build from there.</em></h2>
            <p>Get your digital profile in place first. Your NFC card can follow when you're ready to make every introduction physical too.</p>
          </Reveal>
          <div className="tm-flow__steps">
            <Reveal className="tm-flow-step" delay={0}><span className="tm-flow-step__number">01</span><div className="tm-flow-step__icon"><UserRound size={23} /></div><h3>Create your profile</h3><p>Set up your digital identity and add the information you want people to see.</p></Reveal>
            <div className="tm-flow__connector"><i /><ArrowRight size={17} /></div>
            <Reveal className="tm-flow-step" delay={100}><span className="tm-flow-step__number">02</span><div className="tm-flow-step__icon"><MessageCircle size={23} /></div><h3>Make it easy to connect</h3><p>Bring WhatsApp, Call and Save Contact actions together in one place.</p></Reveal>
            <div className="tm-flow__connector"><i /><ArrowRight size={17} /></div>
            <Reveal className="tm-flow-step" delay={200}><span className="tm-flow-step__number">03</span><div className="tm-flow-step__icon"><ScanLine size={23} /></div><h3>Add your NFC card</h3><p>Choose a card when you need one and share your profile with a tap or QR scan.</p></Reveal>
          </div>
        </div>
      </section>

      {/* EARLY TRACTION */}
      <EarlyTraction />

      {/* WHY BLINQ */}
      <WhyBlinq />

      {/* FAQ */}
      <TapMoFAQ />

      {/* MORE COMPARISONS */}
      <section className="tm-explore">
        <div className="tm-wrap">
          <Reveal className="tm-explore__head"><div><span className="tm-kicker">EXPLORE MORE</span><h2>Make the <em>right comparison.</em></h2></div><p>Looking at other digital card options? Compare the features that matter to your business.</p></Reveal>
          <div className="tm-explore__cards">
            <Link to="/best-nfc-business-card-india" className="tm-explore-card"><span>01 / GUIDE</span><h3>Best NFC Business Card in India</h3><ArrowUpRight size={18} /></Link>
            <Link to="/digital-business-card-india" className="tm-explore-card"><span>02 / EXPLORE</span><h3>Digital Business Card India</h3><ArrowUpRight size={18} /></Link>
            <Link to="/products" className="tm-explore-card"><span>03 / SHOP</span><h3>Shop All Products</h3><ArrowUpRight size={18} /></Link>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="tm-cta">
        <div className="tm-cta__watermark">BLINQ</div>
        <div className="tm-wrap tm-cta__inner">
          <Reveal className="tm-cta__copy">
            <span className="tm-kicker">YOUR NEXT INTRODUCTION STARTS HERE</span>
            <h2>Start with a profile.<br /><em>Make every connection count.</em></h2>
            <p>No card required to begin. Create your free Blinq profile and add the right tools as you grow.</p>
            <div className="tm-cta__actions"><Link to="/signup" className="tm-btn tm-btn--light">Start free with Blinq <ArrowRight size={16} /></Link><Link to="/products" className="tm-btn tm-btn--outline">Explore cards</Link></div>
            <div className="tm-cta__foot">MADE FOR INDIA <i /> INR PRICING <i /> GST INVOICING</div>
          </Reveal>
          <Reveal className="tm-cta__visual" delay={120}>
            <div className="tm-cta__card"><img src={ASSETS.gold} alt="Blinq NFC card" /></div>
            <div className="tm-cta__phone"><img src={ASSETS.creator} alt="Blinq digital profile on mobile" /></div>
            <span className="tm-cta__orbit tm-cta__orbit--one" /><span className="tm-cta__orbit tm-cta__orbit--two" />
          </Reveal>
        </div>
      </section>
    </main>
  );
}

function ArrowDownMark() {
  return <a className="tm-down-mark" href="#difference" aria-label="Scroll to the comparison"><span /><ArrowRight size={14} /></a>;
}

export default TapMoAlternative;
