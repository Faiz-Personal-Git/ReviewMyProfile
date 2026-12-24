import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen,
  Check,
  CheckCircle2,
  Eye,
  FileText,
  Image as ImageIcon,
  ImagePlus,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import { apiAssetUrl, apiRequest } from "../../../api/client.js";
import {
  confirmAction,
  notifyError,
  notifySuccess,
} from "../../../common/notifications.js";
import Loader from "../../../components/common/Loader.jsx";
import { richTextToPlainText } from "../../../components/common/RichTextContent.jsx";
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
} from "../../../components/dashboard-shell/index.js";

const emptyBlog = {
  title: "",
  tagline: "",
  description: "",
  keywords: "",
  image: "",
  isActive: true,
};

const RichTextEditor = lazy(() =>
  import("../../../components/common/RichTextEditor.jsx")
);

const inputClass =
  "w-full rounded-[14px] border border-[#e3dac6] bg-[#fffdf8] px-3.5 py-2.5 text-[13.5px] font-medium text-[#1e1d1a] placeholder-[#9c9485] outline-none transition focus:border-[#eab308] focus:bg-white focus:ring-2 focus:ring-[#fde68a]/40";

const labelClass =
  "flex flex-col gap-1.5 text-[12.5px] font-semibold text-[#3c382f]";

