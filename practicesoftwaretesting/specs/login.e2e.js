const { browser, expect: expectWdio } = require("@wdio/globals");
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
    it(`User signs in successfully as a ${scenario}`, async () => {
      await LoginPage.login({ email, password });

      await expectWdio(browser).toHaveUrl(
        expectWdio.stringContaining("/account"),
      );
      await expectWdio(LoginPage.header.userMenu).toHaveText(fullName);
      await expectWdio(LoginPage.pageTitle).toHaveText("My account");
    });
  });

  invalidCredentials.forEach(({ scenario, email, password, errorMessage }) => {
    it(`User cannot sign in with ${scenario}`, async () => {
      await LoginPage.login({ email, password });

      await expectWdio(LoginPage.loginError).toHaveText(errorMessage);
      await expectWdio(browser).toHaveUrl(
        expectWdio.stringContaining("/auth/login"),
      );
      await expectWdio(LoginPage.header.userMenu).not.toBeDisplayed();
      await expectWdio(LoginPage.header.signInLink).toBeDisplayed();
      await expectWdio(LoginPage.inputEmail).toBeDisplayed();
    });
  });
});
