const chai = require("chai");
const { browser } = require("@wdio/globals");
chai.should();
const LoginPage = require("../pageobjects/login.page");
const ProductPage = require("../pageobjects/product.page");
const { openProductDetails } = require("../helpers/product.helper");
const CartPage = require("../pageobjects/cart.page");
const CheckoutPage = require("../pageobjects/checkout.page");
const InvoicePage = require("../pageobjects/invoice.page");
const { clearSession } = require("../helpers/session.helper");
const { validCredentials } = require("../data/user.data");
const checkoutData = require("../data/checkout.data");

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
    await LoginPage.loginAs({ email, password });
    (await browser.getUrl()).should.contain("/account");
    await openProductDetails(product);
    await ProductPage.addToCart(quantity);
    await ProductPage.toast.waitForVisible();
    await ProductPage.toast.waitForGone();
    await CartPage.open();

    const items = await CartPage.getCartItems();
    const item = items.find((i) => i.product === product);
    chai.expect(item, `"${product}" should be in the cart`).to.exist;
    item.quantity.should.equal(quantity);
  });

  it(`User completes checkout with ${paymentMethod.toLowerCase()}`, async () => {
    await CheckoutPage.startCheckout();
    await CheckoutPage.fillAddress(billingAddressDefaults);
    await CheckoutPage.pay(paymentMethod);
    (await CheckoutPage.getPaymentSuccessMessage()).should.equal(
      successMessage,
    );

    await CheckoutPage.placeOrder();
    const invoiceNumber = await CheckoutPage.getInvoiceNumber();
    chai.expect(invoiceNumber, "Invoice number should be shown").to.exist;

    await InvoicePage.waitForInvoice(invoiceNumber);
  });
});
