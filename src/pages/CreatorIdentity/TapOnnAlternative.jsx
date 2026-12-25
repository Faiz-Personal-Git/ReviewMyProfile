import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  BarChart3,
  Check,
  ChevronDown,
  Languages,
  Layers3,
  MessageCircle,
  Phone,
  QrCode,
  ScanLine,
  X,
  UserRound,
  Package,
  Truck,
  PawPrint,
  Briefcase,
} from "lucide-react";
import "./TapOnnAlternative.css";
import SEO from "../../components/common/SEO.jsx";

const ASSETS = {
  reference: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1782891897002-creatorshop.webp",
};

const differences = [
  {
    oldTitle: "Networking only",
    oldText: "A smart-card experience centred on sharing professional contact details.",
    newTitle: "One identity for everything",
    newText: "Bring work, creator, pet, vehicle, travel and family safety profiles together.",
  },
  {
    oldTitle: "No native WhatsApp button",
    oldText: "A contact journey without a native one-tap WhatsApp action on the profile.",
    newTitle: "WhatsApp, Call & Save Contact",
    newText: "Give visitors direct actions to message, call or save your details.",
  },
  {
    oldTitle: "One profile type",
    oldText: "A business-card-first profile designed for professional networking.",
    newTitle: "NFC & QR, updated live",
    newText: "Keep the same tap-to-share and QR experience while your profile details evolve.",
  },
  {
    oldTitle: "Single-language profile",
    oldText: "One language for an audience that may speak and read several.",
    newTitle: "Multi-language profiles",
    newText: "Make your information easier to understand for different parts of your audience.",
  },
];

const comparisonRows = [
  { label: "NFC tap-to-share card", values: ["Yes", "Yes", "Yes"] },
  { label: "QR code + link sharing", values: ["Yes", "Yes", "Yes"] },
  { label: "Save Contact (vCard)", values: ["Yes", "Available", "Available"] },
  { label: "Tap & click analytics", values: ["Yes", "Yes", "Yes"] },
  { label: "Team dashboard + lead capture", values: ["Lead capture", "Not stated", "Yes"] },
  { label: "Native WhatsApp + Call buttons", values: ["Built in", "Not native", "Not native"] },
  { label: "Multi-language profile", values: ["Yes", "Single language", "Single language"] },
  { label: "Creator, pet, vehicle & family profiles", values: ["Yes", "Networking focus", "Networking focus"] },
  { label: "Digital profile plan", values: ["Free plan", "Free plan", "Team plan"] },
  { label: "INR pricing + GST invoice", values: ["Yes", "Yes", "Yes"] },
  { label: "Card purchase model", values: ["One-time card", "Free / upgrade", "Team plan"] },
];

const advantages = [
  {
    number: "01",
    icon: QrCode,
    title: "Same NFC + QR sharing",
    text: "Tap or scan to open your live profile. Keep the quick smart-card experience people already expect.",
    tag: "TAP OR SCAN",
  },
  {
    number: "02",
    icon: MessageCircle,
    title: "WhatsApp-native buttons",
    text: "Put WhatsApp, Call and Save Contact actions right on your profile for a simpler connection journey.",
    tag: "MADE FOR INDIA",
  },
  {
    number: "03",
    icon: Layers3,
    title: "One identity, many profiles",
    text: "Go beyond networking with connected profiles for creators, pets, vehicles, travel and family safety.",
    tag: "ONE ACCOUNT",
  },
  {
    number: "04",
    icon: Languages,
    title: "Multi-language support",
    text: "Show your profile in more than one language so every part of your audience can read it.",
    tag: "MORE REACH",
  },
  {
    number: "05",
    icon: BarChart3,
    title: "Analytics + lead capture",
    text: "See who tapped, scanned and clicked, and collect new contacts with a built-in lead capture form.",
    tag: "USEFUL INSIGHTS",
  },
  {
    number: "06",
    icon: BadgeCheck,
    title: "One-time, no monthly wall",
    text: "Buy the card once, get Pro features included, and keep your profile online without a monthly fee.",
    tag: "OWN YOUR PROFILE",
  },
];

