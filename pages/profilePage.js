export class ProfilePage {
  constructor(page) {
    this.email = page.getByText('Email:', { exact: true }).locator('xpath=following-sibling::span');
  }
}
