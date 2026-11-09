module.exports = {
  translations: {
    English: {
      code: "en",
      navMenu: {
        home: "Home",
        categories: "Categories",
        contact: "Contact",
        signIn: "Sign in",
      },
      filters: [
        "Sort",
        "Price Range",
        "Search",
        "Filters",
        "By category:",
        "By brand:",
      ],
    },

    Turkish: {
      code: "tr",
      navMenu: {
        home: "Anasayfa",
        categories: "Kategoriler",
        contact: "İletişim",
        signIn: "Giriş Yap",
      },
      filters: [
        "Sırala",
        "Fiyat Aralığı",
        "Ara",
        "Filtreler",
        "Kategoriye göre:",
        "Markaya göre:",
      ],
    },

    German: {
      code: "de",
      navMenu: {
        home: "Start",
        categories: "Kategorien",
        contact: "Kontakt",
        signIn: "Einloggen",
      },
      filters: [
        "Sortieren",
        "Preisspanne",
        "Suche",
        "Filter",
        "Nach Kategorie:",
        "Nach Marken:",
      ],
    },
  },

  languageExamples: [
    { defaultLanguage: "English", targetLanguage: "Turkish" },
    { defaultLanguage: "Turkish", targetLanguage: "German" },
  ],
};
