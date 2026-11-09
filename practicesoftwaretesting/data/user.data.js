module.exports = {
  validCredentials: [
    {
      email: process.env.USER_EMAIL,
      password: process.env.USER_PASSWORD,
      profileDefaults: {
        postalCode: "1010",
        state: "Vienna",
      },
    },
  ],
  phoneNumbers: {
    invalidText: "not-a-phone",
  },
  messages: {
    profileUpdated: "Your profile is successfully updated!",
  },
  invalidCredentials: [
    {
      email: "invalid@example.com",
      password: "wrongpassword",
      errorMessage: "Invalid email or password",
    },
  ],
};
