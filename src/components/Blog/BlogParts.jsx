import { useState } from "react";
import { Link } from "react-router-dom";
import { estimateReadTime, formatPublishedDate, getInitials, postPath } from "../../shared/blogUtils";

export function CoverImage({ src, alt, category, className = "" }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`blog-cover-fallback flex items-end bg-primary p-5 ${className}`}
        role="img"
        aria-label={alt}
      >
        <span className="text-xs font-semibold uppercase tracking-[0.18em] text-white/70">
          {category || "Tramessy"}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}

export function AuthorMeta({ post, isBangla, size = "sm" }) {
  const avatarSize = size === "lg" ? "h-10 w-10 text-sm" : "h-8 w-8 text-xs";

  return (
    <div className="flex items-center gap-3">
      <span
        className={`flex shrink-0 items-center justify-center rounded-full bg-primary/10 font-semibold text-primary ${avatarSize}`}
        aria-hidden="true"
      >
        {getInitials(post.author)}
      </span>
      <div className="min-w-0 leading-tight">
        <p className={`truncate font-medium text-slate-900 ${size === "lg" ? "text-sm" : "text-[13px]"}`}>
          {post.author || "Tramessy Team"}
        </p>
        <p className="mt-0.5 text-xs text-slate-500">
          {formatPublishedDate(post.publishedAt, isBangla)}
          {post.publishedAt && <span aria-hidden="true"> · </span>}
          {estimateReadTime(post.content, isBangla)}
        </p>
      </div>
    </div>
  );
}

export function CategoryLabel({ children }) {
  if (!children) return null;
  return (
    <span className="text-xs font-semibold uppercase tracking-[0.14em] text-secondary">{children}</span>
  );
}

export function PostCard({ post, isBangla }) {
  return (
    <article className="group flex flex-col">
      <Link
        to={postPath(post)}
        className="block overflow-hidden rounded-xl bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary"
        tabIndex={-1}
        aria-hidden="true"
      >
        <CoverImage
          src={post.image}
          alt=""
          category={post.category}
          className="aspect-[16/10] w-full transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      </Link>
      <div className="flex flex-1 flex-col pt-5">
        <CategoryLabel>{post.category}</CategoryLabel>
        <h3 className="mt-2 text-xl font-semibold leading-snug text-slate-900">
          <Link
            to={postPath(post)}
            className="bg-[length:0%_1px] bg-left-bottom bg-no-repeat bg-gradient-to-r from-primary to-primary transition-[background-size] duration-300 group-hover:bg-[length:100%_1px] focus-visible:outline-none focus-visible:bg-[length:100%_1px]"
          >
            {post.title}
          </Link>
        </h3>
        {post.excerpt && (
          <p className="mt-2 line-clamp-2 text-[15px] leading-relaxed text-slate-600">{post.excerpt}</p>
        )}
        <div className="mt-auto pt-5">
          <AuthorMeta post={post} isBangla={isBangla} />
        </div>
      </div>
    </article>
  );
}

export function PostCardSkeleton() {
  return (
    <div className="animate-pulse" aria-hidden="true">
      <div className="aspect-[16/10] rounded-xl bg-slate-200" />
      <div className="mt-5 h-3 w-20 rounded bg-slate-200" />
      <div className="mt-3 h-5 w-11/12 rounded bg-slate-200" />
      <div className="mt-2 h-5 w-2/3 rounded bg-slate-200" />
      <div className="mt-5 flex items-center gap-3">
        <div className="h-8 w-8 rounded-full bg-slate-200" />
        <div className="h-3 w-32 rounded bg-slate-200" />
      </div>
    </div>
  );
}
