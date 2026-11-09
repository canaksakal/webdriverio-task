# Code Review — WebdriverIO E2E Suite (practicesoftwaretesting.com)

**Reviewer perspective:** Senior QA Automation Engineer
**Scope:** Whole `practicesoftwaretesting/` folder, `package.json`, `README.md`, `.env.example` — working tree on branch `initial-code` (including uncommitted files)
**Date:** 2026-11-09
**Stack reviewed:** WebdriverIO 10.1, Mocha (BDD), Chai 6.3, dotenv, Chrome headless

---

## 1. Summary

This is a **solid, well-structured suite**. It is clearly above the usual level for a training project. The architecture (specs → helpers → page objects → components) is clean. The suite uses stable `data-test` selectors everywhere, never uses fixed sleeps, and most custom waits give a clear `timeoutMsg`. Several tests (checkout → invoice, profile → reload) check the **real outcome** rather than only the UI message, which shows a QA mindset.

The main gaps are in four areas:

1. **Consistency.** Assertions are written in three styles, page objects don't all follow one contract, and test names follow different patterns.
2. **Test isolation and shared-account side effects.** All tests share one live account, and some tests change it.
3. **Coverage depth.** The happy paths and a few negative cases are covered, but many important negative and edge cases are missing.
4. **Engineering tooling.** There are no failure screenshots, reports, linting, CI setup or per-feature scripts.

| Area | Rating | Comment |
|---|---|---|
| Architecture / POM | ⭐⭐⭐⭐☆ | Clean layers, good use of components; a few contract inconsistencies |
| Locator strategy | ⭐⭐⭐⭐⭐ | `data-test` almost everywhere; scoped component locators |
| Synchronisation / flakiness control | ⭐⭐⭐⭐☆ | No sleeps; good `waitUntil` usage; one error-swallowing wait |
| Test design & assertions | ⭐⭐⭐☆☆ | Good outcome checks, but mixed styles and a few weak or duplicated assertions |
| Test data management | ⭐⭐⭐⭐☆ | Data-driven and externalised; some logic leaks into specs |
| Isolation & independence | ⭐⭐⭐☆☆ | `clearSession()` is good; shared live account is the main risk |
| Coverage | ⭐⭐⭐☆☆ | 14 tests over 8 features; thin on negative and edge cases |
| Tooling / CI readiness | ⭐⭐☆☆☆ | No reporting, screenshots, lint, CI or tagging |

**Overall: 7 / 10.** This is a good base. The issues below are mostly about consistency, hardening and coverage. None of them requires a redesign.

---

## 2. What is done well 👍

Keep doing these. They are the habits reviewers look for.

