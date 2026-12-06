import { test, expect } from '@playwright/test';
import { CreateAdvertisementPage } from '../../pages/createAdvertisementPage.js';

test('C3: гость перенаправляется с создания объявления на вход', async ({ page }) => {
  const form = new CreateAdvertisementPage(page);

  await form.open();

  await expect(page).toHaveURL(/\/auth\/login$/);
  await expect(page.getByRole('heading', { name: 'Вход в аккаунт', exact: true })).toBeVisible();
});
