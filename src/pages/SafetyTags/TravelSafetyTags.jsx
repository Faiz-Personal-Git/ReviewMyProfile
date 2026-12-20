
import { useState } from "react";
import { ArrowRight, ChevronDown, Check, Minus, Plus, ShieldCheck, Plane, Globe2, Luggage } from "lucide-react";
import { Link } from "react-router-dom";
import "./TravelSafetyTags.css";

const A = "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/";

const images = {
  product: A + "1784628678982-chatgpt_image_jul_21_2026_03_40_01_pm.webp",
  story: [
    A + "1793179389719-family-airport-departure-with-tagged-luggage.webp",
    A + "1793179405101-worried-family-counts-luggage-at-reception.webp",
    A + "1793179507807-airport-lost-item-profile.webp",
    A + "1793179499444-warm-hotel-arrival-with-profiletap-luggage-tags.webp",
  ],
  setup: [
    A + "1793180150259-my-bags-app-and-colorful-luggage-tag.webp",
    A + "1793180161680-profiletap-luggage-tags-and-suitcases.webp",
    A + "1793180174392-qr-luggage-tag-lost-item-profile.webp",
  ],
  features: [
    A + "1793180532727-profiletap-smart-tag-system.webp",
    A + "1793180540358-smart-luggage-tracking-alert.webp",
    A + "1793180742836-smart-luggage-tag-and-matching-app-interface.webp",
    A + "1793180789980-jungle-themed-privacy-luggage-tag.webp",
    A + "1793180930980-edit-travel-profile-tag-mockup.webp",
    A + "1793180975108-durable-pvc-luggage-tag-on-carousel.webp",
  ],
};

const storyItems = [
  {
    title: "Landed and rushing",
    text: "A long flight, two tired kids and four bags. In the scramble at the taxi stand, the cabin bag stays behind in the boot.",
  },
  {
    title: "One bag short",
    text: "At the hotel you count the bags and come up one short. The cab is long gone, and nobody noted its number.",
  },
  {
    title: "The driver scans",
    text: "Back at the airport, the driver finds the bag and scans its tag. Your bag photo and contact options open on his phone.",
  },
  {
    title: "Back before dinner",
    text: "The finder WhatsApps his location, you call him, and the bag is at the hotel desk before dinner.",
  },
];

const setupSteps = [
  {
    title: "Add How to Reach You",
    text: "Set the contact options and add a photo of each bag.",
  },
  {
    title: "Attach the Tags",
    text: "One per bag, and keep a spare if you bought the pack of 3.",
  },
  {
    title: "Scan One Yourself",
    text: "Check the page opens, then travel.",
  },
];

const featureItems = [
  {
    title: "Tap or Scan From Either Side",
    text: "QR codes on both sides and NFC tap open your travel profile from a compatible phone.",
  },
  {
    title: "Location on WhatsApp",
    text: "A finder can WhatsApp you from the profile and send their location, so you know where your bag turned up.",
  },
  {
    title: "Bag Photo on the Profile",
    text: "Add a photo of each bag so a finder or an airline desk can confirm they have the right case.",
  },
  {
    title: "Nothing Personal on the Tag",
    text: "Your name, number and address are not printed on the tag; they sit on the profile you control.",
  },
  {
    title: "Update Mid-Trip",
    text: "Change the contact number or the hotel address from your phone, and the tag stays the same.",
  },
  {
    title: "Built for Baggage Belts",
    text: "Durable PVC that survives belts, carousels and check-in chutes.",
  },
];

