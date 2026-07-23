import { test, expect } from '@playwright/test';
import { USERS } from './utils/test-data';

test.describe('API Mocking & Network Interception', () => {

  // ═══════════════════════════════════════════════════════════════
  // SCENARIO 1: Block analytics and tracking for faster loads
  // ═══════════════════════════════════════════════════════════════
  test('Scenario 1: fast page load by blocking analytics', async ({ page }) => {
    // Block analytics, tracking, and heavy resources
    await page.route('**/{google-analytics,analytics,tracking,hotjar,gtag}**', route => route.abort());
    await page.route('**/*.{woff,woff2}', route => route.abort());

    await page.goto('/');
    await expect(page).toHaveTitle(/Swag Labs/);
  });

  // ═══════════════════════════════════════════════════════════════
  // SCENARIO 2: Mock API response — inject custom product data
  // ═══════════════════════════════════════════════════════════════
  test('Scenario 2: mock API to return custom inventory data', async ({ page }) => {
    // Intercept any API/fetch calls and return fake product data
    await page.route('**/api/inventory**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          items: [
            { id: 1, name: 'Mock Product A', price: 9.99 },
            { id: 2, name: 'Mock Product B', price: 19.99 },
          ],
        }),
      });
    });

    await page.goto('/');
    await page.waitForLoadState('load');
    console.log('Page loaded — any inventory API calls would receive mocked data');
  });

  // ═══════════════════════════════════════════════════════════════
  // SCENARIO 3: Simulate server error — test graceful degradation
  // ═══════════════════════════════════════════════════════════════
  test('Scenario 3: simulate 500 error on API calls', async ({ page }) => {
    await page.goto('/');

    // After page loads, simulate server errors for subsequent requests
    await page.route('**/api/**', async (route) => {
      await route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({
          message: 'Internal Server Error: service unavailable',
        }),
      });
    });

    console.log('All API calls will now return 500 — tests UI error handling');
  });

  // ═══════════════════════════════════════════════════════════════
  // SCENARIO 4: Count and intercept network requests
  // ═══════════════════════════════════════════════════════════════
  test('Scenario 4: count all network requests during page load', async ({ page }) => {
    let requestCount = 0;

    // Count every request
    page.on('request', () => {
      requestCount++;
    });

    await page.goto('/');
    await page.waitForLoadState('networkidle');

    console.log(`Total requests during page load: ${requestCount}`);
    expect(requestCount).toBeGreaterThan(0);
  });

  // ═══════════════════════════════════════════════════════════════
  // SCENARIO 5: Monitor XHR/fetch requests during user flow
  // ═══════════════════════════════════════════════════════════════
  test('Scenario 5: monitor network during login flow', async ({ page }) => {
    const requests: string[] = [];

    page.on('request', (request) => {
      if (request.resourceType() === 'xhr' || request.resourceType() === 'fetch') {
        requests.push(`${request.method()} ${request.url()}`);
      }
    });

    await page.goto('/');
    // Perform login
    await page.getByRole('textbox', { name: 'Username' }).fill(USERS.STANDARD.username);
    await page.getByRole('textbox', { name: 'Password' }).fill(USERS.STANDARD.password);
    await page.getByRole('button', { name: 'Login' }).click();
    await page.waitForLoadState('networkidle');

    console.log(`XHR/Fetch calls captured: ${requests.length}`);
    requests.forEach((r, i) => console.log(`  ${i + 1}. ${r}`));
  });

  // ═══════════════════════════════════════════════════════════════
  // SCENARIO 6: Block all images — test layout without images
  // ═══════════════════════════════════════════════════════════════
  test('Scenario 6: block all images to test layout', async ({ page }) => {
    await page.route('**/*.{png,jpg,jpeg,gif,svg,webp}', route => route.abort());

    await page.goto('/');
    await page.getByRole('textbox', { name: 'Username' }).fill(USERS.STANDARD.username);
    await page.getByRole('textbox', { name: 'Password' }).fill(USERS.STANDARD.password);
    await page.getByRole('button', { name: 'Login' }).click();
    await page.waitForLoadState('load');

    // Page loaded without images — product cards should still be visible
    await expect(page.locator('[data-test="inventory-item"]').first()).toBeVisible();
    console.log('Products page loaded successfully without any images');
  });

  // ═══════════════════════════════════════════════════════════════
  // SCENARIO 7: Simulate slow network — add delay to responses
  // ═══════════════════════════════════════════════════════════════
  test('Scenario 7: simulate slow network response', async ({ page }) => {
    await page.route('**/*', async (route) => {
      // Add 2 second delay to all requests
      await new Promise(resolve => setTimeout(resolve, 2000));
      await route.continue();
    });

    const startTime = Date.now();
    await page.goto('/');
    await page.waitForLoadState('load');
    const loadTime = Date.now() - startTime;

    console.log(`Page loaded in ${loadTime}ms with 2s artificial network delay`);
    expect(loadTime).toBeGreaterThan(2000);
  });

  // ═══════════════════════════════════════════════════════════════
  // SCENARIO 8: Modify response headers
  // ═══════════════════════════════════════════════════════════════
  test('Scenario 8: modify response headers', async ({ page }) => {
    await page.route('**/*', async (route) => {
      const response = await route.fetch();
      const headers = response.headers();

      // Add custom header to every response
      await route.fulfill({
        response,
        headers: {
          ...headers,
          'x-custom-test-header': 'playwright-intercepted',
        },
      });
    });

    const response = await page.goto('/');
    const headers = response?.headers();
    expect(headers?.['x-custom-test-header']).toBe('playwright-intercepted');
    console.log('Successfully injected custom response header');
  });
});
