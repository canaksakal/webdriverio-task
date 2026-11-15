module.exports = {
  validCredentials: [
    {
      email: process.env.USER_EMAIL,
      password: process.env.USER_PASSWORD,
    },
  ],
  newUserProfile: {
    first_name: "Test",
    last_name: "User",
    dob: "1990-01-01",
    phone: "0512345678",
    address: {
      street: "Test Street",
      house_number: "1",
      city: "Vienna",
      state: "Vienna",
      country: "AT",
      postal_code: "1010",
    },
  },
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
