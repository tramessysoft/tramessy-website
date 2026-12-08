import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Search, ArrowRight, X, RotateCcw, FileText } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Helmet } from "react-helmet-async";
import { getPublishedBlogs } from "../shared/blogApi";
import { postPath } from "../shared/blogUtils";
import {
  AuthorMeta,
  CategoryLabel,
  CoverImage,
  PostCard,
  PostCardSkeleton,
} from "../components/Blog/BlogParts";

const PAGE_SIZE = 9;

function CategoryTab({ label, active, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary ${
        active
          ? "bg-primary text-white"
          : "border border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900"
      }`}
    >
      {label}
    </button>
  );
}

function FeaturedPost({ post, isBangla, t }) {
  return (
    <article className="group grid items-center gap-8 md:grid-cols-12 md:gap-12">
      <Link
        to={postPath(post)}
        className="block overflow-hidden rounded-2xl bg-slate-100 md:col-span-7"
        tabIndex={-1}
        aria-hidden="true"
      >
        <CoverImage
          src={post.image}
          alt=""
          category={post.category}
          className="aspect-[16/10] w-full transition-transform duration-700 ease-out group-hover:scale-[1.02]"
        />
      </Link>
      <div className="md:col-span-5">
        <div className="flex items-center gap-3">
          <span className="rounded-full bg-secondary/10 px-2.5 py-1 text-xs font-semibold text-teal-700">
            {t("blog.featured.badge")}
          </span>
          <CategoryLabel>{post.category}</CategoryLabel>
        </div>
        <h2 className="mt-4 text-balance text-3xl font-bold leading-tight tracking-tight text-slate-900 lg:text-[2.5rem] lg:leading-[1.15]">
          <Link to={postPath(post)} className="transition-colors hover:text-primary">
            {post.title}
          </Link>
        </h2>
        {post.excerpt && (
          <p className="mt-4 line-clamp-4 text-pretty text-base leading-relaxed text-slate-600 lg:text-lg">
            {post.excerpt}
          </p>
        )}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-6">
          <AuthorMeta post={post} isBangla={isBangla} size="lg" />
          <Link
            to={postPath(post)}
            className="inline-flex items-center gap-2 text-sm font-semibold text-primary"
          >
            {t("blog.featured.read_article")}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}

function StatusPanel({ icon: Icon, title, description, action }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <h3 className="mt-4 text-lg font-semibold text-slate-900">{title}</h3>
      {description && <p className="mt-2 text-sm leading-relaxed text-slate-600">{description}</p>}
      {action}
    </div>
  );
}

export default function Blog() {
  const { t, i18n } = useTranslation();
  const isBangla = i18n.language.startsWith("bn");
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [active, setActive] = useState("all");
  const [query, setQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  useEffect(() => {
    let activeRequest = true;
    setLoading(true);
    setError("");

    getPublishedBlogs()
      .then((blogs) => {
        if (activeRequest) setPosts(blogs);
      })
      .catch((requestError) => {
        if (activeRequest) setError(requestError.message || "Unable to load blog posts.");
      })
      .finally(() => {
        if (activeRequest) setLoading(false);
      });

    return () => {
      activeRequest = false;
    };
  }, [reloadKey]);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [active, query]);

  const categories = useMemo(
    () => [...new Set(posts.map((post) => post.category).filter(Boolean))],
    [posts],
  );

  const normalizedQuery = query.trim().toLowerCase();
  const isFiltering = active !== "all" || normalizedQuery !== "";
  const filtered = posts.filter((post) => {
    const matchCategory = active === "all" || post.category === active;
    const matchQuery =
      normalizedQuery === "" ||
      post.title.toLowerCase().includes(normalizedQuery) ||
      post.excerpt.toLowerCase().includes(normalizedQuery) ||
      post.tags.some((tag) => tag.toLowerCase().includes(normalizedQuery));
    return matchCategory && matchQuery;
  });

  // The newest post is featured only on the unfiltered view.
  const featured = !isFiltering ? filtered[0] : null;
  const gridPosts = featured ? filtered.slice(1) : filtered;
  const visiblePosts = gridPosts.slice(0, visibleCount);

  const clearFilters = () => {
    setActive("all");
    setQuery("");
  };

  const resultLabel = isBangla
    ? `${filtered.length}টি লেখা`
    : `${filtered.length} ${filtered.length === 1 ? "article" : "articles"}`;

  return (
    <>
      <Helmet>
        <title>
          {isBangla
            ? "ব্লগ | Tramessy - ট্রান্সপোর্ট ম্যানেজমেন্ট সফটওয়্যার"
            : "Blog | Tramessy - Transport Management Software"}
        </title>
        <meta
          name="description"
          content={
            isBangla
              ? "পরিবহন ব্যবস্থাপনা, ফ্লিট ট্র্যাকিং, লজিস্টিকস, যানবাহন রক্ষণাবেক্ষণ এবং ব্যবসা পরিচালনা সম্পর্কিত সর্বশেষ ব্লগ ও নির্দেশিকা।"
              : "Explore transport management, fleet tracking, logistics optimization, vehicle maintenance, and business growth insights from the Tramessy blog."
          }
        />
        <meta
          name="keywords"
          content={
            isBangla
              ? "ট্রান্সপোর্ট ম্যানেজমেন্ট, ফ্লিট ম্যানেজমেন্ট, লজিস্টিকস সফটওয়্যার, যানবাহন ট্র্যাকিং, ট্রামেসি ব্লগ"
              : "transport management blog, fleet management software, logistics software Bangladesh, vehicle tracking system, Tramessy blog"
          }
        />
        <meta property="og:type" content="website" />
        <meta property="og:title" content={isBangla ? "Tramessy ব্লগ" : "Tramessy Blog"} />
        <meta
          property="og:description"
          content={
            isBangla
              ? "পরিবহন ও ফ্লিট ম্যানেজমেন্ট সম্পর্কিত গুরুত্বপূর্ণ তথ্য ও নির্দেশিকা।"
              : "Insights and guides on transport, logistics, and fleet management."
          }
        />
        <meta property="og:image" content="/blog-og.jpg" />
        <link rel="canonical" href={`https://tramessy.com/${isBangla ? "bn/" : ""}blog`} />
      </Helmet>

      <div className="bg-slate-50 text-left">
        {/* Header */}
        <header className="blog-hero relative overflow-hidden bg-primary pt-20 text-white">
          <div className="relative mx-auto max-w-6xl px-4 pb-16 pt-14 sm:px-6 md:pb-20 md:pt-20">
            <nav aria-label="breadcrumb" className="text-sm text-white/60">
              <Link to="/" className="transition-colors hover:text-white">
                {t("nav.home")}
              </Link>
              <span className="mx-2" aria-hidden="true">/</span>
              <span className="text-white">{t("nav.blog")}</span>
            </nav>

            <div className="mt-8 grid gap-10 md:grid-cols-12 md:items-end">
              <div className="md:col-span-7">
                <h1 className="text-balance text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl">
                  {t("blog.title")}
                  <span className="mt-1 block text-teal-300">{t("blog.subtitle")}</span>
                </h1>
                <p className="mt-5 max-w-xl text-pretty text-base leading-relaxed text-white/75 sm:text-lg">
                  {t("blog.description")}
                </p>
              </div>

              <div className="md:col-span-5">
                <label htmlFor="blog-search" className="sr-only">
                  {t("blog.search_placeholder")}
                </label>
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    id="blog-search"
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder={t("blog.search_placeholder")}
                    className="w-full rounded-xl border-0 bg-white py-3.5 pl-12 pr-11 text-[15px] text-slate-900 shadow-sm outline-none ring-1 ring-white/10 placeholder:text-slate-400 focus:ring-2 focus:ring-teal-300 [&::-webkit-search-cancel-button]:hidden"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery("")}
                      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-700"
                      aria-label={isBangla ? "খোঁজা মুছুন" : "Clear search"}
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Category bar */}
        <div className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-4 sm:px-6">
            <div className="blog-scroll -mx-1 flex flex-1 gap-2 overflow-x-auto px-1 py-0.5">
              <CategoryTab
                label={t("blog.categories.all")}
                active={active === "all"}
                onClick={() => setActive("all")}
              />
              {categories.map((category) => (
                <CategoryTab
                  key={category}
                  label={category}
                  active={active === category}
                  onClick={() => setActive(category)}
                />
              ))}
            </div>
            {!loading && !error && (
              <p className="hidden shrink-0 text-sm text-slate-500 sm:block" aria-live="polite">
                {resultLabel}
              </p>
            )}
          </div>
        </div>

        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 md:py-20">
          {error ? (
            <StatusPanel
              icon={RotateCcw}
              title={isBangla ? "ব্লগ লোড করা যায়নি" : "We couldn't load the articles"}
              description={error}
              action={
                <button
                  type="button"
                  onClick={() => setReloadKey((key) => key + 1)}
                  className="mt-6 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary/90"
                >
                  {isBangla ? "আবার চেষ্টা করুন" : "Try again"}
                </button>
              }
            />
          ) : loading ? (
            <div className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }, (_, index) => (
                <PostCardSkeleton key={index} />
              ))}
              <span className="sr-only">{isBangla ? "ব্লগ লোড হচ্ছে..." : "Loading blog posts..."}</span>
            </div>
          ) : filtered.length === 0 ? (
            <StatusPanel
              icon={FileText}
              title={isFiltering ? t("blog.empty_state") : isBangla ? "এখনো কোনো লেখা নেই" : "No articles yet"}
              description={
                isFiltering ? null : isBangla ? "শীঘ্রই নতুন লেখা আসছে।" : "New articles are on the way. Check back soon."
              }
              action={
                isFiltering && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="mt-6 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:border-slate-400"
                  >
                    {isBangla ? "ফিল্টার মুছুন" : "Clear filters"}
                  </button>
                )
              }
            />
          ) : (
            <>
              {featured && <FeaturedPost post={featured} isBangla={isBangla} t={t} />}

              {visiblePosts.length > 0 && (
                <>
                  {featured && (
                    <div className="mb-10 mt-20 flex items-center gap-4">
                      <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-slate-500">
                        {isBangla ? "সর্বশেষ লেখা" : "Latest articles"}
                      </h2>
                      <span className="h-px flex-1 bg-slate-200" aria-hidden="true" />
                    </div>
                  )}
                  <div className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
                    {visiblePosts.map((post) => (
                      <PostCard key={post.id} post={post} isBangla={isBangla} />
                    ))}
                  </div>
                </>
              )}

              {gridPosts.length > visibleCount && (
                <div className="mt-16 text-center">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
                    className="rounded-lg border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition-colors hover:border-primary hover:text-primary"
                  >
                    {isBangla ? "আরও লেখা দেখুন" : "Load more articles"}
                  </button>
                </div>
              )}
            </>
          )}
        </section>

        {/* Newsletter */}
        <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
          <div className="grid items-center gap-8 rounded-2xl bg-primary px-6 py-10 text-white sm:px-10 md:grid-cols-2 md:py-12">
            <div>
              <h2 className="text-balance text-2xl font-bold sm:text-3xl">{t("blog.newsletter.title")}</h2>
              <p className="mt-3 max-w-md text-pretty leading-relaxed text-white/75">
                {t("blog.newsletter.description")}
              </p>
            </div>
            <form className="flex flex-col gap-3 sm:flex-row" onSubmit={(event) => event.preventDefault()}>
              <label htmlFor="newsletter-email" className="sr-only">
                {t("blog.newsletter.email_placeholder")}
              </label>
              <input
                id="newsletter-email"
                type="email"
                required
                placeholder={t("blog.newsletter.email_placeholder")}
                className="min-w-0 flex-1 rounded-lg border border-white/15 bg-white/10 px-4 py-3 text-sm text-white outline-none transition-colors placeholder:text-white/50 focus:border-teal-300 focus:bg-white/15"
              />
              <button
                type="submit"
                className="flex items-center justify-center gap-2 rounded-lg bg-secondary px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-teal-600"
              >
                {t("blog.newsletter.button")}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>
          </div>
        </section>
      </div>
    </>
  );
}

