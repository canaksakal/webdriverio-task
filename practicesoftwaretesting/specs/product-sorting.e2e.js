const chai = require("chai");
const { expect: expectWdio } = require("@wdio/globals");
chai.should();
const { clearSession } = require("../helpers/session.helper");
const ProductSortingPage = require("../pageobjects/product-sorting.page");
const { sortingTypes, sortingExamples } = require("../data/sorting.data");

describe("Feature: Product sorting", () => {
  beforeEach(async () => {
    await clearSession();
    await ProductSortingPage.open();
    await expectWdio(ProductSortingPage.sortingSelect).toBeDisplayed();
    await ProductSortingPage.waitForProductsDisplayed();
  });

  sortingExamples.forEach(({ sortingType }) => {
    it(`User sorts products by "${sortingType}"`, async () => {
      const config = sortingTypes[sortingType];

      await ProductSortingPage.selectSortingOption(config.value);
      await expectWdio(ProductSortingPage.sortingSelect).toHaveValue(
        config.value,
      );

      const values = await ProductSortingPage.waitForSorted(
        config,
        sortingType,
      );

      values.should.deep.equal([...values].sort(config.compare));
    });
  });
});
