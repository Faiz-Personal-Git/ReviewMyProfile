import { useNotificationMessage } from '../../common/notifications.js';

import { Link, useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { ChevronRight, ChevronLeft, ArrowLeft, Minus, Plus } from "lucide-react";
import { apiRequest } from "../../api/client.js";
import { useAuth } from "../../auth/AuthContext.jsx";
import { useCart } from "../../cart/useCart.js";

import { useCatalogProducts } from "../../common/useCatalogProducts.js";
import Loader from "../../components/common/Loader.jsx";
import SEO from "../../components/common/SEO.jsx";
import RouteErrorPage from "../../components/routing/RouteErrorPage.jsx";

import VehicleSafetyTags from "../SafetyTags/VehicleSafetyTags.jsx";
import ChildSafetyTags from "../SafetyTags/ChildSafetyTags.jsx";
import PetSafetyTags from "../SafetyTags/PetSafetyTags.jsx";
import TravelSafetyTags from "../SafetyTags/TravelSafetyTags.jsx";
import GoogleReviewCard from "../GoogleReview/GoogleReviewCard.jsx";
import GoogleReviewStandee from "../GoogleReview/GoogleReviewStandee.jsx";
import GoogleReviewCombo from "../GoogleReview/GoogleReviewCombo.jsx";
import MetalTeamPack from "../NFCCard/MetalTeamPack.jsx";
import MetalNFCCard from "../NFCCard/MetalNFCCard.jsx";
import WoodenNFCCard from "../NFCCard/WoodenNFCCard.jsx";
import PVCNFCBusinessCard from "../NFCCard/PVCNFCBusinessCard.jsx";

import "./ProductDetail.css";

const productComponentMap = {
  "vehicle-safety-qr-sticker": VehicleSafetyTags,
  "child-safety-tags": ChildSafetyTags,
  "pet-safety-tags": PetSafetyTags,
  "travel-safety-tags": TravelSafetyTags,
  "google-review-card": GoogleReviewCard,
  "google-review-standee": GoogleReviewStandee,
  "google-review-standee-combo": GoogleReviewCombo,
  "metal-nfc-business-card-team-pack": MetalTeamPack,
  "metal-nfc-business-card": MetalNFCCard,
  "wooden-nfc-business-card": WoodenNFCCard,
  "pvc-nfc-business-card": PVCNFCBusinessCard,
  "nfc-business-card": PVCNFCBusinessCard,
};

export default function ProductDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { session } = useAuth();
  const { addItem } = useCart();
  const { products, loading, failed, errorStatus } = useCatalogProducts();
  const [purchaseError, setPurchaseError] = useNotificationMessage('error');
  const [startingPurchase, setStartingPurchase] = useState(false);

  const product = products.find((item) => item.slug === slug);
  const ProductDetails = product ? productComponentMap[product.slug] : null;

  useEffect(() => {
    if (product?.isActive === false) navigate("/products", { replace: true });
  }, [navigate, product]);

  if (loading) return <Loader />;
  if (failed) return <RouteErrorPage code={errorStatus === 403 ? "403" : errorStatus >= 500 ? "500" : "404"} />;

  if (!product) {
    return <RouteErrorPage code="404" />;
  }

  const makeCartItem = ({ variant, quantity }) => ({
    slug: product.slug,
    id: product.id,
    name: product.name,
    image: product.images?.[0] || product.image || "",
    price: product.price,
    variant: variant || "",
    quantity: quantity || 1,
  });

  const handleAddToCart = (selection) => {
    addItem(makeCartItem(selection));
    navigate("/cart");
  };

  const handleBuyNow = async (selection) => {
    setPurchaseError("");
    setStartingPurchase(true);
    try {
      const created = await apiRequest("/catalog/purchase-intents", {
        method: "POST",
        body: { items: [{ productSlug: product.slug, variant: selection.variant || "", quantity: selection.quantity || 1 }] },
      });
      const token = created.data.token;
      if (session?.accessToken) {
        await apiRequest("/catalog/purchase-intents/claim", { method: "POST", token: session.accessToken, body: { token } });
        navigate(`/payment?purchaseToken=${encodeURIComponent(token)}`);
      } else navigate(`/signup?purchaseToken=${encodeURIComponent(token)}`);
    } catch (requestError) {
      setPurchaseError(requestError.message || "Could not start checkout. Please try again.");
    } finally { setStartingPurchase(false); }
  };

  return (
    <main className="pd-page">

      {/* BREADCRUMB */}
      <div className="pd-breadcrumb-wrap">
        <nav className="pd-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <ChevronRight size={13} />

          <Link to="/products">Products</Link>
          <ChevronRight size={13} />

          <span aria-current="page">{product.name}</span>
        </nav>
      </div>

      {/* PRODUCT OVERVIEW */}
      <GenericProductDetail
        product={product}
        onAddToCart={handleAddToCart}
        onBuyNow={handleBuyNow}
        startingPurchase={startingPurchase}
      />

      {ProductDetails && (
        <div className="pd-original-details">
          <ProductDetails
            product={product}
            onAddToCart={handleAddToCart}
            onBuyNow={handleBuyNow}
            onBuy={handleBuyNow}
            purchaseError={purchaseError}
            startingPurchase={startingPurchase}
          />
        </div>
      )}

    </main>
  );
}

