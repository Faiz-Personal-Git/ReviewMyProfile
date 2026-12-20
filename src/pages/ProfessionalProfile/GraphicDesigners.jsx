import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight, ArrowUpRight, Check, Palette, Layers3, MessageCircle,
  Eye, RefreshCw, Languages, Smartphone, BriefcaseBusiness, Image,
  FileText, Send, Share2, BarChart3,UserRound,Package,Truck
} from "lucide-react";
import SEO from "../../components/common/SEO.jsx";
import "./GraphicDesigners.css";

const ASSETS = {
  hero: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1784194309823-graphic-designer.webp",
  sharing: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1784194519694-graphic-designer-visiting-card.webp",
  white: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785583185809-product-image-white-acrelic-card-2-2-.webp",
  black: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785584328846-product-image-black-acrelic-card-2-1-.webp",
  metal: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1785582862909-chatgpt-image-aug-1-2026-04_42_28-pm.webp",
  meetings: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1783164444501-meeting.webp",
  events: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1783164456388-events.webp",
  dms: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1783164465978-dms.webp",
  freelance: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1783164473917-freelance.webp"
};

const products = [
  { name: "White PVC NFC Business Card", price: "₹899", oldPrice: "₹1,299", saving: "₹400", label: "Signature", image: ASSETS.white, href: "/products/pvc-nfc-business-card?variant=white" },
  { name: "Black PVC NFC Digital Business Card", price: "₹999", oldPrice: "₹1,299", saving: "₹300", label: "Black Edition", image: ASSETS.black, href: "/products/pvc-nfc-business-card?variant=black" },
  { name: "Metal NFC Business Card", price: "₹1,999", oldPrice: "₹2,499", saving: "₹500", label: "Premium", image: ASSETS.metal, href: "/products/metal-nfc-business-card" },
  { name: "Silver Metal NFC Business Card", price: "₹2,199", oldPrice: "₹2,699", saving: "₹500", label: "Classic", image: ASSETS.metal, href: "/products/metal-nfc-business-card?variant=silver" },
  { name: "Gold Metal NFC Business Card", price: "₹2,199", oldPrice: "₹2,699", saving: "₹500", label: "Gold Finish", image: ASSETS.metal, href: "/products/metal-nfc-business-card?variant=gold" }
];

const benefits = [
  { icon: Image, title: "Lead with your portfolio", text: "Point your card straight to Behance, Dribbble or Instagram. One tap opens the work that wins the brief — not just a phone number." },
  { icon: FileText, title: "Briefs, not just enquiries", text: "An enquiry form can collect the brief, budget and timeline into WhatsApp or your inbox, so the first message has useful project context." },
  { icon: BarChart3, title: "Know which work gets opened", text: "See which pieces people open and save, so you can understand which style is attracting interest and what belongs at the top of your portfolio." },
  { icon: RefreshCw, title: "New work, same card", text: "Swap in a finished project or revised rate card once. Your physical card keeps opening the latest portfolio without reprinting." },
  { icon: Languages, title: "The language your client reads", text: "Multi-language support helps a client's marketing head and founder read your services in a language they are comfortable with." },
  { icon: Check, title: "Pay once, invoice included", text: "Buy the card once, get a GST invoice and avoid a monthly subscription. A free-forever digital profile is available too." }
];

const useCases = [
  { number: "01", eyebrow: "MEETINGS", title: "Client meetings & pitches", text: "A client asks to see work mid-conversation. One tap opens your portfolio, rate card and brief form on their phone — while they are still interested, not after the meeting.", bullets: ["Portfolio in one tap", "Client saves you to WhatsApp"], image: ASSETS.meetings },
  { number: "02", eyebrow: "EVENTS", title: "Design events & meetups", text: "At a design meetup, everyone swaps handles that are lost by morning. A tap puts your portfolio and contact straight into their phone, so the person who liked your work can still find it next week.", bullets: ["Your work travels with you", "No cards to run out of"], image: ASSETS.events },
  { number: "03", eyebrow: "DMS", title: "Instagram & Behance DMs", text: "Someone asks for your rates, portfolio and email. Instead of three replies and a broken link, send one profile link that carries all of it.", bullets: ["One link, full portfolio", "Works on any phone, no app"], image: ASSETS.dms },
  { number: "04", eyebrow: "FREELANCE", title: "Freelance handoffs", text: "A studio wants to add you to its roster and needs your details on file. One link gives them your work, rates and contact in a form they can forward internally.", bullets: ["Everything a client needs", "Always the latest work"], image: ASSETS.freelance }
];

