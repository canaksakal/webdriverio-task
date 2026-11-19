const { toCents } = require("../../helpers/money.helper");

class CartRow {
  constructor(rootElement) {
    this.root = rootElement;
  }
  get unitPrice() {
    return this.root.$('[data-test="product-price"]');
  }
  get linePrice() {
    return this.root.$('[data-test="line-price"]');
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
      unitPrice: toCents(await this.unitPrice.getText()),
      linePrice: toCents(await this.linePrice.getText()),
    };
  }
}

module.exports = CartRow;
