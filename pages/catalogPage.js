import { BasePage } from './basePage.js';
import { AdvertisementCard } from '../components/advertisementCard.js';

export class CatalogPage extends BasePage {
  constructor(page) {
    super(page);
    this.searchInput = page.locator('[data-marker="search-input"]');
  }

  card(id) {
    return new AdvertisementCard(this.page, id);
  }

  async search(title) {
    await this.searchInput.fill(title);
  }
}
