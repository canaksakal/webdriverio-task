const chai = require("chai");
const { browser, expect: expectWdio } = require("@wdio/globals");
chai.should();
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
    await expectWdio(LanguagePage.languageSelect).toBeDisplayed();
    await expectWdio(LanguagePage.navMenu.signIn).toBeDisplayed();
  });

  languageExamples.forEach(({ defaultLanguage, targetLanguage }) => {
    it(`User switches website language to "${targetLanguage}"`, async () => {
      if (
        (await LanguagePage.getCurrentLanguageCode()) !==
        translations[defaultLanguage].code
      ) {
        await LanguagePage.changeLanguageTo(translations[defaultLanguage].code);
      }
      await expectNavMenuIn(defaultLanguage);
      await LanguagePage.changeLanguageTo(translations[targetLanguage].code);
      await expectNavMenuIn(targetLanguage);
      await expectFiltersIn(targetLanguage);
    });
  });
});
