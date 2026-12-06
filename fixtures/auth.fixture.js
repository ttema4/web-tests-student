import { test as base, expect } from '@playwright/test';
import { baseURL, loadCredentials } from '../configs/environment.js';
import { applyAuthToLocalStorage, login } from '../helpers/auth.js';

export const test = base.extend({
  sellerAuth: async ({ playwright }, use) => {
    const request = await playwright.request.newContext({ baseURL });
    try {
      await use(await login(request, loadCredentials()));
    } finally {
      await request.dispose();
    }
  },

  authedPage: async ({ page, sellerAuth }, use) => {
    await applyAuthToLocalStorage(page, sellerAuth, baseURL);
    await use(page);
  },
});

export { expect };
