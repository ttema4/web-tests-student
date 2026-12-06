import { test as base, expect } from './auth.fixture.js';
import { baseURL } from '../configs/environment.js';
import { isAdvertisementCreation, TestAdvertisements } from '../helpers/advertisements.js';

export const test = base.extend({
  ads: async ({ request, sellerAuth }, use) => {
    const ads = new TestAdvertisements(request, sellerAuth, baseURL);
    try {
      await use(ads);
    } finally {
      await ads.cleanup();
    }
  },
});

export const sellerTest = test.extend({
  _trackCreatedAdvertisements: [async ({ page, ads }, use) => {
    const stop = ads.watch(page);
    try {
      await use();
    } finally {
      await stop();
    }
  }, { auto: true }],

  creationRequests: async ({ page }, use) => {
    const requests = [];
    const listener = request => {
      if (isAdvertisementCreation(request, baseURL)) requests.push(request.url());
    };
    page.on('request', listener);
    try {
      await use(requests);
    } finally {
      page.off('request', listener);
    }
  },
});

export { expect };