- **Clean layering.** Specs read like scenarios and contain no selectors. Multi-page flows such as `openProductDetails`, `ensureInFavorites` and `ensureBillingAddressIsFilled` are pulled out into `helpers/`.
- **Component objects with scoped roots.** `CartRow` and `FavoriteCard` search inside `this.root` instead of scanning the whole page. This is the right way to model repeated UI blocks.
- **Stable locators.** `data-test` attributes are used throughout. The code doesn't rely on brittle CSS classes or XPath.
- **No `browser.pause()` anywhere.** Every wait is tied to a condition, and most custom waits have a readable `timeoutMsg`. Examples:
  - `"Quantity input is disabled - the product is probably out of stock"` ([product.page.js:20](practicesoftwaretesting/pageobjects/product.page.js#L20))
  - `"Cart did not load: a cart exists but shows no product rows..."` ([cart.page.js:37](practicesoftwaretesting/pageobjects/cart.page.js#L37))
- **Comments explain the reason, not the action.** For example, [product-search.page.js:15-16](practicesoftwaretesting/pageobjects/product-search.page.js#L15-L16) explains the race between the default grid and the search response.
- **Real outcome verification:**
  - Checkout reads the invoice number and confirms it appears in `/account/invoices`.
  - The profile test reloads the page and confirms the phone number was **saved**, not just that a toast appeared.
  - The cart tests open the cart and check the quantity.
- **Precondition helpers.** `removeFromFavorites` and `ensureInFavorites` force the shared account into a known state before acting. That is the correct way to handle data that persists between runs.
- **Boundary value analysis on the cart.** It tests 1, 99 (the maximum) and 100 (maximum + 1).
- **Credentials are kept out of code.** They come from `.env`, `.env` is git-ignored, and `.env.example` is provided.
- **Deterministic environment.** The config forces the locale (`--lang`, `intl.accept_languages`) and the window size, so text assertions and the desktop layout are predictable.
- **Data-driven tests.** `forEach` over the data arrays creates one `it` per row, and the test titles include the data values.

---

## 3. Findings

Severity levels:

- 🔴 **High**: can cause wrong results or flakiness.
- 🟠 **Medium**: maintainability or reliability risk.
- 🟡 **Low**: style, consistency, or nice to have.

### 3.1 Test isolation & reliability

#### 🔴 H1 — `account-management.e2e.js` is the only spec without `clearSession()`
[account-management.e2e.js:14-18](practicesoftwaretesting/specs/account-management.e2e.js#L14-L18)

Every other spec starts from a clean state. This one calls `loginAs()` again in the second test's `beforeEach` while the browser is **still logged in** from the first test.

- If the site redirects logged-in users away from `/auth/login`, or the form isn't shown, `enterEmail` will time out.
- The test then depends on the order the tests run in and on how the site behaves for a user who is already logged in.

**Fix:** add `await clearSession();` as the first line of `beforeEach`, the same as in the other specs.

#### 🔴 H2 — Tests mutate a shared, live account with no clean-up
These tests change the account permanently:

- The **profile** test changes the account's phone number.
- The **checkout** test places a real order on every run.
- The **favorites** tests add and remove items.

All tests use the single account from `.env`, and nothing restores the original state. Consequences:

- You cannot safely run tests in parallel (this is why `maxInstances: 1` is required).
- Two people or two CI jobs running the suite at the same time will interfere with each other.
- Accumulated data, such as hundreds of invoices, can slow pages down or change pagination over time.

**Recommendations:**

- Create the user through the API in a `before` hook (the site has a public REST API at `api.practicesoftwaretesting.com`), or use one account per spec file.
- Restore state in `afterEach`. For example, put the original phone number back.
- Document in the README that the suite changes the account.

#### 🟠 M1 — `waitForFavoritesToLoad` swallows errors by matching their message text
[favorites.page.js:20-28](practicesoftwaretesting/pageobjects/favorites.page.js#L20-L28)

The method waits for at least one favorite card and ignores the error if it times out. Two problems:

- It decides whether an error is a timeout by checking the error **message** against a regex (`/timeout|timed out/i`). If WebdriverIO changes the wording, real errors could be hidden, or the empty-list case could start throwing.
- An empty favorites list always costs a fixed **5-second** wait.

**Better:** wait for a deterministic "loaded" signal: the list container, an "empty" message, or the API response. Then read the cards. This is the same idea you already used in `CartPage.waitForCartToLoad()`, which waits for "no cart" **or** "rows" **or** "empty message".

#### 🟠 M2 — Setup hooks contain assertions, and the checkout setup is heavy
[checkout.e2e.js:24-38](practicesoftwaretesting/specs/checkout.e2e.js#L24-L38)

The `beforeEach` logs in, searches, adds to cart, opens the cart **and asserts** the cart content. When a hook fails:

- Mocha reports it as `"before each" hook failed`.
- The test is skipped instead of failed, which makes the report harder to read.

**Better options:**

- Keep hooks for arranging state only, and move the checks into the `it` as "Given" steps.
- Or build the cart through the API to make the checkout test faster and less fragile. Checkout is the thing under test, not search.

#### 🟠 M3 — Side effects inside a `waitUntil` poll
[checkout.helper.js:9-26](practicesoftwaretesting/helpers/checkout.helper.js#L9-L26)

The poll function **types into fields** on every iteration. It works, but polling functions should normally be read-only. If the field is filled asynchronously by the app (profile pre-fill), the helper and the app can race and produce a mixed value.

**Better:**

1. Wait for the pre-fill to finish, for example `street` has a value or the form is "pristine".
2. Fill the empty fields **once**.
3. Then wait until the proceed button is enabled.

#### 🟡 L1 — Coupling to the app's internal storage
[cart.page.js:20-25](practicesoftwaretesting/pageobjects/cart.page.js#L20-L25)

`hasNoCart()` reads `sessionStorage.cart_id`. This ties the test to the app's internal storage. If developers rename the key, the cart tests break even though nothing is visibly broken.

The approach is acceptable, but add a comment explaining **why** you rely on it. You could also prefer a visible signal such as the empty-cart message or the absence of the cart icon.

---

### 3.2 Assertions & test design

#### 🟠 M4 — Three assertion styles mixed together
The project uses three styles:

- Chai `should`: `names.should.include(...)`
- Chai `expect`: `chai.expect(item).to.exist`
- WebdriverIO `expect` (imported as `expectWdio`)

[login.e2e.js:31-34](practicesoftwaretesting/specs/login.e2e.js#L31-L34) asserts the **same** login error three times:

```js
await expectWdio(LoginPage.loginError).toBeDisplayed();
await expectWdio(LoginPage.loginError).toHaveText(errorMessage);   // already implies displayed
const error = await LoginPage.loginError.getText();
error.should.equal(errorMessage);                                   // duplicate of the line above
```

**Recommendation:** pick a rule and apply it everywhere. For example:

- Use **WebdriverIO `expect`** for anything about elements or the browser. It retries automatically, which reduces flakiness.
- Use **Chai** only for plain JavaScript values, such as arrays you computed.

Then delete the duplicates. If the task requires showing several styles, keep them, but add one comment per spec explaining the choice.

#### 🟠 M5 — Assertions inside a page object (`ProfilePage`)
[profile.page.js:58-75](practicesoftwaretesting/pageobjects/profile.page.js#L58-L75)

Three methods mix responsibilities:

- `expectSuccess`, `expectPhoneInvalid` and `expectPhoneNumber` contain assertions.
- `expectPhoneNumber` also **navigates** by calling `this.open()`. That hidden navigation inside an "expect" method is surprising.

Every other page object only returns data. **Make this consistent:** return values from the page, for example `getSuccessMessage()`, `isPhoneInvalid()` and `getPhone()`, and assert in the spec.

`generatePhoneNumber()` is **test data generation**, not page behaviour. Move it to `data/` or a `utils/` file. It also doesn't need to be `async`.

#### 🟠 M6 — The sorting test can pass if the default order is already sorted
[product-sorting.e2e.js:36-48](practicesoftwaretesting/specs/product-sorting.e2e.js#L36-L48)

The test waits until the list "is sorted". If the home page's default order happens to be already sorted, the test passes immediately, **before** the new sorted results arrive. It would also pass if sorting were completely broken.

**Strengthen it** with one or more of these:

- Capture the list before sorting and assert that it changed.
- Also test the **descending** options (`name,desc`, `price,desc`). A broken sort cannot satisfy both directions.
- Wait for the network request or the grid refresh before reading.

Also note:

- **Only the first page is checked.** Since sorting is server-side, also check that page 1 starts with the overall minimum. You can do this with a known product, or by comparing against the API.
- **Logic leaking into the spec.** `sortingType === "Name (A - Z)" ? names : prices` is repeated twice. Put the field to read (`"name"` or `"price"`) and the comparator into `sorting.data.js`. Then the spec no longer branches on a display label.

#### 🟡 L2 — Building the regex from a data string in the spec
[checkout.e2e.js:56-58](practicesoftwaretesting/specs/checkout.e2e.js#L56-L58)

`new RegExp(successMessage.replace(" is ", " (is|was) "))` hides the expectation inside string manipulation. Store the pattern directly in data instead: `successMessage: /payment (is|was) successful/i`.

#### 🟡 L3 — `confirmPayment()` is called twice without explanation
[checkout.e2e.js:51](practicesoftwaretesting/specs/checkout.e2e.js#L51) and [checkout.e2e.js:60](practicesoftwaretesting/specs/checkout.e2e.js#L60)

The site really does have two clicks on the same button: "Confirm" and then "Place order". A reader will still think this is a copy-paste bug. Either add intent-revealing methods to `CheckoutPage`, such as `confirmPayment()` and `placeOrder()`, or add a comment.

#### 🟡 L4 — The negative cart test may pass for the wrong reason
[shopping-cart.e2e.js:35-44](practicesoftwaretesting/specs/shopping-cart.e2e.js#L35-L44)

After a rejected add, no cart exists, so `getCartItems()` returns `[]` and `should.not.include` passes. That is correct here.

However, if `clearSession()` ever stops clearing the cart, the test would still pass whenever the leftover cart happens not to contain Pliers. Consider also asserting that the cart icon is **not** displayed, or that the "cart is empty" state is shown.

#### 🟡 L5 — The invalid-phone test doesn't verify nothing was saved
[account-management.e2e.js:26-29](practicesoftwaretesting/specs/account-management.e2e.js#L26-L29)

The test checks that the field turns red. It doesn't check that the **previous phone is unchanged** after a reload. The positive test does check persistence, so the negative test should too.

---

### 3.3 Page object & code structure

#### 🟠 M7 — `LanguagePage.navMenu` overrides the base getter with a different type
[language.page.js:12-19](practicesoftwaretesting/pageobjects/language.page.js#L12-L19) and [page.js:17-19](practicesoftwaretesting/pageobjects/page.js#L17-L19)

The two getters have the same name but return different things:

- In `Page`, `navMenu` returns an **element** (the logged-in user menu, `data-test="nav-menu"`), and `LoginPage` calls `.waitForDisplayed()` on it.
- `LanguagePage` overrides it to return a plain **object** of four elements.

Any shared code that calls `page.navMenu.waitForDisplayed()` would crash on `LanguagePage`. Using the same name for different shapes breaks the base-class contract (the Liskov substitution principle).

**Fix:** rename one of them. For example, use `navItems` in `LanguagePage`, or rename the base getter to `userMenu`, which is what it really is.

#### 🟠 M8 — Inconsistent page-object contracts

- `CheckoutPage` does **not** extend `Page`, while all the others do.
- `ProductPage` calls `super()` with no path, so `open()` silently goes to `/`.
- `InvoicePage.openInvoices()` duplicates `open()` plus a wait, while other pages override `open()` itself.

**Pick one convention.** For example: every page extends `Page`, and `open()` always waits for the page's "loaded" signal. Pages that cannot be opened by URL should throw a clear error from `open()`.

#### 🟡 L6 — Duplicated product-grid logic
`ProductSearchPage` and `ProductSortingPage` both define:

- `productNames`
- `getProductNames()`
- the same `/` path

This duplication is a sign that a `ProductGridComponent` (names, prices, `openProduct(name)`) is missing. Both pages, and later a category page, could reuse it, the same way `HeaderComponent` is reused.

#### 🟡 L7 — The toast is read only to wait for it
In [favorites.helper.js:16-17](practicesoftwaretesting/helpers/favorites.helper.js#L16-L17) and [checkout.e2e.js:30-31](practicesoftwaretesting/specs/checkout.e2e.js#L30-L31), `toast.getText()` is called and its result is thrown away; it is only used to wait. Add `toast.waitForShownAndGone()` so the intent is visible. Even better, assert the text there too: it is free coverage.

#### 🟡 L8 — Naming consistency
Test titles use three different patterns:

- `"should update a valid phone number"`
- `"User adds 1 units of..."` (also note "1 units" should be "1 unit")
- `"Adding ... to favorites successfully"`

Choose one pattern. A common one is: *"should &lt;expected behaviour&gt; when &lt;condition&gt;"*.

Also, `login.e2e.js` would create **duplicate test titles** if `validCredentials` had more than one user, because the title doesn't include any data. Add the user or a label to the title.

---

### 3.4 Configuration, tooling & documentation

#### 🟠 M9 — No artefacts on failure
There is no `afterTest` hook to capture a screenshot or the page source on failure. There is also no HTML or Allure report.

On a headless CI run, the spec reporter's text output is often not enough to diagnose a failure. Add a minimal hook:

```js
afterTest: async (test, ctx, { passed }) => {
  if (!passed) await browser.saveScreenshot(`./artifacts/${test.title.replace(/\W+/g, "_")}.png`);
},
```

Also consider `@wdio/allure-reporter` or a JUnit reporter for CI.

#### 🟠 M10 — Missing credentials fail late and confusingly
If `.env` is missing, `email` is `undefined` and the test fails inside `setValue` with an unclear WebdriverIO error.

Fail fast instead, in `wdio.conf.js` (or in `onPrepare`):

```js
if (!process.env.USER_EMAIL || !process.env.USER_PASSWORD) {
  throw new Error("USER_EMAIL / USER_PASSWORD are not set. Copy .env.example to .env and fill it in.");
}
```

#### 🟡 L9 — README is too thin
The README is missing several things a new team member would need:

- **The `.env` setup step.** Today a new person will run `npm test` and get only failures.
- Prerequisites: Node version and Chrome.
- How to run a single spec: `--spec`.
- How to run headed for debugging.
- A note that the tests change the live test account.
- A short folder-structure overview.

#### 🟡 L10 — Developer-experience scripts and tooling

- Add npm scripts for running subsets. For example:
  - `"test:login": "wdio run ... --spec ./practicesoftwaretesting/specs/login.e2e.js"`
  - a smoke suite via `suites: {}` in the config
- Make headless optional with an environment variable (`HEADLESS=false`) so you can watch tests locally.
- Add **ESLint** with `eslint-plugin-wdio` and `eslint-plugin-mocha`. Its `no-floating-promises`-style rules catch the most common WebdriverIO bug: a missing `await`.
- Add **Prettier**. Formatting is currently mixed: blank lines after `describe(`, trailing commas, a file without a final newline in `language.e2e.js`.
- Consider `specFileRetries: 1` **only** for CI, and track retried tests as flaky. Never use retries to hide real failures.
- `package.json` has an empty `description` and an unused `"main": "index.js"`. Tidy them up.

#### 🟡 L11 — Repository hygiene

- `pageobjects/account.page.js` is deleted and many new files are untracked. Commit the work in logical commits. For example: *"add component objects"*, *"add checkout spec"*, *"add language spec"*.
- The generated `Project-Documentation.pdf` and this review are in the project root. Decide whether they belong in git, and add them to `.gitignore` if not.

---

## 4. Coverage gaps (test design perspective)

Current coverage is mostly happy paths, plus one negative case for some features. Suggested additions, roughly in priority order:

| Feature | Missing scenarios |
|---|---|
| Authentication | Empty email or password (client-side validation), invalid email format, logout, access to `/account` when logged out redirects to login |
| Shopping cart | Quantity **0** and negative (completes the boundary analysis), update quantity in the cart, remove an item, cart total = Σ(price × qty), add the same product twice (quantities merge) |
| Checkout | Other payment methods (with their extra fields), invalid or missing billing address keeps "Proceed" disabled, guest checkout, order total on the invoice matches the cart |
| Favorites | Remove from favorites through the UI as its own test, favorites when logged out (should prompt for login) |
| Search | No results ("There are no products found"), partial or case-insensitive match, clearing the search restores the grid |
| Sorting | Descending options, sorting combined with a category filter, sort order kept when paginating |
| Language | Choice persists after reload or navigation, product names and buttons are translated (not only the menu and filters) |
| Profile | Required-field validation, very long values, phone number unchanged after an invalid save (see L5) |

Also consider:

- **API-level setup/teardown** to make the UI tests faster and independent.
- A tiny **accessibility smoke** check with `axe-core` on key pages.

---

## 5. Prioritised action plan

| # | Action | Effort | Impact |
|---|---|---|---|
| 1 | Add `clearSession()` to `account-management` `beforeEach` (H1) | 1 min | High |
| 2 | Fail-fast env check + README `.env` instructions (M10, L9) | 10 min | High for onboarding |
| 3 | Screenshot-on-failure hook (M9) | 10 min | High for debugging |
| 4 | Choose one assertion convention and remove the duplicates (M4) | 30 min | Medium |
| 5 | Rename `LanguagePage.navMenu` / base `navMenu` (M7) | 10 min | Medium |
| 6 | Move assertions and data generation out of `ProfilePage` (M5) | 20 min | Medium |
| 7 | Strengthen the sorting test with a desc case and a "list changed" check (M6) | 30 min | Medium |
| 8 | Replace error-message matching in the favorites wait (M1) | 20 min | Medium |
| 9 | Extract `ProductGridComponent`; make all pages extend `Page` (L6, M8) | 45 min | Maintainability |
| 10 | ESLint + Prettier + npm sub-scripts (L10) | 30 min | Long-term quality |
| 11 | Add the top coverage gaps: cart qty 0, cart remove, search no-results, login empty fields | 1–2 h | Coverage |
| 12 | API-based user/cart setup and state restore (H2, M2) | 2–4 h | Stability & speed |

---

## 6. Final word

The project already does the hard parts right: clean architecture, stable locators, no sleeps, and real outcome verification. The most valuable next steps are:

- making the suite **consistent**, with one assertion style and one page-object contract;
- making it **independent**, with clean sessions everywhere and controlled account state;
- making it **debuggable**, with screenshots and reports.

After that, widen the **negative and boundary coverage**. With items 1–8 from the action plan done, this would comfortably pass a professional code review.
