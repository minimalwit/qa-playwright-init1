/**
 * Checkout requirements (CHK-01 to CHK-13).
 *
 * @packageDocumentation
 */
import { test, expect } from '@playwright/test';
import { BACKPACK, BIKE_LIGHT, addToCart, fillCustomer, login, money, startCheckout } from './helpers';

test.beforeEach(async ({ page }) => {
  await login(page);
  await addToCart(page, BACKPACK.slug, BIKE_LIGHT.slug);
  await startCheckout(page);
});

/**
 * CHK-01: each field is required and has its own error.
 *
 * @input Fields filled one at a time.
 *
 * @activities
 * 1. Click Continue
 * 2. Enter first name, Continue
 * 3. Enter last name, Continue
 *
 * @expected Errors ask for First Name, then Last Name, then Postal Code.
 */
test('CHK-01 required fields', async ({ page }) => {
  const next = page.getByTestId('continue');
  const error = page.getByTestId('error');
  await next.click();
  await expect(error).toContainText('First Name is required');
  await page.getByTestId('firstName').fill('Ada');
  await next.click();
  await expect(error).toContainText('Last Name is required');
  await page.getByTestId('lastName').fill('Lovelace');
  await next.click();
  await expect(error).toContainText('Postal Code is required');
});

/**
 * CHK-02: fields keep exactly what is typed.
 *
 * @input Anne-Marie, O'Neil, SW1A 1AA.
 *
 * @activities
 * 1. Type each value
 * 2. Read each field
 *
 * @expected Each field holds exactly the typed value.
 */
test('CHK-02 input is kept', async ({ page }) => {
  const values = { firstName: 'Anne-Marie', lastName: "O'Neil", postalCode: 'SW1A 1AA' };
  for (const [field, value] of Object.entries(values)) {
    await page.getByTestId(field).pressSequentially(value);
  }
  for (const [field, value] of Object.entries(values)) {
    await expect(page.getByTestId(field)).toHaveValue(value);
  }
});

for (const bad of ['   ', '@#$%']) {
  /**
   * CHK-03: invalid data is rejected.
   *
   * @remarks
   * The live app may accept it. Report that as a defect or validation gap.
   *
   * @input `bad`: three spaces, or "\@#$%", in all three fields.
   *
   * @activities
   * 1. Fill all fields
   * 2. Click Continue
   *
   * @expected User stays on the information page.
   */
  test(`CHK-03 reject "${bad}"`, async ({ page }) => {
    for (const field of ['firstName', 'lastName', 'postalCode']) await page.getByTestId(field).fill(bad);
    await page.getByTestId('continue').click();
    await expect(page).toHaveURL(/checkout-step-one/);
  });
}

/**
 * CHK-04: Cancel on the information page returns to the cart.
 *
 * @input Logged in as USER with Backpack and Bike Light in the cart, on checkout information page.
 *
 * @activities
 * 1. Click Cancel
 *
 * @expected Cart page opens.
 */
test('CHK-04 cancel information', async ({ page }) => {
  await page.getByTestId('cancel').click();
  await expect(page).toHaveURL(/cart\.html/);
});

/**
 * CHK-05 to CHK-09: overview items, information and calculations.
 *
 * @input Ada, Lovelace, 10110. Two products.
 *
 * @activities
 * 1. Submit information
 * 2. Read items, payment, shipping and totals
 * 3. Calculate sum and 8% tax
 *
 * @expected Items, subtotal, tax and total are correct. Payment and shipping are shown.
 */
test('CHK-05 to CHK-09 overview', async ({ page }) => {
  await fillCustomer(page);
  await expect(page.getByTestId('inventory-item-name')).toHaveText([BACKPACK.name, BIKE_LIGHT.name]);
  await expect(page.getByTestId('payment-info-value')).not.toBeEmpty();
  await expect(page.getByTestId('shipping-info-value')).not.toBeEmpty();

  const prices = await page.getByTestId('inventory-item-price').allTextContents();
  const cents = (n: number) => Math.round(n * 100);
  const sum = prices.reduce((total, p) => total + cents(money(p)), 0);
  const read = async (id: string) => cents(money(await page.getByTestId(id).innerText()));
  const subtotal = await read('subtotal-label');
  const tax = await read('tax-label');

  expect(subtotal).toBe(sum);
  expect(tax).toBe(Math.round(subtotal * 0.08));
  expect(await read('total-label')).toBe(subtotal + tax);
});

/**
 * CHK-10: Cancel on the overview keeps the cart.
 *
 * @input Ada, Lovelace, 10110.
 *
 * @activities
 * 1. Submit information
 * 2. Click Cancel
 *
 * @expected Products page opens and badge still shows 2.
 */
test('CHK-10 cancel overview', async ({ page }) => {
  await fillCustomer(page);
  await page.getByTestId('cancel').click();
  await expect(page).toHaveURL(/inventory\.html/);
  await expect(page.getByTestId('shopping-cart-badge')).toHaveText('2');
});

/**
 * CHK-11 to CHK-13: finish, go home, and use browser Back safely.
 *
 * @input Ada, Lovelace, 10110.
 *
 * @activities
 * 1. Submit information
 * 2. Click Finish
 * 3. Click Back Home
 * 4. Press browser Back twice
 *
 * @expected Confirmation is shown, cart is empty, and no items return to the old overview.
 */
test('CHK-11 to CHK-13 finish order', async ({ page }) => {
  await fillCustomer(page);
  await page.getByTestId('finish').click();
  await expect(page.getByTestId('complete-header')).toContainText('Thank you');
  await expect(page.getByTestId('shopping-cart-badge')).toBeHidden();
  await page.getByTestId('back-to-products').click();
  await expect(page).toHaveURL(/inventory\.html/);
  await page.goBack();
  await page.goBack();
  await expect(page).toHaveURL(/checkout-step-two/);
  await expect(page.getByTestId('inventory-item')).toHaveCount(0);
});
