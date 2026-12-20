import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  MessageCircle,
  Phone,
  Mail,
  MapPin,
  BookOpen,
  QrCode,
  Smartphone,
  RefreshCw,
  ContactRound,
  Nfc,
  MessageSquareText,
  Sparkles,
  ShieldCheck,
  Zap,
  CreditCard,
  Globe2,
  ShoppingBag,
  Send,
} from "lucide-react";
import SEO from "../../components/common/SEO.jsx";
import "./WhatsAppBusinessCard.css";

const ASSET = "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/";

const images = {
  hero: `${ASSET}1784197393496-product-image-silver-metal-card-5.webp`,
  meeting: `${ASSET}1782997730862-ps-new.webp`,
  white: `${ASSET}1785583185809-product-image-white-acrelic-card-2-2-.webp`,
  black: `${ASSET}1785584328846-product-image-black-acrelic-card-2-1-.webp`,
  metal: `${ASSET}1785582862909-chatgpt-image-aug-1-2026-04_42_28-pm.webp`,
  wood: `${ASSET}1784199692470-product-images-1-1-.webp`,
};

const cards = [
  {
    name: "White PVC NFC Business Card",
    finish: "Clean white · Everyday essential",
    price: "₹899",
    oldPrice: "₹1,299",
    discount: "31% OFF",
    image: images.white,
    href: "/products/pvc-nfc-business-card",
    label: "SIGNATURE",
  },
  {
    name: "Black PVC NFC Business Card",
    finish: "Matte black · Understated",
    price: "₹999",
    oldPrice: "₹1,299",
    discount: "23% OFF",
    image: images.black,
    href: "/products/pvc-nfc-business-card?variant=black",
    label: "BLACK EDITION",
  },
  {
    name: "Metal NFC Business Card",
    finish: "Metal finish · Premium feel",
    price: "₹1,999",
    oldPrice: "₹2,499",
    discount: "20% OFF",
    image: images.metal,
    href: "/products/metal-nfc-business-card",
    label: "PREMIUM",
  },
  {
    name: "Wooden NFC Business Card",
    finish: "Natural wood · Distinctive finish",
    price: "₹1,299",
    oldPrice: "₹1,799",
    discount: "28% OFF",
    image: images.wood,
    href: "/products/wooden-nfc-business-card",
    label: "ECO-FRIENDLY",
  },
];

const benefits = [
  {
    number: "01",
    icon: MessageCircle,
    title: "Skip the saving step",
    text: "A tap or scan takes someone straight to your WhatsApp conversation. They can message first and save your number later.",
  },
  {
    number: "02",
    icon: ContactRound,
    title: "One profile, many ways to connect",
    text: "Keep WhatsApp beside Call, Email, your catalogue, maps and Save Contact. One profile brings every next step together.",
  },
  {
    number: "03",
    icon: RefreshCw,
    title: "Change the number, keep the card",
    text: "Move to a dedicated business line or update your details online. The card continues to point to the same live profile.",
  },
];

const oldNewSteps = [
  {
    oldTitle: "They type your number",
    oldText: "Ten digits copied from a small printed line. One mistake and the contact is wrong.",
    newTitle: "Nothing to type",
    newText: "The NFC card or QR code carries the link. Their phone opens the right page.",
  },
  {
    oldTitle: "They save it first",
    oldText: "An extra step before the conversation even begins.",
    newTitle: "Chat opens directly",
    newText: "They reach your WhatsApp chat while the introduction is still fresh.",
  },
  {
    oldTitle: "They search for your name",
    oldText: "Later, they may not remember what to search or where they met you.",
    newTitle: "The card stays useful",
    newText: "Your profile can be updated while the same card keeps working.",
  },
  {
    oldTitle: "The message never happens",
    oldText: "The card goes into a pocket and the follow-up gets forgotten.",
    newTitle: "Saving can wait",
    newText: "They can save your contact after the conversation has started.",
  },
];

const setupSteps = [
  {
    number: "01",
    icon: Phone,
    title: "Add your WhatsApp number",
    text: "Enter your number with its country code in your Blinq profile. The WhatsApp action is built from that number.",
    note: "Use the number you want customers to reach.",
  },
  {
    number: "02",
    icon: MessageSquareText,
    title: "Write a first-message prompt",
    text: "Add an optional opening line so a customer has a natural place to start, such as asking about a product or appointment.",
    note: "Keep the message short and welcoming.",
  },
  {
    number: "03",
    icon: QrCode,
    title: "Share by tap or by code",
    text: "Your profile link works through an NFC tap or the QR code. Both take people to the same profile and WhatsApp button.",
    note: "Use QR on flyers, menus or signage too.",
  },
  {
    number: "04",
    icon: CreditCard,
    title: "Carry it on a smart card",
    text: "Choose a card you can hand over at a meeting, keep at your counter or place on a stand where customers can scan it.",
    note: "One profile link across every card.",
  },
];

