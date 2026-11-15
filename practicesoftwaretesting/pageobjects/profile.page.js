const { browser, $ } = require("@wdio/globals");
const { expect } = require("chai");
const BasePage = require("./base.page");

class ProfilePage extends BasePage {
  constructor() {
    super("/account/profile");
  }

  async open() {
    await super.open();
    await browser.waitUntil(
      async () => (await this.inputFirstName.getValue()) !== "",
      {
        timeoutMsg: "The profile data was not loaded",
      },
    );
  }

  get inputFirstName() {
    return $('[data-test="first-name"]');
  }
  get inputPhone() {
    return $('[data-test="phone"]');
  }
  get btnUpdate() {
    return $('[data-test="update-profile-submit"]');
  }
  get successMessage() {
    return $(
      '//form[.//*[@data-test="update-profile-submit"]]//*[@role="alert"]',
    );
  }

  async generatePhoneNumber() {
    return `05${Math.floor(100000000 + Math.random() * 900000000)}`;
  }
  async updatePhone(phoneNumber) {
    await this.inputPhone.setValue(phoneNumber);
    await this.btnUpdate.click();
  }

  async expectSuccess(expectedMessage) {
    await this.successMessage.waitForDisplayed();
    expect(await this.successMessage.getText()).to.include(expectedMessage);
  }

  async expectPhoneInvalid() {
    await browser.waitUntil(
      async () =>
        (await this.inputPhone.getAttribute("class")).includes("is-invalid"),
      { timeoutMsg: "The phone field was not marked as invalid" },
    );
  }

  async expectPhoneNumber(expectedPhone) {
    await this.open();
    expect(await this.inputPhone.getValue()).to.equal(expectedPhone);
  }
}

module.exports = new ProfilePage();
