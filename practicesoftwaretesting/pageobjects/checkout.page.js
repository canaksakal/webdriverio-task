const { browser, $ } = require("@wdio/globals");

class CheckoutPage {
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
  get confirmButton() {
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
  async continueFromAddress() {
    await this.proceedFromAddress.waitForClickable();
    await this.proceedFromAddress.click();
  }
  async selectPaymentMethod(method) {
    await this.paymentMethod.waitForDisplayed();
    await this.paymentMethod.selectByVisibleText(method);
  }
  async confirmPayment() {
    await this.confirmButton.waitForEnabled();
    await this.confirmButton.click();
  }

  async getPaymentSuccessMessage() {
    await this.paymentSuccess.waitForDisplayed();
    return await this.paymentSuccess.getText();
  }
  async getOrderConfirmation() {
    await this.orderConfirmation.waitForDisplayed();
    return await this.orderConfirmation.getText();
  }

}

module.exports = new CheckoutPage();
