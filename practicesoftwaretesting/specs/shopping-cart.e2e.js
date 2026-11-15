const chai = require("chai");
const { expect: expectWdio } = require("@wdio/globals");
chai.should();
const ProductPage = require("../pageobjects/product.page");
const { openProductDetails } = require("../helpers/product.helper");
const CartPage = require("../pageobjects/cart.page");
const { clearSession } = require("../helpers/session.helper");
const {
  successfulCartAdditions,
  failedCartAdditions,
} = require("../data/shopping-cart.data");

describe("Feature: Shopping cart", () => {
  beforeEach(async () => {
    await clearSession();
    await expectWdio(CartPage.cartLink).not.toBeDisplayed();
  });

  successfulCartAdditions.forEach(({ product, quantity, successMessage }) => {
    it(`User adds ${quantity} units of "${product}" to the cart successfully`, async () => {
      await openProductDetails(product);
      await ProductPage.addToCart(quantity);
      await expectWdio(ProductPage.toast.root).toHaveText(
        expectWdio.stringContaining(successMessage),
        { ignoreCase: true },
      );

      await CartPage.open();
      const items = await CartPage.getCartItems();
      const item = items.find((i) => i.product === product);
      chai.expect(item, `"${product}" should be in the cart`).to.exist;
      item.quantity.should.equal(quantity);
    });
  });

  failedCartAdditions.forEach(({ product, quantity, errorMessage }) => {
    it(`User adds too many units (${quantity}) of "${product}" and it fails`, async () => {
      await openProductDetails(product);
      await ProductPage.addToCart(quantity);
      await expectWdio(ProductPage.toast.root).toHaveText(
        expectWdio.stringContaining(errorMessage),
        { ignoreCase: true },
      );

      await CartPage.open();
      const items = await CartPage.getCartItems();
      items.map((i) => i.product).should.not.include(product);
    });
  });
});
