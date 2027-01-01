require("dotenv").config();
const path = require("path");
const { ReportAggregator, ReportEvents } = require("@wdio/html-reporter");
const TIMEOUTS = require("./timeouts");

const REPORT_DIR = "./reports/html-reports/";
let reportAggregator;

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
  reporters: [
    "dot",
    "spec",
    [
      "html",
      {
        outputDir: REPORT_DIR,
        filename: "report.html",
        reportTitle: "Practice Software Testing Report",
        useOnAfterCommandForScreenshot: false,
      },
    ],
  ],
  mochaOpts: {
    ui: "bdd",
    timeout: TIMEOUTS.TEST,
  },
  onPrepare: function () {
    reportAggregator = new ReportAggregator({
      outputDir: REPORT_DIR,
      filename: "master-report.html",
      reportTitle: "Practice Software Testing - Master Report",
      linkScreenshots: true,
      collapseTests: true,
      showInBrowser: true, // opens the report when the run ends
    });
    reportAggregator.clean(); // empties the report folder before each run
  },

  onComplete: async function () {
    await reportAggregator.createReport();
  },
  afterTest: async function (test, context, { passed }) {
    if (passed) return;
    const file = path.join(REPORT_DIR, "screenshots", `${Date.now()}.png`);
    await browser.saveScreenshot(file);
    new ReportEvents().logScreenshot(file);
  },
};
