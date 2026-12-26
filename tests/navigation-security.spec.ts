/**
 * Menu, footer, security and session requirements (NAV and SEC).
 *
 * @packageDocumentation
 */
import { test, expect, type Page } from '@playwright/test';
import { BACKPACK, PASSWORD, addToCart, login, submitLogin } from './helpers';

/** Opens the side menu. */
const openMenu = (page: Page) => page.getByRole('button', { name: 'Open Menu' }).click();

/**
 * NAV-01 and NAV-02: the menu opens, closes and returns to all items.
 *
 * @input Logged in as USER.
 *
 * @activities
 * 1. Open menu
 * 2. Close menu
 * 3. Open cart
 * 4. Open menu
 * 5. Click All Items
 *
 * @expected Menu opens and closes. Products page opens.
 */
test('NAV-01 NAV-02 menu', async ({ page }) => {
  await login(page);
  await openMenu(page);
  await expect(page.getByTestId('logout-sidebar-link')).toBeVisible();
  await page.getByRole('button', { name: 'Close Menu' }).click();
  await expect(page.getByTestId('logout-sidebar-link')).toBeHidden();
  await page.getByTestId('shopping-cart-link').click();
  await openMenu(page);
  await page.getByTestId('inventory-sidebar-link').click();
  await expect(page).toHaveURL(/inventory\.html/);
});

/**
 * NAV-03: About opens the Sauce Labs website.
 *
 * @input Logged in as USER.
 *
 * @activities
 * 1. Open menu
 * 2. Click About
 *
 * @expected Sauce Labs website opens.
 */
test('NAV-03 about', async ({ page }) => {
  await login(page);
  await openMenu(page);
  await page.getByTestId('about-sidebar-link').click();
  await expect(page).toHaveURL(/saucelabs\.com/);
});

/**
 * NAV-04, SEC-01 and SEC-02: logout ends access, also with browser Back.
 *
 * @input Logged in as USER.
 *
 * @activities
 * 1. Open menu
 * 2. Click Logout
 * 3. Press browser Back
 *
 * @expected Login page stays and no products are shown.
 */
test('NAV-04 SEC-02 logout', async ({ page }) => {
  await login(page);
  await openMenu(page);
  await page.getByTestId('logout-sidebar-link').click();
  await expect(page.getByTestId('login-button')).toBeVisible();
  await page.goBack();
  await expect(page.getByTestId('login-button')).toBeVisible();
  await expect(page.getByTestId('inventory-item')).toHaveCount(0);
});

/**
 * NAV-05: Reset App State clears the cart and buttons without reload.
 *
 * @input Backpack in the cart.
 *
 * @activities
 * 1. Open menu
 * 2. Click Reset App State
 *
 * @expected Badge disappears and Add to cart button returns without reload.
 */
test('NAV-05 reset state', async ({ page }) => {
  await login(page);
  await addToCart(page, BACKPACK.slug);
  await openMenu(page);
  await page.getByTestId('reset-sidebar-link').click();
  await expect(page.getByTestId('shopping-cart-badge')).toBeHidden();
  await expect(page.getByTestId(`add-to-cart-${BACKPACK.slug}`)).toBeVisible();
});

/**
 * NAV-06: social links open in a new tab.
 *
 * @input Twitter/X, Facebook and LinkedIn links.
 *
 * @activities
 * 1. Click each link
 * 2. Check the new tab
 * 3. Close it
 *
 * @expected Each link opens the correct site in a new tab.
 */
test('NAV-06 social links', async ({ page }) => {
  await login(page);
  for (const [id, host] of [['social-twitter', /(twitter|x)\.com/], ['social-facebook', /facebook\.com/], ['social-linkedin', /linkedin\.com/]] as const) {
    const popup = page.waitForEvent('popup');
    await page.getByTestId(id).click();
    const tab = await popup;
    await expect(tab).toHaveURL(host);
    await tab.close();
  }
});

