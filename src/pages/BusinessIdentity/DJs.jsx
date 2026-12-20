import { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, Nfc, Music2, MessageCircle, Phone, Radio, Globe2, BarChart3, CalendarCheck, Headphones } from "lucide-react";
import { Link } from "react-router-dom";
import SEO from "../../components/common/SEO.jsx";
import "./DJs.css";

const IMG = {
  hero: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785151604340-dj-mumbai.webp",
  blackMetal: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785581738290-product-image-balck-metal-card-3-3-.webp",
  profile: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785152443927-dj-multifeature.webp",
  handover: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785153102676-dj-manger.webp",
  planner: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785153479519-wedding-plan.webp",
  repeat: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785153592725-re-hireing-dj.webp",
  metalCollection: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785582862909-chatgpt-image-aug-1-2026-04_42_28-pm.webp",
  pvc: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785585282771-chatgpt-image-aug-1-2026-05_22_42-pm-1-.webp"
};

const products = [
  { name: "Black Metal NFC Business Card", tier: "ELITE", price: "₹1,999", old: "₹2,499", saving: "₹500", image: IMG.blackMetal, href: "/products/black-metal-nfc-business-card" },
  { name: "Metal NFC Business Card", tier: "PREMIUM", price: "₹1,999", old: "₹2,499", saving: "₹500", image: IMG.metalCollection, href: "/products/metal-nfc-business-card" },
  { name: "PVC NFC Business Card", tier: "BESTSELLER", price: "₹999", old: "₹1,299", saving: "₹300", image: IMG.pvc, href: "/products/pvc-nfc-business-card" }
];

const benefits = [
  { icon: Music2, title: "Lead with your mixes", text: "Point your card to SoundCloud, YouTube sets and Instagram reels. One tap plays the sound that helps close the booking." },
  { icon: Headphones, title: "A card with stage presence", text: "Choose a finish that matches your brand, from clean PVC to dark metal. Make the handover part of the show." },
  { icon: Nfc, title: "Tap or scan, any phone", text: "Tap on newer phones or scan the QR on any device. Works on iPhone and Android, with no app to download." },
  { icon: Radio, title: "Update rate & tracks anytime", text: "Change your rate card or add a new mix once. The same card stays current without reprinting." }
];

const inclusions = [
  ["01", "NFC tap + QR share", "Newer phones tap, older phones scan. The same card opens for a promoter at the booth, a planner at the venue walkthrough or a client at the bar."],
  ["02", "Mixes & showreel up front", "SoundCloud, YouTube sets, Instagram reels and your genre list show what you actually sound like, not just a phone number."],
  ["03", "One-tap Call & WhatsApp", "Clients can WhatsApp the date, venue and budget in seconds while the enquiry is still fresh."],
  ["04", "Always-current number & rate", "Update your number, rate card or travel radius once. Every card you've handed out shows the latest details."],
  ["05", "Multi-language profile", "Show your services in Hindi or the language your clients and planners read best."],
  ["06", "Tap & click analytics", "See profile activity after a gig and which promoters keep coming back to your profile."]
];

const useCases = [
  { label: "AFTER THE SET", title: "The post-set handover", text: "Set done, crowd happy — the event manager taps your card and your mixes and contact are saved, not shouted over the speakers.", points: ["Saved correctly in one tap", "Mixes and rate visible for next time"], image: IMG.handover, alt: "DJ handing a smart visiting card to an event manager after a set" },
  { label: "PLANNERS", title: "Wedding & event planners", text: "Bookings run through planners. Your profile link forwards in their vendor group with your showreel attached, so you're the DJ they pitch.", points: ["One link carries your full showreel", "Planners look good sending it"], image: IMG.planner, alt: "Wedding planner sharing a DJ digital profile through WhatsApp" },
  { label: "REPEAT GIGS", title: "The repeat booking", text: "Months later the same client plans another party. They open your saved profile, tap Call — and the date is yours before anyone else is asked.", points: ["First call for every event", "Date locked on WhatsApp"], image: IMG.repeat, alt: "Client viewing a saved DJ digital visiting card before booking again" }
];