export default function BlogsManagement() {
  const { session } = useAuth();
  const [blogs, setBlogs] = useState([]);
  const [mode, setMode] = useState("list"); // "list" | "editor"
  const [form, setForm] = useState(emptyBlog);
  const [editingId, setEditingId] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Filters
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Scroll-spy for editor
  const [activeSection, setActiveSection] = useState("details");
  const manualScrollLockRef = useRef(0);

  const fetchBlogs = useCallback(async () => {
    const response = await apiRequest("/admin/blogs", {
      token: session.accessToken,
    });
    return response.data || [];
  }, [session.accessToken]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await fetchBlogs();
        if (!cancelled) setBlogs(data);
      } catch (error) {
        if (!cancelled && !error.notificationShown) {
          notifyError(error.message || "Blogs could not be loaded.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [fetchBlogs]);

  useEffect(() => {
    if (mode !== "editor") return undefined;
    const sectionIds = ["details", "content", "media", "publishing"];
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
        const el = document.getElementById(`bq-blog-sec-${id}`);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= anchorLine) current = id;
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

  const reloadBlogs = useCallback(async () => {
    const data = await fetchBlogs();
    setBlogs(data);
  }, [fetchBlogs]);

  const refresh = async () => {
    setRefreshing(true);
    try {
      await reloadBlogs();
      notifySuccess("Blogs refreshed.");
    } catch (error) {
      if (!error.notificationShown) {
        notifyError(error.message || "Blogs could not be refreshed.");
      }
    } finally {
      setRefreshing(false);
    }
  };

  const stats = useMemo(() => {
    const total = blogs.length;
    const published = blogs.filter((b) => b.isActive !== false).length;
    const drafts = total - published;
    const withCover = blogs.filter((b) => Boolean(b.image)).length;
    return { total, published, drafts, withCover };
  }, [blogs]);

  const filteredBlogs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return blogs.filter((b) => {
      if (statusFilter === "published" && b.isActive === false) return false;
      if (statusFilter === "draft" && b.isActive !== false) return false;
      if (!q) return true;
      return `${b.title || ""} ${b.tagline || ""} ${b.slug || ""} ${(b.keywords || []).join(" ")}`
        .toLowerCase()
        .includes(q);
    });
  }, [blogs, search, statusFilter]);

  const setField = (event) => {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const resetForm = () => {
    setForm(emptyBlog);
    setEditingId("");
    setActiveSection("details");
  };

  const openCreate = () => {
    resetForm();
    setMode("editor");
  };

  const openEdit = (blog) => {
    setEditingId(blog._id);
    setForm({
      title: blog.title || "",
      tagline: blog.tagline || "",
      description: blog.description || "",
      keywords: (blog.keywords || []).join(", "),
      image: blog.image || "",
      isActive: blog.isActive !== false,
    });
    setActiveSection("details");
    setMode("editor");
  };

  const uploadImage = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      notifyError("Choose an image smaller than 5 MB.");
      return;
    }
    const body = new FormData();
    body.append("image", file);
    setUploading(true);
    try {
      const response = await apiRequest("/admin/blogs/images", {
        method: "POST",
        token: session.accessToken,
        body,
      });
      setForm((current) => ({ ...current, image: response.data.image }));
      notifySuccess("Blog cover image uploaded.");
    } catch (error) {
      if (!error.notificationShown) {
        notifyError(error.message || "Blog image could not be uploaded.");
      }
    } finally {
      setUploading(false);
    }
  };

  const uploadDescriptionImage = async (file) => {
    const body = new FormData();
    body.append("image", file);
    const response = await apiRequest("/admin/blogs/images", {
      method: "POST",
      token: session.accessToken,
      body,
    });
    return response.data.image;
  };

  const submitBlog = async (event) => {
    event?.preventDefault();
    if (!form.title.trim()) {
      notifyError("Enter a blog title.");
      return;
    }
    if (!richTextToPlainText(form.description)) {
      notifyError("Enter the blog content before saving.");
      return;
    }
    setSaving(true);
    const body = {
      ...form,
      keywords: form.keywords
        .split(",")
        .map((keyword) => keyword.trim())
        .filter(Boolean),
    };
    try {
      await apiRequest(
        editingId ? `/admin/blogs/${editingId}` : "/admin/blogs",
        {
          method: editingId ? "PATCH" : "POST",
          token: session.accessToken,
          body,
        }
      );
      notifySuccess(editingId ? "Blog updated." : "Blog created.");
      resetForm();
      setMode("list");
      await reloadBlogs();
    } catch (error) {
      if (!error.notificationShown) {
        notifyError(error.message || "Blog could not be saved.");
      }
    } finally {
      setSaving(false);
    }
  };

  const deleteBlog = async (blog) => {
    const confirmed = await confirmAction({
      heading: "Delete blog",
      title: `Delete ${blog.title}?`,
      message: `“${blog.title}” will be permanently removed from the public blog page.`,
      confirmLabel: "Delete blog",
      cancelLabel: "Keep blog",
      tone: "danger",
    });
    if (!confirmed) return;
    try {
      await apiRequest(`/admin/blogs/${blog._id}`, {
        method: "DELETE",
        token: session.accessToken,
      });
      if (editingId === blog._id) {
        resetForm();
        setMode("list");
      }
      notifySuccess("Blog deleted.");
      await reloadBlogs();
    } catch (error) {
      if (!error.notificationShown) {
        notifyError(error.message || "Blog could not be deleted.");
      }
    }
  };

  // ===== EDITOR MODE (Matches ProductsPanel stepped layout) =====
  if (mode === "editor") {
    const hasContent = Boolean(richTextToPlainText(form.description));
    const setupSteps = [
      {
        id: "details",
        num: 1,
        label: "Article details",
        sub: "Title, tagline & SEO keywords",
        done: Boolean(form.title.trim()),
        badge: form.title.trim() ? "Ready" : "Required",
      },
      {
        id: "content",
        num: 2,
        label: "Content",
        sub: "Rich text article body",
        done: hasContent,
        badge: hasContent ? "Ready" : "Required",
      },
      {
        id: "media",
        num: 3,
        label: "Featured image",
        sub: "Cover visual for cards",
        done: Boolean(form.image),
        badge: form.image ? "Added" : "Optional",
      },
      {
        id: "publishing",
        num: 4,
        label: "Publishing",
        sub: "Visibility on blog page",
        done: true,
        badge: form.isActive ? "Published" : "Draft",
      },
    ];

    const completedCount = setupSteps.filter((s) => s.done).length;
    const progressPct = Math.round((completedCount / setupSteps.length) * 100);

    const scrollToSection = (id) => {
      setActiveSection(id);
      manualScrollLockRef.current = Date.now() + 750;
      document
        .getElementById(`bq-blog-sec-${id}`)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    return (
      <section className="flex flex-col gap-5">
        <PageHeader
          backLabel="Back to blogs"
          onBack={() => {
            resetForm();
            setMode("list");
          }}
          title={editingId ? "Edit blog" : "New blog"}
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
                form="bq-blog-editor-form"
                disabled={saving || uploading}
              >
                {saving ? (
                  <Loader variant="button" label="Saving…" />
                ) : (
                  <>
                    <Check size={16} />
                    {editingId ? "Save changes" : "Create blog"}
                  </>
                )}
              </PrimaryButton>
            </>
          }
        />

        <form
          id="bq-blog-editor-form"
          onSubmit={submitBlog}
          className="grid grid-cols-1 items-start gap-5 xl:grid-cols-12"
        >
          {/* Left Form Sections */}
          <div className="flex flex-col gap-5 xl:col-span-8">
            {/* 1. Details */}
            <article
              id="bq-blog-sec-details"
              className="bq-bento scroll-mt-[110px] p-6"
            >
              <div className="mb-5 flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#fef0b8] text-[#92400e]">
                  <Sparkles size={18} />
                </span>
                <div>
                  <h2 className="text-[17px] font-bold text-[#1e1d1a]">
                    Article details
                  </h2>
                  <p className="text-[12.5px] text-[#6f6a5f]">
                    Title, short introduction, and SEO keywords. URL slug generates automatically.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4">
                <label className={labelClass}>
                  Title *
                  <input
                    name="title"
                    value={form.title}
                    onChange={setField}
                    maxLength={180}
                    required
                    placeholder="A clear, useful headline"
                    className={inputClass}
                  />
                </label>

                <label className={labelClass}>
                  Tagline
                  <input
                    name="tagline"
                    value={form.tagline}
                    onChange={setField}
                    maxLength={240}
                    placeholder="A short introduction shown under the title"
                    className={inputClass}
                  />
                </label>

                <label className={labelClass}>
                  <span>
                    Keywords{" "}
                    <span className="font-normal text-[#7a7364]">
                      (comma separated)
                    </span>
                  </span>
                  <input
                    name="keywords"
                    value={form.keywords}
                    onChange={setField}
                    placeholder="NFC, digital business card, networking"
                    className={inputClass}
                  />
                </label>
              </div>
            </article>

            {/* 2. Content */}
            <article
              id="bq-blog-sec-content"
              className="bq-bento scroll-mt-[110px] p-6"
            >
              <div className="mb-4 flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#dff5e8] text-[#059669]">
                  <FileText size={18} />
                </span>
                <div>
                  <h2 className="text-[17px] font-bold text-[#1e1d1a]">
                    Article content
                  </h2>
                  <p className="text-[12.5px] text-[#6f6a5f]">
                    Format headings, lists, links, tables, and inline images.
                  </p>
                </div>
              </div>

              <Suspense
                fallback={
                  <div className="rounded-2xl border border-[#e3dac6] bg-white py-10">
                    <Loader
                      variant="compact"
                      label="Loading rich text editor"
                    />
                  </div>
                }
              >
                <RichTextEditor
                  name="blog-description"
                  label=""
                  statusText="Changes save with the blog"
                  value={form.description}
                  onChange={(description) =>
                    setForm((current) => ({ ...current, description }))
                  }
                  onUploadImage={uploadDescriptionImage}
                  height={380}
                />
              </Suspense>
            </article>

            {/* 3. Featured Image */}
            <article
              id="bq-blog-sec-media"
              className="bq-bento scroll-mt-[110px] p-6"
            >
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#dbeafe] text-[#1d4ed8]">
                    <ImageIcon size={18} />
                  </span>
                  <div>
                    <h2 className="text-[17px] font-bold text-[#1e1d1a]">
                      Featured image
                    </h2>
                    <p className="text-[12.5px] text-[#6f6a5f]">
                      JPG, PNG or WebP · up to 5 MB. Optimized automatically.
                    </p>
                  </div>
                </div>

                <label className="inline-flex cursor-pointer items-center gap-2 rounded-[14px] border border-[#e3dac6] bg-[#fffdf8] px-4 py-2 text-[13px] font-semibold text-[#1e1d1a] transition hover:bg-white">
                  <UploadCloud size={15} />
                  {uploading
                    ? "Uploading…"
                    : form.image
                      ? "Change image"
                      : "Upload image"}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    disabled={uploading}
                    onChange={uploadImage}
                    className="hidden"
                  />
                </label>
              </div>

              {form.image ? (
                <div className="relative overflow-hidden rounded-2xl border border-[#e6decb] bg-[#f5efe0]">
                  <img
                    src={apiAssetUrl(form.image)}
                    alt="Blog cover preview"
                    className="max-h-[300px] w-full object-cover"
                  />
                  <button
                    type="button"
                    aria-label="Remove blog image"
                    onClick={() =>
                      setForm((current) => ({ ...current, image: "" }))
                    }
                    className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-xl border border-white/80 bg-[#fffdf8]/95 text-[#b91c1c] shadow-sm transition hover:bg-white"
                  >
                    <X size={16} />
                  </button>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#d8ccb0] bg-[#f7f2e4]/60 py-10 text-center">
                  <ImagePlus size={24} className="mb-2 text-[#9a9282]" />
                  <p className="text-[13px] font-medium text-[#6f6a5f]">
                    Select a cover image for blog listings and previews.
                  </p>
                </div>
              )}
            </article>

            {/* 4. Publishing */}
            <article
              id="bq-blog-sec-publishing"
              className="bq-bento scroll-mt-[110px] p-6"
            >
              <div className="rounded-2xl border border-[#f5dfa0] bg-[#fef7dd]/80 p-5">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="block text-[10px] font-bold tracking-[0.14em] text-[#a16207]">
                      FINAL STEP
                    </span>
                    <h3 className="text-[16px] font-bold text-[#1e1d1a]">
                      Article visibility
                    </h3>
                  </div>
                  <StatusPill tone={form.isActive ? "mint" : "butter"}>
                    {form.isActive ? "Published" : "Draft"}
                  </StatusPill>
                </div>

                <div className="flex items-center justify-between gap-4 rounded-xl border border-white/85 bg-[#fffdf8]/90 px-4 py-3.5">
                  <div>
                    <strong className="block text-[13.5px] font-bold text-[#1e1d1a]">
                      Publish this blog
                    </strong>
                    <span className="text-[12px] text-[#6f6a5f]">
                      {form.isActive
                        ? "Readers can view this article on the public blog page."
                        : "Saved as draft and hidden from public visitors."}
                    </span>
                  </div>
                  <ToggleSwitch
                    checked={form.isActive}
                    onChange={(next) =>
                      setForm((current) => ({ ...current, isActive: next }))
                    }
                    label="Publish this blog"
                  />
                </div>
              </div>
            </article>
          </div>

          {/* Right Sticky Setup Navigator */}
          <aside className="flex flex-col gap-4 xl:sticky xl:top-[96px] xl:col-span-4 xl:max-h-[calc(100vh-190px)] xl:overflow-y-auto xl:pr-0.5">
            <div className="bq-bento p-4 sm:p-5">
              <div className="mb-3 flex items-start justify-between gap-2">
                <div>
                  <span className="block text-[10.5px] font-bold tracking-[0.12em] text-[#a16207]">
                    ARTICLE SETUP
                  </span>
                  <h2 className="mt-0.5 text-[18px] font-bold text-[#1e1d1a]">
                    Blog checklist
                  </h2>
                  <p className="mt-0.5 text-[12px] text-[#6f6a5f]">
                    Jump smoothly between article sections.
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
                    background:
                      "linear-gradient(90deg, #10b981 0%, #eab308 100%)",
                  }}
                />
              </div>

              <div className="flex flex-col gap-1.5">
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
            </div>
          </aside>
        </form>

        {/* Sticky bottom bar */}
        <div className="bq-glass-pill sticky bottom-3 z-20 flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3">
          <SecondaryButton
            onClick={() => {
              resetForm();
              setMode("list");
            }}
          >
            Back to blogs
          </SecondaryButton>

          <div className="flex items-center gap-3">
            <span className="hidden text-[12px] font-medium text-[#6f6a5f] sm:inline">
              The public URL slug is generated automatically from the title.
            </span>
            <PrimaryButton
              type="submit"
              form="bq-blog-editor-form"
              disabled={saving || uploading}
            >
              {saving ? (
                <Loader variant="button" label="Saving…" />
              ) : (
                <>
                  <Check size={16} />
                  {editingId ? "Save changes" : "Create blog"}
                </>
              )}
            </PrimaryButton>
          </div>
        </div>
      </section>
    );
  }

  // ===== LIST VIEW =====
  const columns = [
    {
      key: "title",
      label: "Article",
      widthClass: "flex-[2.2] min-w-[260px]",
      render: (row) => (
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-12 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/90 bg-white shadow-xs">
            {row.image ? (
              <img
                src={apiAssetUrl(row.image)}
                alt={row.title}
                loading="lazy"
                className="h-full w-full object-cover"
              />
            ) : (
              <BookOpen size={16} className="text-[#9a9282]" />
            )}
          </span>
          <div className="min-w-0 leading-tight">
            <button
              type="button"
              onClick={() => openEdit(row)}
              className="block max-w-full truncate border-0 bg-transparent p-0 text-left text-[13.5px] font-bold text-[#1e1d1a] transition hover:text-[#b45309]"
            >
              {row.title}
            </button>
            <span className="mt-0.5 block truncate text-[12px] text-[#7a7364]">
              /{row.slug}
              {row.tagline ? ` · ${row.tagline}` : ""}
            </span>
          </div>
        </div>
      ),
    },
    {
      key: "keywords",
      label: "Keywords",
      sortable: false,
      widthClass: "flex-[1.2] min-w-[160px]",
      render: (row) =>
        row.keywords?.length ? (
          <div className="flex flex-wrap items-center gap-1.5">
            {row.keywords.slice(0, 2).map((kw) => (
              <span
                key={kw}
                className="rounded-lg bg-white/80 px-2 py-0.5 text-[11px] font-semibold text-[#4f4b42]"
              >
                {kw}
              </span>
            ))}
            {row.keywords.length > 2 && (
              <span className="text-[11px] font-semibold text-[#7a7364]">
                +{row.keywords.length - 2}
              </span>
            )}
          </div>
        ) : (
          <span className="text-[12px] text-[#9a9282]">—</span>
        ),
    },
    {
      key: "isActive",
      label: "Status",
      widthClass: "w-[120px] shrink-0",
      sortValue: (row) => (row.isActive !== false ? 1 : 0),
      render: (row) => (
        <StatusPill tone={row.isActive !== false ? "mint" : "butter"}>
          {row.isActive !== false ? "Published" : "Draft"}
        </StatusPill>
      ),
    },
    {
      key: "updatedAt",
      label: "Updated",
      widthClass: "w-[120px] shrink-0",
      align: "right",
      sortValue: (row) => new Date(row.updatedAt || row.createdAt || 0).getTime(),
      render: (row) => (
        <span className="text-[12px] font-medium text-[#6f6a5f]">
          {new Date(row.updatedAt || row.createdAt).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
          })}
        </span>
      ),
    },
  ];

  const rowActions = [
    {
      label: "View live article",
      icon: Eye,
      onClick: (row) => {
        if (row.isActive !== false && row.slug) {
          window.open(`/blogs/${row.slug}`, "_blank", "noopener,noreferrer");
        } else {
          notifyError("Publish this blog first to preview it publicly.");
        }
      },
    },
    { label: "Edit article", icon: Pencil, onClick: openEdit },
    {
      label: "Delete article",
      icon: Trash2,
      tone: "danger",
      dividerBefore: true,
      onClick: deleteBlog,
    },
  ];

  return (
    <section className="flex flex-col gap-5">
      <PageHeader
        breadcrumbs={["Workspace", "Blogs"]}
        title="Blogs"
        actions={
          <>
            <SecondaryButton onClick={refresh} disabled={refreshing || loading}>
              <RefreshCw
                size={15}
                className={refreshing ? "animate-spin" : ""}
              />
              {refreshing ? "Refreshing" : "Refresh"}
            </SecondaryButton>
            <PrimaryButton onClick={openCreate}>
              <Plus size={16} /> Add blog
            </PrimaryButton>
          </>
        }
      />

      {/* 4 Summary Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryStatCard
          icon={BookOpen}
          label="Total articles"
          value={stats.total}
          meta="Content library"
          tone="mint"
        />
        <SummaryStatCard
          icon={CheckCircle2}
          label="Published"
          value={stats.published}
          meta="Live on blog page"
          tone="emerald"
        />
        <SummaryStatCard
          icon={FileText}
          label="Drafts"
          value={stats.drafts}
          meta="Hidden from public"
          tone="butter"
        />
        <SummaryStatCard
          icon={ImageIcon}
          label="With cover image"
          value={stats.withCover}
          meta="Optimized media"
          tone="sky"
        />
      </div>

      {/* Filter Toolbar */}
      <FilterToolbar
        right={
          <div className="flex h-10 w-full min-w-[220px] items-center gap-2 rounded-[13px] border border-[#e3dac6] bg-[#fffdf8] px-3 focus-within:border-[#eab308] md:w-[290px]">
            <Search size={15} className="shrink-0 text-[#7d7668]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title, keyword, slug…"
              className="w-full border-0 bg-transparent text-[13px] font-medium text-[#1e1d1a] placeholder-[#9c9485] outline-none"
            />
          </div>
        }
      >
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by blog status"
          className="h-10 rounded-[13px] border border-[#e3dac6] bg-[#fffdf8] px-3.5 text-[13px] font-semibold text-[#1e1d1a] outline-none focus:border-[#eab308]"
        >
          <option value="all">All statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>
      </FilterToolbar>

      {/* Reusable DataTable */}
      {loading ? (
        <div className="bq-bento py-10">
          <Loader variant="compact" label="Loading blogs" />
        </div>
      ) : (
        <DataTable
          eyebrow="CONTENT LIBRARY"
          title="Articles"
          columns={columns}
          rows={filteredBlogs}
          rowActions={rowActions}
          initialPageSize={8}
          itemLabel="articles"
          emptyState={
            <div className="flex flex-col items-center gap-2">
              <BookOpen size={26} className="text-[#9a9282]" />
              <p className="text-[13.5px] font-medium text-[#6f6a5f]">
                {blogs.length
                  ? "No matching articles for the selected filters."
                  : "No blogs yet. Create your first article to get started."}
              </p>
              {!blogs.length && (
                <PrimaryButton className="mt-2" onClick={openCreate}>
                  <Plus size={15} /> Add blog
                </PrimaryButton>
              )}
            </div>
          }
        />
      )}
    </section>
  );
}
