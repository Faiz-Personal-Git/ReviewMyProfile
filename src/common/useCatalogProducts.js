import { useEffect, useState } from "react";
import { apiAssetUrl, apiRequest } from "../api/client.js";

const resolveProductImage = (image) => {
  if (!image) return "";
  return image.startsWith("/src/") ? image : apiAssetUrl(image);
};

const legacyIdsBySlug = {
  "nfc-business-card": "business-card",
  "pvc-nfc-business-card": "pvc-nfc-business-card",
  "metal-nfc-business-card": "metal-business-card",
  "wooden-nfc-business-card": "wooden-nfc-business-card",
  "vehicle-safety-qr-sticker": "vehicle-safety",
};

export function normalizeCatalogProduct(product) {
  const storedImages = (Array.isArray(product.images) ? product.images : []).map(resolveProductImage);
  const primaryImage = resolveProductImage(product.image) || storedImages[0] || "";
  const images = primaryImage
    ? [primaryImage, ...storedImages.filter((image) => image !== primaryImage)]
    : storedImages;
  return {
    ...product,
    id: product.id || legacyIdsBySlug[product.slug] || product.slug,
    image: primaryImage,
    images,
    features: product.features || [],
  };
}

// Module-level cache + request deduplication so switching tabs or dashboards
// renders the Home catalog instantaneously instead of re-fetching and showing a spinner.
const CACHE_TTL_MS = 2 * 60 * 1000;
let cachedProducts = null;
let cachedAt = 0;
let inFlightPromise = null;

function fetchCatalogProducts() {
  if (inFlightPromise) return inFlightPromise;
  inFlightPromise = apiRequest("/catalog")
    .then(({ data = [] }) => {
      const normalized = data
        .filter((item) => item.entryType === "product")
        .map(normalizeCatalogProduct);
      cachedProducts = normalized;
      cachedAt = Date.now();
      return normalized;
    })
    .finally(() => {
      inFlightPromise = null;
    });
  return inFlightPromise;
}

export function useCatalogProducts() {
  const [products, setProducts] = useState(() => cachedProducts || []);
  const [loading, setLoading] = useState(() => !cachedProducts);
  const [failed, setFailed] = useState(false);
  const [errorStatus, setErrorStatus] = useState(0);

  useEffect(() => {
    if (Array.isArray(cachedProducts) && Date.now() - cachedAt < CACHE_TTL_MS) {
      return undefined;
    }
    let active = true;
    fetchCatalogProducts()
      .then((normalized) => {
        if (active) {
          setProducts(normalized);
          setFailed(false);
          setErrorStatus(0);
        }
      })
      .catch((error) => {
        if (active && !cachedProducts) {
          setFailed(true);
          setErrorStatus(error.status || 500);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return { products, loading, failed, errorStatus };
}
