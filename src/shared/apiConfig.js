/**
 * Base URL of the Tramessy Laravel API, shared by every feature (blog, user login/register, ...).
 * Set VITE_API_URL in .env.production for the live build; `npm run dev` falls back to the local backend.
 */
export const apiBaseUrl = (
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_BLOG_API_URL ||
  "http://localhost:8000/api"
).replace(/\/$/, "");
