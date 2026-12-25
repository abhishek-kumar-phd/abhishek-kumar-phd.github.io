const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;

for (const pagePath of ['/index.html', '/lite.html']) {
  test(`${pagePath} loads and has no serious accessibility violations`, async ({ page }) => {
    await page.goto(pagePath);
    await expect(page).toHaveTitle(/Abhishek Kumar/);
    await expect(page.locator('h1').first()).toBeVisible();

    const results = await new AxeBuilder({ page }).analyze();
    const serious = results.violations.filter(v =>
      v.impact === 'serious' || v.impact === 'critical'
    );
    expect(serious, serious.map(v => `${v.id}: ${v.help}`).join('\n')).toEqual([]);
  });
}
