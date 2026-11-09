const chai = require("chai");
const { browser, expect: expectWdio } = require("@wdio/globals");
const LanguagePage = require("../pageobjects/language.page");
const { translations } = require("../data/language.data");

chai.should();

async function expectNavMenuIn(languageName) {
  const expected = translations[languageName].navMenu;
  for (const [item, text] of Object.entries(expected)) {
    await expectWdio(LanguagePage.navMenu[item]).toHaveText(text, {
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
      timeoutMsg: `Product filters are not displayed in ${languageName}`,
    },
  );

  const headings = await LanguagePage.getFilterHeadings();
  headings.should.include.members(expected);
}

module.exports = {
  expectNavMenuIn,
  expectFiltersIn,
};
