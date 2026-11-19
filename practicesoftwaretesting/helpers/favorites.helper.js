const { browser } = require("@wdio/globals");
const ProductPage = require("../pageobjects/product.page");
const { openProductDetails } = require("./product.helper");
const FavoritesPage = require("../pageobjects/favorites.page");

async function ensureInFavorites(productName) {
  await FavoritesPage.open();

  const favorites = await FavoritesPage.getFavorites();

  if (favorites.includes(productName)) return;

  await openProductDetails(productName);
  await ProductPage.addToFavorites();

  await ProductPage.toast.waitForVisible();
  await ProductPage.toast.waitForGone();

  await FavoritesPage.open();
  const updatedFavorites = await FavoritesPage.getFavorites();

  if (!updatedFavorites.includes(productName)) {
    throw new Error(
      `"${productName}" was not added to favorites. Current favorites: [${updatedFavorites.join(", ")}]`,
    );
  }
}

async function removeFromFavorites(productName) {
  await FavoritesPage.open();
  const favorite = await FavoritesPage.findFavoriteCard(productName);

  if (!favorite) return;
  await favorite.remove();
  await browser.waitUntil(
    async () => !(await FavoritesPage.getFavorites()).includes(productName),
    {
      timeoutMsg: `"${productName}" was not removed from favorites`,
    },
  );
}

module.exports = {
  ensureInFavorites,
  removeFromFavorites,
};
