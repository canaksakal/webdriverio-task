const { browser, $ } = require("@wdio/globals");

class HeaderComponent {
  get searchInput() {
    return $('[data-test="search-query"]');
  }
  get searchSubmit() {
    return $('[data-test="search-submit"]');
  }
  get cartLink() {
    return $('[data-test="nav-cart"]');
  }
  get userMenu() {
    return $('[data-test="nav-menu"]');
  }
  get signInLink() {
    return $('[data-test="nav-sign-in"]');
  }
  get languageSelect() {
    return $('[data-test="language-select"]');
  }
  get navLinks() {
    return {
      home: $('[data-test="nav-home"]'),
      categories: $('[data-test="nav-categories"]'),
      contact: $('[data-test="nav-contact"]'),
      signIn: this.signInLink,
    };
  }

  languageOption(code) {
    return $(`[data-test="lang-${code}"]`);
  }

  async search(term) {
    await this.searchInput.setValue(term);
    await this.searchSubmit.click();
  }

  async getCurrentLanguageCode() {
    return (await this.languageSelect.getText()).trim().toLowerCase();
  }

  async changeLanguageTo(code) {
    await this.languageSelect.click();
    const option = this.languageOption(code);
    await option.waitForClickable();
    await option.click();

    await browser.waitUntil(
      async () => (await this.getCurrentLanguageCode()) === code,
      {
        timeoutMsg: `Language selector does not show "${code}"`,
      },
    );
  }
}

module.exports = HeaderComponent;
