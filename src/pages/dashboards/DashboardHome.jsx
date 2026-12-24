import { memo, useCallback, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowUpRight, ShoppingBag } from "lucide-react";
import { apiRequest } from "../../api/client.js";
import { useAuth } from "../../auth/AuthContext.jsx";
import { useCatalogProducts } from "../../common/useCatalogProducts.js";
import { notifyError } from "../../common/notifications.js";
import Loader from "../../components/common/Loader.jsx";
import {
  PageHeader,
  PrimaryButton,
  SecondaryButton,
  formatINR,
} from "../../components/dashboard-shell/index.js";

const GROUPS = [
  {
    key: "cards",
    title: "NFC business cards",
    eyebrow: "TAP TO CONNECT",
    description:
      "A simple tap opens your profile on any phone. Choose a finish that fits your brand.",
    match: /nfc|business card/i,
    cta: "Shop cards",
    badgeClass: "bg-[#dff5e8] text-[#047857]",
    tintClass: "from-[#eaf7f0]/90 to-[#f7f2e4]/70",
  },
  {
    key: "safety",
    title: "Safety tags",
    eyebrow: "READY WHEN IT MATTERS",
    description: "Practical QR tags for family, pets, bags, and vehicles.",
    match: /safety|tag|sticker/i,
    badgeClass: "bg-[#ede9fe] text-[#6d28d9]",
    tintClass: "from-[#f3effa]/90 to-[#f7f2e4]/70",
  },
  {
    key: "business",
    title: "For your business",
    eyebrow: "ONE PLACE FOR CUSTOMERS",
    description:
      "Bring your business profile and Google reviews together with smart stands.",
    match: /review|business profile|standee/i,
    badgeClass: "bg-[#fef0b8] text-[#92400e]",
    tintClass: "from-[#fcf5dc]/90 to-[#f7f2e4]/70",
  },
  {
    key: "teams",
    title: "For teams and agencies",
    eyebrow: "BUILT TOGETHER",
    description:
      "Equip your team or client accounts with cards from the Blinq catalog.",
    match: /team|pack|business card/i,
    badgeClass: "bg-[#dbeafe] text-[#1d4ed8]",
    tintClass: "from-[#ebf3fc]/90 to-[#f7f2e4]/70",
  },
];

const ProductThumb = memo(function ProductThumb({ src, alt, priority = false }) {
  const [loaded, setLoaded] = useState(false);
  const [errored, setErrored] = useState(false);

  if (!src || errored) {
    return (
      <span className="text-[28px] font-extrabold text-[#b4a992]">B</span>
    );
  }

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#f2ead8]">
      {!loaded && (
        <div
          aria-hidden="true"
          className="absolute inset-0 animate-pulse bg-gradient-to-r from-[#efe6d2] via-[#f7f1e3] to-[#efe6d2]"
        />
      )}
      <img
        src={src}
        alt={alt}
        width="400"
        height="300"
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        fetchPriority={priority ? "high" : "low"}
        onLoad={() => setLoaded(true)}
        onError={() => setErrored(true)}
        className={`h-full w-full object-cover transition-opacity duration-200 ${
          loaded ? "opacity-100" : "opacity-0"
        }`}
      />
    </div>
  );
});

const ProductCard = memo(function ProductCard({
  product,
  priority,
  buying,
  onBuy,
}) {
  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-white/90 bg-[#fffdf8] shadow-[0_8px_22px_-12px_rgba(42,34,18,0.18)] transition hover:-translate-y-0.5 hover:bg-white">
      <Link
        to={`/products/${product.slug}`}
        aria-label={`View ${product.name}`}
        className="flex aspect-[4/3] w-full items-center justify-center overflow-hidden bg-[#f5efe0]"
      >
        <ProductThumb
          src={product.image}
          alt={product.name}
          priority={priority}
        />
      </Link>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="min-w-0 leading-snug">
          <Link to={`/products/${product.slug}`} className="no-underline">
            <h3 className="line-clamp-2 text-[14px] font-bold text-[#1e1d1a] transition hover:text-[#b45309]">
              {product.name}
            </h3>
          </Link>
          <p className="mt-1 text-[14px] font-extrabold text-[#1e1d1a] tabular-nums">
            {formatINR(product.price)}
            {product.compareAtPrice ? (
              <del className="ml-2 text-[12px] font-medium text-[#8a8272]">
                {formatINR(product.compareAtPrice)}
              </del>
            ) : null}
          </p>
        </div>

        <div className="mt-auto flex items-center gap-2 pt-1">
          <Link
            to={`/products/${product.slug}`}
            className="flex-1 no-underline"
          >
            <SecondaryButton className="w-full py-2 text-[12.5px]">
              Details
            </SecondaryButton>
          </Link>
          <PrimaryButton
            className="flex-1 py-2 text-[12.5px]"
            onClick={() => onBuy(product)}
            disabled={Boolean(buying)}
          >
            {buying === product.slug ? "Opening…" : "Buy now"}
          </PrimaryButton>
        </div>
      </div>
    </article>
  );
});

