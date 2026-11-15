from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import (
    BaseDocTemplate, PageTemplate, Frame, Paragraph, Spacer, Table, TableStyle,
    PageBreak, KeepTogether, HRFlowable
)

OUT = "output/pdf/reviewmyprofile-product-vision-scope.pdf"
PAGE_W, PAGE_H = A4
INK = colors.HexColor("#17232D")
GREEN = colors.HexColor("#315B4C")
MINT = colors.HexColor("#E8F0EB")
SAND = colors.HexColor("#F7F5EF")
MUTED = colors.HexColor("#66716C")
LINE = colors.HexColor("#DDE4DE")
ORANGE = colors.HexColor("#C96A3B")


def draw_page(canvas, doc):
    canvas.saveState()
    if doc.page > 1:
        canvas.setFillColor(GREEN)
        canvas.rect(0, PAGE_H - 8 * mm, PAGE_W, 8 * mm, stroke=0, fill=1)
        canvas.setFont("Helvetica-Bold", 8)
        canvas.setFillColor(MUTED)
        canvas.drawString(18 * mm, 12 * mm, "REVIEWMYPROFILE  /  PRODUCT VISION & SCOPE")
        canvas.drawRightString(PAGE_W - 18 * mm, 12 * mm, f"{doc.page}")
        canvas.setStrokeColor(LINE)
        canvas.line(18 * mm, 17 * mm, PAGE_W - 18 * mm, 17 * mm)
    canvas.restoreState()


styles = getSampleStyleSheet()
styles.add(ParagraphStyle(
    name="CoverKicker", fontName="Helvetica-Bold", fontSize=9, leading=13,
    textColor=GREEN, tracking=1.7, spaceAfter=12
))
styles.add(ParagraphStyle(
    name="CoverTitle", fontName="Helvetica-Bold", fontSize=33, leading=38,
    textColor=INK, spaceAfter=13
))
styles.add(ParagraphStyle(
    name="CoverSub", fontName="Helvetica", fontSize=13, leading=20,
    textColor=MUTED, spaceAfter=10
))
styles.add(ParagraphStyle(
    name="H1x", fontName="Helvetica-Bold", fontSize=21, leading=26,
    textColor=INK, spaceBefore=4, spaceAfter=10, keepWithNext=True
))
styles.add(ParagraphStyle(
    name="H2x", fontName="Helvetica-Bold", fontSize=13, leading=17,
    textColor=GREEN, spaceBefore=8, spaceAfter=5, keepWithNext=True
))
styles.add(ParagraphStyle(
    name="Bodyx", fontName="Helvetica", fontSize=9.2, leading=14,
    textColor=INK, spaceAfter=6
))
styles.add(ParagraphStyle(
    name="Smallx", fontName="Helvetica", fontSize=8, leading=11,
    textColor=MUTED, spaceAfter=4
))
styles.add(ParagraphStyle(
    name="Bulletx", fontName="Helvetica", fontSize=9, leading=13,
    textColor=INK, leftIndent=12, firstLineIndent=-8, bulletIndent=0,
    spaceAfter=3
))
styles.add(ParagraphStyle(
    name="CellHead", fontName="Helvetica-Bold", fontSize=8.2, leading=10,
    textColor=colors.white
))
styles.add(ParagraphStyle(
    name="Cell", fontName="Helvetica", fontSize=7.8, leading=10.5,
    textColor=INK
))
styles.add(ParagraphStyle(
    name="Callout", fontName="Helvetica-Bold", fontSize=9.2, leading=14,
    textColor=GREEN, leftIndent=8, rightIndent=8, spaceBefore=3, spaceAfter=3
))


def P(text, style="Bodyx"):
    return Paragraph(text, styles[style])


def bullets(items):
    return [Paragraph(f"- {item}", styles["Bulletx"]) for item in items]


def section(title, intro=None):
    out = [P(title, "H1x"), HRFlowable(width="100%", thickness=1, color=LINE, spaceAfter=9)]
    if intro:
        out.append(P(intro))
    return out


def table(headers, rows, widths):
    data = [[P(h, "CellHead") for h in headers]]
    data += [[P(str(cell), "Cell") for cell in row] for row in rows]
    t = Table(data, colWidths=widths, repeatRows=1, hAlign="LEFT")
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), GREEN),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 8),
        ("RIGHTPADDING", (0, 0), (-1, -1), 8),
        ("TOPPADDING", (0, 0), (-1, -1), 7),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 7),
        ("GRID", (0, 0), (-1, -1), 0.45, LINE),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, SAND]),
    ]))
    return t


