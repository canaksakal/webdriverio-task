const byName = (a, b) => a.localeCompare(b, "en", { sensitivity: "base" });
const byPrice = (a, b) => a - b;

module.exports = {
  sortingTypes: {
    "Name (A - Z)": {
      value: "name,asc",
      read: "names",
      compare: byName,
    },
    "Name (Z - A)": {
      value: "name,desc",
      read: "names",
      compare: (a, b) => byName(b, a),
    },
    "Price (low - high)": {
      value: "price,asc",
      read: "prices",
      compare: byPrice,
    },
    "Price (high - low)": {
      value: "price,desc",
      read: "prices",
      compare: (a, b) => byPrice(b, a),
    },
  },

  sortingExamples: [
    { sortingType: "Name (A - Z)" },
    { sortingType: "Name (Z - A)" },
    { sortingType: "Price (low - high)" },
    { sortingType: "Price (high - low)" },
  ],
};
