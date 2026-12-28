const { expect: expectWdio } = require("@wdio/globals");
const chai = require("chai");
chai.should();
const { openProductDetails } = require("../Business/helpers/product.helper");
const { validCredentials } = require("../Data/user.data");
const { pages } = require("../Business/pageobjects");
const {
  successfulFavoritesAdditions,
  duplicateFavoritesAdditions,
} = require("../Data/favorites.data");
const { clearSession } = require("../Business/helpers/session.helper");
const {
  ensureInFavorites,
  removeFromFavorites,
} = require("../Business/helpers/favorites.helper");
const [validUser] = validCredentials;

describe("Feature: Favorites", () => {
  beforeEach(async () => {
    await clearSession();
    await pages("login").loginAs(validUser);
  });

  successfulFavoritesAdditions.forEach(({ product, successMessage }) => {
    it(`User adds "${product}" to favorites successfully`, async () => {
      await removeFromFavorites(product);
      (await pages("favorites").getFavorites()).should.not.include(product);
      await openProductDetails(product);
      await pages("product").addToFavorites();
      await expectWdio(pages("product").toast.root).toHaveText(
        expectWdio.stringContaining(successMessage),
      );
      await pages("favorites").open();
      (await pages("favorites").getFavorites()).should.include(product);
    });
  });

  duplicateFavoritesAdditions.forEach(({ product, errorMessage }) => {
    it(`User adds "${product}" to favorites again and it fails`, async () => {
      await ensureInFavorites(product);

      await openProductDetails(product);
      await pages("product").addToFavorites();
      await expectWdio(pages("product").toast.root).toHaveText(
        expectWdio.stringContaining(errorMessage),
      );
    });
  });
});
