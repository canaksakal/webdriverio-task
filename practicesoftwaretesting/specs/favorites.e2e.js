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
      await FavoritesPage.open();
      await removeFromFavorites(product);
      (await FavoritesPage.getFavorites()).should.not.include(product);
      await openProductDetails(product);
      await ProductPage.addToFavorites();
      const message = await ProductPage.toast.getText();
      message.toLowerCase().should.contain(successMessage.toLowerCase());
      await FavoritesPage.open();
      (await FavoritesPage.getFavorites()).should.include(product);
    });
  });

  duplicateFavoritesAdditions.forEach(({ product, errorMessage }) => {
    it(`Adding "${product}" to favorites which is already added`, async () => {
      await ensureInFavorites(product);
      await FavoritesPage.open();
      (await FavoritesPage.getFavorites()).should.include(product);
      await openProductDetails(product);
      await ProductPage.addToFavorites();
      const message = await ProductPage.toast.getText();
      message.toLowerCase().should.contain(errorMessage.toLowerCase());
    });
  });
});
