const { browser, $ } = require("@wdio/globals");
const HeaderComponent = require("./components/header.component");
const ToastComponent = require("./components/toast.component");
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

  get navMenu() {
    return $('[data-test="nav-menu"]');
  }
  get navSignIn() {
    return $('[data-test="nav-sign-in"]');
  }
};