const comparisonRows = [
  { feature: "Starts a WhatsApp conversation", paper: "Number must be typed", qr: "Opens chat link", blinq: "One tap or scan" },
  { feature: "No number saving required first", paper: "No", qr: "Yes", blinq: "Yes" },
  { feature: "Call, email and map actions", paper: "Printed separately", qr: "Depends on destination", blinq: "Together on one profile" },
  { feature: "Update contact details later", paper: "Reprint required", qr: "Update the linked page", blinq: "Update the live profile" },
  { feature: "Physical NFC card option", paper: "No", qr: "Not by itself", blinq: "Yes, with QR backup" },
];

const faqs = [
  {
    q: "How do I make a WhatsApp business card?",
    a: "Add your WhatsApp number to your Blinq profile and, if useful, set a pre-filled opening message. The WhatsApp button appears on your profile. Anyone who taps your NFC card or scans its QR code can open the profile and start a conversation.",
  },
  {
    q: "Does the other person need to save my number?",
    a: "No. The WhatsApp action opens the chat directly, so the other person can message you first and save your details later if they choose.",
  },
  {
    q: "Can I use my business number instead of my personal one?",
    a: "Yes. Add the number you want customers to reach. When you move to a dedicated business line, update the number on your profile. Your existing card can continue to open that updated profile.",
  },
  {
    q: "Is an NFC tap better than a QR code?",
    a: "Both can open the same profile. NFC is quick for in-person introductions; QR is useful on printed materials, flyers, menus, packaging and counter displays. Having both gives people another way to connect.",
  },
  {
    q: "Can the card show more than just WhatsApp?",
    a: "Yes. Your profile can bring together WhatsApp, Call, Email, website, maps, catalogue and social links, so people can choose how they want to reach you.",
  },
  {
    q: "Is there a cost to set this up?",
    a: "You can create a digital profile first. A physical NFC card is a separate one-time product purchase; the price depends on the card material and finish shown in the store.",
  },
];

function Eyebrow({ children, light = false }) {
  return <span className={`wa-eyebrow${light ? " wa-eyebrow--light" : ""}`}><i />{children}</span>;
}

