function generatePhoneNumber() {
  return `05${Math.floor(100000000 + Math.random() * 900000000)}`;
}

module.exports = {
  generatePhoneNumber,
  validCredentials: [
    {
      scenario: "registered customer",
      fullName: process.env.USER_FULL_NAME,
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
    phoneInvalid:
      "Please enter a valid phone number (digits, spaces and ( ) + - only).",
  },

  invalidCredentials: [
    {
      scenario: "unregistered email",
      email: "invalid@example.com",
      password: "wrongpassword",
      errorMessage: "Invalid email or password",
    },
    {
      scenario: "registered email with wrong password",
      email: process.env.USER_EMAIL,
      password: "wrongpassword",
      errorMessage: "Invalid email or password",
    },
  ],
};
