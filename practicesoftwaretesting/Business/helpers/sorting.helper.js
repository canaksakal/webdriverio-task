function isSorted(values, compare) {
  return values.every(
    (value, index) => index === 0 || compare(values[index - 1], value) <= 0,
  );
}

module.exports = {
  isSorted,
};