for (const path of ['inventory.html', 'inventory-item.html?id=4', 'cart.html', 'checkout-step-one.html', 'checkout-step-two.html', 'checkout-complete.html']) {
  /**
   * SEC-01: protected URLs need a login.
   *
   * @input Protected `path`. No session.
   *
   * @activities
   * 1. Open the URL directly
   *
   * @expected A "logged in" access error is shown.
   */
  test(`SEC-01 ${path}`, async ({ page }) => {
    await page.goto(`/${path}`);
    await expect(page.getByTestId('error')).toContainText('when you are logged in');
  });
}

/**
 * SEC-03: the session cookie has a limited lifetime, and losing it ends access.
 *
 * @remarks
 * The 10-minute limit is an assumption. Change it to the agreed value.
 *
 * @input Session cookie; limit of about 10 minutes.
 *
 * @activities
 * 1. Log in
 * 2. Read cookie expiry
 * 3. Clear cookies
 * 4. Open Products URL
 *
 * @expected Lifetime is within the limit and the login page is shown.
 */
test('SEC-03 session expiry', async ({ page, context }) => {
  await login(page);
  const cookie = (await context.cookies()).find((c) => c.name === 'session-username');
  expect(cookie).toBeDefined();
  const seconds = cookie!.expires - Date.now() / 1000;
  expect(seconds).toBeGreaterThan(0);
  expect(seconds).toBeLessThanOrEqual(10 * 60 + 30);
  await context.clearCookies();
  await page.goto('/inventory.html');
  await expect(page.getByTestId('login-button')).toBeVisible();
});

/**
 * SEC-04: a forged cookie must not give access.
 *
 * @remarks
 * This may fail because the demo app checks the session in the browser.
 *
 * @input Forged cookie "session-username=standard_user".
 *
 * @activities
 * 1. Add the cookie
 * 2. Open Products URL
 *
 * @expected Login page is shown.
 */
test('SEC-04 forged cookie', async ({ page, context }) => {
  await context.addCookies([{ name: 'session-username', value: 'standard_user', domain: 'www.saucedemo.com', path: '/' }]);
  await page.goto('/inventory.html');
  await expect(page.getByTestId('login-button')).toBeVisible();
});

/**
 * SEC-05: script-like and SQL-like input is not executed and gives no access.
 *
 * @input HTML script text and SQL-like text.
 *
 * @activities
 * 1. Enter each as username and password
 * 2. Click Login
 *
 * @expected An error is shown and no dialog opens.
 */
test('SEC-05 injection text', async ({ page }) => {
  let dialogs = 0;
  page.on('dialog', async (d) => { dialogs++; await d.dismiss(); });
  for (const text of ['<img src=x onerror=alert(1)>', "' OR '1'='1"]) {
    await submitLogin(page, text, text);
    await expect(page.getByTestId('error')).toBeVisible();
  }
  expect(dialogs).toBe(0);
});

/**
 * SEC-06: the password is not in the URL, cookies or web storage.
 *
 * @input Valid USER and PASSWORD.
 *
 * @activities
 * 1. Log in
 * 2. Read URL, cookies and web storage
 *
 * @expected Password is not found.
 */
test('SEC-06 password not stored', async ({ page, context }) => {
  await login(page);
  const storage = await page.evaluate(() => JSON.stringify([{ ...localStorage }, { ...sessionStorage }]));
  const cookies = JSON.stringify(await context.cookies());
  expect(page.url() + storage + cookies).not.toContain(PASSWORD);
});

/**
 * SEC-07: an HTTP request ends on HTTPS.
 *
 * @input http://www.saucedemo.com/
 *
 * @activities
 * 1. Open the HTTP address
 *
 * @expected Final address starts with https.
 */
test('SEC-07 https', async ({ page }) => {
  await page.goto('http://www.saucedemo.com/');
  await expect(page).toHaveURL(/^https:/);
});
