
class FavoriteCard {
  constructor(rootElement) {
    this.root = rootElement;
  }

  get name() {
    return this.root.$('[data-test="product-name"]');
  }
  get deleteButton() {
    return this.root.$('[data-test="delete"]');
  }

  async getName() {
    return (await this.name.getText()).trim();
  }

  async remove() {
    await this.deleteButton.click();
  }
}

module.exports = FavoriteCard;
