import { useEffect, useRef, useState } from "react";
import {
  ArrowRight, ArrowUpRight, UserRound, Package, Truck, Zap,
  CalendarDays, MessageCircle, Images, RefreshCw, ChefHat, Star,
  ClipboardList, Check
} from "lucide-react";
import { Link } from "react-router-dom";
import SEO from "../../components/common/SEO.jsx";
import DirectoryCardGrid from "../../components/common/DirectoryCardGrid.jsx";
import "./ProfessionalProfile.css";

const images = {
  hero: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1782984300813-business-profile-hero.webp",
  paper: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1782997759244-ps-old.webp",
  digital: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1782997730862-ps-new.webp",
  profile: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1782993205962-everything-is-your-professional-profile.webp",
  team: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1782991178029-one-identity-platfrom.webp",
  share: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1781950482880-digital-business-card-with-qr-at-its-core-.webp",
  metal: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785582862909-chatgpt-image-aug-1-2026-04_42_28-pm.webp",
  pvc: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785585341433-product-image-white-acrelic-card-2-2-.webp",
  wooden: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1784199692470-product-images-1-1-.webp",
  gold: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785581008505-product-image-gold-metal-card-2-2-.webp"
};

const products = [
  { name: "Metal NFC Business Card", price: "₹1,999", old: "₹2,499", saving: "₹500", image: images.metal, href: "/products/metal-nfc-business-card" },
  { name: "PVC NFC Business Card", price: "₹999", old: "₹1,299", saving: "₹300", image: images.pvc, href: "/products/pvc-nfc-business-card" },
  { name: "Wooden NFC Business Card", price: "₹1,299", old: "₹1,799", saving: "₹500", image: images.wooden, href: "/products/wooden-nfc-business-card" },
  { name: "Gold Metal NFC Business Card", price: "₹2,199", old: "₹2,699", saving: "₹500", image: images.gold, href: "/products/gold-metal-nfc-business-card" }
];

const useCases = [
  { number: "01", tag: "FIRST IMPRESSION", title: "A polished introduction", text: "Share your profile at a meeting, consultation or networking event. Your contact details, role, links and services are ready in one tap.", note: "A professional first impression, instantly", image: images.digital },
  { number: "02", tag: "FOLLOW-UP", title: "Make the follow-up easier", text: "Clients can save your contact details directly instead of typing them. Your links and review profiles stay one tap away.", note: "No lost cards or mistyped numbers", image: images.share },
  { number: "03", tag: "GROWING TEAMS", title: "One identity across your team", text: "Give every team member a consistent, on-brand digital profile while keeping each person's contact and services easy to reach.", note: "Consistent profiles, individual identity", image: images.team }
];

const includes = [
  { icon: UserRound, title: "One tap to save you", text: "Share full contact details that drop straight into the other person's phone — no typing." },
  { icon: RefreshCw, title: "Always up to date", text: "Edit once and every shared link, QR and NFC card reflects the change instantly." },
  { icon: Star, title: "Collect reviews easily", text: "Point happy clients to your review links at the right moment and build public proof." },
  { icon: Images, title: "Multi-language support", text: "Present your profile in the languages your clients actually use." },
  { icon: Package, title: "Know what's working", text: "Track taps, views and clicks so follow-ups are timed, not guessed." },
  { icon: Check, title: "Yours to control", text: "One-time pricing, GST invoice, privacy controls and your data stays yours." },
  { icon: MessageCircle, title: "Turn taps into leads", text: "Add a quick enquiry form so interested clients can reach you in one step." },
  { icon: Zap, title: "No app needed", text: "Recipients just tap or scan. Your professional profile opens in their browser." },
  { icon: ArrowUpRight, title: "Share any way", text: "QR, NFC, link or WhatsApp — use whichever is fastest for the introduction." }
];

