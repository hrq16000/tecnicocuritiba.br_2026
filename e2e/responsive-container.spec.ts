import { expect, test } from "@playwright/test";

// Measure the existing public hero shell, not a synthetic fixture.
for (const width of [390, 768, 1024, 1440]) {
  test(`home: container stays fluid at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const response = await page.goto("/");
    expect(response?.status()).toBe(200);
    const shell = page.locator(".container.relative.z-10").first();
    await expect(shell).toBeVisible();
    const bounds = await shell.evaluate((element) => {
      const parent = element.parentElement;
      if (!parent) throw new Error("Hero container must have a parent");
      const styles = getComputedStyle(parent);
      const available = parent.clientWidth -
        parseFloat(styles.paddingLeft) - parseFloat(styles.paddingRight);
      return {
        actual: element.getBoundingClientRect().width,
        expected: Math.min(available, 1200),
      };
    });
    expect(bounds.expected).toBeGreaterThan(0);
    expect(Math.abs(bounds.actual - bounds.expected)).toBeLessThanOrEqual(2);
  });
}
