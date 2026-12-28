const { randomBytes } = require("node:crypto");
const { newUserProfile } = require("../../Data/user.data");

const API_URL = process.env.API_URL;

function generatePassword() {
  return `Aa1!${randomBytes(8).toString("hex")}`;
}

async function createUser() {
  const user = {
    ...newUserProfile,
    email: `test.user.${Date.now()}.${randomBytes(3).toString("hex")}@example.com`,
    password: generatePassword(),
  };

  const response = await fetch(`${API_URL}/users/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(user),
  });

  if (!response.ok) {
    throw new Error(
      `User registration failed: ${response.status} ${await response.text()}`,
    );
  }

  return user;
}

module.exports = { createUser };
