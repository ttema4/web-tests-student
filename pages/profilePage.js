export class ProfilePage {
  constructor(page) {
    this.email = page.getByText('Email:', { exact: true }).locator('xpath=following-sibling::span');
    this.myAdvertisementsLink = page.locator('[data-marker="my-ads-link"]');
  }

  async openMyAdvertisements() {
    await this.myAdvertisementsLink.click();
  }
}
