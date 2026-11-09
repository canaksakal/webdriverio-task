const { browser } = require("@wdio/globals");
const CheckoutPage = require("../pageobjects/checkout.page");

async function ensureBillingAddressIsFilled(defaults) {
  await CheckoutPage.addressField("street").waitForDisplayed();

  await browser.waitUntil(
    async () => {
      let allFilled = true;
      for (const [field, value] of Object.entries(defaults)) {
        const input = CheckoutPage.addressField(field);
        if (!(await input.isExisting())) continue;
        if (await input.getValue()) continue;
        allFilled = false;
        if ((await input.getTagName()) === "select") {
          await input.selectByVisibleText(value);
        } else {
          await input.setValue(value);
        }
      }

      return allFilled && (await CheckoutPage.proceedFromAddress.isEnabled());
    },
    {
      timeoutMsg: "Billing address is not valid",
    },
  );
}

module.exports = {
  ensureBillingAddressIsFilled,
};
