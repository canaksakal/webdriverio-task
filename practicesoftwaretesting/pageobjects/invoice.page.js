const { $, $$, browser } = require("@wdio/globals");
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
  get tableBody() {
    return $("table tbody");
  }
  get nextPageButton() {
    return $('li.page-item:not(.disabled) [data-test="pagination-next"]');
  }

  async getInvoiceNumbers() {
    const tableText = await this.tableBody.getText();
    return tableText.match(/INV-\d+/g) || [];
  }

  async goToNextPage() {
    if (!(await this.nextPageButton.isExisting())) {
      return false;
    }
    const textBefore = await this.tableBody.getText();
    await this.nextPageButton.click();
    await browser.waitUntil(
      async () => (await this.tableBody.getText()) !== textBefore,
      { timeoutMsg: "Invoices table did not change after clicking Next" },
    );
    return true;
  }
  async waitForInvoice(invoiceNumber, timeout = 15000) {
    await browser.waitUntil(
      async () => {
        await this.openInvoices();
        do {
          const numbers = await this.getInvoiceNumbers();
          if (numbers.includes(invoiceNumber)) {
            return true;
          }
        } while (await this.goToNextPage());
        return false; 
      },
      {
        timeout,
        interval: 1000,
        timeoutMsg: `Invoice "${invoiceNumber}" was not found on any invoices page`,
      },
    );
  }
}

module.exports = new InvoicePage();
