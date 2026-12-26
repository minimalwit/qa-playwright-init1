import { expect, type Page } from '@playwright/test';

/** Shared password of all SauceDemo test users. */
export const PASSWORD = 'secret_sauce';

/**
 * User for the main tests.
 *
 * @remarks
 * Set the `SAUCE_USER` environment variable to repeat the suite with another user.
 */
export const USER = process.env.SAUCE_USER ?? 'standard_user';

/** Product used in single-item tests. */
export const BACKPACK = { name: 'Sauce Labs Backpack', slug: 'sauce-labs-backpack' };

/** Second product used in multi-item tests. */
export const BIKE_LIGHT = { name: 'Sauce Labs Bike Light', slug: 'sauce-labs-bike-light' };

/**
 * Fills the login form and submits it.
 *
 * @param page - Playwright page.
 * @param username - Username to type.
 * @param password - Password to type.
 */
export async function submitLogin(page: Page, username = USER, password = PASSWORD): Promise<void> {
  await page.goto('/');
  await page.getByTestId('username').fill(username);
  await page.getByTestId('password').fill(password);
  await page.getByTestId('login-button').click();
}

/**
 * Logs in and waits for the Products page.
 *
 * @param page - Playwright page.
 * @param username - A user who is able to log in.
 */
export async function login(page: Page, username = USER): Promise<void> {
  await submitLogin(page, username);
  await expect(page).toHaveURL(/inventory\.html/);
}

/**
 * Adds products from the Products page.
 *
 * @param page - Playwright page showing the product list.
 * @param slugs - Product slugs, as used in `data-test` attributes.
 */
export async function addToCart(page: Page, ...slugs: string[]): Promise<void> {
  for (const slug of slugs) await page.getByTestId(`add-to-cart-${slug}`).click();
}

/**
 * Goes from the Products page to the checkout information page.
 *
 * @param page - Playwright page.
 */
export async function startCheckout(page: Page): Promise<void> {
  await page.getByTestId('shopping-cart-link').click();
  await page.getByTestId('checkout').click();
}

/**
 * Submits valid customer information and opens the overview.
 *
 * @param page - Playwright page showing the information form.
 */
export async function fillCustomer(page: Page): Promise<void> {
  await page.getByTestId('firstName').fill('Ada');
  await page.getByTestId('lastName').fill('Lovelace');
  await page.getByTestId('postalCode').fill('10110');
  await page.getByTestId('continue').click();
}

/**
 * Converts a price label such as `Tax: $2.40` to a number.
 *
 * @param text - Text that contains one dollar amount.
 * @returns The amount, or `NaN` if none is found.
 */
export function money(text: string): number {
  return Number(text.match(/\$(\d+(?:\.\d+)?)/)?.[1]);
}
