/**
 * Product list and product details requirements (PRD-01 to PRD-12).
 *
 * @packageDocumentation
 */
import { test, expect } from '@playwright/test';
import { BACKPACK, login } from './helpers';

test.beforeEach(async ({ page }) => login(page));

/**
 * PRD-01: six complete product cards are shown.
 *
 * @input Logged in as USER.
 *
 * @activities
 * 1. Open Products page
 * 2. Check each card
 *
 * @expected Six cards, each with image, name, description, price and Add to cart button.
 */
test('PRD-01 product cards', async ({ page }) => {
  const items = page.getByTestId('inventory-item');
  await expect(items).toHaveCount(6);
  for (const item of await items.all()) {
    await expect(item.locator('img')).toBeVisible();
    await expect(item.getByTestId('inventory-item-name')).not.toBeEmpty();
    await expect(item.getByTestId('inventory-item-desc')).not.toBeEmpty();
    await expect(item.getByTestId('inventory-item-price')).toContainText('$');
    await expect(item.getByRole('button', { name: 'Add to cart' })).toBeVisible();
  }
});

/**
 * PRD-02: images match their products.
 *
 * @remarks
 * Compares each image with an approved baseline. Check the first baseline by eye.
 *
 * @input Logged in as USER. Approved baseline images.
 *
 * @activities
 * 1. Open Products page
 * 2. Compare each product image with its baseline
 *
 * @expected All six images match.
 */
test('PRD-02 product images', async ({ page }) => {
  const items = page.getByTestId('inventory-item');
  await expect(items).toHaveCount(6);
  for (let i = 0; i < 6; i++) {
    await expect(items.nth(i).locator('img')).toHaveScreenshot(`product-${i}.png`);
  }
});

/**
 * PRD-03: the default order is Name (A to Z).
 *
 * @input Logged in as USER.
 *
 * @activities
 * 1. Open Products page
 * 2. Read product names
 *
 * @expected Six names in A to Z order.
 */
test('PRD-03 default sort', async ({ page }) => {
  const names = await page.getByTestId('inventory-item-name').allTextContents();
  expect(names).toHaveLength(6);
  expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
});

/**
 * PRD-04: name sorting works in both directions.
 *
 * @input Sort options "za" and "az".
 *
 * @activities
 * 1. Select Z to A
 * 2. Check order
 * 3. Select A to Z
 * 4. Check order
 *
 * @expected Names follow the selected order.
 */
test('PRD-04 sort by name', async ({ page }) => {
  const list = page.getByTestId('inventory-item-name');
  const sorted = (await list.allTextContents()).sort((a, b) => a.localeCompare(b));
  await page.getByTestId('product-sort-container').selectOption('za');
  await expect(list).toHaveText([...sorted].reverse());
  await page.getByTestId('product-sort-container').selectOption('az');
  await expect(list).toHaveText(sorted);
});

/**
 * PRD-05: price sorting is numeric in both directions.
 *
 * @input Sort options "lohi" and "hilo".
 *
 * @activities
 * 1. Select each option
 * 2. Read prices
 *
 * @expected Prices are in ascending, then descending numeric order.
 */
test('PRD-05 sort by price', async ({ page }) => {
  const list = page.getByTestId('inventory-item-price');
  const num = (s: string) => Number(s.replace('$', ''));
  for (const [option, sign] of [['lohi', 1], ['hilo', -1]] as const) {
    await page.getByTestId('product-sort-container').selectOption(option);
    const prices = (await list.allTextContents()).map(num);
    expect(prices).toEqual([...prices].sort((a, b) => sign * (a - b)));
  }
});

/**
 * PRD-06 and PRD-07: add and remove update the button and badge.
 *
 * @input Product: Backpack.
 *
 * @activities
 * 1. Click Add to cart
 * 2. Check badge
 * 3. Click Remove
 *
 * @expected Badge shows 1, then disappears. Add to cart button returns.
 */
test('PRD-06 PRD-07 add and remove', async ({ page }) => {
  await page.getByTestId(`add-to-cart-${BACKPACK.slug}`).click();
  await expect(page.getByTestId('shopping-cart-badge')).toHaveText('1');
  await page.getByTestId(`remove-${BACKPACK.slug}`).click();
  await expect(page.getByTestId(`add-to-cart-${BACKPACK.slug}`)).toBeVisible();
  await expect(page.getByTestId('shopping-cart-badge')).toBeHidden();
});

/**
 * PRD-08 and PRD-09: name and image links open a matching details page.
 *
 * @input All six products.
 *
 * @activities
 * 1. Open each product by name and by image
 * 2. Compare details
 * 3. Go back
 *
 * @expected Name, description, price and image match the list.
 */
test('PRD-08 PRD-09 details match list', async ({ page }) => {
  for (let i = 0; i < 6; i++) {
    for (const target of ['name', 'image']) {
      const card = page.getByTestId('inventory-item').nth(i);
      const name = await card.getByTestId('inventory-item-name').innerText();
      const desc = await card.getByTestId('inventory-item-desc').innerText();
      const price = await card.getByTestId('inventory-item-price').innerText();
      const src = await card.locator('img').getAttribute('src');
      await (target === 'name' ? card.getByTestId('inventory-item-name') : card.locator('img')).click();
      await expect(page.getByTestId('inventory-item-name')).toHaveText(name);
      await expect(page.getByTestId('inventory-item-desc')).toHaveText(desc);
      await expect(page.getByTestId('inventory-item-price')).toHaveText(price);
      await expect(page.locator('img.inventory_details_img')).toHaveAttribute('src', src!);
      await page.getByTestId('back-to-products').click();
    }
  }
});

/**
 * PRD-10 and PRD-11: add, remove and go back on the details page.
 *
 * @input Product: Backpack.
 *
 * @activities
 * 1. Open details
 * 2. Add
 * 3. Remove
 * 4. Click Back to products
 *
 * @expected Badge shows 1, then disappears. Products page opens.
 */
test('PRD-10 PRD-11 details actions', async ({ page }) => {
  await page.getByText(BACKPACK.name).click();
  await page.getByTestId('add-to-cart').click();
  await expect(page.getByTestId('shopping-cart-badge')).toHaveText('1');
  await page.getByTestId('remove').click();
  await expect(page.getByTestId('shopping-cart-badge')).toBeHidden();
  await page.getByTestId('back-to-products').click();
  await expect(page).toHaveURL(/inventory\.html/);
});

/**
 * PRD-12: an unknown product ID shows a "not found" result.
 *
 * @input Product ID 9999.
 *
 * @activities
 * 1. Open the details URL with this ID
 *
 * @expected A "not found" message is shown.
 */
test('PRD-12 invalid product id', async ({ page }) => {
  await page.goto('/inventory-item.html?id=9999');
  await expect(page.getByTestId('inventory-item-name')).toContainText(/not found/i);
});
