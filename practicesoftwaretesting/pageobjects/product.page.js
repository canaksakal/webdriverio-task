const { $, browser } = require("@wdio/globals");
const BasePage = require("./base.page");
const { toCents } = require("../helpers/money.helper");

class ProductPage extends BasePage {
  constructor() {
    super("/product");
  }

  get quantityInput() {
    return $('[data-test="quantity"]');
  }
  get addToCartButton() {
    return $('[data-test="add-to-cart"]');
  }
  get addToFavoritesButton() {
    return $('[data-test="add-to-favorites"]');
  }
  get unitPrice() {
    return $('[data-test="unit-price"]');
  }

  async openById(productId) {
    await browser.url(`${this.path}/${productId}`);
    await this.waitForLoaded();
  }

  async waitForLoaded() {
    await this.addToCartButton.waitForDisplayed();
  }

  async addToCart(quantity) {
    await this.quantityInput.waitForEnabled({
      timeoutMsg:
        "Quantity input is disabled - the product is probably out of stock",
    });
    await this.quantityInput.setValue(String(quantity));
    await this.addToCartButton.click();
  }

  async addToFavorites() {
    await this.addToFavoritesButton.click();
  }
  async getUnitPrice() {
    return toCents(await this.unitPrice.getText());
  }
}

module.exports = new ProductPage();
