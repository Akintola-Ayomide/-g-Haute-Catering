/**
 * Cache Components requires every `generateStaticParams` to return at least one
 * entry so the route can be validated at build time. A CMS dataset can be
 * empty (for example, a freshly created Sanity project), so routes fall back
 * to a placeholder slug that renders the not-found UI instead of failing the build.
 */
export const EMPTY_DATASET_SLUG = "__empty_dataset__";

export function staticParamsFromSlugs(slugs: string[]): { slug: string }[] {
  if (slugs.length > 0) {
    return slugs.map((slug) => ({ slug }));
  }

  return [{ slug: EMPTY_DATASET_SLUG }];
}
