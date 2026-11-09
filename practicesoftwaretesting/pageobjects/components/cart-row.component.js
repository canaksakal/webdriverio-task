
class CartRow {
  constructor(rootElement) {
    this.root = rootElement;
  }

  get title() {
    return this.root.$('[data-test="product-title"]');
  }
  get quantity() {
    return this.root.$('[data-test="product-quantity"]');
  }

  async toItem() {
    return {
      product: (await this.title.getText()).trim(),
      quantity: Number(await this.quantity.getValue()),
    };
  }
}

module.exports = CartRow;