/*
Previous hard-coded blog content, now sourced from the Laravel Blog API:

import img1 from "../assets/img1.png";
import img2 from "../assets/img2.png";
import img3 from "../assets/img3.png";
import img4 from "../assets/img4.png";
import img5 from "../assets/img5.png";
import img6 from "../assets/img6.png";
import img7 from "../assets/img7.png";

const categories = [
  t("blog.categories.all"),
  t("blog.posts.0.category"),
  t("blog.posts.1.category"),
  t("blog.posts.2.category"),
  t("blog.posts.3.category"),
  t("blog.posts.4.category"),
];
const featured = {
  category: t("blog.posts.0.category"),
  title: t("blog.posts.0.title"),
  excerpt: t("blog.posts.0.excerpt"),
  image: img1,
  author: "Maya Rahman",
  avatar: "/blog/author.png",
  date: "Jan 14, 2026",
  readTime: "8 min read",
};
const posts = [
  {
    category: t("blog.posts.1.category"),
    title: t("blog.posts.1.title"),
    excerpt: t("blog.posts.2.excerpt"),
    image: img2,
    author: "Daniel Cho",
    date: "Jan 9, 2026",
    readTime: "6 min read",
  },
  {
    category: t("blog.posts.2.category"),
    title: t("blog.posts.2.title"),
    excerpt: t("blog.posts.2.excerpt"),
    image: img3,
    author: "Lena Park",
    date: "Jan 6, 2026",
    readTime: "5 min read",
  },
  {
    category: t("blog.posts.3.category"),
    title: t("blog.posts.3.title"),
    excerpt: t("blog.posts.3.excerpt"),
    image: img4,
    author: "Arjun Mehta",
    date: "Jan 2, 2026",
    readTime: "7 min read",
  },
  {
    category: t("blog.posts.4.category"),
    title: t("blog.posts.4.title"),
    excerpt: t("blog.posts.4.excerpt"),
    image: img5,
    author: "Maya Rahman",
    date: "Dec 28, 2025",
    readTime: "4 min read",
  },
  {
    category: t("blog.posts.5.category"),
    title: t("blog.posts.5.title"),
    excerpt: t("blog.posts.5.excerpt"),
    image: img6,
    author: "Priya Nair",
    date: "Dec 20, 2025",
    readTime: "3 min read",
  },
  {
    category: t("blog.posts.6.category"),
    title: t("blog.posts.6.title"),
    excerpt: t("blog.posts.6.excerpt"),
    image: img7,
    author: "Daniel Cho",
    date: "Dec 15, 2025",
    readTime: "9 min read",
  },
];
*/
