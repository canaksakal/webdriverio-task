const { expect: expectWdio } = require("@wdio/globals");
const { clearSession } = require("../../Business/helpers/session.helper");
const {
  ensureLanguage,
  expectNavMenuIn,
  expectFiltersIn,
} = require("../../Business/helpers/language.helper");
const { pages } = require("../../Business/pageobjects");
const { translations, languageExamples } = require("../../Data/language.data");

describe("Feature: Language", () => {
  beforeEach(async () => {
    await clearSession();
    await pages("language").open();
    await expectWdio(pages("language").header.languageSelect).toBeDisplayed();
    await expectWdio(pages("language").header.signInLink).toBeDisplayed();
  });

  languageExamples.forEach(({ defaultLanguage, targetLanguage }) => {
    it(`User switches website language to "${targetLanguage}"`, async () => {
      await ensureLanguage(translations[defaultLanguage].code);
      await expectNavMenuIn(defaultLanguage);

      await pages("language").header.changeLanguageTo(
        translations[targetLanguage].code,
      );

      await expectNavMenuIn(targetLanguage);
      await expectFiltersIn(targetLanguage);
    });
  });
});
