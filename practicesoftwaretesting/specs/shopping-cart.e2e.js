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
    await expectWdio(CartPage.header.cartLink).not.toBeDisplayed();
  });

  successfulCartAdditions.forEach(({ product, quantity, successMessage }) => {
    it(`User adds ${quantity} units of "${product}" to the cart successfully`, async () => {
      await openProductDetails(product);
      const expectedUnitPrice = await ProductPage.getUnitPrice();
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
      item.unitPrice.should.equal(
        expectedUnitPrice,
        "unit price in cart should match product page",
      );
      item.linePrice.should.equal(
        expectedUnitPrice * quantity,
        "line price should be unit price × quantity",
      );

      const expectedTotal = items.reduce((sum, i) => sum + i.linePrice, 0);
      (await CartPage.getCartTotal()).should.equal(
        expectedTotal,
        "cart total should equal sum of line prices",
      );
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
      await expectWdio(CartPage.cartComponent).toExist();
      chai.expect(
        await CartPage.hasNoCart(),
        "no cart should be created after a failed add",
      ).to.be.true;
      await expectWdio(CartPage.header.cartLink).not.toBeDisplayed();
      await expectWdio(CartPage.rows).toBeElementsArrayOfSize(0);
    });
  });
});