const faqs = [
  {
    q: "Is Blinq a good alternative to TapOnn?",
    a: "Yes. Blinq covers the smart-card essentials — NFC tap, QR sharing and a live profile — then adds WhatsApp and Call buttons, multi-language profiles, and identity types for pets, vehicles and family. It is a useful TapOnn alternative when a business card alone is not enough.",
  },
  {
    q: "TapOnn vs Blinq — what is the real difference?",
    a: "Both are Indian smart-card options with NFC, QR sharing, analytics and team lead-capture capabilities. Blinq adds native WhatsApp and Call buttons, multi-language profiles, and identity verticals beyond networking — including creator, pet, vehicle, travel and family safety profiles.",
  },
  {
    q: "Is Blinq also made and billed in India like TapOnn?",
    a: "Yes. Blinq is built for the Indian market, prices in rupees and issues a GST invoice. The difference is scope: Blinq adds WhatsApp-native actions, multi-language profiles and an identity ecosystem beyond the business card.",
  },
  {
    q: "Can I switch to Blinq without reprinting my card?",
    a: "Your Blinq profile updates live, so you do not need to reprint it when your details change. Create your profile, add your details, social links and WhatsApp, then share it with your Blinq NFC card or QR code.",
  },
  {
    q: "Does Blinq have a team dashboard like TapOnn?",
    a: "Blinq supports multiple profiles and team ordering. TapOnn is also strong in centralized team dashboards and lead management. Where Blinq adds more value is WhatsApp-native buttons, multi-language profiles and identity types beyond networking.",
  },
  {
    q: "Who is TapOnn still a good fit for?",
    a: "TapOnn can be a good fit when you primarily need a networking smart card with a team dashboard and lead capture. Blinq is worth considering when you also want native WhatsApp buttons, multiple languages, or an identity that extends to pets, vehicles and family safety.",
  },
  {
    q: "Blinq vs TapOnn — which should I pick?",
    a: "Choose TapOnn when your priority is a straightforward networking card with team dashboards and lead capture. Choose Blinq when you also want WhatsApp and Call buttons built into the profile, multiple languages, and one account for work and safety-related identities.",
  },
];

const whyRows = [
  { name: "Updated live, no reprinting", values: ["yes", "no", "yes", "yes"] },
  { name: "NFC tap + QR + link sharing", values: ["yes", "no", "no", "partial"] },
  { name: "Multiple profile types", values: ["yes", "no", "no", "partial"] },
  { name: "Multi-language profile", values: ["yes", "no", "partial", "no"] },
  { name: "Lead capture", values: ["yes", "no", "no", "no"] },
  { name: "Team / multi-user dashboard", values: ["partial", "no", "yes", "partial"] },
  { name: "Real-time analytics", values: ["yes", "no", "yes", "yes"] },
  { name: "One-time payment, no subscription", values: ["partial", "no", "yes", "yes"] },
];

function Reveal({ children, className = "", delay = 0 }) {
  return (
    <div className={`ton-reveal ${className}`} data-reveal style={{ "--ton-delay": `${delay}ms` }}>
      {children}
    </div>
  );
}

function ComparisonMark({ value }) {
  if (value === "yes") return <span className="ton-mark ton-mark--yes"><Check size={14} /></span>;
  if (value === "partial") return <span className="ton-mark ton-mark--partial">Partially</span>;
  return <span className="ton-mark ton-mark--no"><X size={13} /></span>;
}

