import { useEffect, useState } from "react";
import { ArrowRight, BookOpen, Clock3 } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { apiAssetUrl, apiRequest } from "../../api/client.js";
import Loader from "../../components/common/Loader.jsx";
import SEO from "../../components/common/SEO.jsx";
import { richTextToPlainText } from "../../components/common/RichTextContent.jsx";
import "./Blogs.css";

const KNOWN_CATEGORY_PATHS = {
  blogs: "/blogs",
  journal: "/journal",
  guides: "/guides",
};

const CATEGORY_COPY = {
  blogs: {
    eyebrow: "BLINQ BLOGS",
    title: "Ideas for better",
    em: "connections.",
    subtitle: "Articles, insights and best practices on smart cards and digital identity.",
    sectionEyebrow: "LATEST ARTICLES",
    sectionTitle: "Explore blogs",
  },
  journal: {
    eyebrow: "THE BLINQ JOURNAL",
    title: "Stories & updates from",
    em: "Blinq.",
    subtitle: "Stories, ideas and behind-the-scenes updates on building better connections.",
    sectionEyebrow: "LATEST JOURNAL ENTRIES",
    sectionTitle: "Explore the journal",
  },
  guides: {
    eyebrow: "BLINQ GUIDES",
    title: "Step-by-step",
    em: "product guides.",
    subtitle: "Helpful setup, networking and product guides to get the most from your cards.",
    sectionEyebrow: "LATEST GUIDES",
    sectionTitle: "Explore guides",
  },
};

export function getCategoryBasePath(slug) {
  const key = String(slug || "blogs").toLowerCase();
  return KNOWN_CATEGORY_PATHS[key] || `/blogs/category/${encodeURIComponent(key)}`;
}

export function getPostDetailPath(blog) {
  const catSlug = String(blog?.category?.slug || "blogs").toLowerCase();
  const base = KNOWN_CATEGORY_PATHS[catSlug] || "/blogs";
  return `${base}/${blog.slug}`;
}

