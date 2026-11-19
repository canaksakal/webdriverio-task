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

  validCredentials.forEach(({ scenario, fullName, email, password }) => {
    it(`Successful sign-in: ${scenario}`, async () => {
      await LoginPage.login({ email, password });

      await expectWdio(browser).toHaveUrl(
        expectWdio.stringContaining("/account"),
      );
      await expectWdio(LoginPage.navMenu).toHaveText(fullName);
      await expectWdio(LoginPage.pageTitle).toHaveText("My account");
    });
  });

  invalidCredentials.forEach(({ scenario, email, password, errorMessage }) => {
    it(`Failed sign-in: ${scenario}`, async () => {
      await LoginPage.enterEmail(email);
      await LoginPage.enterPassword(password);
      await LoginPage.submit();

      await expectWdio(LoginPage.loginError).toHaveText(errorMessage);
      await expectWdio(browser).toHaveUrl(
        expectWdio.stringContaining("/auth/login"),
      );
      await expectWdio(LoginPage.navMenu).not.toBeDisplayed();
      await expectWdio(LoginPage.navSignIn).toBeDisplayed();
      await expectWdio(LoginPage.inputEmail).toBeDisplayed();
    });
  });
});
