const chai = require("chai");
const { browser, expect: expectWdio } = require("@wdio/globals");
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
const { ensureBillingAddressIsFilled } = require("../helpers/checkout.helper");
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
    await ProductPage.toast.getText();
    await ProductPage.toast.waitForGone();
    await CartPage.open();

    const items = await CartPage.getCartItems();
    const item = items.find((i) => i.product === product);
    chai.expect(item, `"${product}" should be in the cart`).to.exist;
    item.quantity.should.equal(quantity);
  });

  it(`User completes checkout with ${paymentMethod.toLowerCase()}`, async () => {
    await CheckoutPage.proceedToCheckout();
    await CheckoutPage.continueFromSignIn();
    await ensureBillingAddressIsFilled(billingAddressDefaults);
    await expectWdio(CheckoutPage.proceedFromAddress).toBeEnabled();
    await CheckoutPage.continueFromAddress();
    await CheckoutPage.selectPaymentMethod(paymentMethod);
    await CheckoutPage.confirmPayment();

    const message = (
      await CheckoutPage.getPaymentSuccessMessage()
    ).toLowerCase();

    message.should.match(
      new RegExp(successMessage.replace(" is ", " (is|was) ")),
    );

    await CheckoutPage.confirmPayment();
    const confirmationText = await CheckoutPage.getOrderConfirmation();
    const invoiceNumber = (confirmationText.match(/INV-\d+/) || [])[0];
    chai.expect(invoiceNumber, "Invoice number should be shown").to.exist;
    await InvoicePage.openInvoices();
    
    await browser.waitUntil(
      async () => {
        const invoiceNumbers = await InvoicePage.getInvoiceNumbers();
        return invoiceNumbers.includes(invoiceNumber);
      },
      {
        timeoutMsg: `Invoice "${invoiceNumber}" was not found`,
      },
    );
  });
});
