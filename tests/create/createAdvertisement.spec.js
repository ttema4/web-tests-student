import { sellerTest as test, expect } from '../../fixtures/advertisements.fixture.js';
import { advertisementData } from '../../helpers/advertisementData.js';
import { isAdvertisementCreation } from '../../helpers/advertisements.js';
import { baseURL } from '../../configs/environment.js';
import { CreateAdvertisementPage } from '../../pages/createAdvertisementPage.js';
import { AdvertisementPage } from '../../pages/advertisementPage.js';
import { MainPage } from '../../pages/mainPage.js';
import { ProfilePage } from '../../pages/profilePage.js';
import { MyAdvertisementsPage } from '../../pages/myAdvertisementsPage.js';
import { CatalogPage } from '../../pages/catalogPage.js';

test('C1: публикация видна в моих объявлениях, поиске и карточке со всеми полями', async ({ authedPage: page, ads }) => {
  const form = new CreateAdvertisementPage(page);
  const detail = new AdvertisementPage(page);
  const main = new MainPage(page);
  const profile = new ProfilePage(page);
  const myAdvertisements = new MyAdvertisementsPage(page);
  const catalog = new CatalogPage(page);
  const data = advertisementData({ price: 5678, quantity: 3 });

  await form.open();
  await form.fill(data);
  const [response] = await Promise.all([
    page.waitForResponse(response => isAdvertisementCreation(response.request(), baseURL)),
    form.submit(),
  ]);
  expect(response.status()).toBe(201);
  const created = ads.register(await response.json());

  await expect(page).toHaveURL(/\/my\/advertisements$/);
  await main.openProfile();
  await expect(page).toHaveURL(/\/my\/profile$/);
  await profile.openMyAdvertisements();
  await expect(myAdvertisements.heading).toBeVisible();
  await expect(myAdvertisements.cardTitle(created.id)).toHaveText(data.title);

  await catalog.open();
  const [searchResponse] = await Promise.all([
    page.waitForResponse(response => {
      const url = new URL(response.url());
      return response.request().method() === 'GET'
        && url.origin === new URL(baseURL).origin
        && url.pathname === '/api/v1/advertisements'
        && url.searchParams.get('search') === data.title;
    }),
    catalog.search(data.title),
  ]);
  expect(searchResponse.status()).toBe(200);
  await expect(catalog.cards).toHaveCount(1);
  const card = catalog.card(created.id);
  await expect(card.title).toHaveText(data.title);
  await card.open();

  await expect(page).toHaveURL(new URL(`/advertisements/${created.id}`, baseURL).href);
  await expect(detail.title).toHaveText(data.title);
  await expect(detail.description).toHaveText(data.description);
  await expect(detail.price).toHaveText('5 678 ₽');
  await expect(detail.quantity).toHaveText('В наличии 3 шт.');
  const photo = detail.photo(data.title);
  await expect(photo).toBeVisible();
  await expect.poll(() => photo.evaluate(image => image.complete && image.naturalWidth > 0)).toBe(true);
});

test('C2: пустая форма показывает три обязательные ошибки и не создаёт объявление', async ({ authedPage: page, creationRequests }) => {
  const form = new CreateAdvertisementPage(page);

  await form.open();
  await form.submit();

  await expect(form.titleError).toBeVisible();
  await expect(form.titleError).toHaveText('Введите название объявления');
  await expect(form.descriptionError).toBeVisible();
  await expect(form.descriptionError).toHaveText('Добавьте описание');
  await expect(form.photoError).toBeVisible();
  await expect(form.photoError).toHaveText('Загрузите хотя бы одну фотографию');
  await expect(form.form).toBeVisible();
  await expect(page).toHaveURL(/\/advertisements\/create$/);
  await expect(form.title).toHaveValue('');
  await expect(form.description).toHaveValue('');
  expect(creationRequests).toHaveLength(0);
});

test('C4: цена 1 000 001 ₽ отклоняется без отправки и потери заполненных полей', async ({ authedPage: page, creationRequests }) => {
  const form = new CreateAdvertisementPage(page);
  const data = advertisementData({ price: 1_000_001, quantity: 2 });

  await form.open();
  await form.fill(data);
  await form.submit();

  await expect(form.priceError).toBeVisible();
  await expect(form.priceError).toHaveText('Цена не должна превышать 1 000 000 ₽');
  await expect(form.form).toBeVisible();
  await expect(page).toHaveURL(/\/advertisements\/create$/);
  await expect(form.title).toHaveValue(data.title);
  await expect(form.description).toHaveValue(data.description);
  await expect(form.price).toHaveValue(String(data.price));
  await expect(form.quantity).toHaveValue('2');
  await expect(form.photoPreview).toBeVisible();
  await expect(form.titleError).toBeHidden();
  await expect(form.descriptionError).toBeHidden();
  await expect(form.photoError).toBeHidden();
  await expect(form.quantityError).toBeHidden();
  expect(creationRequests).toHaveLength(0);
});

test('C5: количество 101 отклоняется без отправки и потери заполненных полей', async ({ authedPage: page, creationRequests }) => {
  const form = new CreateAdvertisementPage(page);
  const data = advertisementData({ price: 1234, quantity: 101 });

  await form.open();
  await form.fill(data);
  await form.submit();

  await expect(form.quantityError).toBeVisible();
  await expect(form.quantityError).toHaveText('Количество не должно превышать 100');
  await expect(form.form).toBeVisible();
  await expect(page).toHaveURL(/\/advertisements\/create$/);
  await expect(form.title).toHaveValue(data.title);
  await expect(form.description).toHaveValue(data.description);
  await expect(form.price).toHaveValue('1234');
  await expect(form.quantity).toHaveValue(String(data.quantity));
  await expect(form.photoPreview).toBeVisible();
  await expect(form.titleError).toBeHidden();
  await expect(form.descriptionError).toBeHidden();
  await expect(form.photoError).toBeHidden();
  await expect(form.priceError).toBeHidden();
  expect(creationRequests).toHaveLength(0);
});
