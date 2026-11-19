const { $ } = require("@wdio/globals");
const BasePage = require("./base.page");

class CheckoutPage extends BasePage {
  constructor() {
    super("/checkout");
  }

  get proceedFromCart() {
    return $('[data-test="proceed-1"]');
  }
  get proceedFromSignIn() {
    return $('[data-test="proceed-2"]');
  }
  get proceedFromAddress() {
    return $('[data-test="proceed-3"]');
  }
  addressField(name) {
    return $(`[data-test="${name}"]`);
  }
  get paymentMethod() {
    return $('[data-test="payment-method"]');
  }
  get finishButton() {
    return $('[data-test="finish"]');
  }
  get paymentSuccess() {
    return $('[data-test="payment-success-message"]');
  }
  get orderConfirmation() {
    return $("#order-confirmation");
  }

  async proceedToCheckout() {
    await this.proceedFromCart.click();
  }
  async continueFromSignIn() {
    await this.proceedFromSignIn.waitForClickable();
    await this.proceedFromSignIn.click();
  }

  async fillBillingAddress(address) {
    for (const [field, value] of Object.entries(address)) {
      const input = this.addressField(field);

      await input.waitForDisplayed({
        timeoutMsg: `Billing address field "${field}" is not on the page`,
      });

      if ((await input.getTagName()) === "select") {
        await input.selectByVisibleText(value);
      } else {
        await input.setValue(value);
      }
    }

    await this.proceedFromAddress.waitForEnabled({
      timeoutMsg: "Proceed is disabled after filling the billing address",
    });
  }

  async continueFromAddress() {
    await this.proceedFromAddress.waitForClickable();
    await this.proceedFromAddress.click();
  }
  async selectPaymentMethod(method) {
    await this.paymentMethod.waitForDisplayed();
    await this.paymentMethod.selectByVisibleText(method);
  }
  async confirmPayment() {
    await this.finishButton.waitForClickable({
      timeoutMsg: "Confirm payment button is not clickable",
    });
    await this.finishButton.click();
  }

  async placeOrder() {
    await this.paymentSuccess.waitForDisplayed({
      timeoutMsg: "Payment was not confirmed before placing the order",
    });
    await this.finishButton.waitForClickable({
      timeoutMsg: "Place order button is not clickable",
    });
    await this.finishButton.click();
  }

  async getPaymentSuccessMessage() {
    await this.paymentSuccess.waitForDisplayed();
    return await this.paymentSuccess.getText();
  }
  async getOrderConfirmation() {
    await this.orderConfirmation.waitForDisplayed();
    return await this.orderConfirmation.getText();
  }
  
  async startCheckout() {
    await this.proceedToCheckout();
    await this.continueFromSignIn();
  }

  async fillAddress(address) {
    await this.fillBillingAddress(address);
    await this.continueFromAddress();
  }

  async pay(method) {
    await this.selectPaymentMethod(method);
    await this.confirmPayment();
  }

  async getInvoiceNumber() {
    const text = await this.getOrderConfirmation();
    const match = text.match(/INV-\d+/);
    return match ? match[0] : null;
  }
}

module.exports = new CheckoutPage();
