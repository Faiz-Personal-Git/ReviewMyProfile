import { useEffect, useState } from "react";
import { ArrowLeft, Clock3 } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiAssetUrl, apiRequest } from "../../api/client.js";
import Loader from "../../components/common/Loader.jsx";
import SEO from "../../components/common/SEO.jsx";
import RichTextContent from "../../components/common/RichTextContent.jsx";
import RouteErrorPage from "../../components/routing/RouteErrorPage.jsx";
import { getCategoryBasePath, getPostDetailPath } from "./Blogs.jsx";
import "./Blogs.css";

export default function BlogDetail({ categorySlug = "blogs" }) {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorStatus, setErrorStatus] = useState(404);

  useEffect(() => {
    let current = true;
    setLoading(true);
    setBlog(null);
    apiRequest(`/public/blogs/${encodeURIComponent(slug || "")}`)
      .then((response) => {
        if (!current) return;
        const post = response.data;
        const postCatSlug = String(post?.category?.slug || "blogs").toLowerCase();
        // Automatically redirect to the post's true category URL (e.g. /blogs/post -> /journal/post)
        if (
          post &&
          ["blogs", "journal", "guides"].includes(postCatSlug) &&
          postCatSlug !== String(categorySlug).toLowerCase()
        ) {
          navigate(getPostDetailPath(post), { replace: true });
          return;
        }
        setBlog(post);
      })
      .catch((error) => {
        if (current) {
          setBlog(false);
          setErrorStatus(error.status || 404);
        }
      })
      .finally(() => {
        if (current) setLoading(false);
      });
    return () => {
      current = false;
    };
  }, [slug, categorySlug, navigate]);

  if (loading) {
    return (
      <main className="blinq-blog-detail">
        <Loader variant="page" label="Loading story" />
      </main>
    );
  }
  if (!blog) {
    return (
      <RouteErrorPage
        code={errorStatus === 403 ? "403" : errorStatus >= 500 ? "500" : "404"}
      />
    );
  }

  const catName = blog.category?.name || "Blogs";
  const catSlug = blog.category?.slug || "blogs";
  const catPath = getCategoryBasePath(catSlug);
  const canonicalPath = getPostDetailPath(blog);
  const displayDate = blog.publishDate || blog.createdAt;

  return (
    <main className="blinq-blog-detail">
      <SEO
        title={blog.title}
        description={blog.tagline || blog.description.slice(0, 155)}
        path={canonicalPath}
        image={blog.image ? apiAssetUrl(blog.image) : undefined}
        type="article"
      />
      <nav className="blinq-blog-detail__crumb">
        <Link to={catPath}>
          <ArrowLeft size={15} /> {catName}
        </Link>
        <span>/</span>
        <span>{blog.title}</span>
      </nav>
      <article className="blinq-blog-article">
        <header className="blinq-blog-article__header">
          <span className="blinq-blogs__eyebrow">
            BLINQ {catName.toUpperCase()}
          </span>
          <h1>{blog.title}</h1>
          {blog.tagline && (
            <p className="blinq-blog-article__tagline">{blog.tagline}</p>
          )}
          <div className="blinq-blog-article__date">
            <Clock3 size={14} />{" "}
            {new Date(displayDate).toLocaleDateString(undefined, {
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </div>
        </header>
        {blog.image && (
          <div className="blinq-blog-article__cover">
            <img src={apiAssetUrl(blog.image)} alt={blog.title} />
          </div>
        )}
        <RichTextContent
          className="blinq-blog-article__content"
          html={blog.description}
        />
        {blog.keywords?.length > 0 && (
          <footer className="blinq-blog-article__keywords">
            <span>TOPICS</span>
            {blog.keywords.map((keyword) => (
              <span key={keyword}>{keyword}</span>
            ))}
          </footer>
        )}
        <div className="blinq-blog-article__back">
          <Link to={catPath}>
            <ArrowLeft size={15} /> Back to all {catName.toLowerCase()}
          </Link>
        </div>
      </article>
    </main>
  );
}
