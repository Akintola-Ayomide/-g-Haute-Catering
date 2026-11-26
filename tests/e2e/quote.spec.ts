import { expect, test } from "@playwright/test";

test("contact form blocks empty submissions", async ({ page }) => {
  await page.goto("/contact");
  await page.getByRole("button", { name: /send enquiry/i }).click();

  await expect(page.getByText(/please enter your full name/i)).toBeVisible();
  await expect(page.getByText(/please enter your email address/i)).toBeVisible();
  await expect(page.getByText(/please choose the type of occasion/i)).toBeVisible();
  await expect(page.getByText(/please confirm that we may contact you/i)).toBeVisible();
});

test("contact form submits a complete enquiry and shows a reference", async ({ page }) => {
  test.slow();

  await page.goto("/contact");

  const date = new Date();
  date.setDate(date.getDate() + 45);
  const eventDate = date.toISOString().slice(0, 10);
  const email = `e2e-${Date.now()}@example.com`;

  await page.locator("#fullName").fill("Playwright Tester");
  await page.locator("#email").fill(email);
  await page.locator("#phone").fill("+234 803 000 9999");
  await page.locator("#eventType").selectOption({ label: "Corporate event" });
  await page.locator("#eventDate").fill(eventDate);
  await page.locator("#guestCount").fill("120");
  await page.locator("#eventLocation").fill("Victoria Island, Lagos");
  await page.locator("#additionalInstructions").fill("Automated end-to-end test enquiry.");
  await page.locator('input[name="consent"]').check();

  // Server-side timing check requires a realistic completion time.
  await page.waitForTimeout(3_500);

  await page.getByRole("button", { name: /send enquiry/i }).click();

  await expect(page.getByRole("heading", { name: /enquiry received/i })).toBeVisible({ timeout: 20_000 });
  await expect(page.getByText(/OGO-\d{8}-[0-9A-F]{8}/)).toBeVisible();
  await expect(page.getByRole("link", { name: /continue on whatsapp/i })).toBeVisible();
});