const faqs = [
  {
    q: "What is in the Travel Safety Kit?",
    a: "Two or three smart luggage tags, depending on the pack. Each is durable PVC with an NFC chip and a QR code on both sides, linked to a travel profile you edit from your phone. One payment covers the pack for 7 years, with nothing to renew.",
  },
  {
    q: "What does a finder see when they scan my luggage tag?",
    a: "The contact options you chose and a photo of the bag, so they can confirm it is yours before calling. Your address isn't printed on the tag. They can call or WhatsApp you straight from the page.",
  },
  {
    q: "Does the luggage tag work abroad?",
    a: "Yes, wherever the finder's phone has internet. QR code opens with any camera and NFC works with compatible phones, so a porter or airline desk in another country can reach you.",
  },
  {
    q: "How does an NFC luggage tag work on international trips?",
    a: "The chip inside the tag holds a link to your travel profile, and the QR code on both sides holds the same link. A finder's phone opens it in the browser, and they can call or WhatsApp you.",
  },
  {
    q: "Can I change my contact details mid-trip?",
    a: "Yes. Edit the number, the hotel address or the bag photo from your phone at any point in the trip. The tag stays the same, and the next person who scans it sees the update.",
  },
  {
    q: "Pack of 2 or pack of 3: which should I buy?",
    a: "Pick by the number of bags that usually travel with you. Two suits a check-in case and a cabin bag; three covers a family case, cabin bag and stroller or laptop bag, or leaves you a spare.",
  },
  {
    q: "What does the Travel Safety Kit cost?",
    a: "Choose the pack of 2 or pack of 3 from the product options. Both are one-time purchases with 7-year profile validity.",
  },
  {
    q: "Where can I buy smart luggage tags online?",
    a: "Order directly from this product page. Orders are prepaid and typically ship within 3 to 7 days across India.",
  },
  {
    q: "Can a tour group or company order tags together?",
    a: "Yes. Tags for a travel group, tour operator or company can go on one prepaid order. Contact us with the number of travellers for a quote.",
  },
  {
    q: "Is an NFC luggage tag worth buying?",
    a: "If you check bags in, it can help a finder or lost-baggage desk reach you quickly without your personal information being printed on the tag.",
  },
];


const related = [
  {
    title: "Vehicle Safety QR Sticker",
    price: "₹549",
    image: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1794914645802-black-metal-product-imageartboard-550.webp",
    href: "/products/vehicle-safety-qr-sticker",
  },
  {
    title: "QR Pet Safety Tag",
    price: "₹899",
    image: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1793092083973-pet-tag-v2.webp",
    href: "/products/qr-pet-safety-tag",
  },
  {
    title: "Child Safety QR Tags",
    price: "₹599",
    image: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1783498928604-kids-safety-qr-bag-tag.webp",
    href: "/products/child-safety-tags",
  },
];

