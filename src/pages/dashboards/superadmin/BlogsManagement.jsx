import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import { BookOpen, Check, Eye, ImagePlus, Pencil, Plus, Trash2, UploadCloud, X } from "lucide-react";
import { Link } from "react-router-dom";
import { apiAssetUrl, apiRequest } from "../../../api/client.js";
import { confirmAction, notifyError, notifySuccess } from "../../../common/notifications.js";
import Loader from "../../../components/common/Loader.jsx";
import { richTextToPlainText } from "../../../components/common/RichTextContent.jsx";
import { useAuth } from "../../../auth/AuthContext.jsx";
import "./BlogsManagement.css";

const emptyBlog = { title: "", tagline: "", description: "", keywords: "", image: "", isActive: true };
const RichTextEditor = lazy(() => import("../../../components/common/RichTextEditor.jsx"));

export default function BlogsManagement() {
  const { session } = useAuth();
  const [blogs, setBlogs] = useState([]);
  const [form, setForm] = useState(emptyBlog);
  const [editingId, setEditingId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const loadBlogs = useCallback(async () => {
    setLoading(true);
    try {
      const response = await apiRequest("/admin/blogs", { token: session.accessToken });
      setBlogs(response.data || []);
    } catch (error) {
      if (!error.notificationShown) notifyError(error.message || "Blogs could not be loaded.");
    } finally { setLoading(false); }
  }, [session.accessToken]);

  useEffect(() => { loadBlogs(); }, [loadBlogs]);

  const setField = (event) => {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({ ...current, [name]: type === "checkbox" ? checked : value }));
  };

  const resetForm = () => { setForm(emptyBlog); setEditingId(""); };

  const editBlog = (blog) => {
    setEditingId(blog._id);
    setForm({ title: blog.title || "", tagline: blog.tagline || "", description: blog.description || "", keywords: (blog.keywords || []).join(", "), image: blog.image || "", isActive: blog.isActive !== false });
    document.getElementById("superadmin-blog-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const uploadImage = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { notifyError("Choose an image smaller than 5 MB."); return; }
    const body = new FormData();
    body.append("image", file);
    setUploading(true);
    try {
      const response = await apiRequest("/admin/blogs/images", { method: "POST", token: session.accessToken, body });
      setForm((current) => ({ ...current, image: response.data.image }));
      notifySuccess("Blog image uploaded.");
    } catch (error) {
      if (!error.notificationShown) notifyError(error.message || "Blog image could not be uploaded.");
    } finally { setUploading(false); }
  };

  const uploadDescriptionImage = async (file) => {
    const body = new FormData();
    body.append("image", file);
    const response = await apiRequest("/admin/blogs/images", { method: "POST", token: session.accessToken, body });
    return response.data.image;
  };

  const submitBlog = async (event) => {
    event.preventDefault();
    if (!richTextToPlainText(form.description)) {
      notifyError("Enter the blog description.");
      return;
    }
    setSaving(true);
    const body = { ...form, keywords: form.keywords.split(",").map((keyword) => keyword.trim()).filter(Boolean) };
    try {
      await apiRequest(editingId ? `/admin/blogs/${editingId}` : "/admin/blogs", {
        method: editingId ? "PATCH" : "POST", token: session.accessToken, body,
      });
      notifySuccess(editingId ? "Blog updated." : "Blog created.");
      resetForm();
      await loadBlogs();
    } catch (error) {
      if (!error.notificationShown) notifyError(error.message || "Blog could not be saved.");
    } finally { setSaving(false); }
  };

  const deleteBlog = async (blog) => {
    const confirmed = await confirmAction({
      title: "Delete this blog?",
      message: `“${blog.title}” will be permanently removed from the blog page.`,
      confirmLabel: "Delete blog",
      cancelLabel: "Keep blog",
      tone: "danger",
    });
    if (!confirmed) return;
    try {
      await apiRequest(`/admin/blogs/${blog._id}`, { method: "DELETE", token: session.accessToken });
      if (editingId === blog._id) resetForm();
      notifySuccess("Blog deleted.");
      await loadBlogs();
    } catch (error) {
      if (!error.notificationShown) notifyError(error.message || "Blog could not be deleted.");
    }
  };

  return (
    <section className="sa-blogs">
      <header className="sa-blogs__header">
        <div><span className="sa-blogs__eyebrow">CONTENT MANAGEMENT</span><h1>Blogs</h1><p>Create and manage articles shown on the public blog page.</p></div>
        <span className="sa-blogs__count"><BookOpen size={16} /> {blogs.length} {blogs.length === 1 ? "article" : "articles"}</span>
      </header>

      <form id="superadmin-blog-form" className="sa-blogs__form" onSubmit={submitBlog}>
        <div className="sa-blogs__form-heading"><div><span>{editingId ? "EDIT ARTICLE" : "NEW ARTICLE"}</span><h2>{editingId ? "Update blog" : "Create a blog"}</h2></div>{editingId && <button className="sa-blogs__cancel" type="button" onClick={resetForm}><X size={15} /> Cancel edit</button>}</div>
        <div className="sa-blogs__form-grid">
          <label className="sa-blogs__field sa-blogs__field--wide">Title<input name="title" value={form.title} onChange={setField} maxLength={180} required placeholder="A clear, useful title" /></label>
          <label className="sa-blogs__field sa-blogs__field--wide">Tagline<input name="tagline" value={form.tagline} onChange={setField} maxLength={240} placeholder="A short introduction for the article" /></label>
          <div className="sa-blogs__field sa-blogs__field--wide"><Suspense fallback={<Loader variant="inline" label="Loading rich text editor" />}><RichTextEditor name="blog-description" label="Description" value={form.description} onChange={(description) => setForm((current) => ({ ...current, description }))} onUploadImage={uploadDescriptionImage} height={360} /></Suspense></div>
          <label className="sa-blogs__field sa-blogs__field--wide">Keywords <small>Separate keywords with commas.</small><input name="keywords" value={form.keywords} onChange={setField} placeholder="NFC, digital business card, networking" /></label>
          <div className="sa-blogs__field sa-blogs__field--wide">
            <span className="sa-blogs__label">Featured image</span>
            <div className="sa-blogs__image-picker">
              {form.image ? <img src={apiAssetUrl(form.image)} alt="Blog cover preview" /> : <span className="sa-blogs__image-empty"><ImagePlus size={22} /> Select a cover image</span>}
              <label className="sa-blogs__upload"><UploadCloud size={16} />{uploading ? "Uploading…" : form.image ? "Change image" : "Upload image"}<input type="file" accept="image/jpeg,image/png,image/webp" disabled={uploading} onChange={uploadImage} /></label>
              {form.image && <button type="button" className="sa-blogs__remove-image" onClick={() => setForm((current) => ({ ...current, image: "" }))} aria-label="Remove blog image"><X size={16} /></button>}
            </div>
            <small className="sa-blogs__hint">JPG, PNG or WebP · up to 5 MB. Images are optimized and saved in the blog uploads folder.</small>
          </div>
          <label className="sa-blogs__visibility"><input type="checkbox" name="isActive" checked={form.isActive} onChange={setField} /><span><strong>Publish this blog</strong><small>Active blogs appear on the public blog page.</small></span><Check size={17} /></label>
        </div>
        <footer className="sa-blogs__form-actions"><span>The page URL is generated from the title.</span><button type="submit" disabled={saving || uploading}>{saving ? <Loader variant="button" label="Saving…" /> : editingId ? <Pencil size={16} /> : <Plus size={17} />}{!saving && (editingId ? "Save changes" : "Create blog")}</button></footer>
      </form>

      <section className="sa-blogs__library">
        <header className="sa-blogs__library-heading"><div><span>CONTENT LIBRARY</span><h2>All blogs</h2></div><span>{blogs.filter((blog) => blog.isActive).length} published</span></header>
        {loading ? <Loader variant="inline" label="Loading blogs" /> : blogs.length ? <div className="sa-blogs__grid">{blogs.map((blog) => <article className="sa-blog-card" key={blog._id}>
          <div className="sa-blog-card__image">{blog.image ? <img src={apiAssetUrl(blog.image)} alt="" loading="lazy" /> : <span><BookOpen size={25} /></span>}<em className={blog.isActive ? "is-live" : "is-draft"}>{blog.isActive ? "Published" : "Draft"}</em></div>
          <div className="sa-blog-card__body"><div className="sa-blog-card__meta"><span>{new Date(blog.updatedAt || blog.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}</span><span>/{blog.slug}</span></div><h3>{blog.title}</h3>{blog.tagline && <p className="sa-blog-card__tagline">{blog.tagline}</p>}<p className="sa-blog-card__description">{richTextToPlainText(blog.description)}</p>{blog.keywords?.length > 0 && <div className="sa-blog-card__keywords">{blog.keywords.slice(0, 3).map((keyword) => <span key={keyword}>{keyword}</span>)}</div>}
            <footer><div>{blog.isActive && <Link to={`/blogs/${blog.slug}`} target="_blank" rel="noreferrer"><Eye size={14} /> View</Link>}</div><button type="button" onClick={() => editBlog(blog)} aria-label={`Edit ${blog.title}`}><Pencil size={15} /></button><button type="button" className="is-delete" onClick={() => deleteBlog(blog)} aria-label={`Delete ${blog.title}`}><Trash2 size={15} /></button></footer>
          </div>
        </article>)}</div> : <div className="sa-blogs__empty"><BookOpen size={25} /><strong>No blogs yet</strong><span>Create your first article using the form above.</span></div>}
      </section>
    </section>
  );
}
