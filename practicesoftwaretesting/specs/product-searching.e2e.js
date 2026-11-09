const chai = require("chai");
chai.should();
const ProductSearchPage = require("../pageobjects/product-search.page");
const { clearSession } = require("../helpers/session.helper");
const { searchExamples } = require("../data/product-search.data");

describe("Feature: Product searching", () => {

  beforeEach(async () => {
    await clearSession();
    await ProductSearchPage.open();
  });

  searchExamples.forEach(({ product }) => {

    it(`User searches for a "${product}" by its exact name`, async () => {
      await ProductSearchPage.searchFor(product);
      await ProductSearchPage.waitForSearchResults(product);
      const names = await ProductSearchPage.getProductNames();
      
      names.should.not.be.empty;
      names.should.include(product);
      const caption = await ProductSearchPage.getSearchCaption();
      caption.should.contain(product);
    });
  });
});
