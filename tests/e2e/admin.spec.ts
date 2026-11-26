import { expect, test } from "@playwright/test";

test("admin area is not publicly accessible", async ({ page }) => {
  const response = await page.goto("/admin");
  expect(response?.ok()).toBe(true);
  await expect(page).toHaveURL(/\/admin\/login/);
  await expect(page.getByRole("heading", { name: /sign in to the enquiry desk/i })).toBeVisible();
});

test("seeded administrator can sign in and see the dashboard", async ({ page }) => {
  const email = process.env.ADMIN_SEED_EMAIL ?? "admin@ogocatering.example";
  const password = process.env.ADMIN_SEED_PASSWORD ?? "local-demo-password-2026";

  await page.goto("/admin/login");
  await page.locator("#email").fill(email);
  await page.locator("#password").fill(password);
  await page.getByRole("button", { name: /sign in to dashboard/i }).click();

  await expect(page).toHaveURL(/\/admin$/, { timeout: 20_000 });
  await expect(page.getByRole("heading", { name: /enquiry desk/i })).toBeVisible();
});
