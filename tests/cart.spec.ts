/**
 * Shopping cart requirements (CRT-01 to CRT-08).
 *
 * @packageDocumentation
 */
import { test, expect } from '@playwright/test';
import { BACKPACK, BIKE_LIGHT, addToCart, login } from './helpers';

test.beforeEach(async ({ page }) => login(page));

/**
 * CRT-01 and CRT-02: the cart opens and shows the selected item correctly.
 *
 * @input Product: Backpack.
 *
 * @activities
 * 1. Add to cart
 * 2. Open cart
 *
 * @expected Cart shows the same name, description and price, with quantity 1.
 */
test('CRT-01 CRT-02 cart contents', async ({ page }) => {
  const card = page.getByTestId('inventory-item').filter({ hasText: BACKPACK.name });
  const desc = await card.getByTestId('inventory-item-desc').innerText();
  const price = await card.getByTestId('inventory-item-price').innerText();
  await addToCart(page, BACKPACK.slug);
  await page.getByTestId('shopping-cart-link').click();
  await expect(page).toHaveURL(/cart\.html/);
  await expect(page.getByTestId('inventory-item-name')).toHaveText(BACKPACK.name);
  await expect(page.getByTestId('inventory-item-desc')).toHaveText(desc);
  await expect(page.getByTestId('inventory-item-price')).toHaveText(price);
  await expect(page.getByTestId('item-quantity')).toHaveText('1');
});

/**
 * CRT-03 and CRT-04: removal updates the cart, which survives reload and navigation.
 *
 * @input Backpack and Bike Light.
 *
 * @activities
 * 1. Add both
 * 2. Open cart
 * 3. Remove Backpack
 * 4. Reload
 * 5. Continue shopping
 * 6. Reopen cart
 *
 * @expected Badge shows 1 and only Bike Light remains.
 */
test('CRT-03 CRT-04 remove and persist', async ({ page }) => {
  await addToCart(page, BACKPACK.slug, BIKE_LIGHT.slug);
  await page.getByTestId('shopping-cart-link').click();
  await page.getByTestId(`remove-${BACKPACK.slug}`).click();
  await expect(page.getByTestId('shopping-cart-badge')).toHaveText('1');
  await page.reload();
  await page.getByTestId('continue-shopping').click();
  await page.getByTestId('shopping-cart-link').click();
  await expect(page.getByTestId('inventory-item-name')).toHaveText([BIKE_LIGHT.name]);
});

/**
 * CRT-05 and CRT-06: cart navigation buttons.
 *
 * @input Product: Backpack.
 *
 * @activities
 * 1. Open cart
 * 2. Click Continue Shopping
 * 3. Add product
 * 4. Open cart
 * 5. Click Checkout
 *
 * @expected Products page opens, then the checkout information page.
 */
test('CRT-05 CRT-06 cart navigation', async ({ page }) => {
  await page.getByTestId('shopping-cart-link').click();
  await page.getByTestId('continue-shopping').click();
  await expect(page).toHaveURL(/inventory\.html/);
  await addToCart(page, BACKPACK.slug);
  await page.getByTestId('shopping-cart-link').click();
  await page.getByTestId('checkout').click();
  await expect(page).toHaveURL(/checkout-step-one/);
});

/**
 * CRT-07: checkout is blocked for an empty cart.
 *
 * @remarks
 * Expected to fail on the live app. A failure here is a defect to report.
 *
 * @input Empty cart.
 *
 * @activities
 * 1. Open cart
 * 2. Click Checkout
 *
 * @expected User stays on the cart page.
 */
test('CRT-07 empty cart checkout', async ({ page }) => {
  await page.getByTestId('shopping-cart-link').click();
  await page.getByTestId('checkout').click();
  await expect(page).toHaveURL(/cart\.html/);
});

/**
 * CRT-08: cart behavior after logout or user change.
 *
 * @remarks
 * Not implemented until the team agrees on the expected result.
 *
 * @input To be agreed.
 *
 * @activities
 * 1. Add items
 * 2. Log out
 * 3. Log in again
 * 4. Open cart
 *
 * @expected To be agreed with the product owner.
 */
test.fixme('CRT-08 cart after logout', async () => {});
