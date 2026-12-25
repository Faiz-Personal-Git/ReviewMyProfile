import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Link2,
  QrCode,
  Nfc,
  UserRound,
  Package,
  Truck,
  Languages,
  MessageCircle,
  ContactRound,
  BarChart3,
  BriefcaseBusiness,
  Music2,
  Camera,
  Sparkles
} from "lucide-react";
import { Link } from "react-router-dom";
import SEO from "../../components/common/SEO.jsx";
import "./CreatorIdentity.css";

const ASSETS = "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets";

const products = [
  {
    name: "Metal NFC Business Card – Black",
    price: "₹1,899",
    oldPrice: "₹2,599",
    saving: "Save ₹700",
    image: `${ASSETS}/1796381022092-black-metal-cardartboard-60.webp`,
    tag: "BLACK METAL"
  },
  {
    name: "Metal NFC Business Card – Silver",
    price: "₹2,099",
    oldPrice: "₹2,899",
    saving: "Save ₹800",
    image: `${ASSETS}/1796381097767-silver-metal-cardartboard-60.webp`,
    tag: "SILVER METAL"
  },
  {
    name: "Metal NFC Business Card – Rose Gold",
    price: "₹2,299",
    oldPrice: "₹3,199",
    saving: "Save ₹900",
    image: `${ASSETS}/1796381022092-black-metal-cardartboard-60.webp`,
    tag: "ROSE GOLD"
  },
  {
    name: "ProfileTap NFC Business Card",
    price: "₹599",
    oldPrice: "₹849",
    saving: "Save ₹250",
    image: `${ASSETS}/1795187562297-profiletap-card-whiteartboard-840-2000.webp`,
    tag: "WHITE PVC"
  },
  {
    name: "Custom NFC Business Card – Black",
    price: "₹999",
    oldPrice: "₹1,399",
    saving: "Save ₹400",
    image: `${ASSETS}/1796366936521-black-pvc-card-custom.webp`,
    tag: "CUSTOM PVC"
  },
  {
    name: "Wooden NFC Business Card",
    price: "₹1,299",
    oldPrice: "₹1,899",
    saving: "Save ₹600",
    image: `${ASSETS}/1796385770643-wooden-nfc-card.webp`,
    tag: "WOOD"
  }
];

const creatorTypes = [
  {
    number: "01",
    title: "Influencers",
    subtitle: "Influencers and content creators",
    text: "Keep your niche, past collaborations and media kit together. Make it easy for brands to reach you.",
    points: ["One page for every platform", "Enquiry form for collab requests"],
    icon: Camera
  },
  {
    number: "02",
    title: "Students",
    subtitle: "Students and freshers",
    text: "Share your resume, portfolio and LinkedIn in one scan at placement drives and college fests.",
    points: ["Resume, portfolio and socials", "Free plan to start"],
    icon: UserRound
  },
  {
    number: "03",
    title: "Artists",
    subtitle: "YouTubers, musicians and podcasters",
    text: "Lead with your channel, latest release or newest episode, and make your work easy to discover.",
    points: ["Pin your latest release", "QR for the merch table"],
    icon: Sparkles
  },
  {
    number: "04",
    title: "Bloggers & sellers",
    subtitle: "Bloggers and creators with a shop",
    text: "Put your blog, newsletter and shop in the order that makes sense for your audience.",
    points: ["Blog, newsletter and shop", "Reorder links any time"],
    icon: BriefcaseBusiness
  }
];

