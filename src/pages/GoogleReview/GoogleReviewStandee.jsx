
import React, { useState } from "react";
import {
    ArrowRight,
    Check,
    ChevronDown,
    Minus,
    Plus,
    Star,
    Smartphone,
    ScanLine,
    Palette,
    Link2,
    ChartNoAxesCombined,
    Store,
    ShieldCheck,
    Truck,
    Clock,
    CreditCard,
    Sparkles,
} from "lucide-react";

import "./GoogleReviewStandee.css";

const ASSETS = {
    main: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1793612310528-customised-google-review-standee-white.webp",
    blackWhite: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1793012350998-white-and-black-nfc-qr-stands.webp",
    benefits: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1793612317882-why-to-buy-standee-white.webp",
    standees: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1792838314780-standee-4_.webp",
    story1: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1793013368002-busy-indian-restaurant-counter-with-qr-standee.webp",
    story2: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1793013484078-warm-restaurant-review-counter-scene.webp",
    story3: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1793013796464-restaurant-review-tap-at-a-cozy-caf-.webp",
    story4: "https://profiletap-asset.s3.ap-south-1.amazonaws.com/website-assets/1793013723826-warm-caf-review-counter.webp",
};

const storySteps = [
    {
        number: "01",
        title: "A busy counter",
        description:
            "The rush is on. Customers are paying, staff are busy and nobody has time to ask every customer for a review.",
        image: ASSETS.story1,
    },
    {
        number: "02",
        title: "It catches their eye",
        description:
            "Your branded standee sits right beside the billing counter, where customers naturally pause.",
        image: ASSETS.story2,
    },
    {
        number: "03",
        title: "Tap or scan",
        description:
            "Customers tap their NFC-enabled phone or scan the QR code. Their Google review page opens instantly.",
        image: ASSETS.story3,
    },
    {
        number: "04",
        title: "A review, without asking",
        description:
            "They leave feedback in their own time. Your team can focus on serving customers instead of reminding them.",
        image: ASSETS.story4,
    },
];

const setupSteps = [
    {
        number: "01",
        title: "Choose your colour",
        description:
            "Select black or white to match your counter, interiors and brand identity.",
        image: ASSETS.blackWhite,
    },
    {
        number: "02",
        title: "Send your brand details",
        description:
            "Share your business name, logo and Google review link. We prepare your customised design.",
        image: ASSETS.main,
    },
    {
        number: "03",
        title: "Approve and display",
        description:
            "Confirm your design, receive the standee and place it where customers pay or wait.",
        image: ASSETS.standees,
    },
];

const featureItems = [
    {
        number: "01",
        title: "Tap or scan",
        description:
            "NFC tap and QR scan both open the review page. Customers can use whichever works on their phone.",
        image: ASSETS.standees,
        icon: ScanLine,
    },
    {
        number: "02",
        title: "Designed around your brand",
        description:
            "Your business logo and name are incorporated into the design before the standee goes into production.",
        image: ASSETS.main,
        icon: Palette,
    },
    {
        number: "03",
        title: "Ready before delivery",
        description:
            "The QR and NFC link are configured before dispatch, so you can use the standee as soon as it arrives.",
        image: ASSETS.story2,
        icon: Sparkles,
    },
    {
        number: "04",
        title: "Change the destination",
        description:
            "Update your destination link when required without replacing the physical standee.",
        image: ASSETS.story3,
        icon: Link2,
    },
    {
        number: "05",
        title: "Track link visits",
        description:
            "View link visit counts from your connected account. Additional analytics can be available with an eligible plan.",
        image: ASSETS.benefits,
        icon: ChartNoAxesCombined,
    },
    {
        number: "06",
        title: "Use beyond the counter",
        description:
            "Share the same review link through WhatsApp or email when a customer has already left your store.",
        image: ASSETS.story4,
        icon: Smartphone,
    },
];