const designIdeas = [
  ["Your professional identity", "Add your name, role, profile photo and a concise introduction that makes your work clear."],
  ["Services and portfolio", "Show the services you offer, selected work, credentials and the links clients need."],
  ["Reviews and social proof", "Bring review links and testimonials closer to the moment a client is ready to decide."],
  ["Contact without friction", "Let people save your contact, call, email or WhatsApp you without retyping details."]
];

const professions = ["Lawyers", "Physiotherapists", "Makeup Artists", "Pandits", "Photographers", "LIC Agents", "Interior Designers", "Dentists", "Engineers", "Architects", "Financial Advisors", "Insurance Agents", "Astrologers", "Graphic Designers"];

const faqs = [
  ["What is a digital business card for professionals?", "It is a digital version of your business card: one profile holding your contact details, links, services and reviews. Share it by QR, NFC or a short link, and the person scanning does not need an app to save you."],
  ["Who is a professional profile for?", "Consultants, doctors, freelancers, coaches, real estate agents and small teams — anyone who introduces themselves for a living. Each person gets a profile they can share in a tap."],
  ["Do I need an NFC card to use my professional profile?", "No. Your profile works with a QR code or plain link too. An NFC digital business card simply lets you share with a single tap; many people use the card and QR together."],
  ["How is this different from a generic link-in-bio?", "The professional profile brings contact details, services, portfolio, reviews, multi-language support, WhatsApp-native sharing and live updates into one professional identity."],
  ["Is there a monthly fee?", "No subscription is required for the free-forever plan. A networking card includes 7 years of Pro features at a one-time price with a GST invoice. Upgrade only if you want team tools and deeper analytics."],
  ["Can I update my details after sharing?", "Yes. Edit once and every shared QR, NFC card and link reflects the change instantly — nothing to reprint."],
  ["Does it support languages other than English?", "Yes. Multi-language support lets you present your profile in the languages your clients use."],
  ["Which is the best digital business card for professionals in India?", "Look for a profile that supports INR pricing, a GST invoice, WhatsApp sharing, multi-language support, live updates and analytics. This page describes those features in the ProfileTap professional profile."],
  ["Is there a digital business card for consultants and freelancers?", "Yes. Use one profile with your services, links and reviews, then share it by QR, NFC or link and update it whenever your work changes."],
  ["How do I create a digital business card for professionals?", "Sign up, add your name, role, contact details, links and services, then share by QR, NFC or link. The person who scans it does not need an app."]
];

const comparisonFeatures = [
  { name: "Updated live, no reprinting", values: ["yes", "no", "yes", "yes"] },
  { name: "Share by QR or NFC + link sharing", values: ["yes", "no", "no", "partial"] },
  { name: "Multiple profile types", values: ["yes", "no", "no", "partial"] },
  { name: "Multi-language profile", values: ["yes", "no", "partial", "no"] },
  { name: "Lead capture", values: ["yes", "no", "no", "no"] },
  { name: "Team / multi-user dashboard", values: ["yes", "no", "partial", "partial"] },
  { name: "Real-time analytics", values: ["yes", "no", "yes", "yes"] },
  { name: "One-time payment, no subscription", values: ["partial", "no", "yes", "yes"] }
];

function EarlyTraction() {
  const sectionRef = useRef(null);
  const [started, setStarted] = useState(false);
  const [counts, setCounts] = useState([0, 0, 0]);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !started) setStarted(true);
    }, { threshold: 0.35 });
    const element = sectionRef.current;
    if (element) observer.observe(element);
    return () => observer.disconnect();
  }, [started]);

  useEffect(() => {
    if (!started) return;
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
    { icon: UserRound, value: `${counts[0].toLocaleString("en-IN")}+`, label: "Identities created" },
    { icon: Package, value: `${counts[1].toLocaleString("en-IN")}+`, label: "Products shipped" },
    { icon: Truck, value: `${counts[2]}–10`, label: "Days to deliver" }
  ];

  return <section className={`rp-traction ${started ? "is-active" : ""}`} ref={sectionRef}>
    <div className="rp-traction__container">
      <div className="rp-traction__heading"><span className="rp-eyebrow">OUR JOURNEY SO FAR</span><h2>Early Traction</h2><p>Small steps. Meaningful connections.</p></div>
      <div className="rp-traction__timeline">{milestones.map((item, index) => {
        const Icon = item.icon;
        return <article className={`rp-traction__item rp-traction__item--${index + 1}`} key={item.label}>
          <div className="rp-traction__icon"><Icon size={23} strokeWidth={1.8} /></div><strong>{item.value}</strong><h3>{item.label}</h3>
        </article>;
      })}</div>
    </div>
  </section>;
}

