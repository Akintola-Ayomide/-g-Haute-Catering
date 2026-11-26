import { expect, test } from "@playwright/test";

const publicPages = [
  { path: "/", heading: /a feast that carries the weight of the occasion/i },
  { path: "/about", heading: /the house behind the feast/i },
  { path: "/menu", heading: /the culinary collection/i },
  { path: "/catering-services", heading: /curated hospitality/i },
  { path: "/packages", heading: /a package for every kind of gathering/i },
  { path: "/gallery", heading: /rooms we have fed/i },
  { path: "/contact", heading: /tell us about the occasion/i },
];

for (const pageInfo of publicPages) {
  test(`${pageInfo.path} renders with a heading`, async ({ page }) => {
    const response = await page.goto(pageInfo.path);
    expect(response?.ok()).toBe(true);
    await expect(page.locator("h1").first()).toContainText(pageInfo.heading);
    await expect(page.getByRole("link", { name: /request a quote/i }).first()).toBeVisible();
  });
}

test("menu filters by category", async ({ page }) => {
  await page.goto("/menu");
  await expect(page.getByRole("group", { name: /filter menu by category/i })).toBeVisible();
  const allCount = await page.locator("text=/dishes on the menu/").first().textContent();
  await page.getByRole("button", { name: "Desserts" }).click();
  await expect(page.getByText(/dishes in Desserts/)).toBeVisible();
  expect(allCount).toBeTruthy();
});
