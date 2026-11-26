# Lucra Tax plugin

Connect your AI assistant to your [Lucra Tax](https://app.lucra.tax) account. Lucra Tax keeps one ledger of your bank and card transactions, statements, receipts and invoices, and sorts it into the income and deductions your tax return needs. This plugin lets an assistant read that ledger, answer questions about it, and do the review work with you.

The plugin talks to Lucra's hosted MCP server at `https://app.lucra.tax/mcp`. You sign in through your browser and approve the connection. There are no API keys to create or paste.

## Who it is for

Lucra Tax supports Canadian and US filers. You tell Lucra what applies to you, and it offers the matching tax types:

- **Self-employed people and unincorporated businesses**, including freelancers, gig workers and professionals, with a separate set of books for each line of business.
- **Rental property owners**, with each property tracked separately.
- **Farmers**, and in Canada fishers.
- **Corporations**: Canadian corporations, and US C corporations, S corporations and partnerships.
- **Employees** with deductible employment expenses (Canada).
- **Anyone tracking personal finances**, with medical expenses, donations and child care expenses always available.

Home office and vehicle expenses can be shared across the activities that use them.

### Tax forms

| | Canada | United States |
|---|---|---|
| Business or self-employment | T2125 | Schedule C |
| Farming | T2042 | Schedule F |
| Fishing | T2121 | reported on Schedule C |
| Rental property | T776 | Schedule E |
| Employment expenses | T777 | |
| Home office | | Form 8829 |
| Moving expenses | T1-M | |
| Child care | T778 | Form 2441 |
| Corporations | GIFI codes | C corporation, S corporation, partnership |
| Personal deductions | medical expenses, donations | itemized deductions (Schedule A) |

## What you can ask

- "Which transactions still need a tax review?"
- "Mark all my Adobe charges as a business expense for my consulting business."
- "Split my phone bill 60% business, 40% personal."
- "Put last month's restaurant receipts under meals and entertainment."
- "These are personal, don't claim them."
- "How much did I spend on software this year, month by month?"
- "Upload this statement and tell me what it added."
- "Add a $40 cash expense for parking yesterday."
- "What changed in my transactions today?"
- "Export this year's transactions as a CSV."

## What the assistant can do

### Review transactions for tax

- Assign a tax type to one transaction or to many at once: which part of your return it belongs to, such as a business, a rental property, employment, home office, vehicle, medical, donations or child care. With two businesses you get one option for each.
- Mark transactions as Personal, meaning not claimed.
- Split one transaction across activities by percentage, with the remainder treated as personal.
- Assign the income or deduction type: the line on the tax form the transaction claims, such as advertising, meals or office supplies. Lucra offers the lines that fit the transaction's tax type and suggests the one that matches its category.
- Filter transactions by tax type and by income or deduction type, to see what is claimed where and what is still unreviewed.

Tax type, income or deduction type and category changes count toward the free review updates of an account without a paid plan. When they run out, the assistant is told the change was not applied and where you can start a plan; reading and the other edits keep working.

### Find and summarise transactions

- List transactions filtered by merchant, category, account, tax type, date range, amount or free text.
- Calculate totals, counts and trends with Lucra's reporting API, which queries your transactions together with their merchants, categories, category groups and accounts. Month-by-month series, spending by category and spending by merchant come from here, so the figures are computed by Lucra, not added up by the assistant.
- Report amounts in each transaction's own currency or converted to your base currency (CAD for a Canadian account, USD for a US one).
- Export the matching transactions as a CSV file, with their tax type and income or deduction type. Export needs an active Lucra Tax subscription.

### Categorise and clean up

- Set the category on one transaction or on many at once.
- Find merchants you already have transactions with, search Lucra's merchant catalog, and create a merchant that is not in it yet. A new merchant is looked up by brand so it gets its logo and a default category when the brand is known.
- Assign a merchant to a group of transactions. The category follows the one you last used for that merchant.
- Mark transactions as an expense, income, or a transfer between your own accounts.
- Before a change that selects transactions by filter, the assistant can check how many transactions it will touch and tell you first.

### Add and edit transactions

- Add a manual transaction, such as a cash purchase.
- Edit the amount, currency, date, description and notes of a manual transaction.
- Correct the subtotal and sales tax (GST, PST, HST) recorded from a receipt, on any transaction.

### Bring in statements, receipts and invoices

- Upload files for you: PDF, JPEG, PNG, HEIC and WebP documents, saved emails (EML), ZIP archives, and CSV, TSV and XLSX spreadsheets, up to 32 MB each.
- Import a spreadsheet of statement lines, receipts or invoices directly by describing its columns, or leave it for you to map in Lucra.
- Follow an upload until it has been read, then tell you which transactions it added.
- Give you your Lucra forwarding email address. Forward an email with receipts or statements attached and they are processed the same way as an upload.

Lucra reads each file and works out whether it is a statement, a receipt or an invoice. A photo or scan that holds several receipts is split into one receipt each. A file you have already uploaded is recognised and not added again, and a receipt is paired with the bank or card charge it belongs to, so the same purchase is not counted twice. The assistant can separate a pair that was matched wrongly.

### See what changed

- Every change, whether made in Lucra, by the assistant or by a bank sync, is recorded in your change history.
- The assistant can list that history and show the before and after values of any change.
- You undo a change from Lucra itself, with the Undo button. The assistant can show you exactly what an undo would restore.

## Getting your data into Lucra Tax

You can load transactions in Lucra Tax before or after connecting an assistant:

- **Bank connection.** Link bank and credit card accounts through Plaid on the Integrations page and Lucra imports their transactions.
- **Statements.** Upload PDF statements, or CSV, TSV and XLSX exports from your bank.
- **Receipts and invoices.** Upload photos, scans or PDFs.
- **Gmail.** Connect a Gmail inbox and Lucra finds receipts, invoices and tax documents in the messages you choose to share, and links them to your transactions.
- **Email.** Forward statements and receipts to your Lucra forwarding address.
- **PayPal and Stripe.** Import PayPal transactions, and Stripe payouts and processing fees.

## Connect

You need a Lucra Tax account. Create one at [app.lucra.tax](https://app.lucra.tax).

### Cursor

Install the Lucra Tax plugin. The first time the assistant uses Lucra, Cursor opens a browser window: sign in to Lucra Tax, review what the assistant is asking for, and approve. You are returned to Cursor, connected.

To add the server by hand instead, put this in `~/.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "lucra": {
      "url": "https://app.lucra.tax/mcp"
    }
  }
}
```

### Claude Code

```bash
claude mcp add --transport http lucra https://app.lucra.tax/mcp
```

### Other MCP clients

Add an MCP server with the URL `https://app.lucra.tax/mcp` and choose OAuth when prompted.

### Disconnect

Every assistant you have connected is listed on the Integrations page in Lucra Tax, where you can remove its access at any time.

## Privacy and control

- Authorization is OAuth. The assistant never sees your Lucra password or your bank credentials.
- The assistant works only with the account you signed in to and approved.
- Changes the assistant makes appear in your change history alongside your own, and you can undo them in Lucra.

## Repository layout

```text
.cursor-plugin/marketplace.json     marketplace manifest
plugins/lucra-tax/                  the Lucra Tax plugin
  .cursor-plugin/plugin.json        plugin manifest
  mcp.json                          MCP server definition
  skills/                           skills shipped with the plugin
  assets/logo.svg                   marketplace logo
scripts/validate-template.mjs       manifest and frontmatter checks
```

This repository was generated from [cursor/plugin-template](https://github.com/cursor/plugin-template). Validate a change before opening a pull request:

```bash
node scripts/validate-template.mjs
```

## Licence

[MIT](LICENSE)