function ComparisonValue({ value }) {
  if (value === "yes") return <span className="rp-compare-check">✓</span>;
  if (value === "partial") return <span className="rp-compare-partial">Partially</span>;
  return <span className="rp-compare-cross">×</span>;
}

function WhyBlinq() {
  return <section className="rp-why">
    <div className="rp-why__container">
      <div className="rp-why__heading"><span className="rp-eyebrow">THE BLINQ DIFFERENCE</span><h2>Why Blinq</h2>
        <p>More than a paper card or a link page: Blinq is an NFC digital identity platform for India's small businesses, professionals and families.</p>
      </div>
      <div className="rp-compare-wrap"><table className="rp-compare">
        <thead><tr><th>Capability</th><th className="rp-compare-featured"><span className="rp-compare-brand">◉ Blinq</span><small>All-in-One</small></th><th>Paper Card<small>Printed</small></th><th>Link-in-Bio<small>Linktree</small></th><th>Other NFC Apps<small>Bling, Popl, etc.</small></th></tr></thead>
        <tbody>{comparisonFeatures.map(feature => <tr key={feature.name}><td>{feature.name}</td>{feature.values.map((value, index) => <td key={`${feature.name}-${index}`} className={index === 0 ? "rp-compare-featured" : ""}><ComparisonValue value={value} /></td>)}</tr>)}</tbody>
      </table></div>
    </div>
  </section>;
}

function ProductGrid() {
  return <section className="rp-professionals-products">
    <div className="rp-professionals-container">
      <div className="rp-professionals-section-head"><div><span className="rp-eyebrow">NFC BUSINESS CARDS FOR PROFESSIONALS</span><h2>Choose the finish that fits <em>your brand.</em></h2><p>Every smart business card shares your full professional profile with a single tap. One-time price, a free-forever profile, and no monthly fees.</p></div><span className="rp-professionals-count">04 CARDS</span></div>
      <div className="rp-professionals-product-grid">{products.map(product => <article className="rp-professionals-product" key={product.name}>
        <a className="rp-professionals-product-image" href={product.href}><img src={product.image} alt={product.name} loading="lazy" /><span>VIEW PRODUCT <ArrowUpRight size={13}/></span></a>
        <div className="rp-professionals-product-info"><h3><a href={product.href}>{product.name}</a></h3><div className="rp-professionals-price"><strong>{product.price}</strong><del>{product.old}</del></div><small>Save {product.saving}</small></div>
      </article>)}</div>
    </div>
  </section>;
}

