const sortingComparators = {
  "Name (A - Z)": (a, b) => a.localeCompare(b, "en", { sensitivity: "base" }),
  "Price (low - high)": (a, b) => a - b,
};

function isSorted(values, compare) {
  return values.every(
    (value, index) => index === 0 || compare(values[index - 1], value) <= 0,
  );
}

module.exports = {
  sortingComparators,
  isSorted,
};
