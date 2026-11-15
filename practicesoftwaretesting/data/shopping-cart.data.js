module.exports = {
  successfulCartAdditions: [
    {
      product: "Hammer",
      quantity: 1,
      successMessage: "Product added to shopping cart.",
    },
    {
      product: "Hammer",
      quantity: 99,
      successMessage: "Product added to shopping cart.",
    },
  ],

  failedCartAdditions: [
    {
      product: "Hammer",
      quantity: 100,
      errorMessage: "You can order at most 99 of this product.",
    },
  ],
};