function EarlyTraction() {
  const sectionRef = useRef(null);
  const [started, setStarted] = useState(false);
  const [counts, setCounts] = useState([0, 0, 0]);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node || started) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setStarted(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(node);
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
    { icon: ContactRound, value: `${counts[0].toLocaleString("en-IN")}+`, label: "Identities created", note: "As of Nov 2026" },
    { icon: ShoppingBag, value: `${counts[1].toLocaleString("en-IN")}+`, label: "Products shipped", note: "As of Nov 2026" },
    { icon: Zap, value: `${counts[2]}–10`, label: "Days to deliver", note: "Order to doorstep" },
  ];

  return (
    <section className={`wa-traction${started ? " is-active" : ""}`} ref={sectionRef}>
      <div className="wa-traction__inner">
        <div className="wa-traction__heading">
          <Eyebrow light>OUR JOURNEY SO FAR</Eyebrow>
          <h2>Early Traction</h2>
          <p>Small steps. Meaningful connections.</p>
        </div>
        <div className="wa-traction__stats">
          {milestones.map((item) => {
            const Icon = item.icon;
            return (
              <article className="wa-traction__item" key={item.label}>
                <span className="wa-traction__icon"><Icon size={20} strokeWidth={1.8} /></span>
                <div><strong>{item.value}</strong><h3>{item.label}</h3></div>
                <small>{item.note}</small>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function WhyBlinq() {
  return (
    <section className="wa-why">
      <div className="wa-wrap">
        <div className="wa-why__heading">
          <Eyebrow light>THE BLINQ DIFFERENCE</Eyebrow>
          <h2>Make the first message <em>effortless.</em></h2>
          <p>A paper number, a standalone QR and a Blinq profile do different jobs. Blinq brings the physical tap, the QR fallback and the next ways to connect into one experience.</p>
        </div>
        <div className="wa-table-scroll">
          <table className="wa-compare">
            <thead><tr><th>What matters</th><th>Printed card</th><th>QR link only</th><th className="is-blinq"><span>◉ Blinq</span><small>NFC + QR + profile</small></th></tr></thead>
            <tbody>
              {comparisonRows.map((row) => (
                <tr key={row.feature}>
                  <td>{row.feature}</td><td>{row.paper}</td><td>{row.qr}</td><td className="is-blinq"><Check size={15} />{row.blinq}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

function FAQSection() {
  const [active, setActive] = useState(0);
  return (
    <section className="wa-faq" id="faqs">
      <div className="wa-wrap wa-faq__grid">
        <div className="wa-faq__intro">
          <Eyebrow>GOOD TO KNOW</Eyebrow>
          <h2>WhatsApp cards, <em>answered.</em></h2>
          <p>Clear answers about the link, the NFC tap and what your profile can hold.</p>
          <Link to="/products" className="wa-text-link">Explore smart cards <ArrowUpRight size={15} /></Link>
        </div>
        <div className="wa-faq__list">
          {faqs.map((faq, index) => (
            <article className={`wa-faq__item${active === index ? " is-open" : ""}`} key={faq.q}>
              <button type="button" aria-expanded={active === index} onClick={() => setActive(active === index ? -1 : index)}>
                <span className="wa-faq__num">0{index + 1}</span>
                <strong>{faq.q}</strong>
                <span className="faq-toggle-icon" aria-hidden="true" />
              </button>
              {active === index && <div className="wa-faq__answer"><p>{faq.a}</p></div>}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function WhatsAppBusinessCard() {
  const rootRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const nodes = root.querySelectorAll(".wa-reveal");
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      }),
      { threshold: 0.12 }
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  return (
    <main className="wa-page" ref={rootRef}>
      <SEO
        title="WhatsApp Business Card | Tap to Open Chat | Blinq"
        description="Make it easy for customers to start a WhatsApp conversation. Share your Blinq profile through an NFC tap or QR code."
        canonical="https://blinq.in/whatsapp-business-card"
      />

      <section className="wa-hero">
        <div className="wa-hero__copy">
          <Eyebrow>WHATSAPP · NFC · DIGITAL IDENTITY</Eyebrow>
          <h1>WhatsApp business card.<br /><em>Tap once. Chat opens.</em></h1>
          <p>Most business conversations start on WhatsApp. Put the chat one tap away, so a new contact can message you without typing or saving your number first.</p>
          <div className="wa-hero__actions">
            <Link to="/products" className="wa-btn wa-btn--dark">Find your NFC card <ArrowRight size={16} /></Link>
            <a href="#how-it-works" className="wa-btn wa-btn--line">See how it works <ArrowUpRight size={15} /></a>
          </div>
          <div className="wa-hero__proof">
            <span><MessageCircle size={14} /> Chat opens instantly</span>
            <span><QrCode size={14} /> QR works too</span>
            <span><ContactRound size={14} /> No saving required</span>
            <span><RefreshCw size={14} /> You control the link</span>
          </div>
        </div>
        <div className="wa-hero__visual">
          <img src={images.hero} alt="NFC card beside a phone showing a digital profile with WhatsApp contact actions" fetchPriority="high" />
          <div className="wa-hero__visual-label"><span className="wa-live-dot" /> ONE TAP TO CONNECT</div>
          <div className="wa-hero__floating">
            <span><MessageCircle size={16} /></span>
            <div><strong>WhatsApp</strong><small>Conversation ready to start</small></div>
            <ArrowUpRight size={15} />
          </div>
          <div className="wa-hero__index">01 / 04 <i /></div>
        </div>
      </section>

      <section className="wa-intro-strip">
        <div className="wa-intro-strip__label">A BETTER FIRST MESSAGE</div>
        <p>Skip the number exchange. <strong>Keep the conversation moving.</strong></p>
        <span>BUILT FOR REAL-WORLD INTRODUCTIONS</span>
      </section>

      <section className="wa-benefits wa-section">
        <div className="wa-wrap wa-benefits__grid">
          <div className="wa-benefits__visual wa-reveal">
            <img src={images.meeting} alt="Two professionals sharing a digital business profile over an NFC business card" loading="lazy" />
            <div className="wa-photo-stamp"><span>01</span><strong>From introduction<br />to conversation.</strong></div>
          </div>
          <div className="wa-benefits__content wa-reveal">
            <Eyebrow>WHY IT WORKS</Eyebrow>
            <h2>Why a WhatsApp business card <em>converts better.</em></h2>
            <p className="wa-lead">A printed number asks someone to type, save and search before they can reach you. A WhatsApp-ready profile brings that journey down to one simple action.</p>
            <div className="wa-benefit-list">
              {benefits.map((item) => {
                const Icon = item.icon;
                return <article className="wa-benefit" key={item.number}>
                  <span className="wa-benefit__number">{item.number}</span>
                  <span className="wa-benefit__icon"><Icon size={19} /></span>
                  <div><h3>{item.title}</h3><p>{item.text}</p></div>
                </article>;
              })}
            </div>
          </div>
        </div>
      </section>

      <section className="wa-flow wa-section">
        <div className="wa-wrap">
          <div className="wa-section-heading wa-section-heading--center wa-reveal">
            <Eyebrow>LESS FRICTION, MORE FOLLOW-UP</Eyebrow>
            <h2>Three steps to message you.<br /><em>Or none.</em></h2>
            <p>See what changes when the card carries the link.</p>
          </div>
          <div className="wa-flow__list">
            {oldNewSteps.map((step, index) => (
              <article className="wa-flow-row wa-reveal" key={step.oldTitle}>
                <div className="wa-flow-row__number">0{index + 1}</div>
                <div className="wa-flow-row__old"><span>WITHOUT A SMART PROFILE</span><h3>{step.oldTitle}</h3><p>{step.oldText}</p></div>
                <div className="wa-flow-row__arrow"><ArrowRight size={20} /></div>
                <div className="wa-flow-row__new"><span>WITH BLINQ</span><h3>{step.newTitle}</h3><p>{step.newText}</p><Check size={17} /></div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="wa-setup wa-section" id="how-it-works">
        <div className="wa-wrap">
          <div className="wa-setup__top wa-reveal">
            <div><Eyebrow>SETUP</Eyebrow><h2>Ready in <em>four steps.</em></h2></div>
            <p>Everything happens inside your digital profile. No coding or complicated setup is needed.</p>
          </div>
          <div className="wa-setup__grid">
            {setupSteps.map((step) => {
              const Icon = step.icon;
              return <article className="wa-setup-card wa-reveal" key={step.number}>
                <div className="wa-setup-card__head"><span>{step.number}</span><Icon size={23} strokeWidth={1.6} /></div>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
                <small>{step.note}</small>
              </article>;
            })}
          </div>
        </div>
      </section>

      <section className="wa-products wa-section" id="cards">
        <div className="wa-wrap">
          <div className="wa-products__head wa-reveal">
            <div><Eyebrow>THE CARD THAT CARRIES YOUR CHAT</Eyebrow><h2>Same profile.<br /><em>Your kind of finish.</em></h2></div>
            <p>Every Blinq NFC card can open your live profile. Choose the material that suits how you meet people; the QR code gives customers another way to reach it.</p>
          </div>
          <div className="wa-products__grid">
            {cards.map((card, index) => (
              <article className={`wa-product-card wa-product-card--${index + 1} wa-reveal`} key={card.name}>
                <Link to={card.href} className="wa-product-card__image" aria-label={`View ${card.name}`}>
                  <img src={card.image} alt={card.name} loading="lazy" />
                  <span className="wa-product-card__tag">{card.label}</span>
                  <span className="wa-product-card__discount">{card.discount}</span>
                  <span className="wa-product-card__view"><ArrowUpRight size={18} /></span>
                </Link>
                <div className="wa-product-card__info">
                  <div><span>{card.finish}</span><h3><Link to={card.href}>{card.name}</Link></h3></div>
                  <div className="wa-product-card__price"><strong>{card.price}</strong><del>{card.oldPrice}</del></div>
                  <Link to={card.href} className="wa-product-card__link">Explore card <ArrowRight size={14} /></Link>
                </div>
              </article>
            ))}
          </div>
          <div className="wa-products__foot"><span><ShieldCheck size={15} /> One-time card purchase</span><span><QrCode size={15} /> NFC + QR sharing</span><span><Globe2 size={15} /> Opens in the phone browser</span></div>
        </div>
      </section>

      <section className="wa-cta-band">
        <div className="wa-cta-band__inner">
          <div><Eyebrow light>MAKE IT EASY TO REACH YOU</Eyebrow><h2>Let the next conversation<br /><em>start itself.</em></h2></div>
          <div className="wa-cta-band__aside"><p>Set up your profile, add your WhatsApp button and share it with a tap or scan.</p><Link to="/products" className="wa-btn wa-btn--light">Shop NFC cards <ArrowRight size={16} /></Link></div>
          <span className="wa-cta-band__mark">B.</span>
        </div>
      </section>

      <EarlyTraction />
      <WhyBlinq />
      <FAQSection />

      <section className="wa-related">
        <div className="wa-wrap wa-related__inner">
          <div><Eyebrow>KEEP EXPLORING</Eyebrow><h2>More ways to <em>connect.</em></h2></div>
          <div className="wa-related__links">
            <Link to="/digital-business-card">Digital Business Card <ArrowUpRight size={15} /></Link>
            <Link to="/business-identity">Business Identity <ArrowUpRight size={15} /></Link>
            <Link to="/products">All NFC Cards <ArrowUpRight size={15} /></Link>
          </div>
        </div>
      </section>

      <section className="wa-final">
        <div className="wa-final__ornament">B.</div>
        <Eyebrow>ONE TAP CAN START SOMETHING</Eyebrow>
        <h2>Your next customer<br /><em>is one chat away.</em></h2>
        <p>Give people a simple way to reach you, right when they meet you.</p>
        <Link to="/products" className="wa-btn wa-btn--dark">Choose your card <ArrowRight size={16} /></Link>
        <div className="wa-final__note">DIGITAL PROFILE · NFC TAP · QR CODE · WHATSAPP</div>
      </section>
    </main>
  );
}