const faqs = [
  {
    q: "What is a digital profile for creators?",
    a: "A digital profile for creators is one web page holding your social handles, links, contact details and an enquiry form. It opens from a link, a QR code or an NFC tap with no app, so it works in any phone browser."
  },
  {
    q: "How is a creator profile different from a plain link in bio?",
    a: "A plain link in bio only lists URLs. A creator profile adds Save Contact, an enquiry form for collab requests, brand themes and multi-language support, plus Exchange on Pro. It also opens from an NFC card or QR code for offline events."
  },
  {
    q: "Is there a link in bio for Indian creators specifically?",
    a: "Yes. ProfileTap is built in India, and every profile comes with multi-language support. A creator smart card is a one-time purchase, with free delivery within India."
  },
  {
    q: "Can I get a QR code for my Instagram profile?",
    a: "Yes. Your ProfileTap QR opens your whole profile, so it can lead visitors to Instagram, YouTube, WhatsApp and your shop. Print it on a media kit or stall banner; changing your handle later does not break it."
  },
  {
    q: "Can students use a digital visiting card?",
    a: "Yes. Students can set up a free profile, add a resume, portfolio, LinkedIn and contact details, then share it at placement drives or college fests by link or QR."
  },
  {
    q: "Is there an NFC card for influencers that ships within India?",
    a: "Yes. Any ProfileTap card works as an NFC card for influencers, with a printed QR on the back for phones that cannot tap. Cards ship within 3 to 7 days."
  },
  {
    q: "Which types of creators and freelancers use ProfileTap?",
    a: "ProfileTap is built for content creators, influencers, YouTubers, bloggers, musicians and students. It also works as a personal digital profile for freelancers and clients."
  }
];

