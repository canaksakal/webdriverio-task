const { $, $$ } = require("@wdio/globals");
const BasePage = require("./base.page");

class InvoicePage extends BasePage {
  constructor() {
    super("/account/invoices");
  }

  async openInvoices() {
    await this.open();
    await this.table.waitForDisplayed();
  }

  get table() {
    return $("table");
  }

  get rows() {
    return $$("table tbody tr");
  }

  async getInvoiceNumbers() {
    const invoiceNumbers = [];
    for (const row of await this.rows) {
      const rowText = await row.getText();
      const match = rowText.match(/INV-\d+/);
      if (match) {
        invoiceNumbers.push(match[0]);
      }
    }
    return invoiceNumbers;
  }
}

module.exports = new InvoicePage();
