import { useEffect, useRef, useState } from "react";
import {
  ArrowRight, ArrowUpRight, UserRound, Package, Truck, Zap,
  CalendarDays, MessageCircle, Images, RefreshCw, ChefHat, Star,
  ClipboardList, Check
} from "lucide-react";
import { Link } from "react-router-dom";
import SEO from "../../components/common/SEO.jsx";
import "./Plumbers.css";

const images = {
  hero: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785391328455-plumber-hero.webp",
  profile: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1782983455402-pvc-card-sales.webp",
  society: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785391328455-plumber-hero.webp",
  contractors: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785391328455-plumber-hero.webp",
  whitePVC: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785583185809-product-image-white-acrelic-card-2-2-.webp",
  blackPVC: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785584328846-product-image-black-acrelic-card-2-1-.webp",
  metal: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785582862909-chatgpt-image-aug-1-2026-04_42_28-pm.webp"
};

const products = [
  { name: "White PVC NFC Business Card", price: "₹899", old: "₹1,299", saving: "₹400", image: images.whitePVC, href: "/products/white-pvc-nfc-business-card" },
  { name: "Black PVC NFC Digital Business Card", price: "₹999", old: "₹1,299", saving: "₹300", image: images.blackPVC, href: "/products/black-pvc-nfc-business-card" },
  { name: "Metal NFC Business Card", price: "₹1,999", old: "₹2,499", saving: "₹500", image: images.metal, href: "/products/metal-nfc-business-card" }
];

const useCases = [
  { number: "01", tag: "AFTER THE JOB", title: "When the leak is fixed", text: "The customer is relieved. One tap saves your name, number, services and a call button — not a number scribbled on a bill.", note: "Saved correctly, no mistyped digits", image: images.hero },
  { number: "02", tag: "SOCIETY REFERRALS", title: "One flat becomes the whole building", text: "A good job travels fast. The customer forwards your profile link in the society group with your services and call button attached.", note: "One link forwarded to the whole group", image: images.profile },
  { number: "03", tag: "CONTRACTORS & SITES", title: "Builders and site contractors", text: "A QR on your phone or toolbox gets scanned on site. No clean card needed, and your profile shows the scope of work you take on.", note: "Works when hands are wet or dirty", image: images.contractors }
];

const includes = [
  { icon: Zap, title: "Tap or scan, any phone", text: "Every NFC card has a printed QR too. Newer phones tap; older phones scan. The profile opens in a browser without an app." },
  { icon: MessageCircle, title: "One-tap Call & WhatsApp", text: "The two things an urgent customer needs, one tap each — no number copied between apps." },
  { icon: ClipboardList, title: "Services and areas covered", text: "List leak and tap repair, bathroom fitting, drainage, water tank cleaning, motor and pump work, plus the localities you serve." },
  { icon: Images, title: "Multi-language support", text: "Present your profile in the language your customers read most easily. Set it once from the dashboard." },
  { icon: Package, title: "Tap analytics", text: "See how often your card is tapped — useful when deciding which societies are worth the travel." },
  { icon: RefreshCw, title: "Editable anytime, no reprint", text: "The card is one-time; your number, services and areas can change as often as your work does." }
];

const designIdeas = [
  ["Name and trade first", "Keep your name, plumber or sanitary-work title and primary phone number clear."],
  ["Services customers search for", "List leak repair, tap fitting, bathroom fitting, drainage, tank cleaning, motor and pump work."],
  ["QR on the toolbox", "Use the same profile QR on your toolbox or phone screen for a quick scan on site."],
  ["Local-language profile", "Show your details in the language your customers read most easily."]
];

const faqs = [
  ["What is the best digital visiting card for plumbers in India?", "An NFC + QR card that saves your name, services, areas covered and number correctly, with one-tap Call and WhatsApp buttons. The profile can be edited whenever your number or work changes."],
  ["How do plumbers share contact details reliably?", "A customer taps the card or scans its QR to save your details with your name and services attached. You can also forward the profile link in a society WhatsApp group."],
  ["Will the card survive being carried on site?", "The page describes PVC as suitable for toolbox use and damp conditions. The same profile can also open from the QR code on your phone screen."],
  ["Does the customer need an app to open my profile?", "No. Newer phones tap the card, any phone scans the printed QR, and the profile opens in the normal browser."],
  ["I have two or three workers — can they each have a card?", "Yes. Each worker can carry a card pointing to their own profile, or the team can share one business profile so every job leads back to the same number."],
  ["What happens if I change my number?", "Update it once in the dashboard. Every card you have already handed out still reaches your updated profile."],
  ["Is it a one-time purchase, and do I get a GST invoice?", "The page states that the card is a one-time purchase with 7 years of Pro included and a GST invoice. It also mentions a free forever plan for setting up a profile before ordering."],
  ["Do I get a plumber visiting card design with it?", "Yes. The design team sets up the card with your name, the work you take and your branding before printing. The page also mentions a Hindi printed-side option."]
];

