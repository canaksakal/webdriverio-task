const chai = require("chai");
const { browser, expect: expectWdio } = require("@wdio/globals");
chai.should();
const { clearSession } = require("../helpers/session.helper");
const { sortingComparators, isSorted } = require("../helpers/sorting.helper");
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
      const { value } = sortingTypes[sortingType];
      const compare = sortingComparators[sortingType];

      await ProductSortingPage.selectSortingOption(value);
      await expectWdio(ProductSortingPage.sortingSelect).toHaveValue(value);
      await browser.waitUntil(
        async () => {
          const values =
            sortingType === "Name (A - Z)"
              ? await ProductSortingPage.getProductNames()
              : await ProductSortingPage.getProductPrices();

          return values.length > 1 && isSorted(values, compare);
        },
        {
          timeoutMsg: `Products are not ordered by "${sortingType}"`,
        },
      );

      const values =
        sortingType === "Name (A - Z)"
          ? await ProductSortingPage.getProductNames()
          : await ProductSortingPage.getProductPrices();

      values.should.have.length.above(1);
      values.should.deep.equal([...values].sort(compare));
    });
  });
});