function WhyBlinq() {
  return (
    <section className="ton-why" aria-labelledby="ton-why-title">
      <div className="ton-wrap">
        <div className="ton-why__head">
          <span className="ton-kicker">THE BLINQ DIFFERENCE</span>
          <h2 id="ton-why-title">Why <em>Blinq.</em></h2>
          <p>More than a card or a link page. One connected digital identity platform for businesses, professionals and families.</p>
        </div>
        <div className="ton-why__table-wrap">
          <table className="ton-why__table">
            <thead>
              <tr>
                <th>Capability</th>
                <th className="is-featured"><span className="ton-brand-dot">◉</span> Blinq <small>All-in-one</small></th>
                <th>Paper Card <small>Printed</small></th>
                <th>Link-in-Bio <small>Linktree</small></th>
                <th>Other NFC Apps <small>Smart cards</small></th>
              </tr>
            </thead>
            <tbody>
              {whyRows.map((row) => (
                <tr key={row.name}>
                  <td>{row.name}</td>
                  {row.values.map((value, index) => (
                    <td key={`${row.name}-${index}`} className={index === 0 ? "is-featured" : ""}>
                      <ComparisonMark value={value} />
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
    <section className={`ton-traction ${started ? "is-active" : ""}`} ref={sectionRef}>
      <div className="ton-wrap ton-traction__inner">
        <div className="ton-traction__intro">
          <span className="ton-kicker">OUR JOURNEY SO FAR</span>
          <h2>Early <em>Traction.</em></h2>
          <p>Small steps. Meaningful connections.</p>
        </div>
        <div className="ton-traction__stats">
          <article className="ton-stat">
            <span className="ton-stat__icon"><UserRound size={20} /></span>
            <strong>{counts[0].toLocaleString("en-IN")}+</strong>
            <span>Identities created</span>
            <small>As of Nov 2026</small>
          </article>
          <article className="ton-stat">
            <span className="ton-stat__icon"><Package size={20} /></span>
            <strong>{counts[1].toLocaleString("en-IN")}+</strong>
            <span>Products shipped</span>
            <small>As of Nov 2026</small>
          </article>
          <article className="ton-stat">
            <span className="ton-stat__icon"><Truck size={20} /></span>
            <strong>{counts[2]}–10</strong>
            <span>Days to deliver</span>
            <small>Order to doorstep</small>
          </article>
        </div>
      </div>
    </section>
  );
}

function TapOnnFAQ() {
  const [openIndex, setOpenIndex] = useState(0);
  return (
    <section className="ton-faq" id="faqs">
      <div className="ton-wrap ton-faq__grid">
        <Reveal className="ton-faq__intro">
          <span className="ton-kicker">GOOD TO KNOW</span>
          <h2>TapOnn alternative, <em>answered.</em></h2>
          <p>Common questions about choosing between two India-built digital identity options.</p>
          <span className="ton-faq__index">07 / QUESTIONS</span>
        </Reveal>
        <div className="ton-faq__list">
          {faqs.map((faq, index) => (
            <div className={`ton-faq__item ${openIndex === index ? "is-open" : ""}`} key={faq.q}>
              <button type="button" className="ton-faq__question" aria-expanded={openIndex === index} aria-controls={`ton-faq-answer-${index}`} onClick={() => setOpenIndex(openIndex === index ? -1 : index)}>
                <span className="ton-faq__number">0{index + 1}</span>
                <span>{faq.q}</span>
                <span className="faq-toggle-icon" aria-hidden="true" />
              </button>
              {openIndex === index && <div className="ton-faq__answer" id={`ton-faq-answer-${index}`}>{faq.a}</div>}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function TapOnnAlternative() {
  useEffect(() => {
    const nodes = document.querySelectorAll(".ton-page [data-reveal]");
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
    <main className="ton-page">
      <SEO
        title="Best TapOnn Alternative in India — Blinq Digital Identity"
        description="Compare Blinq vs TapOnn in India. Smart NFC cards & QR profiles built for creators, professionals, businesses, pets, vehicles, and family safety."
        path="/creator-identity/tapon-alternative-india"
      />
      {/* HERO */}
      <section className="ton-hero">
        <div className="ton-hero__grain" aria-hidden="true" />
        <div className="ton-wrap ton-hero__grid">
          <div className="ton-hero__copy">
            <Reveal>
              <span className="ton-kicker"><i /> AN INDIA-BUILT SMART CARD, WITH MORE TO YOUR IDENTITY</span>
              <h1>The India-built TapOnn alternative, <em>for more than networking.</em></h1>
              <p>TapOnn is a capable Indian smart card for networking. Blinq goes further: the same NFC tap-to-share and QR, plus native WhatsApp buttons, multi-language profiles, and one identity for work, creator life, pets, vehicles and family safety.</p>
              <div className="ton-hero__actions">
                <Link to="/signup" className="ton-btn ton-btn--dark">Create your free profile <ArrowRight size={16} /></Link>
                <a href="#comparison" className="ton-text-link">Compare the difference <ArrowUpRight size={15} /></a>
              </div>
              <div className="ton-hero__pills">
                <span><Check size={13} /> NFC + QR sharing</span>
                <span><MessageCircle size={13} /> WhatsApp-native</span>
                <span><Languages size={13} /> Multi-language</span>
                <span><Layers3 size={13} /> All-in-one identity</span>
              </div>
            </Reveal>
          </div>
          <Reveal className="ton-hero__visual" delay={120}>
            <div className="ton-hero__photo"><img src={ASSETS.reference} alt="Indian professional sharing a digital profile from a phone" /></div>
            <div className="ton-float ton-float--profile">
              <div className="ton-float__avatar">BL</div>
              <div><strong>Your profile.</strong><small>Work and life, connected.</small></div>
              <span className="ton-live-dot" />
            </div>
            <div className="ton-float ton-float--actions">
              <span className="ton-action-icon"><MessageCircle size={15} /></span>
              <span className="ton-action-icon"><Phone size={15} /></span>
              <span className="ton-action-icon"><UserRound size={15} /></span>
              <small>One tap to connect</small>
            </div>
            <div className="ton-hero__stamp"><span>01</span><b>MORE THAN<br />A CARD</b></div>
          </Reveal>
        </div>
        <div className="ton-hero__bottom ton-wrap">
          <span>BUILT FOR INDIA</span><i /><span>INR + GST</span><i /><span>ONE IDENTITY, MANY POSSIBILITIES</span>
        </div>
      </section>

      {/* INTRO BAND */}
      <section className="ton-intro-band">
        <div className="ton-wrap ton-intro-band__inner">
          <p>More than a card.<br /><em>A whole identity.</em></p>
          <div className="ton-intro-band__note"><span>THE BLINQ APPROACH</span><strong>Networking is one use. Your identity can do more.</strong></div>
          <ArrowDownMark />
        </div>
      </section>

      {/* OLD WAY VS BLINQ */}
      <section className="ton-difference" id="difference">
        <div className="ton-wrap">
          <Reveal className="ton-section-head ton-section-head--split">
            <div><span className="ton-kicker">A DIFFERENT WAY TO CONNECT</span><h2>More than a card —<br /><em>a whole identity.</em></h2></div>
            <p>TapOnn is a capable Indian smart card with team dashboards and lead capture. The difference is scope: Blinq adds native WhatsApp actions, multi-language profiles, and identity types beyond networking.</p>
          </Reveal>
          <div className="ton-difference__list">
            {differences.map((item, index) => (
              <Reveal className="ton-difference__row" key={item.oldTitle} delay={index * 65}>
                <div className="ton-difference__old"><span>THE NETWORKING-FIRST WAY · 0{index + 1}</span><h3>{item.oldTitle}</h3><p>{item.oldText}</p></div>
                <div className="ton-difference__arrow"><ArrowRight size={19} /></div>
                <div className="ton-difference__new"><span>THE BLINQ WAY</span><h3>{item.newTitle}</h3><p>{item.newText}</p><i><Check size={14} /></i></div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* COMPARISON */}
      <section className="ton-compare" id="comparison">
        <div className="ton-wrap">
          <Reveal className="ton-section-head ton-section-head--center">
            <span className="ton-kicker">THE DETAILS, SIDE BY SIDE</span>
            <h2>TapOnn vs Blinq.<br /><em>Same tap. Wider identity.</em></h2>
            <p>Both are Indian smart-card options. TapOnn focuses on networking and team lead management; Blinq adds WhatsApp and Call actions, multiple languages and identity types beyond the business card.</p>
          </Reveal>
          <Reveal className="ton-compare__frame">
            <div className="ton-compare__topline"><span>CAPABILITY COMPARISON</span><span>INDIA · INR + GST</span></div>
            <div className="ton-compare__scroll">
              <table className="ton-compare__table">
                <thead><tr><th>Capability</th><th className="is-blinq"><b>◉ Blinq</b><small>All-in-one identity</small></th><th>TapOnn<small>Free plan</small></th><th>TapOnn Teams<small>Team plan</small></th></tr></thead>
                <tbody>{comparisonRows.map((row) => <tr key={row.label}><td>{row.label}</td>{row.values.map((value, i) => <td key={`${row.label}-${i}`} className={i === 0 ? "is-blinq" : ""}>{value}</td>)}</tr>)}</tbody>
              </table>
            </div>
            <p className="ton-compare__note">This comparison reflects the capabilities described on the referenced page. Plan names and feature availability can change; confirm current inclusions and commercial terms with each provider before purchasing.</p>
          </Reveal>
        </div>
      </section>

      {/* FEATURES */}
      <section className="ton-advantages">
        <div className="ton-wrap">
          <Reveal className="ton-section-head ton-section-head--split">
            <div><span className="ton-kicker">WHAT BLINQ ADDS</span><h2>Keep the smart-card basics.<br /><em>Go further.</em></h2></div>
            <p>Everything you expect from NFC and QR networking, with a wider set of contact actions, profile types and tools for the people you connect with.</p>
          </Reveal>
          <div className="ton-advantages__grid">
            {advantages.map((item, index) => {
              const Icon = item.icon;
              return <Reveal className={`ton-advantage ton-advantage--${index + 1}`} key={item.number} delay={index * 55}>
                <div className="ton-advantage__top"><span>{item.number}</span><Icon size={20} strokeWidth={1.65} /></div>
                <span className="ton-advantage__tag">{item.tag}</span>
                <h3>{item.title}</h3><p>{item.text}</p>
                <span className="ton-advantage__line" />
              </Reveal>;
            })}
          </div>
        </div>
      </section>

      {/* IDENTITY ECOSYSTEM */}
      <section className="ton-ecosystem">
        <div className="ton-wrap ton-ecosystem__grid">
          <Reveal className="ton-ecosystem__visual">
            <div className="ton-ecosystem__main">
              <span className="ton-ecosystem__main-kicker">ONE BLINQ IDENTITY</span>
              <strong>More than<br /><em>networking.</em></strong>
              <div className="ton-ecosystem__main-orbit"><span>BLINQ</span><b>∞</b></div>
            </div>
            <div className="ton-ecosystem__tile ton-ecosystem__tile--creator"><Globe2Fallback /><span>CREATOR</span></div>
            <div className="ton-ecosystem__tile ton-ecosystem__tile--review"><Briefcase size={25} /><span>BUSINESS</span></div>
            <div className="ton-ecosystem__tile ton-ecosystem__tile--pet"><PawPrint size={24} /><span>PET ID</span></div>
            <div className="ton-ecosystem__orbit"><span>ONE IDENTITY</span><b>∞</b></div>
          </Reveal>
          <Reveal className="ton-ecosystem__copy" delay={100}>
            <span className="ton-kicker">ONE IDENTITY, MANY POSSIBILITIES</span>
            <h2>Your world doesn't fit inside <em>one business card.</em></h2>
            <p>Work is one part of who you are. Blinq connects the different roles and relationships in your life under one identity.</p>
            <div className="ton-ecosystem__types">
              <span><b>01</b>Business</span>
              <span><b>02</b>Professional</span>
              <span><b>03</b>Creator</span>
              <span><b>04</b>Pet ID</span>
              <span><b>05</b>Vehicle</span>
              <span><b>06</b>Travel</span>
              <span><b>07</b>Family safety</span>
            </div>
            <Link to="/products" className="ton-text-link">Explore Blinq products <ArrowUpRight size={15} /></Link>
          </Reveal>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="ton-flow">
        <div className="ton-wrap">
          <Reveal className="ton-section-head ton-section-head--center">
            <span className="ton-kicker">SIMPLE FOR THE PERSON YOU MEET</span>
            <h2>Tap. Connect.<br /><em>Stay in touch.</em></h2>
            <p>The physical card gets the introduction started. Your live profile gives people simple ways to reach you and understand more about you.</p>
          </Reveal>
          <div className="ton-flow__steps">
            <Reveal className="ton-flow-step" delay={0}><span className="ton-flow-step__number">01</span><div className="ton-flow-step__icon"><ScanLine size={23} /></div><h3>Tap or scan</h3><p>Someone taps your NFC card or scans its QR code to open your live profile.</p></Reveal>
            <div className="ton-flow__connector"><i /><ArrowRight size={17} /></div>
            <Reveal className="ton-flow-step" delay={100}><span className="ton-flow-step__number">02</span><div className="ton-flow-step__icon"><MessageCircle size={23} /></div><h3>Choose how to connect</h3><p>They can message you on WhatsApp, call you or save your contact in one tap.</p></Reveal>
            <div className="ton-flow__connector"><i /><ArrowRight size={17} /></div>
            <Reveal className="ton-flow-step" delay={200}><span className="ton-flow-step__number">03</span><div className="ton-flow-step__icon"><Layers3 size={23} /></div><h3>Share more of you</h3><p>Use connected identity profiles for work, creator life, pets, vehicles and family safety.</p></Reveal>
          </div>
        </div>
      </section>

      {/* EARLY TRACTION */}
      <EarlyTraction />

      {/* WHY BLINQ */}
      <WhyBlinq />

      {/* FAQ */}
      <TapOnnFAQ />

      {/* EXPLORE */}
      <section className="ton-explore">
        <div className="ton-wrap">
          <Reveal className="ton-explore__head"><div><span className="ton-kicker">EXPLORE MORE</span><h2>Make the <em>right comparison.</em></h2></div><p>Explore digital identity options, smart-card guides and the Blinq product range.</p></Reveal>
          <div className="ton-explore__cards">
            <Link to="/best-nfc-business-card-india" className="ton-explore-card"><span>01 / GUIDE</span><h3>Best NFC Business Card in India</h3><ArrowUpRight size={18} /></Link>
            <Link to="/digital-business-card-india" className="ton-explore-card"><span>02 / EXPLORE</span><h3>Digital Business Card India</h3><ArrowUpRight size={18} /></Link>
            <Link to="/products" className="ton-explore-card"><span>03 / SHOP</span><h3>Shop All Products</h3><ArrowUpRight size={18} /></Link>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="ton-cta">
        <div className="ton-cta__watermark">BLINQ</div>
        <div className="ton-wrap ton-cta__inner">
          <Reveal className="ton-cta__copy">
            <span className="ton-kicker">YOUR NEXT INTRODUCTION STARTS HERE</span>
            <h2>One tap to connect.<br /><em>A whole identity to discover.</em></h2>
            <p>Create a profile that does more than share a phone number. Bring your contact actions, languages and different identities together with Blinq.</p>
            <div className="ton-cta__actions"><Link to="/signup" className="ton-btn ton-btn--light">Start free with Blinq <ArrowRight size={16} /></Link><Link to="/products" className="ton-btn ton-btn--outline">Explore cards</Link></div>
            <div className="ton-cta__foot">MADE FOR INDIA <i /> INR PRICING <i /> GST INVOICING</div>
          </Reveal>
          <Reveal className="ton-cta__visual" delay={120}>
            <div className="ton-cta__card">
              <span className="ton-cta__card-mark">B.</span>
              <span className="ton-cta__card-label">TAP TO CONNECT</span>
              <span className="ton-cta__card-waves">)))</span>
              <strong>Your identity.<br />One simple tap.</strong>
              <small>BLINQ DIGITAL PROFILE</small>
            </div>
            <div className="ton-cta__phone">
              <div className="ton-cta__phone-notch" />
              <div className="ton-cta__phone-avatar">YN</div>
              <strong>Your Name</strong>
              <small>Digital identity</small>
              <div className="ton-cta__phone-actions"><span><MessageCircle size={11} /> WhatsApp</span><span><Phone size={11} /> Call</span></div>
              <div className="ton-cta__phone-line" /><div className="ton-cta__phone-line short" />
              <div className="ton-cta__phone-tags"><i>Business</i><i>Creator</i><i>Travel</i></div>
            </div>
            <span className="ton-cta__orbit ton-cta__orbit--one" /><span className="ton-cta__orbit ton-cta__orbit--two" />
          </Reveal>
        </div>
      </section>
    </main>
  );
}

function Globe2Fallback() {
  return <span className="ton-globe-mark" aria-hidden="true">◎</span>;
}

function ArrowDownMark() {
  return <a className="ton-down-mark" href="#difference" aria-label="Scroll to the comparison"><span /><ArrowRight size={14} /></a>;
}

export default TapOnnAlternative;
