import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Box,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Eye,
  ImagePlus,
  Info,
  Package,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Star,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import { apiAssetUrl, apiRequest } from "../../../api/client.js";
import {
  confirmAction,
  notifyError,
  notifySuccess,
} from "../../../common/notifications.js";
import Loader from "../../../components/common/Loader.jsx";
import { useAuth } from "../../../auth/AuthContext.jsx";
import {
  DataTable,
  FilterToolbar,
  PageHeader,
  PrimaryButton,
  SecondaryButton,
  StatusPill,
  SummaryStatCard,
  ToggleSwitch,
  formatINR,
} from "../../../components/dashboard-shell/index.js";

const emptyProduct = {
  name: "",
  slug: "",
  category: "",
  productType: "business_card",
  badge: "",
  description: "",
  price: "",
  originalPrice: "",
  saving: "",
  cardQuantity: "1",
  images: [],
  image: "",
  features: [""],
  isActive: true,
};

const productTypeOptions = [
  ["business_card", "Business card"],
  ["personal_card", "Personal card"],
  ["google_review_card", "Google review"],
  ["vehicle_safety_tag", "Vehicle safety"],
  ["pet_safety_tag", "Pet safety"],
  ["family_safety_tag", "Family safety"],
  ["luggage_safety_tag", "Travel / luggage safety"],
];

const productTypeLabels = Object.fromEntries(productTypeOptions);

const resolveImg = (src) =>
  !src ? "" : src.startsWith("/src/") ? src : apiAssetUrl(src);

const inputClass =
  "w-full rounded-[14px] border border-[#e3dac6] bg-[#fffdf8] px-3.5 py-2.5 text-[13.5px] font-medium text-[#1e1d1a] placeholder-[#9c9485] outline-none transition focus:border-[#eab308] focus:bg-white focus:ring-2 focus:ring-[#fde68a]/40";

const labelClass =
  "flex flex-col gap-1.5 text-[12.5px] font-semibold text-[#3c382f]";