const comparisons = [
  ["One-tap NFC sharing", "yes", "no", "no"],
  ["QR sharing", "yes", "yes", "yes"],
  ["Mixes & showreel built in", "yes", "no", "partial"],
  ["Lead capture to WhatsApp", "yes", "no", "partial"],
  ["Live analytics", "yes", "no", "partial"],
  ["Update without reprinting", "yes", "no", "yes"],
  ["Multi-language support", "yes", "no", "partial"],
  ["One-time price (no monthly)", "yes", "yes", "partial"]
];

const faqs = [
  ["What is the best digital visiting card for DJs in India?", "The best digital visiting card for DJs in India is one clients actually keep: an NFC + QR card that opens your mixes, showreel, genres and one-tap Call and WhatsApp, with details you can update without reprinting. The physical card options on this page are one-time purchases."],
  ["Is this an NFC card for DJs that ships within India?", "Yes. Choose black metal for the booth or PVC for everyday team use. The card has an NFC chip and printed QR, with rupee pricing and a GST invoice. The linked profile stays editable when your rate card or travel radius changes."],
  ["How do DJs share contact details with clients and planners?", "Tap the card or forward one profile link. Mixes, genres, rate and WhatsApp arrive together, saved correctly in seconds."],
  ["Can a planner hear my mix straight from the card?", "Yes. Link your SoundCloud or YouTube set at the top of your profile. A planner can open it in their browser without downloading an app. Put your strongest short set first."],
  ["What happens if my number or rate changes?", "Nothing needs reprinting. Change your number, rate card or travel radius in the dashboard, and every card you've handed out points to the updated details."],
  ["Which card should a DJ choose?", "A metal NFC card is a natural pick for a DJ: its dark finish suits the booth and your brand. A PVC card works well as an everyday second card for the team."],
  ["Is there a free plan before I buy a card?", "Yes. You can start with a free digital profile with QR and link sharing. The physical NFC card is an optional one-time purchase."],
  ["Will the family booking a wedding read it in Hindi?", "The profile supports multiple languages, so a family can read your packages in Hindi or Punjabi while an event agency reads English from the same profile."],
  ["Do I get a DJ visiting card design with it?", "The physical card design can be set up with your stage name, logo and branding before printing. You can request a darker design that suits club work."]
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

  return <section className={`dj-traction ${started ? "is-active" : ""}`} ref={sectionRef}>
    <div className="dj-traction__inner">
      <div className="dj-traction__heading"><span className="dj-eyebrow">OUR JOURNEY SO FAR</span><h2>Early Traction</h2><p>Small steps. Meaningful connections.</p></div>
      <div className="dj-traction__items">
        {[{value:`${counts[0].toLocaleString("en-IN")}+`,label:"Identities created",icon:"◉"},{value:`${counts[1].toLocaleString("en-IN")}+`,label:"Products shipped",icon:"▣"},{value:`${counts[2]}–10`,label:"Days to deliver",icon:"↗"}].map(x=><article className="dj-traction__item" key={x.label}><span>{x.icon}</span><strong>{x.value}</strong><h3>{x.label}</h3></article>)}
      </div>
    </div>
  </section>;
}

function ProductCard({ product }) {
  return <article className="dj-product">
    <Link to={product.href} className="dj-product__image"><img src={product.image} alt={product.name} loading="lazy"/><span>{product.tier} · SAVE {product.saving}</span></Link>
    <div className="dj-product__info"><h3><Link to={product.href}>{product.name}</Link></h3><div><strong>{product.price}</strong><del>{product.old}</del></div><small>You save {product.saving}</small></div>
  </article>;
}

