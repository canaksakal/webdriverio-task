const { $, $$, browser } = require("@wdio/globals");
const BasePage = require("./base.page");
const FavoriteCard = require("./components/favorite-card.component");
const TIMEOUTS = require("../config/timeouts");
class FavoritesPage extends BasePage {
  constructor() {
    super("/account/favorites");
  }

  async open() {
    await super.open();
    await this.pageTitle.waitForDisplayed();
    await this.waitForFavoritesToLoad();
  }
  get favoriteCards() {
    return $$('[data-test^="favorite-"]');
  }

  get emptyStateMessage() {
    return $("div*=There are no favorites yet");
  }

  async waitForFavoritesToLoad() {
    await browser.waitUntil(
      () =>
        browser.execute(() =>
          performance
            .getEntriesByType("resource")
            .some((e) => /\/favorites(\?|$)/.test(e.name) && e.responseEnd > 0),
        ),
      { timeoutMsg: "The favorites request did not complete" },
    );

    await browser.waitUntil(
      async () =>
        (await this.favoriteCards).length > 0 ||
        (await this.emptyStateMessage.isDisplayed()),
      {
        timeout: TIMEOUTS.SHORT,
        timeoutMsg:
          "Favorites page showed neither favorite cards nor the empty-state message",
      },
    );
  }

  async getFavoriteCards() {
    return this.favoriteCards.map((card) => new FavoriteCard(card));
  }

  async findFavoriteCard(productName) {
    const cards = await this.getFavoriteCards();
    for (const card of cards) {
      if ((await card.getName()) === productName) return card;
    }
    return undefined;
  }

  async getFavorites() {
    const cards = await this.getFavoriteCards();
    const names = [];
    for (const card of cards) {
      names.push(await card.getName());
    }
    return names;
  }
}

module.exports = new FavoritesPage();