function EarlyTraction() {
  const sectionRef = useRef(null);
  const [started, setStarted] = useState(false);
  const [counts, setCounts] = useState([0, 0, 0]);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !started) setStarted(true);
    }, { threshold: 0.35 });

    if (sectionRef.current) observer.observe(sectionRef.current);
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

  const metrics = [
    { icon: UserRound, value: `${counts[0].toLocaleString("en-IN")}+`, label: "Identities created" },
    { icon: Package, value: `${counts[1].toLocaleString("en-IN")}+`, label: "Products shipped" },
    { icon: Truck, value: `${counts[2]}–10`, label: "Days to deliver" }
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
          {metrics.map((item, index) => {
            const Icon = item.icon;
            return (
              <article className={`rp-traction__item rp-traction__item--${index + 1}`} key={item.label}>
                <div className="rp-traction__icon"><Icon size={23} strokeWidth={1.8} /></div>
                <strong>{item.value}</strong>
                <h3>{item.label}</h3>
                <p>{index === 2 ? "Order to doorstep" : "As of Nov 2026"}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function ProductGrid() {
  return (
    <section className="ci-products" id="cards">
      <div className="ci-container">
        <div className="ci-section-head ci-section-head--split">
          <div>
            <span className="ci-eyebrow">THE CREATOR CARD COLLECTION</span>
            <h2>Pick your NFC card.</h2>
            <p>Each card doubles as a creator business card, with an NFC chip on the front and a printed QR on the back.</p>
          </div>
          <div className="ci-shipping-note"><Nfc size={16} /> One-time purchase <span>·</span> 7 years of Pro <span>·</span> Ships in 3–7 days</div>
        </div>
        <div className="ci-product-grid">
          {products.map((product, i) => (
            <article className="ci-product" key={product.name}>
              <div className="ci-product__image">
                <img src={product.image} alt={product.name} loading="lazy" />
                <span>{product.tag}</span>
              </div>
              <div className="ci-product__details">
                <h3>{product.name}</h3>
                <div className="ci-product__price"><strong>{product.price}</strong><del>{product.oldPrice}</del></div>
                <p>{product.saving}</p>
                <Link to="/products" className="ci-text-link">Explore card <ArrowUpRight size={14} /></Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function FeatureSection() {
  const features = [
    { icon: ContactRound, title: "Save Contact & Exchange", text: "Fans save your number in one tap. With Pro, they can send their details back through Exchange." },
    { icon: MessageCircle, title: "Enquiry Form for Collabs", text: "Collaboration requests arrive in your account as leads, with name and number. Included with Pro." },
    { icon: Languages, title: "Multi-Language Support", text: "Let your audience read your profile in the language they prefer." },
    { icon: QrCode, title: "QR for Your Media Kit", text: "Use the same profile QR on your media kit, event banner or creator card." }
  ];

  return (
    <section className="ci-features">
      <div className="ci-container ci-features__layout">
        <div className="ci-features__visual">
          <img src={`${ASSETS}/creator-identity/creatorsProfile.webp`} alt="Creator profile and analytics dashboard on a phone" loading="lazy" />
          <div className="ci-visual-note"><span>ONE PROFILE</span><b>Every platform, in one place.</b></div>
        </div>
        <div className="ci-features__content">
          <span className="ci-eyebrow">WHAT YOUR CREATOR PROFILE CAN DO</span>
          <h2>More than a list of links.</h2>
          <p className="ci-lead">Think of it as a creator identity platform: a personal branding space you can run without an agency.</p>
          <div className="ci-feature-list">
            {features.map((feature) => {
              const Icon = feature.icon;
              return <article className="ci-feature" key={feature.title}>
                <span className="ci-feature__icon"><Icon size={18} strokeWidth={1.7} /></span>
                <div><h3>{feature.title}</h3><p>{feature.text}</p></div>
              </article>;
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

function PricingSection() {
  const benefits = [
    ["One Price at Checkout", "The card price you see is the whole cost. Nothing renews each month to keep your profile live."],
    ["Seven Years of Pro", "Each card unlocks Pro for 7 years, including the enquiry form, brand themes and Exchange button."],
    ["A Free Plan to Begin", "Build your profile and share the link at no cost. Order a card only when you want one."],
    ["Higher Plans Can Wait", "Moving up a plan stays optional. Decide later, once you know which tools you actually use."]
  ];

  return (
    <section className="ci-pricing">
      <div className="ci-container">
        <div className="ci-pricing__intro">
          <span className="ci-eyebrow">PRICING FOR CREATORS</span>
          <h2>A card you pay for once,<br /><em>with 7 years of Pro.</em></h2>
          <p>No subscription keeps your profile online. Start free and add a card when you need one.</p>
        </div>
        <div className="ci-pricing__grid">
          {benefits.map(([title, text], i) => (
            <article className="ci-price-point" key={title}>
              <span>0{i + 1}</span><h3>{title}</h3><p>{text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function ComparisonSection() {
  return (
    <section className="ci-comparison">
      <div className="ci-container">
        <div className="ci-comparison__heading">
          <span className="ci-eyebrow">A BETTER WAY TO SHARE YOUR WORK</span>
          <h2>A link list vs a creator profile you can hand over.</h2>
          <p>A plain link in bio only lists URLs. A creator profile brings your links, contact and enquiries together, online and in person.</p>
        </div>
        <div className="ci-compare-grid">
          <article className="ci-compare-card ci-compare-card--old">
            <div className="ci-compare-card__image"><img src={`${ASSETS}/creator-identity/creatorOldWay.webp`} alt="Separate creator links scattered across phones and notes" loading="lazy" /></div>
            <div className="ci-compare-card__body">
              <span className="ci-eyebrow">A PLAIN LINK LIST</span>
              <h3>A stack of URLs.</h3>
              <ul>
                <li>Lists your links and stops there.</li>
                <li>No Save Contact or Exchange for brand managers.</li>
                <li>Nothing to tap at a launch or creator meet.</li>
                <li>Looks much like everyone else's page.</li>
              </ul>
              <b className="ci-card-foot">LINKS ONLY. ONLINE ONLY.</b>
            </div>
          </article>
          <article className="ci-compare-card ci-compare-card--new">
            <div className="ci-compare-card__image"><img src={`${ASSETS}/creator-identity/creatorNewWay.webp`} alt="Creator profile with social links displayed on a phone" loading="lazy" /></div>
            <div className="ci-compare-card__body">
              <span className="ci-eyebrow">YOUR CREATOR PROFILE</span>
              <h3>Links, contact and enquiries together.</h3>
              <ul>
                <li>One page for every platform, opened by link, QR or tap.</li>
                <li>Save Contact, plus Exchange on Pro.</li>
                <li>An enquiry form for collab requests, included with Pro.</li>
                <li>Hand over an NFC business card at events.</li>
              </ul>
              <b className="ci-card-foot">ONE PAGE. EVERY CHANNEL.</b>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}

function CreatorTypes() {
  return (
    <section className="ci-types">
      <div className="ci-container">
        <div className="ci-types__heading">
          <span className="ci-eyebrow">WHO IT'S FOR</span>
          <h2>Made for creators<br /><em>of every kind.</em></h2>
          <p>Full-time or weekend, a big audience or a new one: this is for creators who also meet people offline.</p>
        </div>
        <div className="ci-types__grid">
          {creatorTypes.map((item) => {
            const Icon = item.icon;
            return <article className="ci-type" key={item.number}>
              <div className="ci-type__top"><span>{item.number}</span><Icon size={20} strokeWidth={1.6} /></div>
              <h3>{item.title}</h3>
              <h4>{item.subtitle}</h4>
              <p>{item.text}</p>
              <ul>{item.points.map((point) => <li key={point}>{point}</li>)}</ul>
            </article>;
          })}
        </div>
      </div>
    </section>
  );
}

function FAQSection() {
  return (
    <section className="ci-faq" id="faqs">
      <div className="ci-container ci-faq__layout">
        <div className="ci-faq__heading">
          <span className="ci-eyebrow">NEED TO KNOW MORE?</span>
          <h2>Creator profile FAQs.</h2>
          <p>Quick answers about creator profiles, QR sharing and NFC cards.</p>
        </div>
        <div className="ci-faq__list">
          {faqs.map((faq) => <details className="ci-faq__item" key={faq.q}>
            <summary>{faq.q}<span className="faq-toggle-icon" aria-hidden="true" /></summary>
            <p>{faq.a}</p>
          </details>)}
        </div>
      </div>
    </section>
  );
}

export default function CreatorIdentity() {
  return (
    <main className="rp-creator-identity">
      <SEO
        title="Creator Identity — Link in Bio & Smart NFC Cards"
        description="Put your Instagram, YouTube, media kit, shop links, and collabs on one Blinq creator page. Share by link, QR code, or NFC tap with zero app needed."
        path="/creator-identity"
      />
      <section className="ci-hero">
        <div className="ci-hero__copy">
          <span className="ci-eyebrow"><i /> DIGITAL IDENTITY FOR CREATORS</span>
          <h1>Every link.<br /><em>One tap.</em></h1>
          <p>A digital profile for creators puts your Instagram, YouTube, shop and contact on one page. Share it by link, QR or NFC tap with no app needed, and edit it any time.</p>
          <div className="ci-hero__actions">
            <Link to="/signup" className="ci-button ci-button--dark">Create your free profile <ArrowRight size={16} /></Link>
            <a href="#cards" className="ci-button ci-button--outline">Explore NFC cards</a>
          </div>
          <div className="ci-hero__points">
            <span><Link2 size={15} /> One link for every platform</span>
            <span><QrCode size={15} /> QR for your media kit</span>
            <span><BarChart3 size={15} /> Tap count on your card</span>
            <span><Sparkles size={15} /> Free plan to start</span>
          </div>
        </div>
        <div className="ci-hero__visual">
          <img src={`${ASSETS}/1795415701809-creator-identity-hero-image.webp`} alt="Creator digital profile with social platforms, analytics and NFC card" />
          <div className="ci-hero__caption"><span>YOUR CREATOR IDENTITY</span><b>One page. Every channel.</b></div>
        </div>
      </section>

      <ProductGrid />
      <FeatureSection />
      <PricingSection />
      <ComparisonSection />
      <CreatorTypes />
      <EarlyTraction />

      <section className="ci-cta">
        <div className="ci-cta__inner">
          <div><span className="ci-eyebrow">YOUR NEXT INTRODUCTION STARTS HERE</span><h2>Make every connection<br /><em>count.</em></h2><p>Start free today and add a card before your next brand event.</p></div>
          <Link to="/creator-identity/linktree-alternative-for-creators" className="ci-button ci-button--light">Linktree Alternatives For Creator <ArrowUpRight size={16} /></Link>
        </div>
      </section>
      <FAQSection />
    </main>
  );
}
