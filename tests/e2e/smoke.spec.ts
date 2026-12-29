import { test, expect } from "@playwright/test";

test("homepage renders verified identity and navigation", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Prathamesh Dattatraya Salunkhe/i })).toBeVisible();
  await expect(page.getByText(/Bliss GVS Pharma Ltd\./i).first()).toBeVisible();
  await expect(page.getByRole("link", { name: /View & Download Résumé/i })).toBeVisible();
});

test("core routes load cleanly", async ({ page }) => {
  for (const route of ["/about", "/experience", "/education", "/research", "/publications", "/certifications", "/ventures", "/resume", "/contact"]) {
    const res = await page.goto(route);
    expect(res?.status()).toBeLessThan(400);
  }
});
