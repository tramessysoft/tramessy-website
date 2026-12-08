import { apiBaseUrl } from "./apiConfig";

let publishedReviewsRequest = null;

async function fetchPublishedReviews() {
  const response = await fetch(`${apiBaseUrl}/reviews`, { headers: { Accept: "application/json" } });
  const body = await response.json();

  if (!response.ok) {
    throw new Error(body.message || `Review API request failed (${response.status}).`);
  }

  return body.data;
}

/**
 * Published customer reviews (managed in the admin panel), fetched once per page load.
 * A failed request is not cached, so the next call tries again.
 */
export function getPublishedReviews() {
  if (!publishedReviewsRequest) {
    publishedReviewsRequest = fetchPublishedReviews().catch((error) => {
      publishedReviewsRequest = null;
      throw error;
    });
  }

  return publishedReviewsRequest;
}
