# Lucra Money plugin

Connect your AI assistant to your [Lucra Money](https://app.lucra.money) account. Lucra Money keeps one ledger of your bank and card transactions, statements and receipts; this plugin lets an assistant read that ledger, answer questions about it, and tidy it up for you.

The plugin talks to Lucra's hosted MCP server at `https://app.lucra.money/mcp`. You sign in through your browser and approve the connection. There are no API keys to create or paste.

## What you can ask

- "How much did I spend on restaurants last month?"
- "Show my spending by category for each month this year."
- "List every transaction over $500 since September."
- "Find my uncategorized transactions and suggest a category for each."
- "Put all my Chevron transactions under Gas."
- "Upload this statement and tell me what it added."
- "Add a $40 cash expense at the farmers market yesterday."
- "What changed in my transactions today?"
- "Export this year's transactions as a CSV."

## What the assistant can do

### Find and summarise transactions

- List transactions filtered by merchant, category, account, date range, amount or free text.
- Calculate totals, counts and trends with Lucra's reporting API, which queries your transactions together with their merchants, categories, category groups and accounts. Month-by-month series, spending by category and spending by merchant come from here, so the figures are computed by Lucra, not added up by the assistant.
- Report amounts in each transaction's own currency or converted to your base currency (CAD or USD).
- Export the matching transactions as a CSV file. Export needs an active Lucra Money subscription.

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

### Bring in statements and receipts

- Upload files for you: PDF, JPEG, PNG, HEIC and WebP documents, saved emails (EML), ZIP archives, and CSV, TSV and XLSX spreadsheets, up to 32 MB each.
- Import a spreadsheet statement directly by describing its columns, or leave it for you to map in Lucra.
- Follow an upload until it has been read, then tell you which transactions it added.
- Give you your Lucra forwarding email address. Forward an email with receipts or statements attached and they are processed the same way as an upload.

Lucra reads each file and works out whether it is a statement or a receipt. A photo or scan that holds several receipts is split into one receipt each. A file you have already uploaded is recognised and not added again, and a receipt is paired with the bank or card charge it belongs to, so the same purchase is not counted twice. The assistant can separate a pair that was matched wrongly.

### See what changed

- Every change, whether made in Lucra, by the assistant or by a bank sync, is recorded in your change history.
- The assistant can list that history and show the before and after values of any change.
- You undo a change from Lucra itself, with the Undo button. The assistant can show you exactly what an undo would restore.

## Getting your data into Lucra Money

You can load transactions in Lucra Money before or after connecting an assistant:

- **Bank connection.** Link bank and credit card accounts through Plaid on the Integrations page and Lucra imports their transactions.
- **Statements.** Upload PDF statements, or CSV, TSV and XLSX exports from your bank.
- **Receipts.** Upload photos, scans or PDFs of receipts.
- **Email.** Forward statements and receipts to your Lucra forwarding address.

## Connect

You need a Lucra Money account. Create one at [app.lucra.money](https://app.lucra.money).

### Cursor

Install the Lucra Money plugin. The first time the assistant uses Lucra, Cursor opens a browser window: sign in to Lucra Money, review what the assistant is asking for, and approve. You are returned to Cursor, connected.

To add the server by hand instead, put this in `~/.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "lucra": {
      "url": "https://app.lucra.money/mcp"
    }
  }
}
```

### Claude Code

```bash
claude mcp add --transport http lucra https://app.lucra.money/mcp
```

### Other MCP clients

Add an MCP server with the URL `https://app.lucra.money/mcp` and choose OAuth when prompted.

### Disconnect

Every assistant you have connected is listed on the Integrations page in Lucra Money, where you can remove its access at any time.

## Privacy and control

- Authorization is OAuth. The assistant never sees your Lucra password or your bank credentials.
- The assistant works only with the account you signed in to and approved.
- Changes the assistant makes appear in your change history alongside your own, and you can undo them in Lucra.

## Repository layout

```text
.cursor-plugin/marketplace.json     marketplace manifest
plugins/lucra-money/                the Lucra Money plugin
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