export default function TravelSafetyTags({ product, onBuy }) {
  const [pack, setPack] = useState("2");
  const [quantity, setQuantity] = useState(1);
  const [openFaq, setOpenFaq] = useState(0);

  const pack2Price = 899;
  const pack3Price = 1249;
  const price = pack === "2" ? pack2Price : pack3Price;
  const originalPrice = pack === "2" ? 1249 : 1699;
  const total = price * quantity;

  const handleBuy = () => {
    onBuy?.({
      variant: pack === "2" ? "pack of 2" : "pack of 3",
      quantity,
    });
  };

  return (
    <main className="travel-page">
      {/* OVERVIEW */}
      <section className="travel-overview">
        <div className="travel-product-image">
          <img src={images.product} alt="ProfileTap smart travel luggage tags" />
          <span className="travel-image-label">TRAVEL COLLECTION / 01</span>
        </div>

        <div className="travel-buy-panel">
          <span className="travel-eyebrow">BLINQ / TRAVEL SAFETY</span>
          <h1>{product?.name || "Travel Safety Kit"}</h1>
          <p className="travel-description">
            Smart luggage tags that help your bags find their way back.
            NFC inside, QR on both sides, and a travel profile you control.
          </p>

          <div className="travel-price">
            <strong>₹{price.toLocaleString("en-IN")}</strong>
            <del>₹{originalPrice.toLocaleString("en-IN")}</del>
            <span>Save ₹{(originalPrice - price).toLocaleString("en-IN")}</span>
          </div>

          <div className="travel-pack-selector">
            <span className="travel-field-label">Choose your pack</span>
            <div className="travel-pack-options">
              <button
                className={pack === "2" ? "selected" : ""}
                onClick={() => setPack("2")}
              >
                <span>Pack of 2</span>
                <strong>₹899</strong>
                <small>For 2 bags</small>
              </button>
              <button
                className={pack === "3" ? "selected" : ""}
                onClick={() => setPack("3")}
              >
                <span>Pack of 3</span>
                <strong>₹1,249</strong>
                <small>Includes a spare</small>
              </button>
            </div>
          </div>

          <div className="travel-quantity-row">
            <div>
              <span className="travel-field-label">Quantity</span>
              <div className="travel-quantity">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1}
                  aria-label="Decrease quantity"
                >
                  <Minus size={14} />
                </button>
                <span>{quantity}</span>
                <button
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Increase quantity"
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>
            <div className="travel-total">
              <span className="travel-field-label">Total</span>
              <strong>₹{total.toLocaleString("en-IN")}</strong>
            </div>
          </div>

          <div className="travel-stock">
            <span /> In stock, ready to ship
          </div>

          <button className="travel-buy-button" onClick={handleBuy}>
            Add to Cart <ArrowRight size={15} />
          </button>

          <div className="travel-buy-benefits">
            <span><Check size={14} /> NFC Sharing</span>
            <span><Check size={14} /> Safety</span>
            <span><Check size={14} /> QR Code</span>
            <span><Check size={14} /> Free shipping across India</span>
          </div>

          <div className="travel-order-timeline">
            <div><span className="active" /> <small>Order Today</small></div>
            <div><span /> <small>Design confirmed</small></div>
            <div><span /> <small>Order Shipped</small></div>
          </div>
        </div>
      </section>

      {/* DESCRIPTION / SPECIFICATIONS */}
      <section className="travel-details travel-section-wrap">
        <div className="travel-details-intro">
          <span className="travel-eyebrow">TRAVEL WITH LESS WORRY</span>
          <h2>Every bag.<br />A way back.</h2>
          <p>
            Your luggage tag carries a QR code and NFC link to your travel profile.
            A finder can reach you without your address being printed on your bag.
          </p>
        </div>

        <div className="travel-specs">
          <div className="travel-spec-row">
            <span>Description</span>
            <p>Smart luggage tags with NFC and QR, linked to your editable travel profile.</p>
          </div>
          <div className="travel-spec-row">
            <span>Pack</span>
            <p>2 or 3 luggage tags</p>
          </div>
          <div className="travel-spec-row">
            <span>Material</span>
            <p>Durable PVC</p>
          </div>
          <div className="travel-spec-row">
            <span>Technology</span>
            <p>NFC chip + QR code on both sides</p>
          </div>
          <div className="travel-spec-row">
            <span>Travel profile</span>
            <p>One profile for all your tags with a separate bag photo</p>
          </div>
          <div className="travel-spec-row">
            <span>Scan alerts</span>
            <p>Scan-location notifications</p>
          </div>
          <div className="travel-spec-row">
            <span>Privacy</span>
            <p>You control what a finder can see</p>
          </div>
          <div className="travel-spec-row">
            <span>Updates</span>
            <p>Change photos, contacts and address anytime</p>
          </div>
          <div className="travel-spec-row">
            <span>Validity</span>
            <p>7 years, one-time payment</p>
          </div>
          <div className="travel-spec-row">
            <span>Subscription</span>
            <p>No recurring subscription</p>
          </div>
        </div>
      </section>

      {/* STORY */}
      <section className="travel-story travel-section-wrap">
        <div className="travel-story-heading">
          <div>
            <span className="travel-eyebrow">A TRAVEL STORY</span>
            <h2>Left in the Cab.<br />Back Before Dinner.</h2>
          </div>
          <p>
            A missed bag doesn't have to become a lost bag.
            Four moments. One tag that helps reconnect.
          </p>
        </div>

        <div className="travel-story-grid">
          {storyItems.map((item, i) => (
            <article className="travel-story-card" key={item.title}>
              <div className="travel-story-image">
                <img src={images.story[i]} alt={item.title} loading="lazy" />
                <span>0{i + 1}</span>
              </div>
              <div className="travel-story-copy">
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
            </article>
          ))}
        </div>

        <div className="travel-story-foot">
          <ShieldCheck size={17} />
          <p>
            A finder taps the tag or scans its QR code and reaches you from their own
            phone, without your address ever being printed on the bag.
          </p>
        </div>
      </section>

      {/* SETUP */}
      <section className="travel-setup travel-section-wrap">
        <div className="travel-setup-heading">
          <span className="travel-eyebrow">READY BEFORE YOUR NEXT FLIGHT</span>
          <h2>Set up before<br />the tags arrive.</h2>
          <p>
            Your travel profile goes live when you order, so you can set it up
            before the tags arrive.
          </p>
        </div>

        <div className="travel-setup-grid">
          {setupSteps.map((item, i) => (
            <article key={item.title} className="travel-setup-card">
              <div className="travel-setup-image">
                <img src={images.setup[i]} alt={item.title} loading="lazy" />
                <span>0{i + 1}</span>
              </div>
              <div className="travel-setup-copy">
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* FEATURES */}
      <section className="travel-features travel-section-wrap">
        <div className="travel-features-heading">
          <span className="travel-eyebrow">MADE FOR THE JOURNEY</span>
          <h2>Smart Luggage Tag Features</h2>
          <p>QR on both sides, NFC inside, and a profile you can change mid-trip.</p>
        </div>

        <div className="travel-features-grid">
          {featureItems.map((item, i) => (
            <article className="travel-feature-card" key={item.title}>
              <div className="travel-feature-image">
                <img src={images.features[i]} alt={item.title} loading="lazy" />
              </div>
              <div className="travel-feature-copy">
                <span>0{i + 1}</span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* EARLY TRACTION */}
      <section className="travel-traction">
        <div className="travel-traction-inner">
          <div className="travel-traction-heading">
            <span className="travel-eyebrow">BLINQ IN MOTION</span>
            <h2>Early Traction</h2>
            <p>Growing with every connection.</p>
          </div>
          <div className="travel-traction-stats">
            <div className="travel-traction-stat">
              <span>01</span>
              <div><strong>1000+</strong><h3>Identities created</h3><p>As of Nov 2026</p></div>
            </div>
            <div className="travel-traction-stat">
              <span>02</span>
              <div><strong>750+</strong><h3>Products shipped</h3><p>As of Nov 2026</p></div>
            </div>
            <div className="travel-traction-stat">
              <span>03</span>
              <div><strong>7–10</strong><h3>Days to deliver</h3><p>Order to doorstep</p></div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="travel-faq travel-section-wrap">
        <div className="travel-faq-intro">
          <span className="travel-eyebrow">NEED TO KNOW</span>
          <h2>Travel Safety Kit FAQs</h2>
          <p>Everything to know before your next trip.</p>
        </div>
        <div className="travel-faq-list">
          {faqs.map((faq, i) => (
            <article className={`travel-faq-item ${openFaq === i ? "open" : ""}`} key={faq.q}>
              <button aria-expanded={openFaq === i} onClick={() => setOpenFaq(openFaq === i ? -1 : i)}>
                <span>{faq.q}</span>
                <span className="faq-toggle-icon" aria-hidden="true" />
              </button>
              {openFaq === i && <p>{faq.a}</p>}
            </article>
          ))}
        </div>
      </section>

      {/* MORE SAFETY TAGS */}
      <section className="travel-related travel-section-wrap">
        <div className="travel-related-heading">
          <span className="travel-eyebrow">EXPLORE MORE</span>
          <h2>More Safety Tags</h2>
        </div>
        <div className="travel-related-grid">
          {related.map((item) => (
            <article className="travel-related-card" key={item.title}>
              <Link to={item.href} className="travel-related-image">
                <img src={item.image} alt={item.title} loading="lazy" />
              </Link>
              <div className="travel-related-copy">
                <h3>{item.title}</h3>
                <strong>{item.price}</strong>
                <Link to={item.href}>Explore product <ArrowRight size={14} /></Link>
              </div>
            </article>
          ))}
        </div>
      </section>

  {/* FINAL CTA */}
      <section className="travel-final-cta">
        <div className="travel-final-inner">
          <div>
            <span className="travel-eyebrow">TRAVEL WITHOUT THE GUESSWORK</span>
            <h2>Tag Your Bags<br />Before the Next Trip.</h2>
            <p>
              Smart luggage tags with QR on both sides and an NFC chip.
              There is nothing to renew for 7 years.
            </p>
            <div className="travel-final-points">
              <span>Pack of 2 or 3</span>
              <span>QR on both sides</span>
              <span>Delivered across India</span>
            </div>
          </div>
          <div className="travel-final-actions">
            <button onClick={handleBuy}>Get Your Travel Kit <ArrowRight size={15} /></button>
            <a href="#travel-faq">Questions? See FAQs</a>
          </div>
        </div>
      </section>
    </main>
  );
}