doc = BaseDocTemplate(
    OUT, pagesize=A4, leftMargin=18 * mm, rightMargin=18 * mm,
    topMargin=19 * mm, bottomMargin=23 * mm,
    title="ReviewMyProfile - Product Vision and Scope",
    author="ReviewMyProfile"
)
frame = Frame(doc.leftMargin, doc.bottomMargin, doc.width, doc.height, id="normal")
doc.addPageTemplates([PageTemplate(id="standard", frames=[frame], onPage=draw_page)])

story = []

# Cover
story += [Spacer(1, 20 * mm), P("PRODUCT VISION  /  WORKING SCOPE", "CoverKicker"),
          P("ReviewMyProfile", "CoverTitle"),
          P("A commerce platform for QR and NFC cards, connected to useful digital profiles and product-specific dashboards.", "CoverSub"),
          Spacer(1, 8 * mm), HRFlowable(width="100%", thickness=2, color=GREEN, spaceAfter=12),
          P("PURPOSE", "H2x"),
          P("This document captures the product direction agreed so far. It translates the vision into a shared scope for the storefront, purchase journeys, card setup, customer access, and future product expansion."),
          Spacer(1, 7 * mm)]
callout = Table([[P("Core idea: one customer account, a commerce catalog of physical cards, and a separate digital experience for each purchased card type.", "Callout")]], colWidths=[doc.width])
callout.setStyle(TableStyle([("BACKGROUND", (0,0),(-1,-1), MINT), ("BOX",(0,0),(-1,-1),0.7,LINE), ("LEFTPADDING",(0,0),(-1,-1),10), ("RIGHTPADDING",(0,0),(-1,-1),10), ("TOPPADDING",(0,0),(-1,-1),9), ("BOTTOMPADDING",(0,0),(-1,-1),9)]))
story += [callout, Spacer(1, 8 * mm), P("PRODUCT PRINCIPLES", "H2x")]
story += bullets([
    "Sell physical QR/NFC products through a clear, mobile-friendly online store.",
    "Collect the right product, profile, and shipping details through guided setup.",
    "Grant features based on the purchased card and plan.",
    "Keep one-time order tracking available without granting subscriber dashboard tools.",
    "Add future card types without rebuilding the commerce and account foundation."
])
story += [Spacer(1, 12 * mm), P("Working scope based on the product brief and follow-up decisions shared by the project owner.", "Smallx"), PageBreak()]

# 1 vision + catalog
story += section("1. Product vision", "ReviewMyProfile is a multi-product digital card platform. Customers buy a physical card or tag, configure the information it should share, and use QR or NFC to open the relevant digital experience. The store begins with Google Review Cards and is designed to grow into additional card categories.")
story += [P("The platform has three connected parts:", "H2x")]
story += bullets([
    "Storefront: categories, product listings, product details, options, pricing, cart, checkout, and order confirmation.",
    "Customer account: sign-up/sign-in, a My Cards area, order and delivery status, and access to eligible product dashboards.",
    "Public experiences: scan-ready profile or contact pages designed for visitors who do not need an account."
])
story += [P("2. Product catalog", "H1x"), HRFlowable(width="100%", thickness=1, color=LINE, spaceAfter=9)]
story.append(table(
    ["Category", "Initial subtypes / examples", "Expected digital experience"],
    [
        ("Google Review Card", "Review card, standee, card + standee bundle", "Business review page; visitor feedback flow; owner feedback dashboard when entitled."),
        ("Safety Tags", "Vehicle, child/family, pet, luggage/travel", "Safety or return profile with owner-controlled contact and information."),
        ("Business Card", "NFC business cards; customized, wood, metal variants", "Professional/business profile with contact, company, services, and links."),
        ("Personal Card", "Personal/professional identity card", "Personal profile with editable details, selected template, and standard insights."),
        ("Creator Card", "Creator identity / link-in-bio card", "Profile editing and standard insights, plus additional creator insights."),
        ("Social Media Card", "Card connecting multiple social accounts", "Social profile page presenting the owner's selected social links."),
    ], [35*mm, 58*mm, doc.width-93*mm]
))
story += [Spacer(1, 7), P("Catalog details such as exact SKUs, materials, colors, designs, inventory, shipping charges, and prices remain to be supplied. The reference screenshots are inspiration for category cards, product imagery, variants, discounts, availability labels, and product detail layouts; they are not requirements to copy another company's brand or wording.", "Smallx"), PageBreak()]

