const LoginPage = require("../pageobjects/login.page");
const ProfilePage = require("../pageobjects/profile.page");
const { createUser } = require("../helpers/user.helper");
const { clearSession } = require("../helpers/session.helper");
const {
  phoneNumbers,
  messages,
  generatePhoneNumber,
} = require("../data/user.data");

describe("Feature: Account Management", () => {
  let user;
  let originalPhone;

  before(async () => {
    user = await createUser();
  });

  beforeEach(async () => {
    await clearSession();
    await LoginPage.loginAs(user);
    await ProfilePage.open();
    originalPhone = await ProfilePage.inputPhone.getValue();
  });

  afterEach(async () => {
    await ProfilePage.open();
    await ProfilePage.updatePhone(originalPhone);
    await ProfilePage.expectSuccess(messages.profileUpdated);
  });

  it("User updates the phone number with a valid value", async () => {
    const phoneNumber = generatePhoneNumber();
    await ProfilePage.updatePhone(phoneNumber);
    await ProfilePage.expectSuccess(messages.profileUpdated);
    await ProfilePage.reopenAndGetPhone(phoneNumber);
  });

  it(`User updates the phone number with an invalid value (${phoneNumbers.invalidText}) and it fails`, async () => {
    await ProfilePage.updatePhone(phoneNumbers.invalidText);
    await ProfilePage.expectPhoneError(messages.phoneInvalid);
    await ProfilePage.expectNoSuccess(messages.profileUpdated);
    await ProfilePage.reopenAndGetPhone(originalPhone);
  });
});
