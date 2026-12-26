/**
 * Login requirements (LOG-01 to LOG-11).
 *
 * @packageDocumentation
 */
import { test, expect } from '@playwright/test';
import { PASSWORD, USER, login, submitLogin } from './helpers';

/**
 * LOG-01: valid credentials open the Products page.
 *
 * @input Valid USER and PASSWORD.
 *
 * @activities
 * 1. Open login page
 * 2. Enter credentials
 * 3. Click Login
 *
 * @expected Products page opens with the title "Products".
 */
test('LOG-01 valid login', async ({ page }) => {
  await login(page);
  await expect(page.getByTestId('title')).toHaveText('Products');
});

/** Data for rejected logins: LOG-02 to LOG-05, LOG-09 and LOG-10. */
/**
   * LOG-02 empty username.
   *
   * @input Username: `''`. Password: `PASSWORD`.
   *
   * @activities
   * 1. Open login page
   * 2. Enter the values
   * 3. Click Login
   *
   * @expected Error contains "Username is required" and the user stays on the login page.
   */
/**
 * LOG-03 empty password.
 *
 * @input Username: `USER`. Password: `''`.
 *
 * @activities
 * 1. Open login page
 * 2. Enter the values
 * 3. Click Login
 *
 * @expected Error contains "Password is required" and the user stays on the login page.
 */
/**
 * LOG-04 wrong username.
 *
 * @input Username: `'nobody'`. Password: `PASSWORD`.
 *
 * @activities
 * 1. Open login page
 * 2. Enter the values
 * 3. Click Login
 *
 * @expected Error contains "do not match" and the user stays on the login page.
 */
/**
 * LOG-04 wrong password.
 *
 * @input Username: `USER`. Password: `'wrong'`.
 *
 * @activities
 * 1. Open login page
 * 2. Enter the values
 * 3. Click Login
 *
 * @expected Error contains "do not match" and the user stays on the login page.
 */
/**
   * LOG-05 locked user.
   *
   * @input Username: `'locked_out_user'`. Password: `PASSWORD`.
   *
   * @activities
   * 1. Open login page
   * 2. Enter the values
   * 3. Click Login
   *
   * @expected Error contains "locked out" and the user stays on the login page.
   */
/**
 * LOG-09 username case.
 *
 * @input Username: `USER.toUpperCase()`. Password: `PASSWORD`.
 *
 * @activities
 * 1. Open login page
 * 2. Enter the values
 * 3. Click Login
 *
 * @expected Error contains "do not match" and the user stays on the login page.
 */
/**
 * LOG-09 password case.
 *
 * @input Username: `USER`. Password: `PASSWORD.toUpperCase()`.
 *
 * @activities
 * 1. Open login page
 * 2. Enter the values
 * 3. Click Login
 *
 * @expected Error contains "do not match" and the user stays on the login page.
 */
/**
 * LOG-10 spaces in username.
 *
 * @input Username: `` ${USER} ``. Password: `PASSWORD`.
 *
 * @activities
 * 1. Open login page
 * 2. Enter the values
 * 3. Click Login
 *
 * @expected Error contains "do not match" and the user stays on the login page.
 */
/**
 * LOG-10 spaces in password.
 *
 * @input Username: `USER`. Password: `` ${PASSWORD} ``.
 *
 * @activities
 * 1. Open login page
 * 2. Enter the values
 * 3. Click Login
 *
 * @expected Error contains "do not match" and the user stays on the login page.
 */
const rejected = [
  { id: 'LOG-02 empty username', user: '', pass: PASSWORD, error: 'Username is required' },
  { id: 'LOG-03 empty password', user: USER, pass: '', error: 'Password is required' },
  { id: 'LOG-04 wrong username', user: 'nobody', pass: PASSWORD, error: 'do not match' },
  { id: 'LOG-04 wrong password', user: USER, pass: 'wrong', error: 'do not match' },
  { id: 'LOG-05 locked user', user: 'locked_out_user', pass: PASSWORD, error: 'locked out' },
  { id: 'LOG-09 username case', user: USER.toUpperCase(), pass: PASSWORD, error: 'do not match' },
  { id: 'LOG-09 password case', user: USER, pass: PASSWORD.toUpperCase(), error: 'do not match' },
  { id: 'LOG-10 spaces in username', user: ` ${USER} `, pass: PASSWORD, error: 'do not match' },
  { id: 'LOG-10 spaces in password', user: USER, pass: ` ${PASSWORD} `, error: 'do not match' },
];

for (const c of rejected) {
  /**
   * Rejected login shows the expected error and stays on the login page.
   *
   * @input `c.user` and `c.pass` from the `rejected` table.
   *
   * @activities
   * 1. Open login page
   * 2. Enter the row values
   * 3. Click Login
   *
   * @expected Error contains `c.error`. The user does not reach Products.
   */
  test(c.id, async ({ page }) => {
    await submitLogin(page, c.user, c.pass);
    await expect(page.getByTestId('error')).toContainText(c.error);
    await expect(page).not.toHaveURL(/inventory/);
  });
}

/**
 * LOG-06: the password field is masked.
 *
 * @input None.
 *
 * @activities
 * 1. Open login page
 * 2. Inspect the password field
 *
 * @expected Field type is "password".
 */
test('LOG-06 password masked', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByTestId('password')).toHaveAttribute('type', 'password');
});

/**
 * LOG-07: the error message can be closed.
 *
 * @input Empty username and password.
 *
 * @activities
 * 1. Click Login
 * 2. Click the close button on the error
 *
 * @expected Error message disappears.
 */
test('LOG-07 close error', async ({ page }) => {
  await submitLogin(page, '', '');
  await page.getByTestId('error-button').click();
  await expect(page.getByTestId('error')).toBeHidden();
});

/**
 * LOG-08: the Enter key submits the form.
 *
 * @input Valid USER and PASSWORD.
 *
 * @activities
 * 1. Enter credentials
 * 2. Press Enter in the password field
 *
 * @expected Products page opens.
 */
test('LOG-08 Enter submits', async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('username').fill(USER);
  await page.getByTestId('password').fill(PASSWORD);
  await page.getByTestId('password').press('Enter');
  await expect(page).toHaveURL(/inventory/);
});

/**
 * LOG-11: long text and special characters do not crash the page.
 *
 * @input 5,000 characters as username; symbols, Thai text and emoji as password.
 *
 * @activities
 * 1. Enter the values
 * 2. Click Login
 *
 * @expected An error is shown and there is no page script error.
 */
test('LOG-11 unusual input', async ({ page }) => {
  const errors: Error[] = [];
  page.on('pageerror', (e) => errors.push(e));
  await submitLogin(page, 'a'.repeat(5000), '!@#$%^&*()<>"\'ไทย😀');
  await expect(page.getByTestId('error')).toBeVisible();
  expect(errors).toEqual([]);
});
