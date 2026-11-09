const { $, $$ } = require("@wdio/globals");
const Page = require("./page");

class ProductSortingPage extends Page {
  get sortingSelect() {
    return $('[data-test="sort"]');
  }
  get productNames() {
    return $$('[data-test="product-name"]');
  }
  get productPrices() {
    return $$('[data-test="product-price"]');
  }

  constructor() {
    super("/");
  }

  async open() {
    await super.open();
    await this.sortingSelect.waitForDisplayed();
  }

  async selectSortingOption(value) {
    await this.sortingSelect.selectByAttribute("value", value);
  }

  async waitForProductsDisplayed() {
    await this.productNames[0].waitForDisplayed();
  }

  async getProductNames() {
    const names = [];
    for (const product of await this.productNames) {
      names.push((await product.getText()).trim());
    }
    return names;
  }

  async getProductPrices() {
    const prices = [];
    for (const product of await this.productPrices) {
      const priceText = await product.getText();
      prices.push(parseFloat(priceText.replace(/[^\d.]/g, "")));
    }
    return prices;
  }
}

module.exports = new ProductSortingPage();
