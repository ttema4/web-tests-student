import { BasePage } from './basePage.js';
import { AdvertisementCard } from '../components/advertisementCard.js';

export class FavoritesPage extends BasePage {
  constructor(page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Избранное', exact: true });
    this.emptyMessage = page.getByText('В избранном пока пусто', { exact: true });
    this.cards = page.locator('[data-marker="advertisement-card"]');
    this.searchInput = page.locator('[data-marker="favorites-search"]');
  }

  async open() {
    await super.open('/favorites');
  }

  card(id) {
    return new AdvertisementCard(this.page, id);
  }

  async search(title) {
    await this.searchInput.fill(title);
  }
}
