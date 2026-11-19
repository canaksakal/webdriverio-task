const { browser, $, $$ } = require("@wdio/globals");
const BasePage = require("./base.page");
const CartRow = require("./components/cart-row.component");
const { toCents } = require("../helpers/money.helper");

class CartPage extends BasePage {
  constructor() {
    super("/checkout");
  }
  get cartLink() {
    return $('[data-test="nav-cart"]');
  }
  get rows() {
    return $$('tr:has([data-test="product-title"])');
  }
  get emptyCartMessage() {
    return $("p*=The cart is empty");
  }
  get cartComponent() {
    return $("app-cart");
  }
  get cartTotal() {
    return $('[data-test="cart-total"]');
  }

  async hasNoCart() {
    const cartId = await browser.execute(() =>
      sessionStorage.getItem("cart_id"),
    );
    return cartId === null;
  }

  async waitForCartToLoad() {
    await this.cartComponent.waitForExist();
    await browser.waitUntil(
      async () =>
        (await this.hasNoCart()) ||
        (await this.rows).length > 0 ||
        (await this.emptyCartMessage.isDisplayed()),
      {
        timeoutMsg:
          'Cart did not load: a cart exists but shows no product rows and no "cart is empty" message',
      },
    );
  }

  async getCartItems() {
    await this.waitForCartToLoad();

    const rows = await this.rows.map((row) => new CartRow(row));
    const items = [];
    for (const row of rows) {
      items.push(await row.toItem());
    }
    return items;
  }
  async getCartTotal() {
    return toCents(await this.cartTotal.getText());
  }
}

module.exports = new CartPage();
