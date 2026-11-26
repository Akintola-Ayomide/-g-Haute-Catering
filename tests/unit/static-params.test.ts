import { describe, expect, it } from "vitest";

import { EMPTY_DATASET_SLUG, staticParamsFromSlugs } from "@/lib/content/static-params";

describe("staticParamsFromSlugs", () => {
  it("uses real slugs when content is available", () => {
    expect(staticParamsFromSlugs(["weddings", "corporate"])).toEqual([
      { slug: "weddings" },
      { slug: "corporate" },
    ]);
  });

  it("returns a placeholder when the CMS dataset is empty", () => {
    expect(staticParamsFromSlugs([])).toEqual([{ slug: EMPTY_DATASET_SLUG }]);
  });
});
