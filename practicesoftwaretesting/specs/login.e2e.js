const chai = require("chai");
const { browser, expect: expectWdio } = require("@wdio/globals");
chai.should();
const LoginPage = require("../pageobjects/login.page");
const { validCredentials, invalidCredentials } = require("../data/user.data");
const { clearSession } = require("../helpers/session.helper");

describe("Feature: User authentication", () => {
  beforeEach(async () => {
    await clearSession();
    await LoginPage.open();
    await expectWdio(LoginPage.inputEmail).toBeDisplayed();
  });

  validCredentials.forEach(({ email, password }) => {
    it(`Successful sign-in with valid credentials`, async () => {
      await LoginPage.login({ email, password });

      const currentUrl = await browser.getUrl();
      currentUrl.should.contain("/account");
    });
  });

  invalidCredentials.forEach(({ email, password, errorMessage }) => {
    it(`Failed sign-in with invalid credentials`, async () => {
      await LoginPage.enterEmail(email);
      await LoginPage.enterPassword(password);
      await LoginPage.submit();

      await expectWdio(LoginPage.loginError).toBeDisplayed();
      await expectWdio(LoginPage.loginError).toHaveText(errorMessage);
      const error = await LoginPage.loginError.getText();
      error.should.equal(errorMessage);
    });
  });
});
