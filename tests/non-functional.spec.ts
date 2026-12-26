/**
 * Non-functional requirements (NFR-01 to NFR-09).
 *
 * @remarks
 * NFR-02 and NFR-03 are covered by running all specs on the projects in the configuration.
 * The checks for NFR-04 to NFR-08 are partial. See README.md for the manual part.
 *
 * @packageDocumentation
 */
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { BACKPACK, PASSWORD, USER, addToCart, login } from './helpers';

/**
 * NFR-01: login page and product list each load within 3 seconds.
 *
 * @input Limit: 3 seconds.
 *
 * @activities
 * 1. Time the login page
 * 2. Log in
 * 3. Time the product list
 *
 * @expected Each takes less than 3 seconds.
 */
test('NFR-01 load time', async ({ page }) => {
  let start = Date.now();
  await page.goto('/');
  await expect(page.getByTestId('login-button')).toBeVisible();
  expect(Date.now() - start).toBeLessThan(3000);
  await page.getByTestId('username').fill(USER);
  await page.getByTestId('password').fill(PASSWORD);
  start = Date.now();
  await page.getByTestId('login-button').click();
  await expect(page.getByTestId('inventory-item').first()).toBeVisible();
  expect(Date.now() - start).toBeLessThan(3000);
});

/**
 * NFR-04: visual comparison of the main pages with approved screenshots.
 *
 * @input Approved baseline screenshots.
 *
 * @activities
 * 1. Capture login page
 * 2. Log in
 * 3. Capture Products page
 *
 * @expected Screenshots match the baselines.
 */
test('NFR-04 visual layout', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveScreenshot('login.png', { fullPage: true });
  await login(page);
  await expect(page).toHaveScreenshot('products.png', { fullPage: true });
});

/**
 * NFR-05: login works with the keyboard only.
 *
 * @input Keyboard only.
 *
 * @activities
 * 1. Tab to username
 * 2. Type it
 * 3. Tab
 * 4. Type password
 * 5. Press Enter
 *
 * @expected Username gets focus and Products page opens.
 */
test('NFR-05 keyboard login', async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'Tab behavior depends on Safari settings');
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByTestId('username')).toBeFocused();
  await page.keyboard.type(USER);
  await page.keyboard.press('Tab');
  await page.keyboard.type(PASSWORD);
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/inventory/);
});

/**
 * NFR-06 and NFR-07: automated accessibility scan, including contrast.
 *
 * @input WCAG A and AA rule tags.
 *
 * @activities
 * 1. Scan login page
 * 2. Log in
 * 3. Scan Products page
 *
 * @expected No violations.
 */
test('NFR-06 NFR-07 accessibility scan', async ({ page }) => {
  const scan = async () =>
    (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()).violations;
  await page.goto('/');
  expect.soft(await scan(), 'login page').toEqual([]);
  await login(page);
  expect.soft(await scan(), 'products page').toEqual([]);
});

/**
 * NFR-08: content fits at the width equal to 200% zoom on a 1280 px screen.
 *
 * @input Viewport 640 x 360.
 *
 * @activities
 * 1. Set viewport
 * 2. Log in
 * 3. Measure width
 *
 * @expected No horizontal scrolling and cart icon is visible.
 */
test('NFR-08 reflow at 200 percent', async ({ page }) => {
  await page.setViewportSize({ width: 640, height: 360 });
  await login(page);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
  await expect(page.getByTestId('shopping-cart-link')).toBeVisible();
});

/**
 * NFR-09: actions during a network loss do not damage the cart.
 *
 * @input Backpack; network off.
 *
 * @activities
 * 1. Log in
 * 2. Go offline
 * 3. Add to cart
 * 4. Go online
 * 5. Reload
 *
 * @expected Badge still shows 1.
 */
test('NFR-09 offline cart', async ({ page, context }) => {
  await login(page);
  await context.setOffline(true);
  await addToCart(page, BACKPACK.slug);
  await context.setOffline(false);
  await page.reload();
  await expect(page.getByTestId('shopping-cart-badge')).toHaveText('1');
});
