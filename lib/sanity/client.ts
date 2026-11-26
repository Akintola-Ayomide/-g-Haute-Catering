import "server-only";

import { createClient, type SanityClient } from "@sanity/client";

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET;
const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION ?? "2026-01-01";

export const isSanityConfigured = Boolean(projectId && dataset);

export const sanityClient: SanityClient | null = isSanityConfigured
  ? createClient({
      projectId: projectId!,
      dataset: dataset!,
      apiVersion,
      // The public site must only ever read published content.
      perspective: "published",
      useCdn: true,
      token: undefined,
    })
  : null;

export async function sanityFetch<T>(query: string): Promise<T | null> {
  if (!sanityClient) return null;
  return sanityClient.fetch<T>(query);
}
