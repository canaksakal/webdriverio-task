const { expect: expectWdio } = require("@wdio/globals");
const chai = require("chai");
chai.should();
const LoginPage = require("../pageobjects/login.page");
const ProductPage = require("../pageobjects/product.page");
const { openProductDetails } = require("../helpers/product.helper");
const FavoritesPage = require("../pageobjects/favorites.page");
const { validCredentials } = require("../data/user.data");
const {
  successfulFavoritesAdditions,
  duplicateFavoritesAdditions,
} = require("../data/favorites.data");
const { clearSession } = require("../helpers/session.helper");
const {
  ensureInFavorites,
  removeFromFavorites,
} = require("../helpers/favorites.helper");
const [validUser] = validCredentials;

describe("Feature: Favorites", () => {
  beforeEach(async () => {
    await clearSession();
    await LoginPage.loginAs(validUser);
  });

  successfulFavoritesAdditions.forEach(({ product, successMessage }) => {
    it(`Adding "${product}" to favorites successfully`, async () => {
      await removeFromFavorites(product);
      (await FavoritesPage.getFavorites()).should.not.include(product);
      await openProductDetails(product);
      await ProductPage.addToFavorites();
      await expectWdio(ProductPage.toast.root).toHaveText(
        expectWdio.stringContaining(successMessage),
      );

      await FavoritesPage.open();
      (await FavoritesPage.getFavorites()).should.include(product);
    });
  });

  duplicateFavoritesAdditions.forEach(({ product, errorMessage }) => {
    it(`Adding "${product}" to favorites which is already added`, async () => {
      await ensureInFavorites(product);

      await openProductDetails(product);
      await ProductPage.addToFavorites();
      await expectWdio(ProductPage.toast.root).toHaveText(
        expectWdio.stringContaining(errorMessage),
      );

      await FavoritesPage.open();
      const favorites = await FavoritesPage.getFavorites();
      favorites
        .filter((name) => name === product)
        .should.have.lengthOf(
          1,
          `"${product}" should appear exactly once in favorites`,
        );
    });
  });
});
