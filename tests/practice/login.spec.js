import { test, expect } from '@playwright/test';
import { studentEmail } from '../../helpers/studentEmail.js';
import { LoginPopupPage } from '../../pages/loginPopupPage.js';
import { MainPage } from '../../pages/mainPage.js';

test('Пустая форма показывает ошибки email и пароля', async ({ page }) => {
  const mainPage = new MainPage(page);
  const loginPopup = new LoginPopupPage(page);

  await mainPage.open();
  await mainPage.openLogin();
  await loginPopup.submit();

  await expect(loginPopup.emailError).toHaveText('Email обязателен');
  await expect(loginPopup.passwordError).toHaveText('Пароль обязателен');
});

test('Поле email сохраняет введённый адрес', async ({ page }) => {
  const mainPage = new MainPage(page);
  const loginPopup = new LoginPopupPage(page);
  const email = studentEmail();

  await mainPage.open();
  await mainPage.openLogin();
  await loginPopup.fillEmail(email);

  await expect(loginPopup.emailInput).toHaveValue(email);
});

test('Ссылка регистрации открывает страницу регистрации', async ({ page }) => {
  const mainPage = new MainPage(page);
  const loginPopup = new LoginPopupPage(page);

  await mainPage.open();
  await mainPage.openLogin();
  await loginPopup.openRegistration();

  await expect(page).toHaveURL(/\/auth\/register$/);
  await expect(page.getByRole('heading', { name: 'Регистрация', exact: true })).toBeVisible();
});