const faqItems = [
    {
        question: "Is the Google Review Standee made of acrylic?",
        answer:
            "Yes. It is an acrylic standee with an NFC chip and QR code. Both open the review destination you configure.",
    },
    {
        question: "What do I need to share for customisation?",
        answer:
            "Share your business name, logo and Google review link. The design is prepared around your brand and confirmed before production.",
    },
    {
        question: "Should I choose black or white?",
        answer:
            "Both colours work the same way. White suits brighter counters and colourful logos, while black works well with darker interiors and contrasting artwork.",
    },
    {
        question: "Can I use it for UPI payments?",
        answer:
            "The standee is designed for reviews and opens one destination link. Keep your UPI payment QR separate so customers do not confuse payment and review actions.",
    },
    {
        question: "Where should I place my standee?",
        answer:
            "Place it at the billing counter, reception desk, café counter or restaurant table where customers naturally pause. Keep it visible and easy to scan.",
    },
    {
        question: "Can I order standees for multiple branches?",
        answer:
            "Yes. You can order multiple standees and configure each one to open the review page for its respective outlet.",
    },
    {
        question: "Can I use it on restaurant tables?",
        answer:
            "Yes. You can place a standee on individual tables so guests can leave a review while waiting or after their meal.",
    },
    {
        question: "How long does delivery take?",
        answer:
            "Made-to-order products require design confirmation and production. Delivery time depends on dispatch and your location.",
    },
    {
        question: "Is there any subscription fee?",
        answer:
            "The physical standee is a one-time purchase. Optional account features or enhanced analytics may depend on the plan you choose.",
    },
    {
        question: "Can I change the link later?",
        answer:
            "Yes. The destination can be changed without replacing the standee, subject to the link management system used by your product.",
    },
];

