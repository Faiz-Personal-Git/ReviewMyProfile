import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  BookOpen,
  Check,
  Download,
  Eye,
  FileText,
  Image as ImageIcon,
  ImagePlus,
  Plus,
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
  notifyInfo,
  notifySuccess,
} from "../../../common/notifications.js";
import Loader from "../../../components/common/Loader.jsx";
import { richTextToPlainText } from "../../../components/common/RichTextContent.jsx";
import { useAuth } from "../../../auth/AuthContext.jsx";
import {
  PageHeader,
  PrimaryButton,
  SecondaryButton,
  StatusPill,
  ToggleSwitch,
} from "../../../components/dashboard-shell/index.js";

const emptyBlog = {
  title: "",
  tagline: "",
  description: "",
  keywords: "",
  image: "",
  category: "",
  publishDate: "",
  isActive: true,
  isArchived: false,
};

const emptyCategory = {
  name: "",
  slug: "",
  description: "",
  status: "active",
};

const RichTextEditor = lazy(() =>
  import("../../../components/common/RichTextEditor.jsx")
);

const inputClass =
  "w-full rounded-[12px] border border-[#e3dac6] bg-[#fffdf8] px-3.5 py-2.5 text-[13.5px] font-medium text-[#1e1d1a] placeholder-[#9c9485] outline-none transition focus:border-[#eab308] focus:bg-white focus:ring-2 focus:ring-[#fde68a]/40";

const labelClass =
  "flex flex-col gap-1.5 text-[12.5px] font-semibold text-[#3c382f]";

function slugify(value) {
  return String(value || "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100);
}

function formatDateIso(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toISOString().slice(0, 10);
}

function toDateInputValue(value) {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 10);
}