# commerce
story += section("3. Commerce and purchase model", "Customers can buy each card type as either a one-time purchase or a subscription. No other purchase model has been defined. Exact availability, pricing, billing intervals, and feature limits are still open.")
story += [P("Storefront journey", "H2x")]
story += bullets([
    "Browse by card category, then compare individual products, designs, and options.",
    "Choose a product and purchase option. Preserve that selection through sign-up and checkout.",
    "Create an account or sign in, enter shipping details, and complete payment.",
    "After confirmed payment, create an order and the purchased card instance(s), then route the customer to the right next step.",
    "Use a product-specific setup wizard to collect business/profile details, shipping details, and what the customer wants written or shown on the card/profile."
])
story += [P("After payment", "H2x")]
story.append(table(
    ["Purchase type", "Customer access", "Next step"],
    [
        ("One-time", "Account access to purchase/order and delivery status. No subscriber dashboard tools, analytics, feedback management, or subscription features.", "Complete the relevant setup and fulfillment details. The card's public experience must still work for the purchased product."),
        ("Subscription", "Access to the dashboard and features for the purchased card type and plan.", "Sign in automatically or continue signed in; prompt for any incomplete product and shipping setup; then open that card's dashboard."),
    ], [30*mm, 75*mm, doc.width-105*mm]
))
story += [Spacer(1, 7), P("A one-time customer should still be able to revisit the account to check order status. Order tracking is distinct from a subscriber dashboard. Product setup may be completed through a guided post-purchase flow without exposing ongoing dashboard controls.", "Smallx"), PageBreak()]

# account architecture
story += section("4. Account, cards, and dashboard access", "Access is determined by what the customer purchased, not simply by the account role. The same account may eventually own cards from multiple categories.")
story += [P("Recommended multi-card experience: My Cards", "H2x")]
story += bullets([
    "Show each purchased card or product as a tile with its type, name, setup state, and order status.",
    "Opening a subscriber card launches that card type's dashboard. A type switcher or My Cards link returns to the hub.",
    "Show order and delivery information for one-time purchases. Keep subscriber-only tools unavailable for those purchases.",
    "If a customer owns more than one card of a type, let them select the specific card/profile to manage.",
    "If a purchase has multiple units, model the order separately from each physical card/tag and its public profile."
])
story += [P("Entitlement rules", "H2x")]
story += bullets([
    "An order records what was bought, the amount paid, payment state, fulfillment state, and shipping details.",
    "A card instance records its product type/subtype, setup data, public identifier/QR destination, and operational state.",
    "An entitlement records which features a purchase/plan grants, its status, and its active period if applicable.",
    "Dashboard routing uses the card type; feature visibility uses the entitlement. A subscription for one card must not unlock tools for another unrelated one-time purchase.",
    "The data model should allow multiple products and plans per customer, and additional product-specific profile schemas over time."
])
story += [P("This is a recommended structure for implementing the agreed behavior; exact subscription renewal, cancellation, expiry, upgrade, and multi-card billing rules are not yet specified.", "Smallx"), PageBreak()]

# product-specific
story += section("5. Product-specific experiences", "Each category has its own public page, setup fields, and dashboard. Shared platform components may be reused, but the experience and data fields should reflect the card's purpose.")
story += [P("Google Review Card", "H2x")]
story += bullets([
    "Owner setup includes business details and a Google Review destination URL; shipping/card details are collected through a wizard.",
    "A visitor scans or taps, sees the business and a mobile-first feedback form, selects a rating, and may enter written feedback without creating an account.",
    "Save submitted feedback and associate it with the relevant business and card. Then offer clipboard copy when permitted and redirect to the Google Review page.",
    "A return/thank-you experience acknowledges the feedback submission. Do not claim that Google published or verified a review; the platform cannot confirm that outcome.",
    "Subscription access can include review-related dashboard features such as feedback management and analytics, according to plan. One-time customers do not receive those tools."
])
story += [P("Personal and Creator Cards", "H2x")]
story += bullets([
    "Subscribers can edit profile details and choose from available public profile templates.",
    "Both types include standard profile insights. Creator Cards add a higher or different set of creator-focused insights; exact metrics are TBD.",
    "Personal and Creator are separate catalog products so their purchase, template, and dashboard rules can evolve independently."
])
story += [P("Business Cards and Social Media Cards", "H2x")]
story += bullets([
    "Business Card setup captures relevant company, contact, service, and link information. Its dashboard manages its business profile and card-specific settings.",
    "Social Media Card setup captures the social accounts the customer chooses to share. Its public page and dashboard focus on those links."
])
story += [P("Safety Tags", "H2x")]
story += bullets([
    "Vehicle, child/family, pet, and luggage tags use purpose-specific setup wizards and public pages.",
    "Visitors should be able to take the intended action, such as contact an owner/caregiver or help return a lost item, without needing an app or account.",
    "The owner controls which personal details and contact methods appear publicly. Exact fields and privacy defaults need product decisions."
])
story += [PageBreak()]