function GoogleReviewStandee({ product, onBuy }) {
    const [colour, setColour] = useState("White");
    const [quantity, setQuantity] = useState(1);
    const [openFaq, setOpenFaq] = useState(0);
    const [activeImage, setActiveImage] = useState(0);

    const images = [
        ASSETS.main,
        ASSETS.blackWhite,
        ASSETS.standees,
        ASSETS.benefits,
    ];

    const basePrice = Number(product?.price ?? 1299);
    const comparePrice = Number(product?.originalPrice ?? 1799);
    const total = basePrice * quantity;

    const handleBuy = () => {
        if (onBuy) {
            onBuy({
                variant: colour,
                quantity,
            });
        }
    };

    return (
        <div className="grs-page">

            {/* PRODUCT OVERVIEW */}
            <section className="grs-overview">

                <div className="grs-gallery">
                    <div className="grs-main-image">
                        <img
                            src={images[activeImage]}
                            alt="Custom NFC Google review standee"
                        />

                        <span className="grs-image-count">
                            0{activeImage + 1} / 0{images.length}
                        </span>
                    </div>

                    <div className="grs-thumbnails">
                        {images.map((image, index) => (
                            <button
                                key={image}
                                className={activeImage === index ? "active" : ""}
                                onClick={() => setActiveImage(index)}
                                aria-label={`View product image ${index + 1}`}
                            >
                                <img src={image} alt="Blinq Google Review desk standee" />
                            </button>
                        ))}
                    </div>
                </div>

                <div className="grs-buy-panel">
                    <span className="grs-eyebrow">
                        CUSTOM MADE FOR YOUR BUSINESS
                    </span>

                    <h1>
                        {product?.name || product?.title || "Custom Google Review Standee"}
                    </h1>

                    <div className="grs-rating">
                        <span className="grs-stars">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <Star key={star} size={13} fill="currentColor" />
                            ))}
                        </span>
                        <span>Tap. Scan. Get reviewed.</span>
                    </div>

                    <p className="grs-intro">
                        Make it easier for happy customers to leave a Google review.
                        A personalised acrylic standee with NFC tap and QR scan,
                        designed around your business.
                    </p>

            <div className="grs-price-block">
                <strong>₹{basePrice.toLocaleString("en-IN")}</strong>
                {comparePrice > basePrice && (
                    <del>₹{comparePrice.toLocaleString("en-IN")}</del>
                )}
                {comparePrice > basePrice && (
                    <span className="grs-savings">
                        Save ₹{(comparePrice - basePrice).toLocaleString("en-IN")}
                    </span>
                )}
            </div>


            <div className="grs-quantity-row">
                <div>
                    <span className="grs-option-label">Quantity</span>
                    <div className="grs-quantity-control">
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

                <div className="grs-total">
                    <span>Total</span>
                    <strong>₹{total.toLocaleString("en-IN")}</strong>
                </div>
            </div>

            <div className="grs-stock">
                <span className="grs-stock-dot" />
                Made to order · Design confirmation included
            </div>

            <button className="grs-add-button" onClick={handleBuy}>
                Add to Cart <ArrowRight size={16} />
            </button>

            <div className="grs-benefits-mini">
                <span><Check size={14} /> One-time payment</span>
                <span><Check size={14} /> NFC + QR</span>
                <span><Check size={14} /> Custom design included</span>
                <span><Check size={14} /> No app required</span>
                <span><Check size={14} /> No recurring fee for standee</span>
                <span><Check size={14} /> Reusable link</span>
            </div>

            <div className="grs-delivery-note">
                <Truck size={15} />
                <span>Shipping available across India</span>
            </div>

            <div className="grs-order-timeline">
                <div>
                    <Clock size={15} />
                    <span>Order placed</span>
                </div>
                <i />
                <div>
                    <Palette size={15} />
                    <span>Design approved</span>
                </div>
                <i />
                <div>
                    <Truck size={15} />
                    <span>Dispatched</span>
                </div>
            </div>
        </div>
        </section>

        {/* DETAILS ACCORDION */}
        <section className="grs-details-section grs-container">
            <div className="grs-details-heading">
                <span className="grs-eyebrow">PRODUCT DETAILS</span>
                <h2>Everything you need to know.</h2>
                <p>From what's included to setup and compatibility.</p>
            </div>

            <div className="grs-accordion">
                {[
                    {
                        title: "Description",
                        content: (
                            <>
                                <p>
                                    A custom Google review standee designed around
                                    your business logo and name. Customers can tap
                                    their NFC-enabled phone or scan the QR code
                                    to open your review link without installing an app.
                                </p>
                                <ul>
                                    <li>Black or white acrylic options</li>
                                    <li>Custom design featuring your logo</li>
                                    <li>NFC tap and QR scan</li>
                                    <li>Linked to your review page before dispatch</li>
                                    <li>One-time product purchase</li>
                                </ul>
                            </>
                        ),
                    },
                    {
                        title: "Specifications",
                        content: (
                            <div className="grs-specs">
                                <p><strong>Colours:</strong> Black or white</p>
                                <p><strong>Design:</strong> Custom business logo and name</p>
                                <p><strong>Technology:</strong> NFC chip + QR code</p>
                                <p><strong>Opens:</strong> Google review link or configured destination</p>
                                <p><strong>Power:</strong> No battery or charging required</p>
                                <p><strong>Usage:</strong> Counter, reception, café and table display</p>
                            </div>
                        ),
                    },
                    {
                        title: "What's included",
                        content: (
                            <ul>
                                <li>One custom acrylic QR review standee</li>
                                <li>Selected colour</li>
                                <li>Design prepared around your brand</li>
                                <li>NFC and QR destination setup</li>
                                <li>Link visit counts where available in your account</li>
                            </ul>
                        ),
                    },
                    {
                        title: "Compatibility",
                        content: (
                            <>
                                <p>
                                    Customers can access your review page in two ways:
                                    NFC tap or camera QR scan.
                                </p>
                                <ul>
                                    <li>NFC-enabled iPhone and Android devices can tap to open the link.</li>
                                    <li>Phones without NFC can scan the QR code with their camera.</li>
                                    <li>No customer app is required. The page opens in the browser.</li>
                                </ul>
                            </>
                        ),
                    },
                    {
                        title: "Setup",
                        content: (
                            <ol>
                                <li>Order your standee and select black or white.</li>
                                <li>Share your business logo, name and review link.</li>
                                <li>Review and confirm the custom artwork.</li>
                                <li>Place the standee on your counter and test the tap or scan.</li>
                            </ol>
                        ),
                    },
                    {
                        title: "Shipping & bulk orders",
                        content: (
                            <>
                                <p>
                                    Orders are made to order. Design confirmation is
                                    required before production and dispatch.
                                </p>
                                <p>
                                    For multiple outlets or tables, each standee can
                                    be configured for the appropriate review listing.
                                    Contact Blinq for bulk pricing and custom orders.
                                </p>
                            </>
                        ),
                    },
                ].map((item, index) => (
                    <div
                        className={`grs-accordion-item ${openFaq === -1 ? "" : ""}`}
                        key={item.title}
                    >
                        <button
                            className="grs-accordion-trigger"
                            onClick={() => setOpenFaq((current) => current === index ? -1 : index)}
                        >
                            <span className="grs-accordion-index">
                                0{index + 1}
                            </span>
                            <span className="grs-accordion-title">
                                {item.title}
                            </span>
                            <ChevronDown
                                size={17}
                                className={openFaq === index ? "rotated" : ""}
                            />
                        </button>

                        <div className={`grs-accordion-panel ${openFaq === index ? "open" : ""}`}>
                            <div className="grs-accordion-content">
                                {item.content}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </section>

        {/* STORY SECTION — ALL IMAGES VISIBLE */}
        <section className="grs-story">
            <div className="grs-container">
                <div className="grs-story-header">
                    <div>
                        <span className="grs-eyebrow">THE EVERYDAY MOMENT</span>
                        <h2>It stands there so you don't have to ask.</h2>
                    </div>
                    <p>
                        A simple reminder, right where customers naturally pause.
                        Let your standee do the asking.
                    </p>
                </div>

                <div className="grs-story-grid">
                    {storySteps.map((step) => (
                        <article className="grs-story-card" key={step.number}>
                            <div className="grs-story-image">
                                <img src={step.image} alt={step.title} loading="lazy" />
                                <span>{step.number}</span>
                            </div>
                            <div className="grs-story-copy">
                                <span>STEP {step.number}</span>
                                <h3>{step.title}</h3>
                                <p>{step.description}</p>
                            </div>
                        </article>
                    ))}
                </div>

                <div className="grs-story-footnote">
                    <ShieldCheck size={17} />
                    <p>
                        Your customers tap or scan the standee to open your review page.
                        No app download or staff reminder is required.
                    </p>
                </div>
            </div>
        </section>

    {/* BRAND STRIP */}
    <section className="grs-brand-strip">
        <div className="grs-container">
            <span className="grs-eyebrow">MADE FOR EVERY CUSTOMER-FACING BUSINESS</span>
            <div className="grs-brand-types">
                <span><Store size={17} /> Cafés & Restaurants</span>
                <span><Sparkles size={17} /> Salons & Studios</span>
                <span><ShieldCheck size={17} /> Clinics</span>
                <span><CreditCard size={17} /> Retail Stores</span>
                <span><Smartphone size={17} /> Reception & Offices</span>
            </div>
        </div>
    </section>

    {/* SETUP */}
    <section className="grs-setup grs-container">
        <div className="grs-setup-header">
            <span className="grs-eyebrow">FROM ORDER TO COUNTER</span>
            <h2>Three steps to start collecting reviews.</h2>
            <p>
                Your standee is custom-made. Here's what happens after you place your order.
            </p>
        </div>

        <div className="grs-setup-grid">
            {setupSteps.map((step) => (
                <article className="grs-setup-card" key={step.number}>
                    <div className="grs-setup-image">
                        <img src={step.image} alt={step.title} loading="lazy" />
                        <span>{step.number}</span>
                    </div>
                    <div className="grs-setup-copy">
                        <h3>{step.title}</h3>
                        <p>{step.description}</p>
                    </div>
                </article>
            ))}
        </div>
    </section>

    {/* FEATURES */}
    <section className="grs-features">
        <div className="grs-container">
            <div className="grs-features-heading">
                <span className="grs-eyebrow">MADE TO MAKE REVIEWS EASIER</span>
                <h2>A little standee. A simpler review experience.</h2>
                <p>
                    A custom display that makes leaving feedback feel natural,
                    quick and convenient for your customers.
                </p>
            </div>

            <div className="grs-features-grid">
                {featureItems.map((feature) => {
                    const Icon = feature.icon;
                    return (
                        <article className="grs-feature-card" key={feature.number}>
                            <div className="grs-feature-image">
                                <img src={feature.image} alt={feature.title} loading="lazy" />
                            </div>
                            <div className="grs-feature-copy">
                                <div className="grs-feature-top">
                                    <span className="grs-feature-icon"><Icon size={17} /></span>
                                    <span>{feature.number}</span>
                                </div>
                                <h3>{feature.title}</h3>
                                <p>{feature.description}</p>
                            </div>
                        </article>
                    );
                })}
            </div>
        </div>
    </section>

    {/* EARLY TRACTION */}
    <section className="grs-traction">
        <div className="grs-container grs-traction-inner">
            <div className="grs-traction-heading">
                <span className="grs-eyebrow">EARLY TRACTION</span>
                <h2>Growing with every connection.</h2>
                <p>Numbers from the brand's early journey.</p>
            </div>

            <div className="grs-traction-stats">
                <div className="grs-traction-item">
                    <span>01</span>
                    <strong>1,000+</strong>
                    <h3>Identities created</h3>
                </div>
                <div className="grs-traction-item">
                    <span>02</span>
                    <strong>750+</strong>
                    <h3>Products shipped</h3>
                </div>
                <div className="grs-traction-item">
                    <span>03</span>
                    <strong>7–10</strong>
                    <h3>Days to deliver</h3>
                </div>
            </div>
        </div>
    </section>

    {/* FAQ */}
    <section className="grs-faq grs-container">
        <div className="grs-faq-heading">
            <span className="grs-eyebrow">QUESTIONS, ANSWERED</span>
            <h2>Good to know before you order.</h2>
            <p>Everything about customisation, usage and delivery.</p>
        </div>

        <div className="grs-faq-list">
            {faqItems.map((faq, index) => (
                <div className={`grs-faq-item ${openFaq === 100 + index ? "open" : ""}`} key={faq.question}>
                    <button
                        aria-expanded={openFaq === 100 + index}
                        onClick={() => setOpenFaq((current) => current === 100 + index ? -1 : 100 + index)}
                    >
                        <span>{faq.question}</span>
                        <span className="faq-toggle-icon" aria-hidden="true" />
                    </button>
                    <div className="grs-faq-answer">
                        <p>{faq.answer}</p>
                    </div>
                </div>
            ))}
        </div>
    </section>

    {/* PAIR WITH */}
    <section className="grs-pair">
        <div className="grs-container">
            <div className="grs-pair-heading">
                <span className="grs-eyebrow">COMPLETE THE SET</span>
                <h2>Pair it with.</h2>
                <p>Make reviews easier wherever your customers meet your business.</p>
            </div>

            <div className="grs-pair-grid">
                <article className="grs-pair-card">
                    <div className="grs-pair-image">
                        <img src={ASSETS.standees} alt="Google review card and standee" loading="lazy" />
                    </div>
                    <div className="grs-pair-copy">
                        <h3>Custom Google Review Card</h3>
                        <p>A pocket-sized review tool for staff and customer interactions.</p>
                        <a href="/products">Explore cards <ArrowRight size={14} /></a>
                    </div>
                </article>

                <article className="grs-pair-card">
                    <div className="grs-pair-image">
                        <img src={ASSETS.blackWhite} alt="Review standee and card combo" loading="lazy" />
                    </div>
                    <div className="grs-pair-copy">
                        <h3>Review Standee + Card Combo</h3>
                        <p>A counter standee and a portable card together for your business.</p>
                        <a href="/products">Explore combo <ArrowRight size={14} /></a>
                    </div>
                </article>

                <article className="grs-pair-card">
                    <div className="grs-pair-image">
                        <img src={ASSETS.main} alt="NFC business card" loading="lazy" />
                    </div>
                    <div className="grs-pair-copy">
                        <h3>Custom NFC Business Card</h3>
                        <p>Share your business contact details with one tap.</p>
                        <a href="/products">Explore business cards <ArrowRight size={14} /></a>
                    </div>
                </article>
            </div>
        </div>
    </section>

    {/* FINAL CTA */}
    <section className="grs-final-cta">
        <div className="grs-container">
            <div className="grs-final-cta-content">
                <span className="grs-eyebrow">YOUR COUNTER. YOUR BRAND. MORE REVIEWS.</span>
                <h2>Put your review page where customers can see it.</h2>
                <p>
                    Custom-designed for your business. Ready to tap or scan.
                    Simple to use, every day.
                </p>
                <button onClick={handleBuy}>
                    Get your standee <ArrowRight size={16} />
                </button>
            </div>
            <div className="grs-final-cta-image">
                <img src={ASSETS.main} alt="Custom Google review standee" loading="lazy" />
            </div>
        </div>
    </section>

    </div>
    );
}

export default GoogleReviewStandee;
