import { useEffect, useState } from "react";
import { ArrowRight, BookOpen, Clock3 } from "lucide-react";
import { Link } from "react-router-dom";
import { apiAssetUrl, apiRequest } from "../../api/client.js";
import Loader from "../../components/common/Loader.jsx";
import SEO from "../../components/common/SEO.jsx";
import { richTextToPlainText } from "../../components/common/RichTextContent.jsx";
import "./Blogs.css";

function formatDate(value) {
  return value ? new Date(value).toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" }) : "";
}

export default function Blogs() {
  const [blogs, setBlogs] = useState(null);

  useEffect(() => {
    let current = true;
    apiRequest("/public/blogs").then((response) => { if (current) setBlogs(response.data || []); }).catch(() => { if (current) setBlogs([]); });
    return () => { current = false; };
  }, []);

  return <main className="blinq-blogs">
    <SEO title="Blinq Journal" description="Ideas, guides and insights on digital identity, smart cards and better customer connections." path="/blogs" />
    <section className="blinq-blogs__hero"><div className="blinq-blogs__hero-inner"><span className="blinq-blogs__eyebrow">THE BLINQ JOURNAL</span><h1>Ideas for better<br /><em>connections.</em></h1><p>Stories, guides and useful ideas for building a clearer digital presence.</p><div className="blinq-blogs__hero-mark"><BookOpen size={25} /></div></div></section>
    <section className="blinq-blogs__library"><div className="blinq-blogs__library-head"><div><span className="blinq-blogs__eyebrow">LATEST STORIES</span><h2>Explore the journal</h2></div>{blogs && <span>{blogs.length} {blogs.length === 1 ? "story" : "stories"}</span>}</div>
      {blogs === null ? <Loader variant="inline" label="Loading blogs" /> : blogs.length ? <div className="blinq-blogs__grid">{blogs.map((blog, index) => <article className={`blinq-blog-card ${index === 0 ? "is-featured" : ""}`} key={blog._id}>
        <Link className="blinq-blog-card__image" to={`/blogs/${blog.slug}`} aria-label={`Read ${blog.title}`}>{blog.image ? <img src={apiAssetUrl(blog.image)} alt="" loading="lazy" /> : <span><BookOpen size={28} /></span>}</Link>
        <div className="blinq-blog-card__body"><div className="blinq-blog-card__date"><Clock3 size={13} /> {formatDate(blog.createdAt)}</div><h3><Link to={`/blogs/${blog.slug}`}>{blog.title}</Link></h3>{blog.tagline && <p className="blinq-blog-card__tagline">{blog.tagline}</p>}<p className="blinq-blog-card__summary">{richTextToPlainText(blog.description)}</p>{blog.keywords?.length > 0 && <div className="blinq-blog-card__keywords">{blog.keywords.slice(0, 4).map((keyword) => <span key={keyword}>{keyword}</span>)}</div>}<Link className="blinq-blog-card__read" to={`/blogs/${blog.slug}`}>Read story <ArrowRight size={15} /></Link></div>
      </article>)}</div> : <div className="blinq-blogs__empty"><BookOpen size={27} /><h2>New stories are on the way</h2><p>Check back soon for ideas and guides from Blinq.</p></div>}
    </section>
  </main>;
}
