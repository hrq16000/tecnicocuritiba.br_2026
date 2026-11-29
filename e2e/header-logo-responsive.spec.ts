import { expect, test } from "@playwright/test";

const cases = [
  { width: 390, height: 844, scale: 1.75, asset: "/logo-384.webp" },
  { width: 1440, height: 900, scale: 2, asset: "/logo.webp" },
];

for (const scenario of cases) {
  test.describe(`logo responsivo ${scenario.width}px @ ${scenario.scale}x`, () => {
    test.use({
      viewport: { width: scenario.width, height: scenario.height },
      deviceScaleFactor: scenario.scale,
    });

    test("preload acompanha o srcset e mantém o logo visível", async ({ page }) => {
      const response = await page.goto("/empresas");
      expect(response?.status()).toBe(200);
      const logo = page.getByTestId("site-header").locator("img").first();
      await expect(logo).toBeVisible();
      await expect.poll(async () => logo.evaluate((el) => {
        const image = el as HTMLImageElement;
        return image.complete && image.naturalWidth > 0 ? new URL(image.currentSrc).pathname : "";
      })).toBe(scenario.asset);
      const sources = await logo.getAttribute("srcset");
      const sizes = await logo.getAttribute("sizes");
      const preload = page.locator('link[rel="preload"][as="image"][href="/logo.webp"]');
      await expect(preload).toHaveAttribute("imagesrcset", sources!);
      await expect(preload).toHaveAttribute("imagesizes", sizes!);
      await expect(logo).toHaveAttribute("src", "/logo.webp");
    });
  });
}
