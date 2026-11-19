const { $, $$, browser } = require("@wdio/globals");
const BasePage = require("./base.page");
const { isSorted } = require("../helpers/sorting.helper");

class ProductSortingPage extends BasePage {
  constructor() {
    super("/");
  }

  async open() {
    await super.open();
    await this.sortingSelect.waitForDisplayed();
  }

  get sortingSelect() {
    return $('[data-test="sort"]');
  }
  get productNames() {
    return $$('[data-test="product-name"]');
  }
  get productPrices() {
    return $$('[data-test="product-price"]');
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

  async getValuesFor(read) {
    const readers = {
      names: () => this.getProductNames(),
      prices: () => this.getProductPrices(),
    };
    const reader = readers[read];
    if (!reader) {
      throw new Error(`Unknown sorting field "${read}"`);
    }
    return reader();
  }

  async waitForSorted({ read, compare }, sortingType) {
    let values = [];
    await browser.waitUntil(
      async () => {
        values = await this.getValuesFor(read);
        return values.length > 1 && isSorted(values, compare);
      },
      { timeoutMsg: `Products are not ordered by "${sortingType}"` },
    );
    return values;
  }
}

module.exports = new ProductSortingPage();
