require("dotenv").config();
const TIMEOUTS = require("./timeouts");

const REQUIRED_ENV_VARS = [
  "USER_EMAIL",
  "USER_PASSWORD",
  "USER_FULL_NAME",
  "API_URL",
];

for (const name of REQUIRED_ENV_VARS) {
  if (!process.env[name]) {
    throw new Error(`${name} is not set in .env`);
  }
}

exports.config = {
  runner: "local",

  specs: ["../../Tests/**/*.e2e.js"],

  exclude: [],

  maxInstances: 1,
  capabilities: [
    {
      browserName: "chrome",
      "goog:chromeOptions": {
        args: ["--headless=new", "--lang=en-US", "--window-size=1920,1080"],
        prefs: { "intl.accept_languages": "en-US,en" },
      },
    },
  ],

  // Level of logging verbosity: trace | debug | info | warn | error | silent
  logLevel: "error",

  bail: 0,
  baseUrl: "https://practicesoftwaretesting.com",

  waitforTimeout: TIMEOUTS.DEFAULT,
  connectionRetryTimeout: TIMEOUTS.CONNECTION,
  connectionRetryCount: 3,

  framework: "mocha",
  reporters: ["spec"],
  mochaOpts: {
    ui: "bdd",
    timeout: TIMEOUTS.TEST,
  },
};
