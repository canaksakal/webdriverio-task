module.exports = {
  SHORT: 5000, // quick UI checks (e.g. page content rendered)
  DEFAULT: 10000, // default for waitForDisplayed / waitUntil
  TEST: 60000, // whole Mocha test
  CONNECTION: 120000, // WebDriver connection retry
};
