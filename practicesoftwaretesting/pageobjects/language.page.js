const { browser, $, $$ } = require("@wdio/globals");
const BasePage = require("./base.page");

class LanguagePage extends BasePage {
  constructor() {
    super("/");
  }

  get languageSelect() {
    return $('[data-test="language-select"]');
  }

  languageOption(code) {
    return $(`[data-test="lang-${code}"]`);
  }

  get navMenu() {
    return {
      home: $('[data-test="nav-home"]'),
      categories: $('[data-test="nav-categories"]'),
      contact: $('[data-test="nav-contact"]'),
      signIn: $('[data-test="nav-sign-in"]'),
    };
  }

  get filterHeadings() {
    return $$("#filters h4");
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

  async getFilterHeadings() {
    const texts = [];
    for (const heading of await this.filterHeadings) {
      texts.push((await heading.getText()).trim());
    }
    return texts;
  }
}

module.exports = new LanguagePage();
