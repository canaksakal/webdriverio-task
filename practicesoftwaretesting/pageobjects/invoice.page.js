const { $, $$ } = require("@wdio/globals");
const Page = require("./page");

class InvoicePage extends Page {
  get table() {
    return $("table");
  }

  get rows() {
    return $$("table tbody tr");
  }

  constructor() {
    super("/account/invoices");
  }

  async openInvoices() {
    await this.open();
    await this.table.waitForDisplayed();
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