function GenericProductDetail({ product, onAddToCart, onBuyNow, startingPurchase }) {
  const images = product.images?.length ? product.images : product.image ? [product.image] : [];
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const unitPrice = Number(product.price || 0);
  const originalPrice = Number(product.originalPrice || 0);
  const totalPrice = unitPrice * quantity;
  const totalOriginalPrice = originalPrice * quantity;
  useEffect(() => {
    setActiveImageIndex(0);
    setQuantity(1);
  }, [product.slug]);
  const activeImage = images[activeImageIndex] || images[0] || "";
  const showPreviousImage = () => setActiveImageIndex((index) => (index - 1 + images.length) % images.length);
  const showNextImage = () => setActiveImageIndex((index) => (index + 1) % images.length);

  return (
    <section className="pd-generic">
      <SEO
        title={product.name}
        description={product.shortDescription || product.description || `Buy ${product.name} from Blinq — smart NFC & QR digital identity product with pan-India delivery.`}
        path={`/products/${product.slug}`}
        image={activeImage || undefined}
        type="product"
        structuredData={{
          "@context": "https://schema.org",
          "@type": "Product",
          name: product.name,
          description: product.shortDescription || product.description || "",
          image: activeImage ? [activeImage] : undefined,
          brand: { "@type": "Brand", name: "Blinq" },
          offers: {
            "@type": "Offer",
            priceCurrency: "INR",
            price: Number(product.price || 0),
            availability: "https://schema.org/InStock",
          },
        }}
      />
      <div className="pd-generic__gallery">
        <div className="pd-generic__image">
          <div className="pd-generic__image-inner">
            {activeImage && <img src={activeImage} alt={`${product.name} image ${activeImageIndex + 1}`} />}
          </div>
          {images.length > 1 && <>
            <button type="button" className="pd-generic__gallery-arrow is-previous" onClick={showPreviousImage} aria-label="Previous product image"><ChevronLeft size={21} /></button>
            <button type="button" className="pd-generic__gallery-arrow is-next" onClick={showNextImage} aria-label="Next product image"><ChevronRight size={21} /></button>
            <span className="pd-generic__image-count">{activeImageIndex + 1} / {images.length}</span>
          </>}
        </div>
        {images.length > 1 && <div className="pd-generic__thumbnails" aria-label="Product images">{images.map((image, index) => <button key={`${image}-${index}`} type="button" className={activeImageIndex === index ? "is-active" : ""} onClick={() => setActiveImageIndex(index)} aria-label={`Show product image ${index + 1}`} aria-pressed={activeImageIndex === index}><img src={image} alt={`${product.name} thumbnail ${index + 1}`} loading="lazy" /></button>)}</div>}
      </div>
      <div className="pd-generic__details">
        <span className="pd-eyebrow">{product.category || "BLINQ PRODUCT"}</span>
        <h1>{product.name}</h1>
        <p>{product.description}</p>
        {product.badge && <span className="pd-generic__badge">{product.badge}</span>}
        {!!product.features?.length && <ul>{product.features.map((feature) => <li key={feature}>{feature}</li>)}</ul>}
        <div className="pd-generic__purchase-card">
          <div className="pd-generic__price-summary">
            <div>
              <span className="pd-generic__field-label">TOTAL</span>
              <strong className="pd-generic__price">₹{totalPrice.toLocaleString("en-IN")}</strong>
              <span className="pd-generic__unit-price">₹{unitPrice.toLocaleString("en-IN")} each</span>
            </div>
            {originalPrice > unitPrice && <div className="pd-generic__savings">
              <del>₹{totalOriginalPrice.toLocaleString("en-IN")}</del>
              <span>Save ₹{((originalPrice - unitPrice) * quantity).toLocaleString("en-IN")}</span>
            </div>}
          </div>
          <div className="pd-generic__quantity-row">
            <div>
              <span className="pd-generic__field-label">QUANTITY</span>
              <span className="pd-generic__quantity-hint">Choose how many you need</span>
            </div>
            <div className="pd-generic__quantity-control" aria-label="Product quantity">
              <button type="button" onClick={() => setQuantity((value) => Math.max(1, value - 1))} disabled={quantity <= 1} aria-label="Decrease quantity"><Minus size={15} /></button>
              <output aria-live="polite">{quantity}</output>
              <button type="button" onClick={() => setQuantity((value) => Math.min(99, value + 1))} disabled={quantity >= 99} aria-label="Increase quantity"><Plus size={15} /></button>
            </div>
          </div>
        </div>
        <div className="pd-generic__actions">
          <button type="button" className="pd-button pd-button--dark" disabled={startingPurchase} onClick={() => onBuyNow({ quantity })}>{startingPurchase ? "Starting checkout…" : "Buy now"}</button>
          <button type="button" className="pd-button pd-button--light" onClick={() => onAddToCart({ quantity })}>Add to cart</button>
        </div>
      </div>
    </section>
  );
}
