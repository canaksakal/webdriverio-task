const { $ } = require("@wdio/globals");

class ToastComponent {
  get root() {
    return $(
      "#toast-container [role='alert'], #toast-container .toast-message",
    );
  }

  async waitForVisible() {
    await this.root.waitForDisplayed();
    return (await this.root.getText()).trim();
  }
  async waitForGone() {
    await this.root.waitForDisplayed({ reverse: true });
  }
}

module.exports = ToastComponent;
