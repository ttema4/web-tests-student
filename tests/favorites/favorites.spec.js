import { test, expect } from '../../fixtures/advertisements.fixture.js';
import { advertisementData } from '../../helpers/advertisementData.js';
import { CatalogPage } from '../../pages/catalogPage.js';
import { FavoritesPage } from '../../pages/favoritesPage.js';

async function addFromCatalog(catalog, advertisement) {
  await catalog.search(advertisement.title);
  const card = catalog.card(advertisement.id);
  await expect(card.title).toHaveText(advertisement.title);
  await expect(card.favoriteButton).toHaveAttribute('aria-pressed', 'false');
  await card.toggleFavorite();
  await expect(card.favoriteButton).toHaveAttribute('aria-pressed', 'true');
}

test('F1: избранное пусто для гостя', async ({ page }) => {
  const favorites = new FavoritesPage(page);

  await favorites.open();

  await expect(favorites.heading).toBeVisible();
  await expect(favorites.emptyMessage).toBeVisible();
  await expect(favorites.cards).toHaveCount(0);
});

test('F2: добавленное из каталога объявление появляется в избранном', async ({ page, ads }) => {
  const advertisement = await ads.create();
  const catalog = new CatalogPage(page);
  const favorites = new FavoritesPage(page);

  await catalog.open();
  await addFromCatalog(catalog, advertisement);
  await favorites.open();

  const card = favorites.card(advertisement.id);
  await expect(card.root).toBeVisible();
  await expect(card.title).toHaveText(advertisement.title);
  await expect(card.favoriteButton).toHaveAttribute('aria-pressed', 'true');
});

test('F3: объявление и сердечко сохраняются после обновления избранного', async ({ page, ads }) => {
  const advertisement = await ads.create();
  const catalog = new CatalogPage(page);
  const favorites = new FavoritesPage(page);

  await catalog.open();
  await addFromCatalog(catalog, advertisement);
  await favorites.open();
  await expect(favorites.card(advertisement.id).title).toHaveText(advertisement.title);
  await page.reload();

  const card = favorites.card(advertisement.id);
  await expect(card.root).toBeVisible();
  await expect(card.title).toHaveText(advertisement.title);
  await expect(card.favoriteButton).toHaveAttribute('aria-pressed', 'true');
});

test('F4: удаление единственного объявления очищает избранное и снимает сердечко', async ({ page, ads }) => {
  const advertisement = await ads.create();
  const catalog = new CatalogPage(page);
  const favorites = new FavoritesPage(page);

  await catalog.open();
  await addFromCatalog(catalog, advertisement);
  await favorites.open();
  const card = favorites.card(advertisement.id);
  await expect(card.title).toHaveText(advertisement.title);
  await card.toggleFavorite();

  await expect(card.root).toHaveCount(0);
  await expect(favorites.emptyMessage).toBeVisible();
  await expect(favorites.cards).toHaveCount(0);
  await catalog.open();
  await catalog.search(advertisement.title);
  const catalogCard = catalog.card(advertisement.id);
  await expect(catalogCard.title).toHaveText(advertisement.title);
  await expect(catalogCard.favoriteButton).toHaveAttribute('aria-pressed', 'false');
});

test('F5: поиск без совпадений показывает пустую выдачу и сохраняет оба избранных объявления', async ({ page, ads }) => {
  const first = await ads.create();
  const second = await ads.create();
  const missingTitle = advertisementData().title;
  const catalog = new CatalogPage(page);
  const favorites = new FavoritesPage(page);

  await catalog.open();
  await addFromCatalog(catalog, first);
  await addFromCatalog(catalog, second);
  await favorites.open();
  await expect(favorites.card(first.id).title).toHaveText(first.title);
  await expect(favorites.card(second.id).title).toHaveText(second.title);
  await favorites.search(missingTitle);

  await expect(favorites.emptyMessage).toBeVisible();
  await expect(favorites.cards).toHaveCount(0);
  await favorites.search('');
  for (const advertisement of [first, second]) {
    const card = favorites.card(advertisement.id);
    await expect(card.root).toBeVisible();
    await expect(card.title).toHaveText(advertisement.title);
    await expect(card.favoriteButton).toHaveAttribute('aria-pressed', 'true');
  }
  await expect(favorites.cards).toHaveCount(2);
});
