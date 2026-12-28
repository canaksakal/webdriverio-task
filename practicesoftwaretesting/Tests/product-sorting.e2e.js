const chai = require("chai");
const { expect: expectWdio } = require("@wdio/globals");
chai.should();
const { clearSession } = require("../Business/helpers/session.helper");
const { sortingTypes, sortingExamples } = require("../Data/sorting.data");
const { pages } = require("../Business/pageobjects");

describe("Feature: Product sorting", () => {
  beforeEach(async () => {
    await clearSession();
    await pages("productSort").open();
    await expectWdio(pages("productSort").sortingSelect).toBeDisplayed();
    await pages("productSort").waitForProductsDisplayed();
  });

  sortingExamples.forEach(({ sortingType }) => {
    it(`User sorts products by "${sortingType}"`, async () => {
      const config = sortingTypes[sortingType];

      await pages("productSort").selectSortingOption(config.value);
      await expectWdio(pages("productSort").sortingSelect).toHaveValue(
        config.value,
      );

      const values = await pages("productSort").waitForSorted(
        config,
        sortingType,
      );

      values.should.deep.equal([...values].sort(config.compare));
    });
  });
});