export default function DashboardHome({ dashboardName = "your workspace" }) {
  const { products, loading, failed } = useCatalogProducts();
  const { session } = useAuth();
  const navigate = useNavigate();
  const [buying, setBuying] = useState("");

  const buyNow = useCallback(
    async (product) => {
      setBuying(product.slug);
      try {
        const variant =
          product.variants?.[0]?.value || product.variants?.[0]?.name || "";
        const result = await apiRequest("/catalog/purchase-intents", {
          method: "POST",
          body: { items: [{ productSlug: product.slug, variant, quantity: 1 }] },
        });
        const token = result.data.token;
        if (session?.accessToken) {
          await apiRequest("/catalog/purchase-intents/claim", {
            method: "POST",
            token: session.accessToken,
            body: { token },
          });
          navigate(`/payment?purchaseToken=${encodeURIComponent(token)}`);
        } else {
          navigate(`/signup?purchaseToken=${encodeURIComponent(token)}`);
        }
      } catch (error) {
        if (!error.notificationShown) {
          notifyError(
            error.message || "Could not start checkout. Please try again."
          );
        }
      } finally {
        setBuying("");
      }
    },
    [navigate, session?.accessToken]
  );

  const activeProducts = useMemo(
    () =>
      products.filter(
        (product) => product.isActive !== false && Number(product.price) > 0
      ),
    [products]
  );

  const groupedSections = useMemo(
    () =>
      GROUPS.map((group) => ({
        group,
        items: activeProducts
          .filter((product) =>
            group.match.test(
              `${product.name} ${product.slug} ${product.productType || ""}`
            )
          )
          .slice(0, group.key === "safety" ? 4 : 3),
      })),
    [activeProducts]
  );

  if (loading) {
    return (
      <section className="flex flex-col gap-5">
        <PageHeader
          breadcrumbs={["Workspace", "Home"]}
          title={`Welcome to ${dashboardName}`}
        />
        <div className="bq-bento py-10">
          <Loader variant="compact" label="Loading products" />
        </div>
      </section>
    );
  }

  return (
    <section className="flex flex-col gap-5">
      <PageHeader
        breadcrumbs={["Workspace", "Home"]}
        title={`Welcome to ${dashboardName}`}
        actions={
          <Link to="/products" className="no-underline">
            <SecondaryButton>
              <ShoppingBag size={15} /> Explore all products
              <ArrowUpRight size={14} />
            </SecondaryButton>
          </Link>
        }
      />

      {failed && (
        <div className="bq-bento px-6 py-8 text-center text-[13.5px] font-medium text-[#6f6a5f]">
          Products could not be loaded right now. Please refresh to try again.
        </div>
      )}

      {!failed &&
        groupedSections.map(({ group, items }, groupIndex) => (
          <article
            key={group.key}
            style={
              groupIndex > 0
                ? {
                    contentVisibility: "auto",
                    containIntrinsicSize: "auto 420px",
                  }
                : undefined
            }
            className={`bq-bento overflow-hidden bg-gradient-to-br ${group.tintClass} p-5 sm:p-6`}
          >
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div className="max-w-[580px]">
                <span
                  className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold tracking-[0.14em] ${group.badgeClass}`}
                >
                  {group.eyebrow}
                </span>
                <h2 className="mt-2 text-[20px] font-extrabold tracking-[-0.02em] text-[#1e1d1a]">
                  {group.title}
                </h2>
                <p className="mt-1 text-[13px] text-[#6f6a5f]">
                  {group.description}
                </p>
              </div>

              <Link
                to={items[0] ? `/products/${items[0].slug}` : "/products"}
                className="inline-flex items-center gap-1 text-[13px] font-bold text-[#1e1d1a] transition hover:text-[#b45309]"
              >
                {group.cta || "Explore products"}
                <ArrowUpRight size={14} />
              </Link>
            </div>

            {items.length ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {items.map((product) => (
                  <ProductCard
                    key={product.slug}
                    product={product}
                    priority={groupIndex === 0}
                    buying={buying}
                    onBuy={buyNow}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-2xl bg-white/60 px-4 py-6 text-center text-[13px] font-medium text-[#6f6a5f]">
                No matching products are listed yet.{" "}
                <Link to="/products" className="font-bold text-[#b45309]">
                  Browse catalog →
                </Link>
              </div>
            )}
          </article>
        ))}

      {!failed && !activeProducts.length && (
        <div className="bq-bento px-6 py-10 text-center text-[13.5px] font-medium text-[#6f6a5f]">
          There are no active products in the catalog yet.
        </div>
      )}
    </section>
  );
}
