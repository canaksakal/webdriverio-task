const { pages } = require("../pageobjects");
const ProductPage = pages("product");
const API_URL = process.env.API_URL;

async function getProductIdByName(productName) {
  const url = `${API_URL}/products/search?q=${encodeURIComponent(productName)}`;
  const response = await fetch(url, {
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(
      `Product search failed: ${response.status} ${await response.text()}`,
    );
  }

  const { data } = await response.json();
  const product = data.find((p) => p.name === productName);

  if (!product) {
    throw new Error(`Product "${productName}" not found via API`);
  }
  return product.id;
}

async function openProductDetails(productName) {
  const productId = await getProductIdByName(productName);
  await ProductPage.openById(productId);
}

module.exports = {
  getProductIdByName,
  openProductDetails,
};
