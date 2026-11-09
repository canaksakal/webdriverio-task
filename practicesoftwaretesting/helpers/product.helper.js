const ProductSearchPage = require("../pageobjects/product-search.page");
const ProductPage = require("../pageobjects/product.page");

async function openProductDetails(productName) {
  await ProductSearchPage.open();
  await ProductSearchPage.searchFor(productName);
  await ProductSearchPage.waitForSearchResults(productName);
  await ProductSearchPage.openProduct(productName);
  await ProductPage.waitForLoaded();
}

module.exports = {
  openProductDetails,
};
