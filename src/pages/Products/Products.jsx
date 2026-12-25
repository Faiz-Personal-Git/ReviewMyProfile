
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import DirectoryCardGrid from "../../components/common/DirectoryCardGrid.jsx";
import {
  Search,
  SlidersHorizontal,
  ArrowUpRight,
  ArrowRight,
  Package,
  Truck,
  ShieldCheck,
  Nfc,
} from "lucide-react";

import { useCatalogProducts } from "../../common/useCatalogProducts.js";
import Loader from "../../components/common/Loader.jsx";
import SEO from "../../components/common/SEO.jsx";
import RouteErrorPage from "../../components/routing/RouteErrorPage.jsx";
import CatalogProductActions from "../../components/common/CatalogProductActions.jsx";
import "./Products.css";

const formatPrice = (price) =>
  `₹${Number(price || 0).toLocaleString("en-IN")}`;

const getOriginalPrice = (product) =>
  Number(product.originalPrice ?? product.oldPrice ?? product.price);

const getProductCategory = (product) => {
  const category = product.category?.toLowerCase();
  if (category === "business cards" || category === "business") {
    return "Business";
  }

  if (category === "google review" || category === "google reviews") {
    return "Google Reviews";
  }

  if (category === "pet safety tags") {
    return "Pet";
  }
  
  if (category === "family safety tags") {
    return "Family";
  }

  if (category === "vehicle safety tags") {
    return "Vehicle";
  }

  if (category === "travel safety tags") {
    return "Travel";
  }

  return product.category;
};

function ProductCard({ product }) {
  const activeImage = product.images?.[0] || product.image;

  const originalPrice = getOriginalPrice(product);
  const currentPrice = Number(product.price || 0);

  const saving =
    Number(product.saving) ||
    Math.max(0, originalPrice - currentPrice);

  const discount =
    originalPrice > 0
      ? Math.round((saving / originalPrice) * 100)
      : 0;

  const productUrl =
    `/products/${product.slug}`;

  return (
    <article className="products-card">
      <Link
        to={productUrl}
        className="products-card__image"
        aria-label={`View ${product.name}`}
      >
        <img
          src={activeImage}
          alt={product.name}
          loading="lazy"
        />

        {product.badge && (
          <span className="products-card__badge">
            {product.badge}
          </span>
        )}

        {discount > 0 && (
          <span className="products-card__discount">
            SAVE {discount}%
          </span>
        )}
      </Link>

      <div className="products-card__body">
        <h3>
          <Link to={productUrl}>
            {product.name}
          </Link>
        </h3>

        <div className="products-card__price">
          <strong>{formatPrice(product.price)}</strong>

          {originalPrice > currentPrice && (
            <del>{formatPrice(originalPrice)}</del>
          )}
        </div>

        {saving > 0 && (
          <span className="products-card__saving">
            Save {formatPrice(saving)}
          </span>
        )}

        <CatalogProductActions product={product} />

        <Link
          to={productUrl}
          className="products-card__view"
        >
          View details <ArrowUpRight size={15} />
        </Link>
      </div>
    </article>
  );
}

