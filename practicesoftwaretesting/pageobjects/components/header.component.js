const { $ } = require("@wdio/globals");

class HeaderComponent {
  get searchInput() {
    return $('[data-test="search-query"]');
  }
  get searchSubmit() {
    return $('[data-test="search-submit"]');
  }

  async search(term) {
    await this.searchInput.setValue(term);
    await this.searchSubmit.click();
  }
}

module.exports = HeaderComponent;
