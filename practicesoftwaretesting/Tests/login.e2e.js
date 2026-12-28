const { browser, expect: expectWdio } = require("@wdio/globals");
const { validCredentials, invalidCredentials } = require("../Data/user.data");
const { clearSession } = require("../Business/helpers/session.helper");
const { pages } = require("../Business/pageobjects");

describe("Feature: User authentication", () => {
  beforeEach(async () => {
    await clearSession();
    await pages("login").open();
    await expectWdio(pages("login").inputEmail).toBeDisplayed();
  });

  validCredentials.forEach(({ scenario, fullName, email, password }) => {
    it(`User signs in successfully as a ${scenario}`, async () => {
      await pages("login").login({ email, password });

      await expectWdio(browser).toHaveUrl(
        expectWdio.stringContaining("/account"),
      );
      await expectWdio(pages("login").header.userMenu).toHaveText(fullName);
      await expectWdio(pages("login").pageTitle).toHaveText("My account");
    });
  });

  invalidCredentials.forEach(({ scenario, email, password, errorMessage }) => {
    it(`User cannot sign in with ${scenario}`, async () => {
      await pages("login").login({ email, password });

      await expectWdio(pages("login").loginError).toHaveText(errorMessage);
      await expectWdio(browser).toHaveUrl(
        expectWdio.stringContaining("/auth/login"),
      );
      await expectWdio(pages("login").header.userMenu).not.toBeDisplayed();
      await expectWdio(pages("login").header.signInLink).toBeDisplayed();
      await expectWdio(pages("login").inputEmail).toBeDisplayed();
    });
  });
});