const comparisonFeatures = [
  { name: "Updated live, no reprinting", values: ["yes", "no", "yes", "yes"] },
  { name: "NFC tap + QR + link sharing", values: ["yes", "no", "no", "partial"] },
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
  return <section className="rp-plumbers-products">
    <div className="rp-plumbers-container">
      <div className="rp-plumbers-section-head"><div><span className="rp-eyebrow">CHOOSE A CARD THAT HANDLES THE JOB</span><h2>Made for your <em>next job.</em></h2><p>PVC handles site life well; metal is a premium option for contractor meetings. Every card links to your full digital profile.</p></div><span className="rp-plumbers-count">03 CARDS</span></div>
      <div className="rp-plumbers-product-grid">{products.map(product => <article className="rp-plumbers-product" key={product.name}>
        <a className="rp-plumbers-product-image" href={product.href}><img src={product.image} alt={product.name} loading="lazy" /><span>VIEW PRODUCT <ArrowUpRight size={13}/></span></a>
        <div className="rp-plumbers-product-info"><h3><a href={product.href}>{product.name}</a></h3><div className="rp-plumbers-price"><strong>{product.price}</strong><del>{product.old}</del></div><small>Save {product.saving}</small></div>
      </article>)}</div>
    </div>
  </section>;
}

export default function Plumbers() {
  return <>
    <SEO title="Digital Visiting Card for Plumbers | Blinq" description="Share plumber services, your services and contact details with a digital visiting card. Let clients enquire and book directly on WhatsApp." path="/digital-visiting-card-for-plumbers" image={images.hero} />
    <main className="rp-home rp-plumbers">
      <section className="rp-hero rp-plumbers-hero">
        <div className="rp-hero__copy">
          <div className="rp-eyebrow"><span className="rp-eyebrow__dot" /> DIGITAL IDENTITY FOR ELECTRICIANS</div>
          <h1>Plumber visiting card <em>with your services inside.</em></h1>
          <p>A ProfileTap plumber visiting card is an NFC + QR card that saves your number, your work and a WhatsApp button straight into the customer’s phone — so when a pipe bursts at eleven at night, they are not searching a drawer for a card. You do the job once; the digital card helps them call you next time too.</p>
          <div className="rp-hero__actions"><Link to="/products" className="rp-button rp-button--dark">Explore cards <ArrowRight size={16}/></Link><a className="rp-button rp-button--outline" href="#plumber-includes">See what's included</a></div>
          <div className="rp-hero__footnote"><Zap size={15}/> NFC · QR · CALL & WHATSAPP</div>
          <div className="rp-plumbers-pills"><span><Check size={13}/> NFC tap + QR</span><span><Check size={13}/> One-tap Call & WhatsApp</span><span><Check size={13}/> Services you handle</span><span><Check size={13}/> Edit anytime, no reprint</span></div>
        </div>
        <div className="rp-hero__visual"><img src={images.hero} alt="An plumber sharing a digital visiting card with a customer after a job" loading="eager" fetchPriority="high"/><div className="rp-hero__image-note"><span>FOR PLUMBERS & SANITARY CONTRACTORS</span><b>They can find you again.</b></div></div>
      </section>

      <section className="rp-intro-strip"><div><span className="rp-eyebrow">EVERY SEASON</span><p>One card. Every repeat customer.<br/><em>Always up to date.</em></p></div><div className="rp-intro-strip__right"><span>01</span><i/><span>02</span><i/><span>03</span><small>TAP · SAVE · CALL BACK</small></div></section>

      <ProductGrid />

      <section className="rp-plumbers-use">
        <div className="rp-plumbers-container">
          <div className="rp-plumbers-section-head"><div><span className="rp-eyebrow">WHERE PLUMBERS SHARE THEIR CARD</span><h2>Make the next emergency <em>your next call.</em></h2><p>At the end of a job, across a housing society, and with the contractors who keep you busy.</p></div></div>
          <div className="rp-plumbers-use-grid">{useCases.map((item, i) => <article className={`rp-plumbers-use-card rp-plumbers-use-card--${i+1}`} key={item.number}>
            <div className="rp-plumbers-use-image"><img src={item.image} alt={item.title} loading="lazy"/><span>{item.tag}</span></div>
            <div className="rp-plumbers-use-copy"><small>{item.number}</small><h3>{item.title}</h3><p>{item.text}</p><div><Check size={14}/>{item.note}</div></div>
          </article>)}</div>
        </div>
      </section>

      <section className="rp-plumbers-includes" id="plumber-includes">
        <div className="rp-plumbers-container rp-plumbers-includes-layout">
          <div className="rp-plumbers-includes-intro"><span className="rp-eyebrow">ON THE PROFILE</span><h2>What your plumber profile <em>includes.</em></h2><p>Everything a customer needs to call you back — and nothing you have to maintain between jobs.</p><img src={images.hero} alt="Plumber digital profile in use" loading="lazy"/></div>
          <div className="rp-plumbers-feature-list">{includes.map(({icon: Icon,title,text},i)=><article key={title}><span className="rp-plumbers-feature-icon"><Icon size={19}/></span><div><small>0{i+1}</small><h3>{title}</h3><p>{text}</p></div><ArrowUpRight size={16}/></article>)}</div>
        </div>
      </section>

      <section className="rp-plumbers-design">
        <div className="rp-plumbers-container"><div className="rp-plumbers-section-head"><div><span className="rp-eyebrow">CARD DESIGN</span><h2>Plumber visiting card <em>design ideas.</em></h2><p>A practical plumber visiting card design puts your name, services and QR where customers can find them.</p></div></div>
          <div className="rp-plumbers-design-grid">{designIdeas.map(([title,text],i)=><article key={title}><span>0{i+1}</span><h3>{title}</h3><p>{text}</p></article>)}</div>
        </div>
      </section>

      <EarlyTraction />

      <section className="rp-plumbers-team">
        <div className="rp-plumbers-team-image"><img src={images.whitePVC} alt="PVC NFC business card" loading="lazy"/></div>
        <div className="rp-plumbers-team-copy"><span className="rp-eyebrow">BUILT FOR PLUMBING WORK</span><h2>One setup for the whole <em>plumbing team.</em></h2><p>PVC takes site life well; metal is for the contractor meeting. Every card comes with your full digital profile.</p><div className="rp-plumbers-team-products"><a href="/products/pvc-nfc-business-card">White PVC NFC Business Card <strong>₹899</strong></a><a href="/products/metal-nfc-business-card">Metal NFC Business Card <strong>₹1,999</strong></a></div><a className="rp-text-link" href="/products">Explore plumber cards <ArrowUpRight size={15}/></a></div>
      </section>

      <WhyBlinq />

      <section className="rp-plumbers-more"><div className="rp-plumbers-container"><span className="rp-eyebrow">EXPLORE MORE</span><h2>More ways to <em>get called back.</em></h2><div><Link to="/business-identity">Business Identity <ArrowUpRight size={14}/></Link><Link to="/professional-profile">Digital Business Card for Professionals <ArrowUpRight size={14}/></Link><Link to="/builders">Digital Visiting Card for Builders <ArrowUpRight size={14}/></Link><Link to="/products">NFC Business Cards <ArrowUpRight size={14}/></Link></div></div></section>

      <section className="rp-plumbers-faq"><div className="rp-plumbers-container"><div className="rp-plumbers-faq-heading"><span className="rp-eyebrow">NEED TO KNOW MORE?</span><h2>Plumber visiting card FAQs</h2><p>What working plumbers ask before going digital.</p></div><div className="rp-plumbers-faq-list">{faqs.map(([q,a])=><details key={q}><summary>{q}<span className="faq-toggle-icon" aria-hidden="true" /></summary><p>{a}</p></details>)}</div></div></section>

      <section className="rp-identity-cta"><div className="rp-identity-cta__inner"><div className="rp-identity-cta__content"><span className="rp-eyebrow">YOUR NEXT REPEAT JOB, ONE TAP AWAY</span><h2>Be the plumber they can still find next year.</h2><p>Get the smart visiting card for plumbers whose work comes back on repeat — one tap after the job, a call the next time something leaks.</p><div className="rp-identity-cta__actions"><Link to="/signup" className="rp-cta-button rp-cta-button--light">Create your free profile <ArrowRight size={16}/></Link><a href="mailto:hello@blinq.com" className="rp-cta-button rp-cta-button--outline">Contact our team</a></div><div className="rp-identity-cta__note">Built for India <span>·</span> One-time card price <span>·</span> 7 years of Pro <span>·</span> GST invoice</div></div><div className="rp-identity-cta__visual"><img src={images.society} alt="Customer viewing a digital plumber profile" loading="lazy"/></div></div></section>

      <section className="rp-contact"><div className="rp-contact__inner"><div><span className="rp-eyebrow">HAVE A QUESTION?</span><h2>Let's find the right<br/><em>card for your plumbing business.</em></h2></div><div className="rp-contact__action"><p>Tell us about your plumbing business and the services and areas you want customers to find.</p><a className="rp-button rp-button--light" href="mailto:hello@blinq.com">Contact our team <ArrowUpRight size={16}/></a></div></div></section>
    </main>
  </>;
}
