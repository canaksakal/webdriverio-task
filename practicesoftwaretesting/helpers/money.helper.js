const toCents = (text) =>
  Math.round(parseFloat(text.replace(/[^\d.]/g, "")) * 100);
module.exports = { toCents };
