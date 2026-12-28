const chai = require("chai");
chai.should();
const { clearSession } = require("../Business/helpers/session.helper");
const { searchExamples } = require("../Data/product-search.data");
const { pages } = require("../Business/pageobjects");

describe("Feature: Product searching", () => {
  beforeEach(async () => {
    await clearSession();
    await pages("productSearch").open();
  });

  searchExamples.forEach(({ product }) => {
    it(`User searches for a "${product}" by its exact name`, async () => {
      await pages("productSearch").searchFor(product);
      await pages("productSearch").waitForSearchResults(product);
      const names = await pages("productSearch").getProductNames();

      names.should.not.be.empty;
      names.should.include(product);
      const caption = await pages("productSearch").getSearchCaption();
      caption.should.contain(product);
    });
  });
});
