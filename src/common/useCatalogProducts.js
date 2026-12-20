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

export function useCatalogProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [errorStatus, setErrorStatus] = useState(0);

  useEffect(() => {
    let active = true;
    apiRequest("/catalog")
      .then(({ data = [] }) => {
        if (active) setProducts(data.filter((item) => item.entryType === "product").map(normalizeCatalogProduct));
      })
      .catch((error) => { if (active) { setFailed(true); setErrorStatus(error.status || 500); } })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  return { products, loading, failed, errorStatus };
}