function ComparisonMark({value}) {
  return value === "yes" ? <span className="dj-check">✓</span> : value === "partial" ? <span className="dj-partial">Partially</span> : <span className="dj-cross">×</span>;
}

export default function DJs() {
  const schema = {"@context":"https://schema.org","@type":"WebPage","name":"DJ Visiting Card — Get More Bookings","description":"An NFC and QR DJ visiting card that shares mixes, showreel, Instagram, Call and WhatsApp."};
  return <>
    <SEO title="DJ Visiting Card — Get More Bookings | Blinq" description="Share your DJ mixes, showreel, Instagram and one-tap Call and WhatsApp with an NFC + QR visiting card." path="/digital-visiting-card-for-djs" image={IMG.hero} structuredData={schema}/>
    <main className="dj-page">
      <section className="dj-hero">
        <div className="dj-hero__copy">
          <span className="dj-eyebrow"><i/> NFC & QR FOR WORKING DJS</span>
          <h1>The DJ Visiting Card That Gets You the <em>Next Booking.</em></h1>
          <p>A ProfileTap DJ visiting card is an NFC + QR smart card: after a set, an event manager taps it and your mixes, showreel, Instagram and one-tap Call and WhatsApp are saved, so the next wedding, club night or corporate gig comes to you.</p>
          <div className="dj-hero__tags"><span><Nfc size={14}/> NFC Tap + QR</span><span><Phone size={14}/> One-Tap Call</span><span><Music2 size={14}/> Mixes & Showreel</span><span><Globe2 size={14}/> Multi-Language</span></div>
          <div className="dj-hero__actions"><Link to="/products" className="dj-button dj-button--dark">Pick your card <ArrowRight size={16}/></Link><a href="#dj-products" className="dj-button dj-button--outline">Compare card options</a></div>
          <div className="dj-hero__foot"><Nfc size={15}/> TAP OR SCAN. NO APP REQUIRED.</div>
        </div>
        <div className="dj-hero__visual"><img src={IMG.hero} alt="DJ showing a digital visiting card profile at a live venue" fetchPriority="high"/><div className="dj-hero__note"><span>YOUR SOUND. YOUR BRAND. YOUR NEXT GIG.</span><b>Stay in the planner's phone.</b></div></div>
      </section>

      <section className="dj-intro"><div><span className="dj-eyebrow">THE BOOTH EARNS THE CROWD</span><p>The card earns <em>the next booking.</em></p></div><span className="dj-intro__index">01 <i/> 02</span></section>

      <section className="dj-products" id="dj-products"><div className="dj-section-head"><div><span className="dj-eyebrow">PICK THE CARD FOR THE NEXT GIG</span><h2>Choose your stage presence</h2><p>Every card links to your digital profile. Pick the finish that matches your brand.</p></div><Link to="/products" className="dj-text-link">Explore all products <ArrowUpRight size={15}/></Link></div><div className="dj-products__grid">{products.map(p=><ProductCard key={p.name} product={p}/>)}</div><p className="dj-products__note">One-time card price · 7 years of Pro included · GST invoice · Ships across India</p></section>

      <EarlyTraction/>

      <section className="dj-why"><div className="dj-why__image"><img src={IMG.profile} alt="DJ digital profile displaying mixes, social links and WhatsApp" loading="lazy"/></div><div className="dj-why__copy"><span className="dj-eyebrow">WHY A DJ VISITING CARD</span><h2>A Number Typed at a Loud Venue <em>Gets Lost.</em></h2><p>After the set, your number is shouted once and saved wrong. A live profile stays saved — with your sound attached.</p><div className="dj-problem-list"><div><b>Lost before booking</b><span>Saved wrong, or lost before the event is planned.</span><i>→</i><strong>Booked on WhatsApp</strong><small>Planners book you on WhatsApp with dates.</small></div><div><b>No mixes, no showreel</b><span>Just a number — no mixes, no showreel.</span><i>→</i><strong>Mixes & showreel in one tap</strong><small>Your mixes and showreel open in one tap.</small></div><div><b>Reprint on rate change</b><span>A reprint every time your rate changes.</span><i>→</i><strong>Drop new mixes, no reprint</strong><small>Drop a new mix anytime — no reprint.</small></div></div></div></section>

      <section className="dj-includes"><div className="dj-section-head"><div><span className="dj-eyebrow">BUILT FOR WORKING DJS</span><h2>What a Digital Business Card for DJs Includes</h2><p>Everything a working DJ needs to turn one great set into a full calendar of bookings.</p></div></div><div className="dj-includes__grid">{inclusions.map(([n,t,d])=><article key={n}><span>{n}</span><h3>{t}</h3><p>{d}</p></article>)}</div></section>

      <section className="dj-usecases"><div className="dj-usecases__heading"><span className="dj-eyebrow">WHERE YOU'LL USE IT</span><h2>Where DJs Use ProfileTap <em>Every Gig.</em></h2><p>From the DJ booth to the planner's phone — the card keeps you booked.</p></div><div className="dj-usecases__grid">{useCases.map(item=><article className="dj-usecase" key={item.title}><div className="dj-usecase__image"><img src={item.image} alt={item.alt} loading="lazy"/><span>{item.label}</span></div><div className="dj-usecase__copy"><span className="dj-eyebrow">{item.label}</span><h3>{item.title}</h3><p>{item.text}</p><ul>{item.points.map(p=><li key={p}>{p}</li>)}</ul></div></article>)}</div></section>

      <section className="dj-compare"><div className="dj-compare__heading"><span className="dj-eyebrow">WHAT A PLANNER ACTUALLY KEEPS</span><h2>More than a paper card or a link-in-bio.</h2><p>A printed card gets lost at the bar. A link-in-bio makes a planner hunt through social media. Compare the essentials.</p></div><div className="dj-compare__table-wrap"><table><thead><tr><th>Capability</th><th className="featured">Blinq <small>All-in-One</small></th><th>Paper Card <small>Printed</small></th><th>Link-in-Bio <small>Linktree, etc.</small></th></tr></thead><tbody>{comparisons.map(([label,...values])=><tr key={label}><td>{label}</td>{values.map((v,i)=><td className={i===0?"featured":""} key={`${label}-${i}`}><ComparisonMark value={v}/></td>)}</tr>)}</tbody></table></div></section>

      <section className="dj-faq" id="faqs"><div className="dj-faq__heading"><span className="dj-eyebrow">NEED TO KNOW MORE?</span><h2>DJ Visiting Card FAQs</h2><p>What working DJs ask before going digital.</p></div><div className="dj-faq__list">{faqs.map(([q,a])=><details key={q}><summary>{q}<span className="faq-toggle-icon" aria-hidden="true" /></summary><p>{a}</p></details>)}</div></section>

      <section className="dj-related"><span className="dj-eyebrow">EXPLORE MORE</span><h2>More for Performers & Creators</h2><div><Link to="/professional-profile">Digital Business Card for Professionals <ArrowUpRight size={14}/></Link><Link to="/nfc-business-card-india">NFC Business Card India <ArrowUpRight size={14}/></Link><Link to="/creator-profile">Digital Business Card for Creators <ArrowUpRight size={14}/></Link></div></section>

      <section className="dj-cta"><div className="dj-cta__copy"><span className="dj-eyebrow">BE THE DJ EVERY PLANNER HAS SAVED</span><h2>Let your next booking <em>find you first.</em></h2><p>Get the smart visiting card for DJs who earn every gig on the floor. When the planner's next sangeet lands, your showreel is already in their vendor group.</p><div><Link to="/signup" className="dj-button dj-button--light">Start free <ArrowRight size={16}/></Link><span>One-time card price · Free profile · GST invoice</span></div></div><img src={IMG.blackMetal} alt="Black metal NFC business card for DJs" loading="lazy"/></section>
    </main>
  </>;
}
