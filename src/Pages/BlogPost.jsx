import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, FileText } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Helmet } from "react-helmet-async";
import { getPublishedBlogBySlug } from "../shared/blogApi";
import { sanitizePostHtml } from "../shared/blogUtils";
import { AuthorMeta, CategoryLabel, CoverImage, PostCard } from "../components/Blog/BlogParts";

export default function BlogPost() {
  const { slug } = useParams();
  const { t, i18n } = useTranslation();
  const isBangla = i18n.language.startsWith("bn");
  const [post, setPost] = useState(null);
  const [allPosts, setAllPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let activeRequest = true;
    setLoading(true);
    setError("");
    window.scrollTo(0, 0);

    getPublishedBlogBySlug(slug)
      .then(({ post: foundPost, blogs }) => {
        if (!activeRequest) return;
        setPost(foundPost);
        setAllPosts(blogs);
      })
      .catch((requestError) => {
        if (activeRequest) setError(requestError.message || "Unable to load this article.");
      })
      .finally(() => {
        if (activeRequest) setLoading(false);
      });

    return () => {
      activeRequest = false;
    };
  }, [slug]);

  const contentHtml = useMemo(() => sanitizePostHtml(post?.content), [post]);

  const relatedPosts = useMemo(() => {
    if (!post) return [];
    const others = allPosts.filter((item) => item.id !== post.id);
    const sameCategory = others.filter((item) => item.category === post.category);
    const rest = others.filter((item) => item.category !== post.category);
    return [...sameCategory, ...rest].slice(0, 3);
  }, [allPosts, post]);

  const backLink = (
    <Link
      to="/blog"
      className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition-colors hover:text-primary"
    >
      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
      {isBangla ? "সব লেখা" : "All articles"}
    </Link>
  );

  if (loading) {
    return (
      <div className="bg-white pb-24 pt-32 text-left">
        <div className="mx-auto max-w-3xl animate-pulse px-4 sm:px-6" aria-hidden="true">
          <div className="h-3 w-24 rounded bg-slate-200" />
          <div className="mt-6 h-10 w-full rounded bg-slate-200" />
          <div className="mt-3 h-10 w-2/3 rounded bg-slate-200" />
          <div className="mt-8 aspect-[16/9] rounded-2xl bg-slate-200" />
        </div>
        <span className="sr-only">{isBangla ? "লোড হচ্ছে..." : "Loading article..."}</span>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="bg-slate-50 px-4 pb-24 pt-36 text-center">
        <div className="mx-auto max-w-md">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-200 text-slate-500">
            <FileText className="h-5 w-5" aria-hidden="true" />
          </span>
          <h1 className="mt-4 text-2xl font-bold text-slate-900">
            {error
              ? isBangla ? "লেখাটি লোড করা যায়নি" : "We couldn't load this article"
              : isBangla ? "লেখাটি পাওয়া যায়নি" : "Article not found"}
          </h1>
          <p className="mt-2 text-slate-600">
            {error || (isBangla ? "লেখাটি সরানো হয়েছে বা লিংকটি ভুল।" : "It may have been moved, or the link is incorrect.")}
          </p>
          <div className="mt-6">{backLink}</div>
        </div>
      </div>
    );
  }

  const pageTitle = post.seoTitle || post.title;
  const pageDescription = post.seoDescription || post.excerpt;

  return (
    <>
      <Helmet>
        <title>{`${pageTitle} | Tramessy Blog`}</title>
        {pageDescription && <meta name="description" content={pageDescription} />}
        {post.seoKeywords && <meta name="keywords" content={post.seoKeywords} />}
        <meta property="og:type" content="article" />
        <meta property="og:title" content={pageTitle} />
        {pageDescription && <meta property="og:description" content={pageDescription} />}
        {post.image && <meta property="og:image" content={post.image} />}
        <link rel="canonical" href={`https://tramessy.com/blog/${post.slug || post.id}`} />
      </Helmet>

      <article className="bg-white text-left">
        <header className="mx-auto max-w-3xl px-4 pt-32 sm:px-6 md:pt-36">
          {backLink}
          <div className="mt-8">
            <CategoryLabel>{post.category}</CategoryLabel>
          </div>
          <h1 className="mt-3 text-balance text-3xl font-bold leading-tight tracking-tight text-slate-900 sm:text-[2.75rem] sm:leading-[1.15]">
            {post.title}
          </h1>
          {post.excerpt && (
            <p className="mt-5 text-pretty text-lg leading-relaxed text-slate-600">{post.excerpt}</p>
          )}
          <div className="mt-8 border-y border-slate-200 py-5">
            <AuthorMeta post={post} isBangla={isBangla} size="lg" />
          </div>
        </header>

        {post.image && (
          <div className="mx-auto mt-10 max-w-5xl px-4 sm:px-6">
            <CoverImage
              src={post.image}
              alt={post.title}
              category={post.category}
              className="aspect-[16/9] w-full rounded-2xl bg-slate-100"
            />
          </div>
        )}

        <div className="mx-auto max-w-3xl px-4 pb-16 pt-12 sm:px-6">
          <div className="blog-prose" dangerouslySetInnerHTML={{ __html: contentHtml }} />

          {post.tags.length > 0 && (
            <div className="mt-12 flex flex-wrap gap-2 border-t border-slate-200 pt-8">
              {post.tags.map((tag) => (
                <span key={tag} className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-600">
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </article>

      {relatedPosts.length > 0 && (
        <section className="border-t border-slate-200 bg-slate-50 text-left">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-20">
            <div className="mb-10 flex items-end justify-between gap-4">
              <h2 className="text-2xl font-bold text-slate-900">
                {isBangla ? "আরও পড়ুন" : "Keep reading"}
              </h2>
              <Link to="/blog" className="text-sm font-semibold text-primary hover:underline">
                {t("nav.blog")}
              </Link>
            </div>
            <div className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
              {relatedPosts.map((item) => (
                <PostCard key={item.id} post={item} isBangla={isBangla} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
