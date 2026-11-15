const LoginPage = require("../pageobjects/login.page");
const ProfilePage = require("../pageobjects/profile.page");
const { createUser } = require("../helpers/user.helper");
const { phoneNumbers, messages } = require("../data/user.data");

describe("Feature: Profile settings", () => {
  let user;

  before(async () => {
    user = await createUser();
  });

  beforeEach(async () => {
    await LoginPage.loginAs(user);
    await ProfilePage.open();
  });

  it("should update a valid phone number", async () => {
    const phoneNumber = await ProfilePage.generatePhoneNumber();
    await ProfilePage.updatePhone(phoneNumber);
    await ProfilePage.expectSuccess(messages.profileUpdated);
    await ProfilePage.expectPhoneNumber(phoneNumber);
  });

  it(`should reject an invalid phone number: ${phoneNumbers.invalidText}`, async () => {
    await ProfilePage.updatePhone(phoneNumbers.invalidText);
    await ProfilePage.expectPhoneInvalid();
  });
});
