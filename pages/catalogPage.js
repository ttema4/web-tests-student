import { BasePage } from './basePage.js';
import { AdvertisementCard } from '../components/advertisementCard.js';

export class CatalogPage extends BasePage {
  constructor(page) {
    super(page);
    this.searchInput = page.locator('[data-marker="search-input"]');
    this.cards = page.locator('[data-marker="advertisement-card"]');
  }

  card(id) {
    return new AdvertisementCard(this.page, id);
  }

  async search(title) {
    await this.searchInput.fill(title);
  }
}
