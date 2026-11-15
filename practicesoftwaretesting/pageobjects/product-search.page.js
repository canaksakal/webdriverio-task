const { browser, $, $$ } = require("@wdio/globals");
const BasePage = require("./base.page");

class ProductSearchPage extends BasePage {
  async open() {
    await super.open();
    await browser.waitUntil(async () => (await this.productNames).length > 0, {
      timeoutMsg: "Product grid did not load on the home page",
    });
  }
  get searchCaption() {
    return $('[data-test="search-caption"]');
  }

  get productNames() {
    return $$('[data-test="product-name"]');
  }

  async searchFor(product) {
    await this.header.search(product);
  }

  async getProductNames() {
    const names = [];
    for (const product of await this.productNames) {
      names.push((await product.getText()).trim());
    }
    return names;
  }

  async getSearchCaption() {
    return (await this.searchCaption.getText()).trim();
  }

  async waitForSearchResults(product) {
    await browser.waitUntil(
      async () => {
        if (!(await this.searchCaption.isDisplayed())) {
          return false;
        }
        const caption = await this.getSearchCaption();
        const names = await this.getProductNames();
        return caption.includes(product) && names.length > 0;
      },
      {
        timeoutMsg: `Search results for "${product}" were not displayed`,
      },
    );
  }

  async openProduct(productName) {
    let productCard;
    await browser.waitUntil(
      async () => {
        for (const name of await this.productNames) {
          if ((await name.getText()).trim() === productName) {
            productCard = name;
            return true;
          }
        }
        return false;
      },
      {
        timeoutMsg: `Product "${productName}" was not found in search results`,
      },
    );

    await productCard.click();
  }
}

module.exports = new ProductSearchPage();
