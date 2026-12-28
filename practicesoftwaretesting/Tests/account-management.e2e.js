const { pages } = require("../Business/pageobjects");
const { createUser } = require("../Business/helpers/user.helper");
const { clearSession } = require("../Business/helpers/session.helper");
const {
  phoneNumbers,
  messages,
  generatePhoneNumber,
} = require("../Data/user.data");

describe("Feature: Account Management", () => {
  let user;
  let originalPhone;

  before(async () => {
    user = await createUser();
  });

  beforeEach(async () => {
    await clearSession();
    await pages("login").loginAs(user);
    await pages("profile").open();
    originalPhone = await pages("profile").inputPhone.getValue();
  });

  afterEach(async () => {
    await pages("profile").open();
    await pages("profile").updatePhone(originalPhone);
    await pages("profile").expectSuccess(messages.profileUpdated);
  });

  it("User updates the phone number with a valid value", async () => {
    const phoneNumber = generatePhoneNumber();
    await pages("profile").updatePhone(phoneNumber);
    await pages("profile").expectSuccess(messages.profileUpdated);
    await pages("profile").reopenAndGetPhone(phoneNumber);
  });

  it(`User updates the phone number with an invalid value (${phoneNumbers.invalidText}) and it fails`, async () => {
    await pages("profile").updatePhone(phoneNumbers.invalidText);
    await pages("profile").expectPhoneError(messages.phoneInvalid);
    await pages("profile").expectNoSuccess(messages.profileUpdated);
    await pages("profile").reopenAndGetPhone(originalPhone);
  });
});