export default function Products() {
  const { products, loading, failed, errorStatus } = useCatalogProducts();
  const [activeCategory, setActiveCategory] = useState("All Products");
  const [search, setSearch] = useState("");
  const categories = useMemo(() => ["All Products", ...new Set(products.map(getProductCategory).filter(Boolean))], [products]);

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();

    return products.filter((product) => {
      const productCategory = getProductCategory(product);

      const matchesCategory =
        activeCategory === "All Products" ||
        productCategory === activeCategory;

      const matchesSearch =
        !query ||
        product.name?.toLowerCase().includes(query) ||
        productCategory?.toLowerCase().includes(query) ||
        product.description?.toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });
  }, [products, activeCategory, search]);

  const clearFilters = () => {
    setSearch("");
    setActiveCategory("All Products");
  };

  if (failed) return <RouteErrorPage code={errorStatus === 403 ? "403" : errorStatus >= 500 ? "500" : "404"} />;

  return (
    <main className="products-page">
      <SEO
        title="Smart NFC Cards, Review Standees & Safety Tags"
        description="Shop Blinq smart NFC business cards, Google review cards, standees, and QR safety tags for vehicles, kids, pets, and luggage. Fast pan-India delivery."
        path="/products"
      />
      {/* BREADCRUMB */}
      <section className="products-hero">
        <div className="products-hero__inner">
          <nav className="products-breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <ArrowRight size={13} aria-hidden="true" />
            <span aria-current="page">Products</span>
          </nav>
        </div>
      </section>

      {/* PRODUCT CATALOGUE */}
      <section className="products-catalogue">
        <div className="products-catalogue__container">
          <div className="products-catalogue__top">
            <div className="products-catalogue__heading">
              <span className="products-eyebrow">
                EXPLORE THE RANGE
              </span>

              <h2>Shop all products</h2>

              <p>
                Find the right product for your business, identity
                or everyday needs.
              </p>
            </div>

            <label className="products-search">
              <Search size={17} aria-hidden="true" />

              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search products..."
                aria-label="Search products"
              />

              <SlidersHorizontal size={16} aria-hidden="true" />
            </label>
          </div>

          {/* FILTERS */}
          <div className="products-toolbar">
            <div
              className="products-filters"
              aria-label="Product categories"
            >
              {categories.map((category) => (
                <button
                  type="button"
                  key={category}
                  className={
                    activeCategory === category ? "active" : ""
                  }
                  onClick={() => setActiveCategory(category)}
                  aria-pressed={activeCategory === category}
                >
                  {category}
                </button>
              ))}
            </div>

            <span className="products-results-count">
              {filteredProducts.length} products
            </span>
          </div>

          {/* PRODUCT GRID */}
          {loading ? <Loader variant="compact" label="Loading products" /> : filteredProducts.length > 0 ? (
            <div className="products-grid">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                />
              ))}
            </div>
          ) : (
            <div className="products-empty">
              <Package size={30} />

              <h3>No products found</h3>

              <p>
                Try another search term or choose a different category.
              </p>

              <button type="button" onClick={clearFilters}>
                Clear filters
              </button>
            </div>
          )}
        </div>
      </section>

      {/* PRODUCT PROMISE */}
      <section className="products-promise">
        <div>
          <span className="products-promise__icon">
            <Nfc size={21} />
          </span>

          <div>
            <h3>Tap or scan</h3>
            <p>Easy access through NFC and QR.</p>
          </div>
        </div>

        <div>
          <span className="products-promise__icon">
            <ShieldCheck size={21} />
          </span>

          <div>
            <h3>Made for real use</h3>
            <p>Practical products for everyday needs.</p>
          </div>
        </div>

        <div>
          <span className="products-promise__icon">
            <Truck size={21} />
          </span>

          <div>
            <h3>Delivered to you</h3>
            <p>Order online and receive at your address.</p>
          </div>
        </div>
      </section>


      {/* SHOP BY COLLECTION */}
      <DirectoryCardGrid
        eyebrow="EXPLORE BY CATEGORY"
        title="Shop by"
        accentTitle="collection."
        description="Explore curated collections designed for your business, everyday needs and personal identity."
        countLabel="5 COLLECTIONS"
        items={[
          { title: "NFC Cards Collection", subtitle: "Networking", href: "/collections/nfc-cards" },
          { title: "QR Tags Collection", subtitle: "Everyday safety", href: "/collections/qr-tags" },
          { title: "NFC Cards for Doctors", subtitle: "Professionals", href: "/collections/nfc-cards-for-doctors" },
          { title: "All Collections", subtitle: "Browse every range", href: "/collections" },
          { title: "Custom NFC Card", subtitle: "Made for your brand", href: "/collections/custom-nfc-card" },
        ]}
      />


      {/* FAQ */}
      <section className="products-faq">
        <div className="products-faq__heading">
          <span className="products-eyebrow">
            NEED A LITTLE HELP?
          </span>

          <h2>Shopping questions</h2>
        </div>

        <div className="products-faq__list">
          <details>
            <summary>
              Do I need an app to use an NFC card?
            <span className="faq-toggle-icon" aria-hidden="true" /></summary>

            <p>
              No separate app is required for someone to open a shared
              profile. A compatible phone can tap the card or scan its QR code.
            </p>
          </details>

          <details>
            <summary>
              Can I customise my business card?
            <span className="faq-toggle-icon" aria-hidden="true" /></summary>

            <p>
              Customisation depends on the product selected.
              Product-specific options can be confirmed during the order process.
            </p>
          </details>

          <details>
            <summary>
              Can I use the QR code without NFC?
            <span className="faq-toggle-icon" aria-hidden="true" /></summary>

            <p>
              Yes. Products that include a QR code can be scanned
              using a phone camera.
            </p>
          </details>

          <details>
            <summary>
              How do I choose the right product?
            <span className="faq-toggle-icon" aria-hidden="true" /></summary>

            <p>
              Choose a business card for sharing your profile, a Google Review
              product for customer feedback, or a safety tag for contact
              and identification information.
            </p>
          </details>
        </div>
      </section>
    </main>
  );
}