export default function ProductsPanel() {
  const { session } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState("list"); // "list" | "editor"
  const [saving, setSaving] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [editingId, setEditingId] = useState("");
  const [form, setForm] = useState(emptyProduct);
  const [activeSection, setActiveSection] = useState("information");
  const [galleryPreview, setGalleryPreview] = useState(null);
  const manualScrollLockRef = useRef(0);

  // Filters
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const response = await apiRequest("/admin/products", {
        token: session.accessToken,
      });
      setProducts(response.data || []);
    } catch (error) {
      if (!error.notificationShown) {
        notifyError(error.message || "Products could not be loaded.");
      }
    } finally {
      setLoading(false);
    }
  }, [session.accessToken]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  useEffect(() => {
    if (mode !== "editor") return undefined;
    const sectionIds = ["information", "media", "catalog", "pricing", "visibility"];
    let ticking = false;

    const updateActiveFromScroll = () => {
      ticking = false;
      if (Date.now() < manualScrollLockRef.current) return;

      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 40;
      if (atBottom) {
        setActiveSection(sectionIds[sectionIds.length - 1]);
        return;
      }

      const anchorLine = Math.min(240, window.innerHeight * 0.34);
      let current = sectionIds[0];
      for (const id of sectionIds) {
        const el = document.getElementById(`bq-prod-sec-${id}`);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= anchorLine) {
          current = id;
        }
      }
      setActiveSection(current);
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateActiveFromScroll);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    const raf = window.requestAnimationFrame(updateActiveFromScroll);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.cancelAnimationFrame(raf);
    };
  }, [mode]);

  useEffect(() => {
    if (!galleryPreview) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") setGalleryPreview(null);
      if (event.key === "ArrowLeft") {
        setGalleryPreview((current) => ({
          ...current,
          index:
            (current.index - 1 + current.product.images.length) %
            current.product.images.length,
        }));
      }
      if (event.key === "ArrowRight") {
        setGalleryPreview((current) => ({
          ...current,
          index: (current.index + 1) % current.product.images.length,
        }));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [galleryPreview]);

  const categories = useMemo(() => {
    const set = new Set();
    products.forEach((p) => {
      if (p.category?.trim()) set.add(p.category.trim());
    });
    return [...set].sort();
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter !== "all" && (p.category || "") !== categoryFilter) {
        return false;
      }
      if (statusFilter === "active" && p.isActive === false) return false;
      if (statusFilter === "archived" && p.isActive !== false) return false;
      if (!q) return true;
      return `${p.name || ""} ${p.slug || ""} ${p.category || ""} ${p.badge || ""}`
        .toLowerCase()
        .includes(q);
    });
  }, [products, search, categoryFilter, statusFilter]);

  const stats = useMemo(() => {
    const total = products.length;
    const active = products.filter((p) => p.isActive !== false).length;
    const archived = total - active;
    const totalCards = products.reduce(
      (sum, p) => sum + Number(p.cardQuantity || 1),
      0
    );
    const activePct = total > 0 ? Math.round((active / total) * 100) : 0;
    return {
      total,
      active,
      archived,
      categories: categories.length,
      totalCards,
      activePct,
    };
  }, [products, categories]);

  const resetForm = () => {
    setForm(emptyProduct);
    setEditingId("");
    setActiveSection("information");
  };

  const openCreate = () => {
    resetForm();
    setMode("editor");
  };

  const openEdit = (product) => {
    setEditingId(product._id);
    setForm({
      ...emptyProduct,
      ...product,
      category: product.category || "",
      badge: product.badge || "",
      productType: product.productType || "business_card",
      isActive: product.isActive !== false,
      price: String(product.price ?? ""),
      originalPrice: String(product.originalPrice ?? ""),
      saving: String(product.saving ?? ""),
      cardQuantity: String(product.cardQuantity || 1),
      images: product.images || [],
      image: product.image || product.images?.[0] || "",
      features: product.features?.length ? product.features : [""],
    });
    setActiveSection("information");
    setMode("editor");
  };

  const duplicateProduct = (product) => {
    setEditingId("");
    setForm({
      ...emptyProduct,
      ...product,
      name: `${product.name || "Product"} (Copy)`,
      slug: `${product.slug || "product"}-copy`,
      category: product.category || "",
      badge: product.badge || "",
      productType: product.productType || "business_card",
      isActive: false,
      price: String(product.price ?? ""),
      originalPrice: String(product.originalPrice ?? ""),
      saving: String(product.saving ?? ""),
      cardQuantity: String(product.cardQuantity || 1),
      images: product.images || [],
      image: product.image || product.images?.[0] || "",
      features: product.features?.length ? product.features : [""],
    });
    setActiveSection("information");
    setMode("editor");
  };

  const removeProduct = async (product) => {
    const confirmed = await confirmAction({
      heading: "Delete product",
      title: `Delete ${product.name}?`,
      message: `“${product.name}” will be permanently deleted, even if it has purchase history. Historical orders may no longer show this product’s details.`,
      confirmLabel: "Delete product",
      tone: "danger",
    });
    if (!confirmed) return;
    try {
      const response = await apiRequest(`/admin/products/${product._id}`, {
        method: "DELETE",
        token: session.accessToken,
      });
      notifySuccess(response.message || "Product permanently deleted.");
      await loadProducts();
    } catch (error) {
      if (!error.notificationShown) {
        notifyError(error.message || "Product could not be deleted.");
      }
    }
  };

  const exportCsv = () => {
    if (!filteredProducts.length) {
      notifyError("No products available to export.");
      return;
    }
    const header = ["Name", "Slug", "Category", "Type", "Price", "Original Price", "Status"];
    const esc = (v) => `"${String(v ?? "").replaceAll('"', '""')}"`;
    const rows = filteredProducts.map((p) => [
      esc(p.name),
      esc(p.slug),
      esc(p.category || ""),
      esc(productTypeLabels[p.productType] || p.productType || ""),
      p.price ?? 0,
      p.originalPrice ?? p.price ?? 0,
      p.isActive !== false ? "Active" : "Archived",
    ]);
    const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "blinq-products.csv";
    link.click();
    URL.revokeObjectURL(url);
    notifySuccess(`Exported ${filteredProducts.length} products.`);
  };

  const updateField = (event) => {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const uploadProductImages = async (event) => {
    const files = Array.from(event.target.files || []);
    event.target.value = "";
    if (!files.length) return;
    if (form.images.length + files.length > 30) {
      notifyError("A product can have up to 30 images.");
      return;
    }
    const body = new FormData();
    files.forEach((file) => body.append("images", file));
    setUploadingImages(true);
    try {
      const response = await apiRequest("/admin/products/images", {
        method: "POST",
        token: session.accessToken,
        body,
      });
      const uploadedImages = response.data.images || [];
      setForm((current) => ({
        ...current,
        images: [...current.images, ...uploadedImages],
        image: current.image || uploadedImages[0] || "",
      }));
      notifySuccess(
        `${uploadedImages.length} product image${uploadedImages.length === 1 ? "" : "s"} uploaded.`
      );
    } catch (error) {
      if (!error.notificationShown) {
        notifyError(error.message || "Product images could not be uploaded.");
      }
    } finally {
      setUploadingImages(false);
    }
  };

  const updateFeature = (index, value) =>
    setForm((current) => ({
      ...current,
      features: current.features.map((feature, idx) =>
        idx === index ? value : feature
      ),
    }));

  const removeProductImage = (image) =>
    setForm((current) => {
      const images = current.images.filter((item) => item !== image);
      return {
        ...current,
        images,
        image: current.image === image ? images[0] || "" : current.image,
      };
    });

  const submitProduct = async (event) => {
    event?.preventDefault();
    if (!form.name.trim() || !form.slug.trim() || !form.category.trim() || form.price === "") {
      notifyError("Fill product name, URL slug, category, and selling price.");
      return;
    }
    setSaving(true);
    const body = {
      name: form.name,
      slug: form.slug,
      category: form.category,
      productType: form.productType,
      badge: form.badge,
      description: form.description,
      price: form.price,
      originalPrice: form.originalPrice || form.price,
      saving: form.saving || 0,
      cardQuantity: form.cardQuantity || 1,
      images: form.images,
      image: form.image,
      features: form.features.map((value) => value.trim()).filter(Boolean),
      isActive: form.isActive,
    };
    try {
      await apiRequest(
        editingId ? `/admin/products/${editingId}` : "/admin/products",
        {
          method: editingId ? "PATCH" : "POST",
          token: session.accessToken,
          body,
        }
      );
      notifySuccess(editingId ? "Product updated." : "Product created.");
      resetForm();
      setMode("list");
      await loadProducts();
    } catch (error) {
      if (!error.notificationShown) {
        notifyError(error.message || "Product could not be saved.");
      }
    } finally {
      setSaving(false);
    }
  };

  // Gallery Lightbox shared between list & editor
  const galleryModal = galleryPreview && (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1e1d1a]/55 p-4 backdrop-blur-xs"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) setGalleryPreview(null);
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label={`${galleryPreview.product.name} images`}
        className="w-full max-w-[780px] overflow-hidden rounded-[24px] border border-white/80 bg-[#fffdf8] shadow-2xl"
      >
        <header className="flex items-center justify-between border-b border-[#ece4d2] px-5 py-4">
          <div>
            <span className="block text-[10px] font-bold tracking-[0.14em] text-[#a16207]">
              PRODUCT IMAGES
            </span>
            <strong className="text-[16px] font-bold text-[#1e1d1a]">
              {galleryPreview.product.name}
            </strong>
          </div>
          <button
            type="button"
            onClick={() => setGalleryPreview(null)}
            aria-label="Close image gallery"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#e3dac6] bg-white text-[#1e1d1a]"
          >
            <X size={18} />
          </button>
        </header>
        <div className="flex items-center justify-between gap-3 bg-[#f5efe0] p-5">
          <button
            type="button"
            aria-label="Previous image"
            disabled={galleryPreview.product.images.length < 2}
            onClick={() =>
              setGalleryPreview((current) => ({
                ...current,
                index:
                  (current.index - 1 + current.product.images.length) %
                  current.product.images.length,
              }))
            }
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#e3dac6] bg-white text-[#1e1d1a] disabled:opacity-35"
          >
            <ChevronLeft size={20} />
          </button>
          <img
            src={resolveImg(galleryPreview.product.images[galleryPreview.index])}
            alt={`${galleryPreview.product.name} image ${galleryPreview.index + 1}`}
            className="max-h-[420px] rounded-2xl object-contain"
          />
          <button
            type="button"
            aria-label="Next image"
            disabled={galleryPreview.product.images.length < 2}
            onClick={() =>
              setGalleryPreview((current) => ({
                ...current,
                index: (current.index + 1) % current.product.images.length,
              }))
            }
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#e3dac6] bg-white text-[#1e1d1a] disabled:opacity-35"
          >
            <ChevronRight size={20} />
          </button>
        </div>
        <footer className="flex items-center justify-between border-t border-[#ece4d2] px-5 py-3 text-[12.5px] font-medium text-[#6f6a5f]">
          <span>Use ← → keys to browse</span>
          <strong className="text-[#1e1d1a]">
            {galleryPreview.index + 1} / {galleryPreview.product.images.length}
          </strong>
        </footer>
      </section>
    </div>
  );

  // ===== EDITOR MODE (Matches Screenshots 3 & 4) =====
  if (mode === "editor") {
    const setupSteps = [
      {
        id: "information",
        num: 1,
        label: "Information",
        sub: "Name, slug & description",
        done: Boolean(form.name.trim() && form.slug.trim()),
        badge: form.name.trim() && form.slug.trim() ? "Ready" : "Required",
      },
      {
        id: "media",
        num: 2,
        label: "Media",
        sub: "Images & primary cover",
        done: form.images.length > 0,
        badge: form.images.length > 0 ? `${form.images.length} added` : "Optional",
      },
      {
        id: "catalog",
        num: 3,
        label: "Catalog",
        sub: "Category, type & badge",
        done: Boolean(form.category.trim()),
        badge: form.category.trim() ? "Ready" : "Required",
      },
      {
        id: "pricing",
        num: 4,
        label: "Pricing",
        sub: "Price, MRP & quantity",
        done: form.price !== "" && Number(form.price) >= 0,
        badge: form.price !== "" ? "Ready" : "Required",
      },
      {
        id: "visibility",
        num: 5,
        label: "Features & Visibility",
        sub: "Highlights & storefront status",
        done: true,
        badge: form.isActive ? "Active" : "Archived",
      },
    ];

    const completedCount = setupSteps.filter((s) => s.done).length;
    const progressPct = Math.round((completedCount / setupSteps.length) * 100);

    const scrollToSection = (id) => {
      setActiveSection(id);
      manualScrollLockRef.current = Date.now() + 750;
      document
        .getElementById(`bq-prod-sec-${id}`)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    return (
      <section className="flex flex-col gap-5">
        <PageHeader
          backLabel="Back to products"
          onBack={() => {
            resetForm();
            setMode("list");
          }}
          title={editingId ? "Edit product" : "Add product"}
          actions={
            <>
              <SecondaryButton
                onClick={() => {
                  resetForm();
                  setMode("list");
                }}
              >
                Cancel
              </SecondaryButton>
              <PrimaryButton
                type="submit"
                form="bq-product-editor-form"
                disabled={saving || uploadingImages}
              >
                {saving ? (
                  <Loader variant="button" label="Saving…" />
                ) : (
                  <>
                    <Check size={16} />
                    {editingId ? "Save changes" : "Create product"}
                  </>
                )}
              </PrimaryButton>
            </>
          }
        />

        <form
          id="bq-product-editor-form"
          onSubmit={submitProduct}
          className="grid grid-cols-1 items-start gap-5 xl:grid-cols-12"
        >
          {/* Left Form Sections */}
          <div className="flex flex-col gap-5 xl:col-span-8">
            {/* 1. Information */}
            <article id="bq-prod-sec-information" className="bq-bento scroll-mt-[110px] p-6">
              <div className="mb-5 flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#fef0b8] text-[#b45309]">
                  <Box size={18} />
                </span>
                <div>
                  <h2 className="text-[17px] font-bold text-[#1e1d1a]">
                    Product information
                  </h2>
                  <p className="text-[12.5px] text-[#6f6a5f]">
                    Customer-facing name, URL slug, and storefront description.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <label className={labelClass}>
                  Product name *
                  <input
                    name="name"
                    value={form.name}
                    onChange={updateField}
                    required
                    maxLength={160}
                    placeholder="e.g. Custom Gold Metal NFC Card"
                    className={inputClass}
                  />
                </label>
                <label className={labelClass}>
                  Product URL slug *
                  <input
                    name="slug"
                    value={form.slug}
                    onChange={updateField}
                    required
                    pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
                    maxLength={160}
                    placeholder="custom-nfc-card"
                    className={inputClass}
                  />
                </label>
                <label className={`${labelClass} md:col-span-2`}>
                  Description
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={updateField}
                    rows={4}
                    maxLength={2000}
                    placeholder="Write a clear summary for product cards and detail pages…"
                    className={`${inputClass} resize-y`}
                  />
                </label>
              </div>
            </article>

            {/* 2. Media */}
            <article id="bq-prod-sec-media" className="bq-bento scroll-mt-[110px] p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#dbeafe] text-[#1d4ed8]">
                    <ImagePlus size={18} />
                  </span>
                  <div>
                    <h2 className="text-[17px] font-bold text-[#1e1d1a]">Media</h2>
                    <p className="text-[12.5px] text-[#6f6a5f]">
                      Upload JPG, PNG, or WebP images (up to 5 MB each, max 30).
                    </p>
                  </div>
                </div>

                <label className="inline-flex cursor-pointer items-center gap-2 rounded-[14px] border border-[#e3dac6] bg-[#fffdf8] px-4 py-2 text-[13px] font-semibold text-[#1e1d1a] transition hover:bg-white">
                  <ImagePlus size={15} />
                  {uploadingImages ? "Uploading…" : "Upload images"}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    disabled={uploadingImages || form.images.length >= 30}
                    onChange={uploadProductImages}
                    className="hidden"
                  />
                </label>
              </div>

              {form.images.length > 0 ? (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                  {form.images.map((image, index) => {
                    const isPrimary = form.image === image;
                    return (
                      <article
                        key={`${image}-${index}`}
                        className={`overflow-hidden rounded-2xl border bg-[#fffdf8] transition ${
                          isPrimary
                            ? "border-[#eab308] ring-2 ring-[#fde68a]/60"
                            : "border-[#e6decb]"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() =>
                            setGalleryPreview({
                              product: {
                                name: form.name || "Product images",
                                images: form.images,
                              },
                              index,
                            })
                          }
                          className="block aspect-square w-full border-0 bg-[#f5efe0] p-0"
                        >
                          <img
                            src={resolveImg(image)}
                            alt={`Product image ${index + 1}`}
                            className="h-full w-full object-cover"
                          />
                        </button>
                        <div className="flex items-center justify-between gap-2 px-2.5 py-2 text-[11.5px]">
                          <label className="inline-flex cursor-pointer items-center gap-1 font-semibold text-[#3c382f]">
                            <input
                              type="radio"
                              name="primaryProductImage"
                              checked={isPrimary}
                              onChange={() =>
                                setForm((current) => ({ ...current, image }))
                              }
                              className="accent-[#d97706]"
                            />
                            <Star
                              size={12}
                              className={isPrimary ? "text-[#d97706]" : "text-[#9a9282]"}
                              fill={isPrimary ? "currentColor" : "none"}
                            />
                            {isPrimary ? "Cover" : "Set"}
                          </label>
                          <button
                            type="button"
                            aria-label={`Remove image ${index + 1}`}
                            onClick={() => removeProductImage(image)}
                            className="flex h-6 w-6 items-center justify-center rounded-lg border-0 bg-transparent text-[#b91c1c] hover:bg-[#fcebe6]"
                          >
                            <X size={14} />
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#d8ccb0] bg-[#f7f2e4]/60 py-10 text-center">
                  <ImagePlus size={24} className="mb-2 text-[#9a9282]" />
                  <p className="text-[13px] font-medium text-[#6f6a5f]">
                    Uploaded product images will appear here.
                  </p>
                </div>
              )}
            </article>

            {/* 3. Catalog */}
            <article id="bq-prod-sec-catalog" className="bq-bento scroll-mt-[110px] p-6">
              <div className="mb-5 flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#f2edfe] text-[#7c3aed]">
                  <Tag size={18} />
                </span>
                <div>
                  <h2 className="text-[17px] font-bold text-[#1e1d1a]">Catalog</h2>
                  <p className="text-[12.5px] text-[#6f6a5f]">
                    Organize category, product type, and merchandising badge.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <label className={labelClass}>
                  Category *
                  <input
                    name="category"
                    value={form.category}
                    onChange={updateField}
                    required
                    maxLength={80}
                    placeholder="Business Cards"
                    className={inputClass}
                  />
                </label>
                <label className={labelClass}>
                  Product type
                  <select
                    name="productType"
                    value={form.productType}
                    onChange={updateField}
                    className={inputClass}
                  >
                    {productTypeOptions.map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className={labelClass}>
                  Badge
                  <input
                    name="badge"
                    value={form.badge}
                    onChange={updateField}
                    maxLength={60}
                    placeholder="Bestseller"
                    className={inputClass}
                  />
                </label>
              </div>
            </article>

            {/* 4. Pricing */}
            <article id="bq-prod-sec-pricing" className="bq-bento scroll-mt-[110px] p-6">
              <div className="mb-5 flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#dff5e8] text-[#059669]">
                  <Info size={18} />
                </span>
                <div>
                  <h2 className="text-[17px] font-bold text-[#1e1d1a]">Pricing</h2>
                  <p className="text-[12.5px] text-[#6f6a5f]">
                    Configure selling price, MRP, savings, and cards per order.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <label className={labelClass}>
                  Price (₹) *
                  <input
                    type="number"
                    name="price"
                    value={form.price}
                    onChange={updateField}
                    min="0"
                    step="1"
                    required
                    className={inputClass}
                  />
                </label>
                <label className={labelClass}>
                  Original price (₹)
                  <input
                    type="number"
                    name="originalPrice"
                    value={form.originalPrice}
                    onChange={updateField}
                    min="0"
                    step="1"
                    className={inputClass}
                  />
                </label>
                <label className={labelClass}>
                  Saving (₹)
                  <input
                    type="number"
                    name="saving"
                    value={form.saving}
                    onChange={updateField}
                    min="0"
                    step="1"
                    className={inputClass}
                  />
                </label>
                <label className={labelClass}>
                  Cards per order *
                  <input
                    type="number"
                    name="cardQuantity"
                    value={form.cardQuantity}
                    onChange={updateField}
                    min="1"
                    step="1"
                    required
                    className={inputClass}
                  />
                </label>
              </div>
            </article>

            {/* 5. Features & Visibility */}
            <article
              id="bq-prod-sec-visibility"
              className="bq-bento flex scroll-mt-[110px] flex-col gap-5 p-6"
            >
              <div>
                <h2 className="text-[17px] font-bold text-[#1e1d1a]">
                  Product features
                </h2>
                <p className="text-[12.5px] text-[#6f6a5f]">
                  List each key highlight shown on the product page.
                </p>

                <div className="mt-4 flex flex-col gap-2.5">
                  {form.features.map((feature, index) => (
                    <div key={`feature-${index}`} className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#f2ede0] text-[11.5px] font-bold text-[#5e5645]">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <input
                        value={feature}
                        onChange={(event) => updateFeature(index, event.target.value)}
                        maxLength={300}
                        aria-label={`Product feature ${index + 1}`}
                        placeholder={`Feature ${index + 1}`}
                        className={inputClass}
                      />
                      <button
                        type="button"
                        aria-label={`Remove feature ${index + 1}`}
                        onClick={() =>
                          setForm((current) => ({
                            ...current,
                            features: current.features.filter(
                              (_, featureIndex) => featureIndex !== index
                            ),
                          }))
                        }
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#ece4d2] bg-white/80 text-[#b91c1c] hover:bg-[#fcebe6]"
                      >
                        <X size={15} />
                      </button>
                    </div>
                  ))}
                </div>

                <SecondaryButton
                  className="mt-3 px-3.5 py-2 text-[12.5px]"
                  onClick={() =>
                    setForm((current) => ({
                      ...current,
                      features: [...current.features, ""],
                    }))
                  }
                >
                  <Plus size={14} /> Add feature
                </SecondaryButton>
              </div>

              {/* Publish & Merchandising highlight block */}
              <div className="rounded-2xl border border-[#f5dfa0] bg-[#fef7dd]/80 p-5">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="block text-[10px] font-bold tracking-[0.14em] text-[#a16207]">
                      FINAL STEP
                    </span>
                    <h3 className="text-[16px] font-bold text-[#1e1d1a]">
                      Storefront visibility
                    </h3>
                  </div>
                  <StatusPill tone={form.isActive ? "mint" : "butter"}>
                    {form.isActive ? "Active in store" : "Archived / hidden"}
                  </StatusPill>
                </div>

                <div className="flex items-center justify-between gap-4 rounded-xl border border-white/85 bg-[#fffdf8]/90 px-4 py-3.5">
                  <div>
                    <strong className="block text-[13.5px] font-bold text-[#1e1d1a]">
                      Visible in store
                    </strong>
                    <span className="text-[12px] text-[#6f6a5f]">
                      {form.isActive
                        ? "Shoppers can discover and purchase this product."
                        : "Hidden from the public catalog until enabled."}
                    </span>
                  </div>
                  <ToggleSwitch
                    checked={form.isActive}
                    onChange={(next) =>
                      setForm((current) => ({ ...current, isActive: next }))
                    }
                    label="Visible in store"
                  />
                </div>
              </div>
            </article>
          </div>

          {/* Right Sticky Setup Navigator (Screenshot 3 & 4) */}
          <aside className="flex flex-col gap-4 xl:sticky xl:top-[96px] xl:col-span-4 xl:max-h-[calc(100vh-190px)] xl:overflow-y-auto xl:pr-0.5">
            <div className="bq-bento p-4 sm:p-5">
              <div className="mb-3 flex items-start justify-between gap-2">
                <div>
                  <span className="block text-[10.5px] font-bold tracking-[0.12em] text-[#a16207]">
                    PRODUCT SETUP
                  </span>
                  <h2 className="mt-0.5 text-[18px] font-bold text-[#1e1d1a]">
                    Product details
                  </h2>
                  <p className="mt-0.5 text-[12px] text-[#6f6a5f]">
                    Move between sections without leaving this page.
                  </p>
                </div>
                <span className="rounded-full bg-[#f2ede0] px-2.5 py-1 text-[11.5px] font-bold text-[#3c382f] tabular-nums">
                  {completedCount}/{setupSteps.length}
                </span>
              </div>

              <div className="mb-4 h-1.5 w-full overflow-hidden rounded-full bg-[#ebe3d0]">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${progressPct}%`,
                    background: "linear-gradient(90deg, #10b981 0%, #eab308 100%)",
                  }}
                />
              </div>

              <div className="flex flex-col gap-2">
                {setupSteps.map((step) => {
                  const isCurrent = activeSection === step.id;
                  return (
                    <button
                      key={step.id}
                      type="button"
                      onClick={() => scrollToSection(step.id)}
                      className={`flex items-center gap-3 rounded-2xl border px-3 py-2.5 text-left transition ${
                        isCurrent
                          ? "border-[#f2d079] bg-[#fef4d1]/95 shadow-xs"
                          : "border-transparent bg-transparent hover:bg-white/60"
                      }`}
                    >
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[12px] font-bold ${
                          isCurrent
                            ? "bg-[#f7be24] text-[#1e1d1a]"
                            : step.done
                              ? "bg-[#dff5e8] text-[#059669]"
                              : "bg-[#ede6d4] text-[#5e5645]"
                        }`}
                      >
                        {step.num}
                      </span>
                      <span className="min-w-0 flex-1 leading-tight">
                        <strong className="block truncate text-[13px] font-bold text-[#1e1d1a]">
                          {step.label}
                        </strong>
                        <span className="block truncate text-[11px] text-[#6f6a5f]">
                          {step.sub}
                        </span>
                      </span>
                      <StatusPill
                        tone={step.done ? "mint" : "neutral"}
                        dot={false}
                      >
                        {step.badge}
                      </StatusPill>
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 flex flex-col gap-2 border-t border-[#ece4d2] pt-4">
                {[
                  { label: "Product name & URL slug", ok: Boolean(form.name.trim() && form.slug.trim()) },
                  { label: "Primary category", ok: Boolean(form.category.trim()) },
                  { label: "Selling price", ok: form.price !== "" && Number(form.price) >= 0 },
                  { label: "Storefront status", ok: true },
                ].map((check) => (
                  <div
                    key={check.label}
                    className={`flex items-center gap-2 rounded-xl px-3 py-2 text-[12.5px] font-medium ${
                      check.ok
                        ? "bg-[#eaf7f0] text-[#047857]"
                        : "bg-[#f5efe0] text-[#6f6a5f]"
                    }`}
                  >
                    <CheckCircle2
                      size={14}
                      className={check.ok ? "text-[#10b981]" : "text-[#a8a090]"}
                    />
                    <span>{check.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </form>

        {/* Sticky bottom bar matching Screenshot 4 */}
        <div className="bq-glass-pill sticky bottom-3 z-20 flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3">
          <SecondaryButton
            onClick={() => {
              resetForm();
              setMode("list");
            }}
          >
            Back to products
          </SecondaryButton>

          <div className="flex items-center gap-3">
            <span className="hidden text-[12px] font-medium text-[#6f6a5f] sm:inline">
              All sections save together as one product.
            </span>
            <PrimaryButton
              type="submit"
              form="bq-product-editor-form"
              disabled={saving || uploadingImages}
            >
              {saving ? (
                <Loader variant="button" label="Saving…" />
              ) : (
                <>
                  <Check size={16} />
                  {editingId ? "Save changes" : "Create product"}
                </>
              )}
            </PrimaryButton>
          </div>
        </div>

        {galleryModal}
      </section>
    );
  }

  // ===== LIST VIEW (Matches Screenshots 1 & 2) =====
  const columns = [
    {
      key: "name",
      label: "Product",
      widthClass: "flex-[2.2] min-w-[230px]",
      render: (row) => {
        const src = resolveImg(row.image || row.images?.[0]);
        return (
          <div className="flex items-center gap-3">
            <button
              type="button"
              disabled={!row.images?.length}
              onClick={() =>
                row.images?.length && setGalleryPreview({ product: row, index: 0 })
              }
              className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/90 bg-white/90 p-0 shadow-xs disabled:cursor-default"
            >
              {src ? (
                <img
                  src={src}
                  alt={row.name}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              ) : (
                <ImagePlus size={16} className="text-[#9a9282]" />
              )}
            </button>
            <div className="min-w-0 leading-tight">
              <strong className="block truncate text-[13.5px] font-bold text-[#1e1d1a]">
                {row.name}
              </strong>
              <span className="mt-0.5 block truncate text-[12px] text-[#6f6a5f]">
                {row.category || "Uncategorized"} · /{row.slug}
              </span>
            </div>
          </div>
        );
      },
    },
    {
      key: "productType",
      label: "Type",
      widthClass: "flex-1 min-w-[120px]",
      sortValue: (row) => productTypeLabels[row.productType] || row.productType || "",
      render: (row) => (
        <span className="text-[12.5px] font-medium text-[#4f4b42]">
          {productTypeLabels[row.productType] || "—"}
        </span>
      ),
    },
    {
      key: "category",
      label: "Category",
      widthClass: "flex-1 min-w-[110px]",
      render: (row) => (
        <span className="text-[12.5px] font-medium text-[#4f4b42]">
          {row.category || "Other"}
        </span>
      ),
    },
    {
      key: "isActive",
      label: "Status",
      widthClass: "w-[112px] shrink-0",
      sortValue: (row) => (row.isActive !== false ? 1 : 0),
      render: (row) => (
        <StatusPill tone={row.isActive !== false ? "mint" : "butter"}>
          {row.isActive !== false ? "Active" : "Archived"}
        </StatusPill>
      ),
    },
    {
      key: "price",
      label: "Price",
      widthClass: "w-[100px] shrink-0",
      align: "right",
      sortValue: (row) => Number(row.price || 0),
      render: (row) => (
        <strong className="text-[13.5px] font-extrabold text-[#1e1d1a] tabular-nums">
          {formatINR(row.price || 0)}
        </strong>
      ),
    },
    {
      key: "cardQuantity",
      label: "Cards/Order",
      widthClass: "w-[100px] shrink-0",
      align: "right",
      sortValue: (row) => Number(row.cardQuantity || 1),
      render: (row) => (
        <span className="text-[12.5px] font-semibold text-[#4f4b42] tabular-nums">
          {row.cardQuantity || 1} pcs
        </span>
      ),
    },
    {
      key: "updatedAt",
      label: "Modified",
      widthClass: "w-[108px] shrink-0",
      align: "right",
      sortValue: (row) => new Date(row.updatedAt || 0).getTime(),
      render: (row) => (
        <span className="text-[12px] font-medium text-[#6f6a5f]">
          {row.updatedAt
            ? new Date(row.updatedAt).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })
            : "—"}
        </span>
      ),
    },
  ];

  const rowActions = [
    {
      label: "View images",
      icon: Eye,
      onClick: (row) =>
        row.images?.length
          ? setGalleryPreview({ product: row, index: 0 })
          : notifyError("No images uploaded for this product."),
    },
    { label: "Edit", icon: Pencil, onClick: openEdit },
    { label: "Duplicate", icon: Copy, onClick: duplicateProduct },
    {
      label: "Delete",
      icon: Trash2,
      tone: "danger",
      dividerBefore: true,
      onClick: removeProduct,
    },
  ];

  return (
    <section className="flex flex-col gap-5">
      <PageHeader
        breadcrumbs={["Workspace", "Products"]}
        title="Products"
        actions={
          <>
            <SecondaryButton onClick={loadProducts}>
              <RefreshCw size={15} /> Refresh
            </SecondaryButton>
            <SecondaryButton onClick={exportCsv}>
              <Download size={15} /> Export
            </SecondaryButton>
            <PrimaryButton onClick={openCreate}>
              <Plus size={16} /> Add product
            </PrimaryButton>
          </>
        }
      />

      {/* 4 Summary Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryStatCard
          icon={Box}
          label="Total products"
          value={stats.total}
          meta={`${stats.totalCards} cards across packs`}
          tone="mint"
        />
        <SummaryStatCard
          icon={CheckCircle2}
          label="Active listings"
          value={stats.active}
          meta={`${stats.activePct}% of catalog`}
          tone="emerald"
        />
        <SummaryStatCard
          icon={Tag}
          label="Categories"
          value={stats.categories}
          meta="Storefront groups"
          tone="butter"
        />
        <SummaryStatCard
          icon={Trash2}
          label="Archived / hidden"
          value={stats.archived}
          meta="Unavailable to shoppers"
          tone="peach"
        />
      </div>

      {/* Filter Toolbar */}
      <FilterToolbar
        right={
          <div className="flex h-10 w-full min-w-[220px] items-center gap-2 rounded-[13px] border border-[#e3dac6] bg-[#fffdf8] px-3 focus-within:border-[#eab308] md:w-[270px]">
            <Search size={15} className="shrink-0 text-[#7d7668]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products…"
              className="w-full border-0 bg-transparent text-[13px] font-medium text-[#1e1d1a] placeholder-[#9c9485] outline-none"
            />
          </div>
        }
      >
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          aria-label="Filter by category"
          className="h-10 rounded-[13px] border border-[#e3dac6] bg-[#fffdf8] px-3.5 text-[13px] font-semibold text-[#1e1d1a] outline-none focus:border-[#eab308]"
        >
          <option value="all">All categories</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by status"
          className="h-10 rounded-[13px] border border-[#e3dac6] bg-[#fffdf8] px-3.5 text-[13px] font-semibold text-[#1e1d1a] outline-none focus:border-[#eab308]"
        >
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="archived">Archived</option>
        </select>
      </FilterToolbar>

      {/* Reusable DataTable */}
      {loading ? (
        <div className="bq-bento py-10">
          <Loader variant="compact" label="Loading products" />
        </div>
      ) : (
        <DataTable
          eyebrow="CATALOG"
          title="Product list"
          columns={columns}
          rows={filteredProducts}
          rowActions={rowActions}
          initialPageSize={8}
          itemLabel="products"
          emptyState={
            <div className="flex flex-col items-center gap-2">
              <Package size={26} className="text-[#9a9282]" />
              <p className="text-[13.5px] font-medium text-[#6f6a5f]">
                No matching products yet. Add your first product to get started.
              </p>
              <PrimaryButton className="mt-2" onClick={openCreate}>
                <Plus size={15} /> Add product
              </PrimaryButton>
            </div>
          }
        />
      )}

      {galleryModal}
    </section>
  );
}
