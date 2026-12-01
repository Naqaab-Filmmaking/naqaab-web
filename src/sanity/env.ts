/**
 * Sanity connection settings (Naqaab Studio, Phase B).
 * When NEXT_PUBLIC_SANITY_PROJECT_ID is not set, the site reads `src/content/*` instead
 * and `/studio` shows setup instructions. See README → "Naqaab Studio".
 */
export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? "";
export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET ?? "production";
/** Pin the API version so query behaviour never changes under us. Bump deliberately. */
export const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION ?? "2026-11-01";

/** Project IDs are lowercase letters and digits. Anything else counts as "not configured". */
export const isSanityConfigured = /^[a-z0-9]{4,}$/.test(projectId);
