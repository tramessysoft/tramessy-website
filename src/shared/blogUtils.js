export function formatPublishedDate(date, isBangla) {
  if (!date) return "";
  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) return date;
  return new Intl.DateTimeFormat(isBangla ? "bn-BD" : "en-US", { dateStyle: "medium" }).format(parsedDate);
}

export function estimateReadTime(content, isBangla) {
  const words = (content || "").replace(/<[^>]*>/g, " ").trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(words / 200));
  return isBangla ? `${minutes} মিনিট পড়া` : `${minutes} min read`;
}

export function getInitials(name) {
  return (name || "Tramessy")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

export function postPath(post) {
  return `/blog/${encodeURIComponent(post.slug || post.id)}`;
}

const blockedTags = ["script", "style", "iframe", "object", "embed", "form", "input", "button", "link", "meta"];

/**
 * Removes scripts, embeds and inline event handlers from admin-written post HTML before it is rendered.
 */
export function sanitizePostHtml(html) {
  if (!html || typeof window === "undefined") return "";

  const documentFragment = new DOMParser().parseFromString(html, "text/html");
  documentFragment.querySelectorAll(blockedTags.join(",")).forEach((element) => element.remove());
  documentFragment.querySelectorAll("*").forEach((element) => {
    [...element.attributes].forEach((attribute) => {
      const name = attribute.name.toLowerCase();
      const value = attribute.value.trim().toLowerCase();
      const isScriptUrl = (name === "href" || name === "src") && value.startsWith("javascript:");
      if (name.startsWith("on") || isScriptUrl) {
        element.removeAttribute(attribute.name);
      }
    });
    if (element.tagName === "A") {
      element.setAttribute("rel", "noopener noreferrer");
    }
  });

  return documentFragment.body.innerHTML;
}
