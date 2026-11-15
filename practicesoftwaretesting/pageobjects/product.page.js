const { $ } = require("@wdio/globals");
const BasePage = require("./base.page");

class ProductPage extends BasePage {
  get quantityInput() {
    return $('[data-test="quantity"]');
  }
  get addToCartButton() {
    return $('[data-test="add-to-cart"]');
  }
  get addToFavoritesButton() {
    return $('[data-test="add-to-favorites"]');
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
}

module.exports = new ProductPage();
