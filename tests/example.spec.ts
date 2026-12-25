// import {test, expect , type Page, type Locator} from '@playwright/test';
import {test, expect } from '@playwright/test';
import { stripTypeScriptTypes } from 'node:module'

test('has title', async({page}) => {
  await page.goto('https://playwright.dev')

  //Expect a title "to contain" a substring
  await expect(page).toHaveTitle(/Playwright/)

})

test('user can log in', async ({ page }) => {
  await page.goto('https://www.saucedemo.com');
  await page.getByPlaceholder('Username').fill('standard_user');
  await page.getByPlaceholder('Password').fill('secret_sauce');
  await page.getByRole('button', { name: 'Login' }).click();
  await expect(page).toHaveURL(/inventory/);
});