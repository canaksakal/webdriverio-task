const { $$, browser } = require("@wdio/globals");
const BasePage = require("./base.page");
const FavoriteCard = require("./components/favorite-card.component");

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

  async waitForFavoritesToLoad() {
    await browser
      .waitUntil(async () => (await this.favoriteCards).length > 0, {
        timeout: 5000,
      })
      .catch((err) => {
        if (!/timeout|timed out/i.test(err.message)) throw err; // only "empty" is OK
      });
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
