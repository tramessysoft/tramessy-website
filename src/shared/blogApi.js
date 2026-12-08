import { apiBaseUrl } from "./apiConfig";

let publishedBlogsRequest = null;

async function fetchPublishedBlogs() {
  const response = await fetch(`${apiBaseUrl}/blogs`);
  const body = await response.json();

  if (!response.ok) {
    throw new Error(body.message || `Blog API request failed (${response.status}).`);
  }

  return body.data.map((blog) => ({
    ...blog,
    image: blog.image || "",
    excerpt: blog.excerpt || "",
    tags: blog.tags || [],
    publishedAt: blog.publishedAt || "",
  }));
}

/**
 * Published posts, fetched once and shared between the blog list and post pages.
 * A failed request is not cached, so the next call tries again.
 */
export function getPublishedBlogs() {
  if (!publishedBlogsRequest) {
    publishedBlogsRequest = fetchPublishedBlogs().catch((error) => {
      publishedBlogsRequest = null;
      throw error;
    });
  }

  return publishedBlogsRequest;
}

export async function getPublishedBlogBySlug(slug) {
  const blogs = await getPublishedBlogs();
  const post = blogs.find((blog) => blog.slug === slug || blog.id === slug) || null;
  return { post, blogs };
}