function csvCell(val) {
  const s = String(val ?? "").replace(/"/g, '""');
  return `"${s}"`;
}

export default function BlogsManagement() {
  const { session } = useAuth();
  const [blogs, setBlogs] = useState([]);
  const [categories, setCategories] = useState([]);
  const [mode, setMode] = useState("list"); // "list" | "editor"
  const [form, setForm] = useState(emptyBlog);
  const [editingId, setEditingId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Category form & filters
  const [catForm, setCatForm] = useState(emptyCategory);
  const [catSlugTouched, setCatSlugTouched] = useState(false);
  const [editingCatId, setEditingCatId] = useState("");
  const [savingCat, setSavingCat] = useState(false);
  const [catSearch, setCatSearch] = useState("");
  const [showArchivedCats, setShowArchivedCats] = useState(false);

  // Blog table filters, sort, selection & pagination
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [showArchivedPosts, setShowArchivedPosts] = useState(false);
  const [sortConfig, setSortConfig] = useState({ key: "publishDate", dir: "desc" });
  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);

  // Scroll-spy for editor
  const [activeSection, setActiveSection] = useState("details");
  const manualScrollLockRef = useRef(0);

  const fetchAll = useCallback(async () => {
    const [blogsRes, catsRes] = await Promise.all([
      apiRequest("/admin/blogs", { token: session.accessToken }),
      apiRequest("/admin/blogs/categories", { token: session.accessToken }),
    ]);
    return {
      blogs: blogsRes.data || [],
      categories: catsRes.data || [],
    };
  }, [session.accessToken]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await fetchAll();
        if (!cancelled) {
          setBlogs(data.blogs);
          setCategories(data.categories);
        }
      } catch (error) {
        if (!cancelled && !error.notificationShown) {
          notifyError(error.message || "Blog data could not be loaded.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [fetchAll]);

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

  const reloadAll = useCallback(async () => {
    const data = await fetchAll();
    setBlogs(data.blogs);
    setCategories(data.categories);
  }, [fetchAll]);

  const activeCategories = useMemo(
    () => categories.filter((c) => c.status !== "archived"),
    [categories]
  );

  // KPI metrics (excluding archived posts for clean overview)
  const stats = useMemo(() => {
    const livePool = blogs.filter((b) => !b.isArchived);
    const total = livePool.length;
    const published = livePool.filter((b) => b.isActive !== false).length;
    const drafts = total - published;
    return { total, published, drafts };
  }, [blogs]);

  // Filtered categories
  const filteredCategories = useMemo(() => {
    const q = catSearch.trim().toLowerCase();
    return categories.filter((cat) => {
      if (!showArchivedCats && cat.status === "archived") return false;
      if (showArchivedCats && cat.status !== "archived") return false;
      if (!q) return true;
      return `${cat.name || ""} ${cat.slug || ""} ${cat.description || ""}`
        .toLowerCase()
        .includes(q);
    });
  }, [categories, catSearch, showArchivedCats]);

  // Filtered + sorted blogs
  const filteredBlogs = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = blogs.filter((b) => {
      if (!showArchivedPosts && b.isArchived) return false;
      if (showArchivedPosts && !b.isArchived) return false;
      if (statusFilter === "published" && b.isActive === false) return false;
      if (statusFilter === "draft" && b.isActive !== false) return false;
      if (categoryFilter !== "all") {
        const blogCatId = b.category?._id || b.category || "";
        if (categoryFilter === "uncategorized") {
          if (blogCatId) return false;
        } else if (String(blogCatId) !== categoryFilter) {
          return false;
        }
      }
      if (!q) return true;
      return `${b.title || ""} ${b.tagline || ""} ${b.slug || ""} ${b.category?.name || ""} ${(b.keywords || []).join(" ")}`
        .toLowerCase()
        .includes(q);
    });

    const sorted = [...list].sort((a, b) => {
      let va;
      let vb;
      if (sortConfig.key === "title") {
        va = a.title || "";
        vb = b.title || "";
      } else if (sortConfig.key === "image") {
        va = a.image ? 1 : 0;
        vb = b.image ? 1 : 0;
      } else if (sortConfig.key === "category") {
        va = a.category?.name || "";
        vb = b.category?.name || "";
      } else if (sortConfig.key === "status") {
        va = a.isArchived ? 0 : a.isActive !== false ? 2 : 1;
        vb = b.isArchived ? 0 : b.isActive !== false ? 2 : 1;
      } else {
        va = new Date(a.publishDate || (a.isActive !== false ? a.createdAt : 0) || 0).getTime();
        vb = new Date(b.publishDate || (b.isActive !== false ? b.createdAt : 0) || 0).getTime();
      }
      if (typeof va === "number" && typeof vb === "number") {
        return sortConfig.dir === "asc" ? va - vb : vb - va;
      }
      const cmp = String(va).localeCompare(String(vb), undefined, { sensitivity: "base" });
      return sortConfig.dir === "asc" ? cmp : -cmp;
    });
    return sorted;
  }, [blogs, search, statusFilter, categoryFilter, showArchivedPosts, sortConfig]);

  const totalPages = Math.max(1, Math.ceil(filteredBlogs.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const pageRows = filteredBlogs.slice(startIndex, startIndex + pageSize);
  const allPageSelected =
    pageRows.length > 0 && pageRows.every((r) => selectedIds.has(r._id));

  const toggleSort = (key) => {
    setSortConfig((curr) =>
      curr.key === key
        ? { key, dir: curr.dir === "asc" ? "desc" : "asc" }
        : { key, dir: "asc" }
    );
  };

  const renderSortIcon = (key) => {
    if (sortConfig.key !== key) return <ArrowUpDown size={12} className="text-[#a59c8b]" />;
    return sortConfig.dir === "asc" ? (
      <ArrowUp size={12} className="text-[#1e1d1a]" />
    ) : (
      <ArrowDown size={12} className="text-[#1e1d1a]" />
    );
  };

  // ===== Category CRUD =====
  const resetCatForm = () => {
    setCatForm(emptyCategory);
    setEditingCatId("");
    setCatSlugTouched(false);
  };

  const startEditCategory = (cat) => {
    setEditingCatId(cat._id);
    setCatForm({
      name: cat.name || "",
      slug: cat.slug || "",
      description: cat.description || "",
      status: cat.status || "active",
    });
    setCatSlugTouched(true);
  };

  const submitCategory = async (event) => {
    event.preventDefault();
    if (!catForm.name.trim()) {
      notifyError("Enter a category name.");
      return;
    }
    const finalSlug = slugify(catForm.slug || catForm.name);
    if (!finalSlug) {
      notifyError("Enter a valid URL slug.");
      return;
    }
    setSavingCat(true);
    try {
      await apiRequest(
        editingCatId
          ? `/admin/blogs/categories/${editingCatId}`
          : "/admin/blogs/categories",
        {
          method: editingCatId ? "PATCH" : "POST",
          token: session.accessToken,
          body: {
            name: catForm.name.trim(),
            slug: finalSlug,
            description: catForm.description.trim(),
            status: catForm.status,
          },
        }
      );
      notifySuccess(editingCatId ? "Category updated." : "Category added.");
      resetCatForm();
      await reloadAll();
    } catch (error) {
      if (!error.notificationShown) {
        notifyError(error.message || "Could not save category.");
      }
    } finally {
      setSavingCat(false);
    }
  };

  const toggleArchiveCategory = async (cat) => {
    const nextStatus = cat.status === "archived" ? "active" : "archived";
    try {
      await apiRequest(`/admin/blogs/categories/${cat._id}`, {
        method: "PATCH",
        token: session.accessToken,
        body: { status: nextStatus },
      });
      notifySuccess(
        nextStatus === "archived" ? `"${cat.name}" archived.` : `"${cat.name}" restored.`
      );
      if (editingCatId === cat._id) resetCatForm();
      await reloadAll();
    } catch (error) {
      if (!error.notificationShown) {
        notifyError(error.message || "Could not update category status.");
      }
    }
  };

  const deleteCategory = async (cat) => {
    const confirmed = await confirmAction({
      heading: "Delete category",
      title: `Delete ${cat.name}?`,
      message: `Posts using “${cat.name}” will become uncategorized.`,
      confirmLabel: "Delete category",
      cancelLabel: "Keep category",
      tone: "danger",
    });
    if (!confirmed) return;
    try {
      await apiRequest(`/admin/blogs/categories/${cat._id}`, {
        method: "DELETE",
        token: session.accessToken,
      });
      if (editingCatId === cat._id) resetCatForm();
      notifySuccess("Category deleted.");
      await reloadAll();
    } catch (error) {
      if (!error.notificationShown) {
        notifyError(error.message || "Could not delete category.");
      }
    }
  };

  // ===== Blog CRUD =====
  const setField = (event) => {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const resetForm = () => {
    setForm({
      ...emptyBlog,
      category: activeCategories[0]?._id || "",
      publishDate: new Date().toISOString().slice(0, 10),
    });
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
      category: blog.category?._id || blog.category || "",
      publishDate: toDateInputValue(blog.publishDate || (blog.isActive !== false ? blog.createdAt : "")),
      isActive: blog.isActive !== false,
      isArchived: Boolean(blog.isArchived),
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
      notifySuccess("Featured image uploaded.");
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
      title: form.title.trim(),
      tagline: form.tagline.trim(),
      description: form.description,
      image: form.image,
      category: form.category || null,
      publishDate: form.publishDate || null,
      isActive: Boolean(form.isActive),
      isArchived: Boolean(form.isArchived),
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
      notifySuccess(editingId ? "Blog post updated." : "Blog post created.");
      resetForm();
      setMode("list");
      await reloadAll();
    } catch (error) {
      if (!error.notificationShown) {
        notifyError(error.message || "Blog post could not be saved.");
      }
    } finally {
      setSaving(false);
    }
  };

  const toggleArchiveBlog = async (blog) => {
    const nextArchived = !blog.isArchived;
    try {
      await apiRequest(`/admin/blogs/${blog._id}`, {
        method: "PATCH",
        token: session.accessToken,
        body: { isArchived: nextArchived },
      });
      notifySuccess(nextArchived ? "Blog post archived." : "Blog post restored.");
      await reloadAll();
    } catch (error) {
      if (!error.notificationShown) {
        notifyError(error.message || "Could not update post status.");
      }
    }
  };

  const deleteBlog = async (blog) => {
    const confirmed = await confirmAction({
      heading: "Delete blog post",
      title: `Delete ${blog.title}?`,
      message: `“${blog.title}” will be permanently removed from the public blog page.`,
      confirmLabel: "Delete post",
      cancelLabel: "Keep post",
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
      notifySuccess("Blog post deleted.");
      await reloadAll();
    } catch (error) {
      if (!error.notificationShown) {
        notifyError(error.message || "Blog post could not be deleted.");
      }
    }
  };

  const exportCsv = () => {
    if (!filteredBlogs.length) {
      notifyInfo("No blog posts to export.");
      return;
    }
    const header = ["Title", "Slug", "Category", "Publish date", "Status", "Keywords"];
    const rows = filteredBlogs.map((b) => [
      csvCell(b.title),
      csvCell(b.slug),
      csvCell(b.category?.name || ""),
      csvCell(b.isActive !== false ? formatDateIso(b.publishDate || b.createdAt) : ""),
      csvCell(b.isArchived ? "Archived" : b.isActive !== false ? "Published" : "Draft"),
      csvCell((b.keywords || []).join(", ")),
    ]);
    const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `blinq-blog-posts-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    notifySuccess(`Exported ${filteredBlogs.length} blog posts.`);
  };

  // ===== EDITOR MODE =====
  if (mode === "editor") {
    const hasContent = Boolean(richTextToPlainText(form.description));
    const setupSteps = [
      {
        id: "details",
        num: 1,
        label: "Article details",
        sub: "Title, category & SEO keywords",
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
        sub: "Publish date & visibility",
        done: true,
        badge: form.isArchived ? "Archived" : form.isActive ? "Published" : "Draft",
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

    const editingPost = editingId ? blogs.find((b) => b._id === editingId) : null;

    return (
      <section className="flex flex-col gap-5">
        <PageHeader
          backLabel="Back to blog posts"
          onBack={() => {
            resetForm();
            setMode("list");
          }}
          title={editingId ? "Edit blog post" : "New blog post"}
          actions={
            <>
              {editingPost?.isActive !== false && editingPost?.slug && (
                <SecondaryButton
                  onClick={() => {
                    const catSlug = String(editingPost.category?.slug || "blogs").toLowerCase();
                    const base = ["blogs", "journal", "guides"].includes(catSlug)
                      ? `/${catSlug}`
                      : "/blogs";
                    window.open(`${base}/${editingPost.slug}`, "_blank", "noopener,noreferrer");
                  }}
                >
                  <Eye size={15} /> Preview
                </SecondaryButton>
              )}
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
                    {editingId ? "Save changes" : "Create post"}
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
                    Title, category, short tagline, and SEO keywords. URL slug generates automatically.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <label className={`${labelClass} md:col-span-2`}>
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
                  Category
                  <select
                    name="category"
                    value={form.category}
                    onChange={setField}
                    className={inputClass}
                  >
                    <option value="">Uncategorized</option>
                    {categories.map((cat) => (
                      <option key={cat._id} value={cat._id}>
                        {cat.name}
                        {cat.status === "archived" ? " (Archived)" : ""}
                      </option>
                    ))}
                  </select>
                </label>

                <label className={labelClass}>
                  Publish date
                  <input
                    type="date"
                    name="publishDate"
                    value={form.publishDate}
                    onChange={setField}
                    className={inputClass}
                  />
                </label>

                <label className={`${labelClass} md:col-span-2`}>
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

                <label className={`${labelClass} md:col-span-2`}>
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
                    placeholder="NFC, digital business card, guides, journal"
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
                    <Loader variant="compact" label="Loading rich text editor" />
                  </div>
                }
              >
                <RichTextEditor
                  name="blog-description"
                  label=""
                  statusText="Changes save with the blog post"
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

                <label className="inline-flex cursor-pointer items-center gap-2 rounded-[12px] border border-[#e3dac6] bg-[#fffdf8] px-4 py-2 text-[13px] font-semibold text-[#1e1d1a] transition hover:bg-white">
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
                    onClick={() => setForm((current) => ({ ...current, image: "" }))}
                    className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-xl border border-white/80 bg-[#fffdf8]/95 text-[#b91c1c] shadow-sm transition hover:bg-white"
                  >
                    <X size={16} />
                  </button>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#d8ccb0] bg-[#f7f2e4]/60 py-10 text-center">
                  <ImagePlus size={24} className="mb-2 text-[#9a9282]" />
                  <p className="text-[13px] font-medium text-[#6f6a5f]">
                    Select a featured image for blog listings and homepage cards.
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
                  <StatusPill
                    tone={
                      form.isArchived
                        ? "neutral"
                        : form.isActive
                          ? "mint"
                          : "butter"
                    }
                  >
                    {form.isArchived
                      ? "Archived"
                      : form.isActive
                        ? "Published"
                        : "Draft"}
                  </StatusPill>
                </div>

                <div className="flex flex-col gap-2.5">
                  <div className="flex items-center justify-between gap-4 rounded-xl border border-white/85 bg-[#fffdf8]/90 px-4 py-3.5">
                    <div>
                      <strong className="block text-[13.5px] font-bold text-[#1e1d1a]">
                        Publish this post
                      </strong>
                      <span className="text-[12px] text-[#6f6a5f]">
                        {form.isActive
                          ? "Readers can view this article publicly."
                          : "Saved as draft and hidden from visitors."}
                      </span>
                    </div>
                    <ToggleSwitch
                      checked={form.isActive}
                      onChange={(next) =>
                        setForm((current) => ({ ...current, isActive: next }))
                      }
                      label="Publish this post"
                    />
                  </div>

                  <div className="flex items-center justify-between gap-4 rounded-xl border border-white/85 bg-[#fffdf8]/90 px-4 py-3.5">
                    <div>
                      <strong className="block text-[13.5px] font-bold text-[#1e1d1a]">
                        Archive this post
                      </strong>
                      <span className="text-[12px] text-[#6f6a5f]">
                        Hide from active lists and public pages without deleting.
                      </span>
                    </div>
                    <ToggleSwitch
                      checked={form.isArchived}
                      onChange={(next) =>
                        setForm((current) => ({ ...current, isArchived: next }))
                      }
                      label="Archive this post"
                    />
                  </div>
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
                    background: "linear-gradient(90deg, #10b981 0%, #eab308 100%)",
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
                      <StatusPill tone={step.done ? "mint" : "neutral"} dot={false}>
                        {step.badge}
                      </StatusPill>
                    </button>
                  );
                })}
              </div>

              {editingPost && (
                <div className="mt-4 border-t border-[#ece4d2] pt-3">
                  <button
                    type="button"
                    onClick={() => deleteBlog(editingPost)}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#f3c5c5] bg-[#fdf0f0] px-3 py-2 text-[12.5px] font-semibold text-[#b91c1c] transition hover:bg-[#fbe1e1]"
                  >
                    <Trash2 size={14} /> Delete post
                  </button>
                </div>
              )}
            </div>
          </aside>
        </form>
      </section>
    );
  }

  // ===== LIST VIEW (Matches user reference screenshots exactly) =====
  return (
    <section className="flex flex-col gap-5">
      <PageHeader
        breadcrumbs={["Workspace", "Blog posts"]}
        title="Blog posts."
        actions={
          <>
            <SecondaryButton onClick={exportCsv} disabled={loading}>
              <Download size={15} /> Export
            </SecondaryButton>
            <PrimaryButton onClick={openCreate}>
              <Plus size={16} /> Add blog post
            </PrimaryButton>
          </>
        }
      />

      {/* 3 KPI Summary Cards */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <article className="bq-bento flex flex-col justify-between px-4 py-3.5">
          <span className="text-[12px] font-medium text-[#6f6a5f]">
            Total records
          </span>
          <strong className="mt-1 text-[24px] font-extrabold leading-none tracking-tight text-[#1e1d1a] tabular-nums">
            {stats.total}
          </strong>
          <span className="mt-1 text-[11.5px] text-[#7a7364]">Blog posts</span>
        </article>

        <article className="bq-bento flex flex-col justify-between px-4 py-3.5">
          <span className="text-[12px] font-medium text-[#6f6a5f]">
            Needs attention
          </span>
          <strong className="mt-1 text-[24px] font-extrabold leading-none tracking-tight text-[#1e1d1a] tabular-nums">
            {stats.drafts}
          </strong>
          <span className="mt-1 text-[11.5px] text-[#7a7364]">
            Review when you&apos;re ready
          </span>
        </article>

        <article className="bq-bento flex flex-col justify-between px-4 py-3.5">
          <span className="text-[12px] font-medium text-[#6f6a5f]">
            Active / complete
          </span>
          <strong className="mt-1 text-[24px] font-extrabold leading-none tracking-tight text-[#1e1d1a] tabular-nums">
            {stats.published}
          </strong>
          <span className="mt-1 text-[11.5px] text-[#7a7364]">
            Current records
          </span>
        </article>
      </div>

      {/* Blog Categories Management Card */}
      <section className="bq-bento p-6">
        <div className="mb-5">
          <span className="block text-[10.5px] font-bold tracking-[0.14em] text-[#a16207]">
            SET UP CATEGORIES FIRST
          </span>
          <h2 className="mt-1 text-[18px] font-bold text-[#1e1d1a]">
            Blog categories
          </h2>
          <p className="mt-0.5 text-[13px] text-[#6f6a5f]">
            Organize articles into reusable categories like Journal, Guides, and Blogs.
          </p>
        </div>

        <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-12">
          {/* Left: Add / Edit Category Form */}
          <form
            onSubmit={submitCategory}
            className="flex flex-col gap-3.5 rounded-2xl border border-[#ece4d2] bg-[#f8f4e8]/75 p-5 xl:col-span-4"
          >
            <div>
              <span className="block text-[10px] font-bold tracking-[0.14em] text-[#a16207]">
                {editingCatId ? "EDIT CATEGORY" : "NEW CATEGORY"}
              </span>
              <h3 className="mt-0.5 text-[15.5px] font-bold text-[#1e1d1a]">
                {editingCatId ? "Edit category" : "Add category"}
              </h3>
            </div>

            <label className={labelClass}>
              <span>
                Name <span className="text-[#b45309]">*</span>
              </span>
              <input
                type="text"
                required
                maxLength={100}
                value={catForm.name}
                onChange={(e) => {
                  const name = e.target.value;
                  setCatForm((curr) => ({
                    ...curr,
                    name,
                    slug: catSlugTouched ? curr.slug : slugify(name),
                  }));
                }}
                placeholder="e.g. Guides"
                className={inputClass}
              />
            </label>

            <label className={labelClass}>
              <span>
                URL slug <span className="text-[#b45309]">*</span>
              </span>
              <input
                type="text"
                required
                maxLength={100}
                value={catForm.slug}
                onChange={(e) => {
                  setCatSlugTouched(true);
                  setCatForm((curr) => ({ ...curr, slug: slugify(e.target.value) }));
                }}
                placeholder="e.g. guides"
                className={inputClass}
              />
            </label>

            <label className={labelClass}>
              Description
              <textarea
                rows={3}
                maxLength={300}
                value={catForm.description}
                onChange={(e) =>
                  setCatForm((curr) => ({ ...curr, description: e.target.value }))
                }
                placeholder="Short summary for this category"
                className={`${inputClass} resize-y`}
              />
            </label>

            <label className={labelClass}>
              <span>
                Status <span className="text-[#b45309]">*</span>
              </span>
              <select
                value={catForm.status}
                onChange={(e) =>
                  setCatForm((curr) => ({ ...curr, status: e.target.value }))
                }
                className={inputClass}
              >
                <option value="active">Active</option>
                <option value="archived">Archived</option>
              </select>
            </label>

            <div className="mt-1 flex items-center justify-end gap-2">
              {editingCatId && (
                <SecondaryButton onClick={resetCatForm} disabled={savingCat}>
                  Cancel
                </SecondaryButton>
              )}
              <PrimaryButton type="submit" disabled={savingCat}>
                {savingCat ? (
                  <Loader variant="button" label="Saving…" />
                ) : editingCatId ? (
                  "Save category"
                ) : (
                  "Add category"
                )}
              </PrimaryButton>
            </div>
          </form>

          {/* Right: Categories List */}
          <div className="overflow-hidden rounded-2xl border border-[#ece4d2] bg-[#fffdf8]/90 xl:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#ece4d2] px-4 py-3">
              <div className="flex h-9 min-w-[200px] flex-1 items-center gap-2 rounded-xl border border-transparent bg-transparent px-1 focus-within:border-[#e3dac6] focus-within:bg-white">
                <Search size={15} className="shrink-0 text-[#7d7668]" />
                <input
                  type="search"
                  value={catSearch}
                  onChange={(e) => setCatSearch(e.target.value)}
                  placeholder="Search categories..."
                  className="w-full border-0 bg-transparent text-[13px] font-medium text-[#1e1d1a] placeholder-[#9c9485] outline-none"
                />
              </div>

              <label className="inline-flex cursor-pointer items-center gap-2 text-[12.5px] font-semibold text-[#3c382f]">
                <input
                  type="checkbox"
                  checked={showArchivedCats}
                  onChange={(e) => setShowArchivedCats(e.target.checked)}
                  className="h-4 w-4 rounded border-[#cfc5b0] accent-[#eab308]"
                />
                Archived
              </label>
            </div>

            {loading ? (
              <div className="py-10">
                <Loader variant="compact" label="Loading categories" />
              </div>
            ) : filteredCategories.length ? (
              <div className="divide-y divide-[#ece4d2]">
                {filteredCategories.map((cat) => (
                  <div
                    key={cat._id}
                    className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 transition hover:bg-[#faf5e7]/65"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline gap-2">
                        <strong className="text-[14px] font-bold text-[#1e1d1a]">
                          {cat.name}
                        </strong>
                        <span className="text-[12.5px] font-medium text-[#7a7364]">
                          /{cat.slug}
                        </span>
                      </div>
                      {cat.description && (
                        <p className="mt-1 text-[12.5px] text-[#6f6a5f]">
                          {cat.description}
                        </p>
                      )}
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <span
                        className={`px-1.5 text-[12.5px] font-semibold ${
                          cat.status === "archived"
                            ? "text-[#7a7364]"
                            : "text-[#8a6a12]"
                        }`}
                      >
                        {cat.status === "archived" ? "Archived" : "Active"}
                      </span>
                      <button
                        type="button"
                        onClick={() => startEditCategory(cat)}
                        className="rounded-[10px] border border-[#e3dac6] bg-white px-3 py-1.5 text-[12.5px] font-semibold text-[#1e1d1a] transition hover:border-[#d1c5aa] hover:bg-[#faf5e7]"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleArchiveCategory(cat)}
                        className="rounded-[10px] border border-[#e3dac6] bg-white px-3 py-1.5 text-[12.5px] font-semibold text-[#1e1d1a] transition hover:border-[#d1c5aa] hover:bg-[#faf5e7]"
                      >
                        {cat.status === "archived" ? "Restore" : "Archive"}
                      </button>
                      {cat.status === "archived" && (
                        <button
                          type="button"
                          onClick={() => deleteCategory(cat)}
                          aria-label={`Delete ${cat.name}`}
                          className="rounded-[10px] border border-[#f3c5c5] bg-[#fdf0f0] p-1.5 text-[#b91c1c] transition hover:bg-[#fbe1e1]"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="px-5 py-10 text-center text-[13px] font-medium text-[#7a7364]">
                {showArchivedCats
                  ? "No archived categories."
                  : "No active categories yet. Add Journal, Guides, or Blogs on the left."}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Blog Posts Table Card */}
      <section className="bq-bento overflow-hidden">
        {/* Table Filter Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#ece4d2] px-5 py-3.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex h-10 w-full min-w-[210px] items-center gap-2 rounded-[12px] border border-[#e3dac6] bg-[#fffdf8] px-3 focus-within:border-[#eab308] sm:w-[270px]">
              <Search size={15} className="shrink-0 text-[#7d7668]" />
              <input
                type="search"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search blog posts..."
                className="w-full border-0 bg-transparent text-[13px] font-medium text-[#1e1d1a] placeholder-[#9c9485] outline-none"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by status"
              className="h-10 rounded-[12px] border border-[#e3dac6] bg-[#fffdf8] px-3 text-[13px] font-semibold text-[#1e1d1a] outline-none focus:border-[#eab308]"
            >
              <option value="all">All statuses</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>

            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by category"
              className="h-10 rounded-[12px] border border-[#e3dac6] bg-[#fffdf8] px-3 text-[13px] font-semibold text-[#1e1d1a] outline-none focus:border-[#eab308]"
            >
              <option value="all">All categories</option>
              <option value="uncategorized">Uncategorized</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 text-[12.5px] font-semibold text-[#3c382f]">
            <input
              type="checkbox"
              checked={showArchivedPosts}
              onChange={(e) => {
                setShowArchivedPosts(e.target.checked);
                setPage(1);
              }}
              className="h-4 w-4 rounded border-[#cfc5b0] accent-[#eab308]"
            />
            Archived
          </label>
        </div>

        {/* Table Content */}
        {loading ? (
          <div className="py-12">
            <Loader variant="compact" label="Loading blog posts" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] border-separate border-spacing-y-1.5 px-3.5 py-1.5 text-left">
              <thead>
                <tr className="text-[12.5px] font-semibold text-[#6f6a5f]">
                  <th className="w-10 px-3 py-2">
                    <input
                      type="checkbox"
                      aria-label="Select all posts on page"
                      checked={allPageSelected}
                      onChange={() => {
                        setSelectedIds((prev) => {
                          const next = new Set(prev);
                          if (allPageSelected) {
                            pageRows.forEach((r) => next.delete(r._id));
                          } else {
                            pageRows.forEach((r) => next.add(r._id));
                          }
                          return next;
                        });
                      }}
                      className="h-4 w-4 rounded border-[#cfc5b0] accent-[#eab308]"
                    />
                  </th>
                  <th className="px-3 py-2">
                    <button
                      type="button"
                      onClick={() => toggleSort("title")}
                      className="inline-flex items-center gap-1 border-0 bg-transparent p-0 font-semibold text-inherit hover:text-[#1e1d1a]"
                    >
                      Name {renderSortIcon("title")}
                    </button>
                  </th>
                  <th className="w-[160px] px-3 py-2">
                    <button
                      type="button"
                      onClick={() => toggleSort("image")}
                      className="inline-flex items-center gap-1 border-0 bg-transparent p-0 font-semibold text-inherit hover:text-[#1e1d1a]"
                    >
                      Featured image {renderSortIcon("image")}
                    </button>
                  </th>
                  <th className="w-[160px] px-3 py-2">
                    <button
                      type="button"
                      onClick={() => toggleSort("category")}
                      className="inline-flex items-center gap-1 border-0 bg-transparent p-0 font-semibold text-inherit hover:text-[#1e1d1a]"
                    >
                      Category {renderSortIcon("category")}
                    </button>
                  </th>
                  <th className="w-[150px] px-3 py-2">
                    <button
                      type="button"
                      onClick={() => toggleSort("publishDate")}
                      className="inline-flex items-center gap-1 border-0 bg-transparent p-0 font-semibold text-inherit hover:text-[#1e1d1a]"
                    >
                      Publish date {renderSortIcon("publishDate")}
                    </button>
                  </th>
                  <th className="w-[130px] px-3 py-2">
                    <button
                      type="button"
                      onClick={() => toggleSort("status")}
                      className="inline-flex items-center gap-1 border-0 bg-transparent p-0 font-semibold text-inherit hover:text-[#1e1d1a]"
                    >
                      Status {renderSortIcon("status")}
                    </button>
                  </th>
                  <th className="w-[130px] px-3 py-2 text-right">Actions</th>
                </tr>
              </thead>

              <tbody>
                {pageRows.length ? (
                  pageRows.map((row) => {
                    const isPublished = !row.isArchived && row.isActive !== false;
                    const rowTone = row.isArchived
                      ? "bg-[#f3f0e8]/90 hover:bg-[#ebe6d9]"
                      : isPublished
                        ? "bg-[#eaf7f0]/95 hover:bg-[#ddf0e6]"
                        : "bg-[#eef4fb]/95 hover:bg-[#e1ecf8]";
                    return (
                      <tr key={row._id} className={`${rowTone} transition`}>
                        <td className="rounded-l-xl px-3 py-2">
                          <input
                            type="checkbox"
                            aria-label={`Select ${row.title}`}
                            checked={selectedIds.has(row._id)}
                            onChange={() => {
                              setSelectedIds((prev) => {
                                const next = new Set(prev);
                                if (next.has(row._id)) next.delete(row._id);
                                else next.add(row._id);
                                return next;
                              });
                            }}
                            className="h-4 w-4 rounded border-[#cfc5b0] accent-[#eab308]"
                          />
                        </td>
                        <td className="px-3 py-2">
                          <button
                            type="button"
                            onClick={() => openEdit(row)}
                            className="block max-w-[340px] truncate border-0 bg-transparent p-0 text-left text-[13px] font-bold text-[#1e1d1a] transition hover:text-[#b45309]"
                          >
                            {row.title}
                          </button>
                        </td>
                        <td className="px-3 py-2">
                          {row.image ? (
                            <img
                              src={apiAssetUrl(row.image)}
                              alt={row.title}
                              loading="lazy"
                              className="h-9 w-12 rounded-lg border border-white/90 object-cover shadow-xs"
                            />
                          ) : (
                            <span className="inline-flex h-8 w-11 items-center justify-center rounded-lg bg-[#ece4d2]/80 text-[12px] font-semibold text-[#7a7364]">
                              —
                            </span>
                          )}
                        </td>
                        <td className="px-3 py-2 text-[12.5px] font-medium text-[#3c382f]">
                          {row.category?.name || "—"}
                        </td>
                        <td className="px-3 py-2 text-[12.5px] font-medium text-[#3c382f] tabular-nums">
                          {isPublished
                            ? formatDateIso(row.publishDate || row.createdAt)
                            : row.publishDate
                              ? formatDateIso(row.publishDate)
                              : "—"}
                        </td>
                        <td className="px-3 py-2">
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11.5px] font-bold ${
                              row.isArchived
                                ? "bg-[#e7e2d5] text-[#5c564a]"
                                : isPublished
                                  ? "bg-[#c9efd9] text-[#066e46]"
                                  : "bg-[#fef0b8] text-[#8a5d00]"
                            }`}
                          >
                            {row.isArchived
                              ? "Archived"
                              : isPublished
                                ? "Published"
                                : "Draft"}
                          </span>
                        </td>
                        <td className="rounded-r-xl px-3 py-2 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEdit(row)}
                              className="rounded-[10px] border border-[#e3dac6] bg-white px-3 py-1.5 text-[12.5px] font-semibold text-[#1e1d1a] transition hover:border-[#d1c5aa] hover:bg-[#faf5e7]"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleArchiveBlog(row)}
                              title={row.isArchived ? "Restore post" : "Archive post"}
                              className="rounded-[10px] border border-[#e3dac6] bg-white px-2.5 py-1.5 text-[12px] font-semibold text-[#6f6a5f] transition hover:border-[#d1c5aa] hover:text-[#1e1d1a]"
                            >
                              {row.isArchived ? "Restore" : "Archive"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={7} className="px-4 py-12 text-center">
                      <div className="flex flex-col items-center gap-2">
                        <BookOpen size={24} className="text-[#9a9282]" />
                        <p className="text-[13.5px] font-medium text-[#6f6a5f]">
                          {showArchivedPosts
                            ? "No archived blog posts."
                            : blogs.length
                              ? "No matching blog posts for the selected filters."
                              : "No blog posts yet. Add your first Journal, Guide, or Blog post."}
                        </p>
                        {!blogs.length && !showArchivedPosts && (
                          <PrimaryButton className="mt-1" onClick={openCreate}>
                            <Plus size={15} /> Add blog post
                          </PrimaryButton>
                        )}
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Footer Pagination */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#ece4d2] px-5 py-3 text-[12.5px] font-medium text-[#6f6a5f]">
          <span className="tabular-nums">
            {filteredBlogs.length
              ? `${startIndex + 1}–${Math.min(startIndex + pageSize, filteredBlogs.length)} of ${filteredBlogs.length} records`
              : "0 records"}
          </span>

          <label className="inline-flex items-center gap-2">
            <span>Per page</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
              aria-label="Records per page"
              className="h-8 rounded-lg border border-[#e3dac6] bg-white px-2 text-[12.5px] font-semibold text-[#1e1d1a] outline-none focus:border-[#eab308]"
            >
              {[5, 8, 12, 20].map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </label>

          <div className="inline-flex items-center gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-[10px] border border-[#e3dac6] bg-white px-3 py-1.5 text-[12.5px] font-semibold text-[#1e1d1a] transition hover:bg-[#faf5e7] disabled:cursor-not-allowed disabled:opacity-45"
            >
              Previous
            </button>
            <span className="px-1.5 text-[12.5px] font-semibold text-[#3c382f] tabular-nums">
              {safePage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="rounded-[10px] border border-[#e3dac6] bg-white px-3 py-1.5 text-[12.5px] font-semibold text-[#1e1d1a] transition hover:bg-[#faf5e7] disabled:cursor-not-allowed disabled:opacity-45"
            >
              Next
            </button>
          </div>
        </div>
      </section>
    </section>
  );
}
