const { browser, $ } = require("@wdio/globals");
const { HeaderComponent, ToastComponent } = require("./../components");

module.exports = class BasePage {
  constructor(path = "/") {
    this.path = path;
    this.header = new HeaderComponent();
    this.toast = new ToastComponent();
  }
  open() {
    return browser.url(this.path);
  }
  get pageTitle() {
    return $('[data-test="page-title"]');
  }
};