export default function ProfessionalProfile() {
  return <>
    <SEO title="Digital Business Card for Professionals | Blinq" description="A digital business card for professionals with contact details, services, links, reviews, QR and NFC sharing, live updates and multi-language support." path="/professionals-profile" image={images.hero} />
    <main className="rp-home rp-professionals">
      <section className="rp-hero rp-professionals-hero">
        <div className="rp-hero__copy">
          <div className="rp-eyebrow"><span className="rp-eyebrow__dot" /> DIGITAL IDENTITY FOR PROFESSIONALS</div>
          <h1>A digital business card for professionals, <em>built around your identity.</em></h1>
          <p>Replace the paper stack with a digital business card you share in a single tap. One profile holds your contact details, links, services and reviews — and you update it anytime, with no reprinting.</p>
          <div className="rp-hero__actions"><Link to="/products" className="rp-button rp-button--dark">Explore cards <ArrowRight size={16}/></Link><a className="rp-button rp-button--outline" href="#professional-includes">See what's included</a></div>
          <div className="rp-hero__footnote"><Zap size={15}/> QR · NFC · LIVE PROFILE</div>
          <div className="rp-professionals-pills"><span><Check size={13}/> Share by QR or NFC</span><span><Check size={13}/> Update anytime, live</span><span><Check size={13}/> Multi-language support</span><span><Check size={13}/> GST invoice · one-time price</span></div>
        </div>
        <div className="rp-hero__visual"><img src={images.hero} alt="A professional sharing a digital business card from a phone" loading="eager" fetchPriority="high"/><div className="rp-hero__image-note"><span>FOR SOLO PROFESSIONALS & GROWING TEAMS</span><b>Your identity. One tap away.</b></div></div>
      </section>

      <section className="rp-intro-strip"><div><span className="rp-eyebrow">YOUR IDENTITY</span><p>One profile. Every connection.<br/><em>Always up to date.</em></p></div><div className="rp-intro-strip__right"><span>01</span><i/><span>02</span><i/><span>03</span><small>TAP · SHARE · CONNECT</small></div></section>

      <ProductGrid />

      <section className="rp-professionals-paper">
        <div className="rp-professionals-container">
          <div className="rp-professionals-paper-heading">
            <span className="rp-eyebrow">A BETTER WAY TO INTRODUCE YOURSELF</span>
            <h2>Paper cards date fast. <em>Your professional profile won't.</em></h2>
            <p>A printed card is out of date the moment your role, number or services change. Your digital profile updates the instant you edit it.</p>
          </div>
          <div className="rp-professionals-paper-grid">
            <article className="rp-professionals-paper-card">
              <img src={images.paper} alt="A stack of paper business cards" loading="lazy"/>
              <div><span>THE PAPER CARD</span><h3>Static the day it's printed.</h3>
                <ul><li>Reprint on every change</li><li>Easy to lose</li><li>No follow-up insight</li><li>One language only</li></ul>
              </div>
            </article>
            <article className="rp-professionals-paper-card rp-professionals-paper-card--digital">
              <img src={images.digital} alt="A digital business card shared by NFC" loading="lazy"/>
              <div><span>THE DIGITAL PROFILE</span><h3>Always current, always on-brand.</h3>
                <ul><li>Edit once, live everywhere</li><li>Share by QR, NFC or link</li><li>See taps and follow up</li><li>Multi-language support</li></ul>
              </div>
            </article>
          </div>
        </div>
      </section>


      <section className="rp-professionals-use">
        <div className="rp-professionals-container">
          <div className="rp-professionals-section-head"><div><span className="rp-eyebrow">ONE PROFESSIONAL DIGITAL IDENTITY</span><h2>For solo professionals and <em>growing teams.</em></h2><p>From a solo consultant to a growing firm, keep every introduction consistent without losing the personal touch.</p></div></div>
          <div className="rp-professionals-use-grid">{useCases.map((item, i) => <article className={`rp-professionals-use-card rp-professionals-use-card--${i+1}`} key={item.number}>
            <div className="rp-professionals-use-image"><img src={item.image} alt={item.title} loading="lazy"/><span>{item.tag}</span></div>
            <div className="rp-professionals-use-copy"><small>{item.number}</small><h3>{item.title}</h3><p>{item.text}</p><div><Check size={14}/>{item.note}</div></div>
          </article>)}</div>
        </div>
      </section>

      <section className="rp-professionals-includes" id="professional-includes">
        <div className="rp-professionals-container rp-professionals-includes-layout">
          <div className="rp-professionals-includes-intro"><span className="rp-eyebrow">ON THE PROFILE</span><h2>Everything your professional profile <em>does.</em></h2><p>Your profile brings contact details, links, services, reviews and analytics into one place you control.</p><img src={images.hero} alt="Professional digital profile in use" loading="lazy"/></div>
          <div className="rp-professionals-feature-list">{includes.map(({icon: Icon,title,text},i)=><article key={title}><span className="rp-professionals-feature-icon"><Icon size={19}/></span><div><small>0{i+1}</small><h3>{title}</h3><p>{text}</p></div><ArrowUpRight size={16}/></article>)}</div>
        </div>
      </section>

      <section className="rp-professionals-design">
        <div className="rp-professionals-container"><div className="rp-professionals-section-head"><div><span className="rp-eyebrow">CARD DESIGN</span><h2>One professional digital identity, <em>for solo pros and teams.</em></h2><p>A consistent digital profile for every team member, with each person’s details and services kept in their control.</p></div></div>
          <div className="rp-professionals-design-grid">{designIdeas.map(([title,text],i)=><article key={title}><span>0{i+1}</span><h3>{title}</h3><p>{text}</p></article>)}</div>
        </div>
      </section>

      <EarlyTraction />

      <section className="rp-professionals-team">
        <div className="rp-professionals-team-image"><img src={images.team} alt="Professionals sharing their digital identity across a team" loading="lazy"/></div>
        <div className="rp-professionals-team-copy"><span className="rp-eyebrow">FOR PROFESSIONAL TEAMS</span><h2>One identity for your <em>whole team.</em></h2><p>Give every team member an on-brand profile, editable from one place. Each person keeps their own contact details, links and services.</p><div className="rp-professionals-team-products"><a href="/products/pvc-nfc-business-card">PVC NFC Business Card <strong>₹999</strong></a><a href="/products/metal-nfc-business-card">Metal NFC Business Card <strong>₹1,999</strong></a></div><a className="rp-text-link" href="/products">Explore professional cards <ArrowUpRight size={15}/></a></div>
      </section>

      <WhyBlinq />

      <DirectoryCardGrid
        eyebrow="THE DIRECTORY"
        title="Browse digital cards"
        accentTitle="by profession."
        description="Find a profile page shaped around your work and the clients you serve."
        countLabel={`${professions.length} PROFESSIONS`}
        items={professions.map((name) => ({ title: name, subtitle: "Professional profile", href: `/professional-profile/${name.toLowerCase().replaceAll(" ", "-")}` }))}
      />

      <section className="rp-professionals-faq"><div className="rp-professionals-container"><div className="rp-professionals-faq-heading"><span className="rp-eyebrow">NEED TO KNOW MORE?</span><h2>Digital business card for professionals — questions, answered</h2><p>Everything about setting up, sharing and updating your professional profile.</p></div><div className="rp-professionals-faq-list">{faqs.map(([q,a])=><details key={q}><summary>{q}<span className="faq-toggle-icon" aria-hidden="true" /></summary><p>{a}</p></details>)}</div></div></section>

      <section className="rp-identity-cta"><div className="rp-identity-cta__inner"><div className="rp-identity-cta__content"><span className="rp-eyebrow">YOUR PROFESSIONAL IDENTITY, ONE TAP AWAY</span><h2>Build your digital business card today.</h2><p>Build it in minutes, share it in a tap, and keep it current whenever your role, number or services change.</p><div className="rp-identity-cta__actions"><Link to="/signup" className="rp-cta-button rp-cta-button--light">Create your free profile <ArrowRight size={16}/></Link><a href="mailto:hello@blinq.com" className="rp-cta-button rp-cta-button--outline">Contact our team</a></div><div className="rp-identity-cta__note">One-time price <span>·</span> GST invoice <span>·</span> Multi-language support</div></div><div className="rp-identity-cta__visual"><img src={images.digital} alt="Customer viewing a digital professional profile" loading="lazy"/></div></div></section>

      <section className="rp-contact"><div className="rp-contact__inner"><div><span className="rp-eyebrow">HAVE A QUESTION?</span><h2>Let's build your<br/><em>professional identity.</em></h2></div><div className="rp-contact__action"><p>Tell us about your professional work and how you want clients to discover your profile.</p><a className="rp-button rp-button--light" href="mailto:hello@blinq.com">Contact our team <ArrowUpRight size={16}/></a></div></div></section>
    </main>
  </>;
}
