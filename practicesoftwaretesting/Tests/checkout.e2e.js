const chai = require("chai");
const { browser } = require("@wdio/globals");
chai.should();
const { openProductDetails } = require("../Business/helpers/product.helper");
const { clearSession } = require("../Business/helpers/session.helper");
const { validCredentials } = require("../Data/user.data");
const checkoutData = require("../Data/checkout.data");
const { pages } = require("../Business/pageobjects");

const { email, password } = validCredentials[0];
const {
  product,
  quantity,
  paymentMethod,
  successMessage,
  billingAddressDefaults,
} = checkoutData;

describe("Feature: Checkout", () => {
  beforeEach(async () => {
    await clearSession();
    await pages("login").loginAs({ email, password });
    (await browser.getUrl()).should.contain("/account");
    await openProductDetails(product);
    await pages("product").addToCart(quantity);
    await pages("product").toast.waitForVisible();
    await pages("product").toast.waitForGone();
    await pages("cart").open();

    const items = await pages("cart").getCartItems();
    const item = items.find((i) => i.product === product);
    chai.expect(item, `"${product}" should be in the cart`).to.exist;
    item.quantity.should.equal(quantity);
  });

  it(`User completes checkout with ${paymentMethod.toLowerCase()}`, async () => {
    await pages("checkout").startCheckout();
    await pages("checkout").fillAddress(billingAddressDefaults);
    await pages("checkout").pay(paymentMethod);
    (await pages("checkout").getPaymentSuccessMessage()).should.equal(
      successMessage,
    );

    await pages("checkout").placeOrder();
    const invoiceNumber = await pages("checkout").getInvoiceNumber();
    chai.expect(invoiceNumber, "Invoice number should be shown").to.exist;

    await pages("invoice").waitForInvoice(invoiceNumber);
  });
});