# phases + NFRs
story += section("6. Delivery approach", "The platform vision covers all listed categories; implementation can be phased so the first launch is achievable while keeping expansion in view.")
story.append(table(
    ["Stage", "Focus", "Outcome"],
    [
        ("Foundation", "Store shell, catalog/product model, accounts, cart/order/payment boundaries, shipping, card instances, and entitlements.", "A reusable commerce and account foundation."),
        ("Initial release", "Google Review Card purchase, setup wizard, order tracking, scan/feedback/redirect experience, and subscriber dashboard features.", "An end-to-end Google Review Card customer journey."),
        ("Expansion", "Safety Tags, Business, Personal, Creator, and Social Media Cards with category-specific setup, public profiles, and dashboards.", "Additional products without replacing the shared platform foundation."),
    ], [30*mm, 82*mm, doc.width-112*mm]
))
story += [P("The project owner has listed all categories as the intended catalog. The earlier brief identifies Google Review Cards as the initial development focus. This scope keeps that sequence while treating the other types as planned expansion; launch sequencing can be revised explicitly.", "Smallx"), P("Experience and operational requirements", "H2x")]
story += bullets([
    "Mobile-first, fast-loading public scan pages that work without visitor sign-up.",
    "Clear payment, order confirmation, shipping, and setup status.",
    "Authenticated customer actions and server-side authorization for each card and entitlement.",
    "Secure handling of contact and safety information, with minimum necessary public exposure.",
    "Accessible form controls, validation, and clear setup progress; recovery for incomplete post-purchase setup.",
    "Payment status must be verified server-side before granting paid features or advancing fulfillment."
])
story += [P("Explicitly outside the confirmed first release", "H2x")]
story += bullets([
    "Exact pricing, discounts, shipping rates, tax rules, payment provider, and subscription terms.",
    "Final contents of each product-specific dashboard and analytics definitions.",
    "All product SKUs/designs and inventory/fulfillment operations.",
    "Detailed admin/operations dashboard requirements."
])
story += [PageBreak()]

# decisions
story += section("7. Decisions to make before detailed implementation", "These questions do not change the vision, but their answers affect database fields, checkout, access rules, and screen design.")
story.append(table(
    ["Decision", "Why it matters", "Current status"],
    [
        ("For each category, which products offer one-time vs subscription, and what are the plans/prices?", "Defines catalog options, recurring billing, entitlements, and checkout.", "Purchase models are one-time or subscription; availability and plan details TBD."),
        ("What exactly can a one-time customer manage after setup?", "Separates order tracking and initial setup from dashboard access.", "Order/delivery status is available; subscriber tools are not."),
        ("Which fields and public contact actions belong to each Safety Tag?", "Affects privacy, safety, setup forms, and the public scan page.", "Vehicle/child/pet/luggage use cases are known; exact fields/defaults TBD."),
        ("What are standard vs Creator insights?", "Defines Personal/Creator entitlements and dashboard analytics.", "Creator has extra insights; metrics TBD."),
        ("How do subscriptions renew, cancel, expire, or change plans?", "Controls ongoing access and payment lifecycle.", "TBD."),
        ("How are multi-unit products, shipping, and card activation handled?", "Affects inventory, fulfillment, card instance creation, and setup.", "Multi-product account hub recommended; fulfillment rules TBD."),
        ("What is the first launch catalog beyond Google Review Cards, if any?", "Sets the first release boundary and delivery sequence.", "Google Review Card is initial focus; other types are planned expansion."),
    ], [53*mm, 69*mm, doc.width-122*mm]
))
story += [Spacer(1, 9), P("Agreed working assumptions", "H2x")]
story += bullets([
    "One customer account can eventually contain multiple purchased card types.",
    "A My Cards hub is the recommended way to select among purchases; each card opens its own type-specific dashboard when entitled.",
    "A one-time customer can check order and delivery status but does not get subscriber dashboard functionality.",
    "Creator profiles share core profile editing and standard insights with Personal Cards, with additional Creator insights.",
    "Product screenshots and the ProfileTap link are inspiration for commerce presentation and product photography, not binding requirements or brand assets."
])
story += [Spacer(1, 5), HRFlowable(width="100%", thickness=1, color=LINE, spaceBefore=5, spaceAfter=8),
          P("End of working scope", "Smallx")]

doc.build(story)
print(OUT)
