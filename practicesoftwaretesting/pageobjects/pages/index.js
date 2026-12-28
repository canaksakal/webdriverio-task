const CartPage = require("./cart.page");
const CheckoutPage = require("./checkout.page");
const FavoritePage = require("./favorites.page");
const InvoicePage = require("./invoice.page");
const LanguagePage = require("./language.page");
const LoginPage = require("./login.page");
const ProductSearchPage = require("./product-search.page");
const ProductSortingPage = require("./product-sorting.page");
const ProductPage = require("./product.page");
const ProfilePage = require("./profile.page");

const items = {
  cart: new CartPage(),
  checkout: new CheckoutPage(),
  favorites: new FavoritePage(),
  invoice: new InvoicePage(),
  language: new LanguagePage(),
  login: new LoginPage(),
  productSearch: new ProductSearchPage(),
  productSort: new ProductSortingPage(),
  product: new ProductPage(),
  profile: new ProfilePage(),
};

/**
 * @param name {"cart" | "checkout" | "favorites" | "invoice" | "language" | "login" | "productSearch" | "productSort" | "product" | "profile"}
 * @returns {CartPage | CheckoutPage | FavoritePage | InvoicePage | LanguagePage | LoginPage | ProductSearchPage | ProductSortingPage | ProductPage | ProfilePage}
 */

function pages(name) {
  const page = items[name];
  if (!page) {
    throw new Error(`Unknown page "${name}"`);
  }
  return page;
}

module.exports = {
  CartPage,
  CheckoutPage,
  FavoritePage,
  InvoicePage,
  LanguagePage,
  LoginPage,
  ProductSearchPage,
  ProductSortingPage,
  ProductPage,
  ProfilePage,
  pages,
};
