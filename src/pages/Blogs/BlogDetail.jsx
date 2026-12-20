import { useEffect, useState } from "react";
import { ArrowLeft, Clock3 } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { apiAssetUrl, apiRequest } from "../../api/client.js";
import Loader from "../../components/common/Loader.jsx";
import SEO from "../../components/common/SEO.jsx";
import RichTextContent from "../../components/common/RichTextContent.jsx";
import RouteErrorPage from "../../components/routing/RouteErrorPage.jsx";
import "./Blogs.css";

export default function BlogDetail() {
  const { slug } = useParams();
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorStatus, setErrorStatus] = useState(404);

  useEffect(() => {
    let current = true;
    setLoading(true);
    setBlog(null);
    apiRequest(`/public/blogs/${encodeURIComponent(slug || "")}`).then((response) => { if (current) setBlog(response.data); }).catch((error) => { if (current) { setBlog(false); setErrorStatus(error.status || 404); } }).finally(() => { if (current) setLoading(false); });
    return () => { current = false; };
  }, [slug]);

  if (loading) return <main className="blinq-blog-detail"><Loader variant="page" label="Loading story" /></main>;
  if (!blog) return <RouteErrorPage code={errorStatus === 403 ? "403" : errorStatus >= 500 ? "500" : "404"} />;

  return <main className="blinq-blog-detail">
    <SEO title={blog.title} description={blog.tagline || blog.description.slice(0, 155)} path={`/blogs/${blog.slug}`} image={blog.image ? apiAssetUrl(blog.image) : undefined} type="article" />
    <nav className="blinq-blog-detail__crumb"><Link to="/blogs"><ArrowLeft size={15} /> Journal</Link><span>/</span><span>{blog.title}</span></nav>
    <article className="blinq-blog-article">
      <header className="blinq-blog-article__header"><span className="blinq-blogs__eyebrow">BLINQ JOURNAL</span><h1>{blog.title}</h1>{blog.tagline && <p className="blinq-blog-article__tagline">{blog.tagline}</p>}<div className="blinq-blog-article__date"><Clock3 size={14} /> {new Date(blog.createdAt).toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" })}</div></header>
      {blog.image && <div className="blinq-blog-article__cover"><img src={apiAssetUrl(blog.image)} alt={blog.title} /></div>}
      <RichTextContent className="blinq-blog-article__content" html={blog.description} />
      {blog.keywords?.length > 0 && <footer className="blinq-blog-article__keywords"><span>TOPICS</span>{blog.keywords.map((keyword) => <span key={keyword}>{keyword}</span>)}</footer>}
      <div className="blinq-blog-article__back"><Link to="/blogs"><ArrowLeft size={15} /> Back to all stories</Link></div>
    </article>
  </main>;
}