function formatDate(value) {
  return value
    ? new Date(value).toLocaleDateString(undefined, {
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    : "";
}

export default function Blogs({ categorySlug: propCategory = "" }) {
  const params = useParams();
  const activeSlug = String(params.categorySlug || propCategory || "blogs").toLowerCase();
  const [blogs, setBlogs] = useState(null);
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    let current = true;
    apiRequest("/public/blogs/categories")
      .then((res) => {
        if (current) setCategories(res.data || []);
      })
      .catch(() => {});
    return () => {
      current = false;
    };
  }, []);

  useEffect(() => {
    let current = true;
    setBlogs(null);
    apiRequest(`/public/blogs?category=${encodeURIComponent(activeSlug)}`)
      .then((response) => {
        if (current) setBlogs(response.data || []);
      })
      .catch(() => {
        if (current) setBlogs([]);
      });
    return () => {
      current = false;
    };
  }, [activeSlug]);

  const activeCategoryObj = categories.find((c) => c.slug === activeSlug);
  const copy = CATEGORY_COPY[activeSlug] || {
    eyebrow: `BLINQ ${(activeCategoryObj?.name || activeSlug).toUpperCase()}`,
    title: activeCategoryObj?.name || "Articles",
    em: "",
    subtitle: activeCategoryObj?.description || "Explore curated stories and articles from Blinq.",
    sectionEyebrow: "LATEST POSTS",
    sectionTitle: `Explore ${activeCategoryObj?.name || "posts"}`,
  };

  const basePath = getCategoryBasePath(activeSlug);

  return (
    <main className="blinq-blogs">
      <SEO title={`Blinq ${activeCategoryObj?.name || activeSlug}`} description={copy.subtitle} path={basePath} />
      <section className="blinq-blogs__hero">
        <div className="blinq-blogs__hero-inner">
          <span className="blinq-blogs__eyebrow">{copy.eyebrow}</span>
          <h1>
            {copy.title}
            {copy.em && (
              <>
                <br />
                <em>{copy.em}</em>
              </>
            )}
          </h1>
          <p>{copy.subtitle}</p>
          <div className="blinq-blogs__hero-mark">
            <BookOpen size={25} />
          </div>
        </div>
      </section>

      <section className="blinq-blogs__library">
        {categories.length > 0 && (
          <nav
            aria-label="Content categories"
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "8px",
              marginBottom: "24px",
            }}
          >
            {categories.map((cat) => {
              const isActive = cat.slug === activeSlug;
              return (
                <Link
                  key={cat._id}
                  to={getCategoryBasePath(cat.slug)}
                  style={{
                    padding: "8px 16px",
                    borderRadius: "999px",
                    fontSize: "13px",
                    fontWeight: 700,
                    textDecoration: "none",
                    border: isActive ? "1px solid #1f2a24" : "1px solid #d9d3c3",
                    background: isActive ? "#1f2a24" : "#fffdf8",
                    color: isActive ? "#fffdf8" : "#3a3f3a",
                    transition: "all 0.18s ease",
                  }}
                >
                  {cat.name}
                </Link>
              );
            })}
          </nav>
        )}

        <div className="blinq-blogs__library-head">
          <div>
            <span className="blinq-blogs__eyebrow">{copy.sectionEyebrow}</span>
            <h2>{copy.sectionTitle}</h2>
          </div>
          {blogs && (
            <span>
              {blogs.length} {blogs.length === 1 ? "post" : "posts"}
            </span>
          )}
        </div>

        {blogs === null ? (
          <Loader variant="inline" label="Loading posts" />
        ) : blogs.length ? (
          <div className="blinq-blogs__grid">
            {blogs.map((blog, index) => {
              const postUrl = getPostDetailPath(blog);
              const dateVal = blog.publishDate || blog.createdAt;
              return (
                <article
                  className={`blinq-blog-card ${index === 0 ? "is-featured" : ""}`}
                  key={blog._id}
                >
                  <Link
                    className="blinq-blog-card__image"
                    to={postUrl}
                    aria-label={`Read ${blog.title}`}
                  >
                    {blog.image ? (
                      <img src={apiAssetUrl(blog.image)} alt={blog.title || "Blinq blog article"} loading="lazy" />
                    ) : (
                      <span>
                        <BookOpen size={28} />
                      </span>
                    )}
                  </Link>
                  <div className="blinq-blog-card__body">
                    <div className="blinq-blog-card__date">
                      <Clock3 size={13} /> {formatDate(dateVal)}
                      {blog.category?.name && (
                        <span
                          style={{
                            marginLeft: "8px",
                            padding: "2px 8px",
                            borderRadius: "999px",
                            background: "#f2ede0",
                            color: "#575040",
                            fontSize: "11px",
                            fontWeight: 700,
                          }}
                        >
                          {blog.category.name}
                        </span>
                      )}
                    </div>
                    <h3>
                      <Link to={postUrl}>{blog.title}</Link>
                    </h3>
                    {blog.tagline && (
                      <p className="blinq-blog-card__tagline">{blog.tagline}</p>
                    )}
                    <p className="blinq-blog-card__summary">
                      {richTextToPlainText(blog.description)}
                    </p>
                    {blog.keywords?.length > 0 && (
                      <div className="blinq-blog-card__keywords">
                        {blog.keywords.slice(0, 4).map((keyword) => (
                          <span key={keyword}>{keyword}</span>
                        ))}
                      </div>
                    )}
                    <Link className="blinq-blog-card__read" to={postUrl}>
                      Read story <ArrowRight size={15} />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="blinq-blogs__empty">
            <BookOpen size={27} />
            <h2>No {activeCategoryObj?.name?.toLowerCase() || activeSlug} posts yet</h2>
            <p>Check back soon for new content from Blinq.</p>
          </div>
        )}
      </section>
    </main>
  );
}
