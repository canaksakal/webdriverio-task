const { browser, expect: expectWdio } = require("@wdio/globals");
const { pages } = require("../pageobjects");
const LanguagePage = pages("language");
const { translations } = require("../../Data/language.data");

async function ensureLanguage(code) {
  const currentCode = await LanguagePage.header.getCurrentLanguageCode();
  if (currentCode !== code) {
    await LanguagePage.header.changeLanguageTo(code);
  }
}

async function expectNavMenuIn(languageName) {
  const expected = translations[languageName].navMenu;
  for (const [item, text] of Object.entries(expected)) {
    await expectWdio(LanguagePage.header.navLinks[item]).toHaveText(text, {
      message: `"${item}" nav item should be displayed in ${languageName}`,
    });
  }
}

async function expectFiltersIn(languageName) {
  const expected = translations[languageName].filters;
  await browser.waitUntil(
    async () => {
      const headings = await LanguagePage.getFilterHeadings();
      return expected.every((text) => headings.includes(text));
    },
    {
      timeoutMsg: `Filters in ${languageName} were not shown. Expected: ${expected.join(", ")}`,
    },
  );
}

module.exports = {
  ensureLanguage,
  expectNavMenuIn,
  expectFiltersIn,
};
