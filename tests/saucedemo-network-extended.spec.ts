import { test, expect } from '@playwright/test';
import { USERS } from './utils/test-data';

/**
 * Extended Network Interception Tests
 * 
 * Covers 404 simulation, timeout simulation, request payload
 * validation, and offline mode testing.
 */

test.describe('Network Interception - Extended Scenarios', () => {

  // ═══════════════════════════════════════════════════════════════
  // SCENARIO: Simulate 404 on specific resources
  // ═══════════════════════════════════════════════════════════════
  test('should handle 404 responses on specific resources gracefully', async ({ page }) => {
    // Simulate 404 on CSS files
    await page.route('**/*.css', async (route) => {
      await route.fulfill({
        status: 404,
        contentType: 'text/plain',
        body: 'Not Found',
      });
    });

    await page.goto('/');
    await page.waitForLoadState('load');

    // Page should still be functional even without CSS
    await expect(page.getByRole('button', { name: 'Login' })).toBeVisible();
    console.log('Page remains functional with 404 on CSS resources');
  });

  // ═══════════════════════════════════════════════════════════════
  // SCENARIO: Simulate request timeout (no response)
  // ═══════════════════════════════════════════════════════════════
  test('should handle timeout on image resources', async ({ page }) => {
    // Simulate timeout by never responding to image requests
    await page.route('**/*.{png,jpg,jpeg}', async (route) => {
      // Simply don't respond - simulate a timeout
      await route.abort('timedout');
    });

    await page.goto('/');
    await page.getByRole('textbox', { name: 'Username' }).fill(USERS.STANDARD.username);
    await page.getByRole('textbox', { name: 'Password' }).fill(USERS.STANDARD.password);
    await page.getByRole('button', { name: 'Login' }).click();
    await page.waitForLoadState('load');

    // Products page should still be usable without images
    await expect(page.locator('[data-test="inventory-item"]').first()).toBeVisible();
    console.log('Products page functional despite image timeout');
  });

  // ═══════════════════════════════════════════════════════════════
  // SCENARIO: Intercept and validate request payloads
  // ═══════════════════════════════════════════════════════════════
  test('should capture and validate all resource types loaded', async ({ page }) => {
    const resourceTypes: Record<string, number> = {};

    page.on('request', (request) => {
      const type = request.resourceType();
      resourceTypes[type] = (resourceTypes[type] || 0) + 1;
    });

    await page.goto('/');
    await page.waitForLoadState('networkidle');

    console.log('Resource types loaded on login page:');
    for (const [type, count] of Object.entries(resourceTypes)) {
      console.log(`  ${type}: ${count} requests`);
    }

    // Should have at least document and script/stylesheet resources
    expect(resourceTypes['document']).toBeGreaterThanOrEqual(1);
  });

  // ═══════════════════════════════════════════════════════════════
  // SCENARIO: Simulate offline mode (abort all requests)
  // ═══════════════════════════════════════════════════════════════
  test('should handle offline mode after page load', async ({ page }) => {
    // Load page normally first
    await page.goto('/');
    await page.getByRole('textbox', { name: 'Username' }).fill(USERS.STANDARD.username);
    await page.getByRole('textbox', { name: 'Password' }).fill(USERS.STANDARD.password);
    await page.getByRole('button', { name: 'Login' }).click();
    await page.waitForLoadState('load');

    // Now simulate offline - abort all subsequent requests
    await page.route('**/*', (route) => route.abort('connectionfailed'));

    // Page content already loaded should still be interactive
    const products = page.locator('[data-test="inventory-item"]');
    const count = await products.count();
    expect(count).toBe(6);
    console.log(`${count} products still visible in offline mode`);
  });

  // ═══════════════════════════════════════════════════════════════
  // SCENARIO: Validate response status codes during login flow
  // ═══════════════════════════════════════════════════════════════
  test('should capture response status codes during navigation', async ({ page }) => {
    const responses: { url: string; status: number }[] = [];

    page.on('response', (response) => {
      responses.push({
        url: response.url(),
        status: response.status(),
      });
    });

    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // All responses should be successful (2xx or 3xx)
    const failedResponses = responses.filter(r => r.status >= 400);
    console.log(`Total responses: ${responses.length}`);
    console.log(`Failed responses (4xx/5xx): ${failedResponses.length}`);

    for (const failed of failedResponses) {
      console.log(`  ${failed.status}: ${failed.url}`);
    }

    // Login page should load without server errors
    const serverErrors = responses.filter(r => r.status >= 500);
    expect(serverErrors).toHaveLength(0);
  });
});
