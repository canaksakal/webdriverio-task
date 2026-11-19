const { $ } = require("@wdio/globals");
const BasePage = require("./base.page");

class LoginPage extends BasePage {
  constructor() {
    super("/auth/login");
  }
  get inputEmail() {
    return $('[data-test="email"]');
  }
  get inputPassword() {
    return $('[data-test="password"]');
  }
  get btnSubmit() {
    return $('[data-test="login-submit"]');
  }
  get loginError() {
    return $('[data-test="login-error"]');
  }

  async enterEmail(email) {
    await this.inputEmail.setValue(email);
  }

  async enterPassword(password) {
    await this.inputPassword.setValue(password);
  }

  async submit() {
    await this.btnSubmit.click();
  }

  async login({ email, password }) {
    await this.enterEmail(email);
    await this.enterPassword(password);
    await this.submit();
  }
  async waitForLoggedIn() {
    await this.header.userMenu.waitForDisplayed();
  }
  async loginAs(credentials) {
    await this.open();
    await this.login(credentials);
    await this.waitForLoggedIn();
  }
}

module.exports = new LoginPage();
