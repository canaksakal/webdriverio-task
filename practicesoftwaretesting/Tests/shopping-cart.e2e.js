const chai = require("chai");
const { expect: expectWdio } = require("@wdio/globals");
chai.should();
const { openProductDetails } = require("../Business/helpers/product.helper");
const { clearSession } = require("../Business/helpers/session.helper");
const {
  successfulCartAdditions,
  failedCartAdditions,
} = require("../Data/shopping-cart.data");
const { pages } = require("../Business/pageobjects");

describe("Feature: Shopping cart", () => {
  beforeEach(async () => {
    await clearSession();
    await expectWdio(pages("cart").header.cartLink).not.toBeDisplayed();
  });

  successfulCartAdditions.forEach(({ product, quantity, successMessage }) => {
    it(`User adds ${quantity} units of "${product}" to the cart successfully`, async () => {
      await openProductDetails(product);
      const expectedUnitPrice = await pages("product").getUnitPrice();
      await pages("product").addToCart(quantity);
      await expectWdio(pages("product").toast.root).toHaveText(
        expectWdio.stringContaining(successMessage),
        { ignoreCase: true },
      );

      await pages("cart").open();
      const items = await pages("cart").getCartItems();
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
      (await pages("cart").getCartTotal()).should.equal(
        expectedTotal,
        "cart total should equal sum of line prices",
      );
    });
  });

  failedCartAdditions.forEach(({ product, quantity, errorMessage }) => {
    it(`User adds too many units (${quantity}) of "${product}" and it fails`, async () => {
      await openProductDetails(product);
      await pages("product").addToCart(quantity);
      await expectWdio(pages("product").toast.root).toHaveText(
        expectWdio.stringContaining(errorMessage),
        { ignoreCase: true },
      );

      await pages("cart").open();
      await expectWdio(pages("cart").cartComponent).toExist();
      chai.expect(
        await pages("cart").hasNoCart(),
        "no cart should be created after a failed add",
      ).to.be.true;
      await expectWdio(pages("cart").header.cartLink).not.toBeDisplayed();
      await expectWdio(pages("cart").rows).toBeElementsArrayOfSize(0);
    });
  });
});
