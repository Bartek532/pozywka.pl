/** Fetch tag for on-demand WordPress revalidation. */
export const WORDPRESS_CACHE_TAG = "wordpress";

/** Posts, listings, and search. */
export const REVALIDATE_POSTS_SECONDS = 60 * 60;

/** Categories and tags. They change only when the taxonomy is edited. */
export const REVALIDATE_TAXONOMY_SECONDS = 60 * 60 * 24;

/**
 * Editorial WordPress pages (about, privacy, collaboration).
 * The privacy route uses only this window. About and collaboration also
 * render a post list, so their routes follow that list's window.
 */
export const REVALIDATE_PAGES_SECONDS = 60 * 60 * 24 * 7;

/**
 * Newest-posts slider on about and collaboration.
 * Those routes are not the blog index, so the slider does not use the hourly post window.
 */
export const REVALIDATE_STATIC_ROUTE_POSTS_SECONDS = 60 * 60 * 24;

/**
 * Homepage Instagram grid.
 * The homepage still regenerates with posts; this only limits Graph API calls.
 */
export const REVALIDATE_INSTAGRAM_SECONDS = 60 * 60 * 6;

/**
 * Instagram long-lived token refresh. Tokens last 60 days.
 * Next.js uses the shortest fetch window on a route, so this stays
 * longer than the homepage's post window.
 */
export const REVALIDATE_INSTAGRAM_TOKEN_SECONDS = 60 * 60 * 24 * 7;
