const { expect: expectWdio } = require("@wdio/globals");
const { clearSession } = require("../helpers/session.helper");
const {
  expectNavMenuIn,
  expectFiltersIn,
} = require("../helpers/language.helper");
const LanguagePage = require("../pageobjects/language.page");
const { translations, languageExamples } = require("../data/language.data");

describe("Feature: Language", () => {
  beforeEach(async () => {
    await clearSession();
    await LanguagePage.open();
    await expectWdio(LanguagePage.header.languageSelect).toBeDisplayed();
    await expectWdio(LanguagePage.header.signInLink).toBeDisplayed();
  });

  languageExamples.forEach(({ defaultLanguage, targetLanguage }) => {
    it(`User switches website language to "${targetLanguage}"`, async () => {
      if (
        (await LanguagePage.header.getCurrentLanguageCode()) !==
        translations[defaultLanguage].code
      ) {
        await LanguagePage.header.changeLanguageTo(
          translations[defaultLanguage].code,
        );
      }
      await expectNavMenuIn(defaultLanguage);
      await LanguagePage.header.changeLanguageTo(
        translations[targetLanguage].code,
      );
      await expectNavMenuIn(targetLanguage);
      await expectFiltersIn(targetLanguage);
    });
  });
});