const comparison = [
  ["One-tap NFC sharing", "yes", "no", "no"], ["QR sharing", "yes", "yes", "yes"],
  ["Portfolio built in", "yes", "no", "yes"], ["Lead capture to WhatsApp", "yes", "no", "partial"],
  ["Live analytics", "yes", "no", "partial"], ["Update without reprinting", "yes", "no", "yes"],
  ["Multi-language support", "yes", "no", "partial"], ["One-time price (no monthly)", "yes", "yes", "partial"]
];

const faqs = [
  ["What is a graphic designer visiting card?", "A graphic designer visiting card is a tap- or scan-to-share profile that replaces a printed card. It can show your portfolio, Behance, reels, contact and WhatsApp, and can be updated without reprinting. You can also start with the free card maker."],
  ["Which is the best digital visiting card for graphic designers in India?", "Look for a card that shows your work in one tap, captures project briefs, and gives you engagement insights at a one-time price. ProfileTap combines NFC and QR cards with a live profile and analytics."],
  ["Is this an NFC card for graphic designers in India, with a GST invoice?", "Yes. PVC or metal cards have an NFC chip and printed QR, are priced in rupees, include a GST invoice and ship across India. The physical card and linked profile can be used to share your work."],
  ["How do graphic designers share contact details with ProfileTap?", "Tap an NFC card, show its QR code or paste one profile link into a DM or WhatsApp chat. The client sees your work and can save your contact without installing an app."],
  ["Do I need an NFC card, or is a QR code profile enough?", "Both open the same profile. A QR code works well in presentations and online sharing; an NFC card adds a quick in-person tap at meetings. Many designers use both."],
  ["Can I update my portfolio after ordering?", "Yes. Swap in new projects, change your rate card or update links anytime. The same card opens your latest profile, so there is no need to reprint."],
  ["Is there a free way to try it?", "Yes. Build and share a digital card free with the card maker, then order a physical NFC or smart card when you are ready."],
  ["Do I get a graphic designer visiting card design with it?", "Yes. When you order a physical card, the design team can set up the card with your studio name, logo and branding before printing. You can also supply your own artwork. The free plan provides the digital profile only."]
];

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
        Math.round(7 * eased)
      ]);

      if (progress < 1) frame = requestAnimationFrame(animate);
    };

    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [started]);

  const milestones = [
    {
      icon: UserRound,
      value: `${counts[0].toLocaleString("en-IN")}+`,
      label: "Identities created",
      note: "As of Nov 2026"
    },
    {
      icon: Package,
      value: `${counts[1].toLocaleString("en-IN")}+`,
      label: "Products shipped",
      note: "As of Nov 2026"
    },
    {
      icon: Truck,
      value: `${counts[2]}–10`,
      label: "Days to deliver",
      note: "Order to doorstep"
    }
  ];

  return (
    <section
      className={`rp-traction ${started ? "is-active" : ""}`}
      ref={sectionRef}
    >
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
              <article
                className={`rp-traction__item rp-traction__item--${index + 1}`}
                key={item.label}
              >
                <div className="rp-traction__icon">
                  <Icon size={23} strokeWidth={1.8} />
                </div>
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

function WhyBlinq() {
  const renderValue = (value) => value === "yes" ? <span className="dt-compare-check">✓</span> : value === "partial" ? <span className="dt-compare-partial">Partially</span> : <span className="dt-compare-cross">×</span>;
  return <section className="dt-why"><div className="dt-why__container">
    <div className="dt-why__heading"><span className="dt-eyebrow">YOUR WORK VS A PAPER CARD VS A LINK LIST</span><h2>A printed card cannot show a single piece of work. <em>Your profile can.</em></h2><p>A link-in-bio can show work, but it was built for an Instagram bio — not for a card you hand across a meeting table. Here is how a Blinq profile compares.</p></div>
    <div className="dt-compare-wrap"><table className="dt-compare"><thead><tr><th>Capability</th><th className="dt-compare-featured"><span className="dt-compare-brand">◉ Blinq</span><small>All-in-One</small></th><th>Paper Card<small>Printed</small></th><th>Link-in-Bio<small>Linktree, etc.</small></th></tr></thead><tbody>{comparison.map(([label,...values])=><tr key={label}><td>{label}</td>{values.map((value,index)=><td className={index===0?"dt-compare-featured":""} key={`${label}-${index}`}>{renderValue(value)}</td>)}</tr>)}</tbody></table></div>
  </div></section>;
}

function ProductCard({ product }) {
  return <article className="dt-product"><Link to={product.href} className="dt-product__image"><img src={product.image} alt={product.name} loading="lazy"/><span>{product.label}</span></Link><div className="dt-product__info"><h3><Link to={product.href}>{product.name}</Link></h3><div className="dt-product__price"><strong>{product.price}</strong><del>{product.oldPrice}</del></div><small>Save {product.saving}</small></div></article>;
}

export default function GraphicDesigners() {
  const schema = { "@context":"https://schema.org", "@type":"WebPage", name:"Graphic Designer Visiting Card", description:"NFC and QR digital visiting card for graphic designers with portfolio, Behance, reels, brief capture and contact links.", url:`${import.meta.env.VITE_SITE_URL || window.location.origin}/professional-profile/graphic-designers` };
  return <>
    <SEO title="Graphic Designer Visiting Card | Blinq" description="Show your portfolio, Behance, reels and contact through one NFC + QR digital visiting card for graphic designers." path="/professional-profile/graphic-designers" image={ASSETS.hero} structuredData={schema}/>
    <main className="rp-graphic-designers">
      <section className="dt-hero">
        <div className="dt-hero__copy"><span className="dt-eyebrow"><i/> DIGITAL IDENTITY FOR GRAPHIC DESIGNERS</span>
          <h1>The Graphic Designer Visiting Card <em>That Shows Your Work</em></h1>
          <p>Your work is your pitch. A Blinq digital visiting card puts your portfolio, Behance, reels and contact behind one tap or scan — so every client you meet can see your work and save you in seconds. Update once and share everywhere.</p>
          <div className="dt-hero__points"><span><Check size={14}/> One-tap NFC & QR</span><span><Check size={14}/> Portfolio + Behance</span><span><Check size={14}/> WhatsApp-native</span><span><Check size={14}/> Multi-language support</span></div>
          <div className="dt-hero__actions"><Link to="/signup" className="dt-button dt-button--dark">Create your free profile <ArrowRight size={16}/></Link><a href="#cards" className="dt-button dt-button--outline">Explore cards</a></div>
        </div>
        <div className="dt-hero__visual"><img src={ASSETS.hero} alt="Graphic designer sharing a digital visiting card and portfolio" fetchPriority="high"/><div className="dt-hero__note"><span>YOUR WORK IS YOUR PITCH.</span><b>Let the portfolio speak first.</b></div></div>
      </section>

      <section className="dt-intro"><div><span className="dt-eyebrow">BUILT FOR DESIGNERS WHO WIN WORK THROUGH THEIR PORTFOLIO</span><p>Show the work.<br/><em>Make the next brief easier.</em></p></div><div className="dt-intro__steps"><span>01</span><i/><span>02</span><i/><span>03</span><small>TAP · VIEW · CONNECT</small></div></section>

      <section className="dt-products" id="cards"><div className="dt-section-head"><div><span className="dt-eyebrow">PICK THE FINISH THAT MATCHES YOUR BRAND</span><h2>A card with <em>your design language.</em></h2><p>Every finish opens the same live profile. Choose the material that fits your style. Each card includes a free-forever profile and 7 years of Pro.</p></div><span className="dt-count">05 CARD OPTIONS</span></div><div className="dt-products__grid">{products.map((product)=><ProductCard key={product.name} product={product}/>)}</div></section>

      <section className="dt-proof"><div className="dt-proof__heading"><span className="dt-eyebrow">BUILT FOR YOUR CREATIVE WORKFLOW</span><h2>Portfolio. Briefs. <em>Client connection.</em></h2></div><div className="dt-proof__logos"><span>BEHANCE</span><span>DRIBBBLE</span><span>INSTAGRAM</span><span>REELS</span><span>WHATSAPP</span><span>EMAIL</span></div></section>

      <section className="dt-features"><div className="dt-section-head"><div><span className="dt-eyebrow">BUILT FOR DESIGNERS</span><h2>Features That Turn a Tap <em>Into a Brief</em></h2><p>Everything you need to show your work, capture leads and stay current.</p></div></div><div className="dt-feature-grid">{benefits.map(({icon:Icon,title,text},index)=><article className="dt-feature" key={title}><span className="dt-feature__number">0{index+1}</span><div className="dt-feature__icon"><Icon size={19} strokeWidth={1.7}/></div><h3>{title}</h3><p>{text}</p></article>)}</div></section>

      <section className="dt-before-after"><div className="dt-before-after__heading"><span className="dt-eyebrow">A PAPER CARD CAN'T SHOW YOUR PORTFOLIO</span><h2>Your work sells you. <em>A name and number can't.</em></h2><p>Turn the first introduction into a direct path to your portfolio, contact and latest work.</p></div><div className="dt-before-after__grid">
        <article><span className="dt-before-after__label">THE OLD WAY</span><h3>A printed card with a name and number</h3><img src={ASSETS.meetings} alt="Graphic design client meeting" loading="lazy"/><ul><li>No way to show your portfolio.</li><li>Cards run out at the one event that mattered.</li><li>Reprint every time your work or rate changes.</li><li>You never know who looked you up.</li></ul><b>LIMITED. LOST. OUTDATED.</b></article>
        <article><span className="dt-before-after__label">THE BLINQ WAY</span><h3>Your portfolio in one tap</h3><img src={ASSETS.sharing} alt="Graphic designer sharing their NFC visiting card" loading="lazy"/><ul><li>Portfolio, Behance and reels in one tap.</li><li>Clients reach you on WhatsApp instantly.</li><li>Swap in new work anytime — no reprint.</li><li>See who viewed your work and saved you.</li></ul><b>VISIBLE. CURRENT. READY TO SHARE.</b></article>
      </div></section>

      <section className="dt-features dt-benefit"><div className="dt-section-head"><div><span className="dt-eyebrow">A SMART CARD FOR YOUR CREATIVE BUSINESS</span><h2>One link for the work <em>you want clients to see.</em></h2><p>Make it simple for a potential client to move from seeing your work to sending a useful project enquiry.</p></div></div><div className="dt-feature-grid">
        <article className="dt-feature"><span className="dt-feature__number">01</span><div className="dt-feature__icon"><Palette size={19}/></div><h3>Your brand, your card</h3><p>Choose the finish that matches your design language, from clean PVC to premium metal, and put your own identity front and centre.</p></article>
        <article className="dt-feature"><span className="dt-feature__number">02</span><div className="dt-feature__icon"><Smartphone size={19}/></div><h3>NFC + printed QR, every phone</h3><p>Tap on newer phones or scan the printed QR on any device. Works on iPhone and Android, with no app to download.</p></article>
        <article className="dt-feature"><span className="dt-feature__number">03</span><div className="dt-feature__icon"><RefreshCw size={19}/></div><h3>Update anytime, never reprint</h3><p>Change your rate card, links or latest project once and the same card stays current — no reprinting and no waste.</p></article>
      </div></section>

      <EarlyTraction/>

      <section className="dt-use"><div className="dt-use__heading"><span className="dt-eyebrow">WHERE YOU'LL USE IT</span><h2>Where Your Card <em>Earns Its Keep</em></h2><p>Built for how designers actually win work.</p></div><div className="dt-use__list">{useCases.map((item)=><article className="dt-use__item" key={item.number}><div className="dt-use__image"><img src={item.image} alt={item.title} loading="lazy"/></div><div className="dt-use__copy"><span>{item.eyebrow}</span><h3>{item.title}</h3><p>{item.text}</p><ul>{item.bullets.map((bullet)=><li key={bullet}>{bullet}</li>)}</ul></div></article>)}</div></section>

      <WhyBlinq/>

      <section className="dt-cta"><div className="dt-cta__copy"><span className="dt-eyebrow">MAKE YOUR NEXT INTRODUCTION COUNT</span><h2>Stop reprinting. <em>Start showing your work.</em></h2><p>Share one card that shows your work, captures briefs and updates itself. Let clients see what you can do before the first call.</p><div><Link to="/signup" className="dt-button dt-button--light">Build your card now <ArrowRight size={16}/></Link><a href="mailto:info@profiletap.io" className="dt-button dt-button--white-outline">Contact us</a></div><small>One-time price · GST invoice · Ships across India · Multi-language support</small></div><div className="dt-cta__visual"><img src={ASSETS.sharing} alt="Graphic designer sharing a portfolio from their digital card" loading="lazy"/></div></section>

      <section className="dt-faq" id="faqs"><div className="dt-faq__container"><div className="dt-faq__heading"><span className="dt-eyebrow">COMMON QUESTIONS</span><h2>Graphic Designer Visiting Card FAQs</h2><p>What designers ask before ordering.</p></div><div className="dt-faq__list">{faqs.map(([question,answer])=><details className="dt-faq__item" key={question}><summary>{question}<span className="faq-toggle-icon" aria-hidden="true" /></summary><p>{answer}</p></details>)}</div></div></section>

      <section className="dt-contact"><div><span className="dt-eyebrow">READY TO SHOW YOUR WORK?</span><h2>Let's make your portfolio <em>easier to share.</em></h2><p>Have a question about the card or custom artwork? Talk to our team.</p></div><a href="mailto:info@profiletap.io" className="dt-button dt-button--light">Email our team <ArrowUpRight size={16}/></a></section>
    </main>
  </>;
}
