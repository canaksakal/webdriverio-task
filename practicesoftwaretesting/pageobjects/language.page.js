const { $$ } = require("@wdio/globals");
const BasePage = require("./base.page");

class LanguagePage extends BasePage {
  constructor() {
    super("/");
  }

  get filterHeadings() {
    return $$("#filters h4");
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
