# Lucra Tax plugin

Connect your AI assistant to your [Lucra Tax](https://app.lucra.tax) account. Lucra Tax is a money manager that keeps one ledger of your bank and card transactions and statements. You can upload receipts and invoices, and Lucra Tax removes duplicates automatically by matching them against the statement data. You create tax profiles, with support for multiple businesses and rental properties. Transactions are given merchants and categories, and you assign them to those businesses and properties.

This plugin lets an assistant read that ledger, answer questions about it, and do the review work with you. The assistant can upload receipts, invoices and bank statements in a wide variety of formats. Every transaction change the assistant makes is tracked in a transaction event history and can be undone by the assistant.

The plugin talks to Lucra's hosted MCP server at `https://app.lucra.tax/mcp`. You sign in through your browser and approve the connection. There are no API keys to create or paste.

## Who it is for

Lucra Tax supports Canadian and US filers. You tell Lucra what applies to you, and it offers the matching tax types:

- **Self-employed people and unincorporated businesses**, including freelancers, gig workers and professionals, with a separate set of books for each line of business.
- **Rental property owners**, with each property tracked separately.
- **Farmers**, and in Canada fishers.
- **Corporations**: Canadian corporations, and US C corporations, S corporations and partnerships.
- **Employees** with deductible employment expenses (Canada).
- **Anyone tracking personal finances**, with medical expenses, donations and child care expenses always available.

Home office and vehicle expenses can be tracked, and their deductions apportioned based on usage.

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
- "Show me my top five merchants by spending over the past year."
- "Find my business trips this year in my calendar and mark their travel expenses as business."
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
- Calculate totals, counts and trends over your transactions. See [Custom reports](#custom-reports).
- Report amounts in each transaction's own currency or converted to your base currency (CAD for a Canadian account, USD for a US one).
- Export the matching transactions as a CSV file, with their tax type and income or deduction type. Export needs an active Lucra Tax subscription.

### Categorise and clean up

- Set the category on one transaction or on many at once.
- Find merchants you already have transactions with, search Lucra's merchant catalog, and create a merchant that is not in it yet. A new merchant is looked up by brand so it gets its logo and a default category when the brand is known.
- Assign a merchant to a group of transactions. The category follows the one you last used for that merchant.
- Move a transaction between expense, income and transfer by giving it a category of that kind. A category under Income makes it income, one under Transfer makes it a transfer between your own accounts, and any other makes it an expense.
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

### Find the expenses from a trip

If your assistant can also read your calendar, it can do the travel review for you:

1. It finds the trips you took in a period from your calendar.
2. It asks you which of them were for business, and for which business.
3. For each business trip, it searches your transactions between the trip's dates in the travel-related categories, such as flights, hotels, meals, taxis and car rental.
4. It shows you what it found, then marks those transactions as expenses of that business.

Without calendar access it works the same way from dates you give it: "I was in Toronto for a client from March 3 to 7."

### See what changed

- Every change, whether made in Lucra, by the assistant or by a bank sync, is recorded in your change history.
- The assistant can list that history and show the before and after values of any change.
- The assistant can undo the most recent change when you ask, and tells you exactly what the undo will restore before it does. To go back further, it undoes changes one at a time, newest first. You can also undo a change yourself in Lucra, with the Undo button.

## Custom reports

Lucra Tax has an analytics layer built for assistants. Instead of reading transactions one by one and adding them up, the assistant asks Lucra for the dataset it needs, and Lucra computes it. The figures are therefore exact, and a report over years of transactions takes one request.

Ask for a report in plain words:

- "Show me my transactions for the last six months, grouped by category."
- "Show me my top five expenses by merchant in the past year."
- "Chart my income and expenses by quarter for the last two years."
- "Which account do I spend the most from, and on what?"
- "How many transactions still have no receipt, by month?"
- "What did I spend in US dollars this year, converted to Canadian dollars?"

What a report can be built from:

- **What is measured:** the number of transactions, their total in the currency each was made in, or their total converted to your base currency (CAD for a Canadian account, USD for a US one).
- **How it is grouped:** by category, by category group, by merchant, by account or institution, by expense, income or transfer, by currency, by receipt status, or by where the transaction came from (bank connection, statement, receipt, manual entry). Groupings can be combined, such as category within account.
- **Over what time:** any date range, as one total or as a series by day, week, month, quarter or year, with empty periods filled in.
- **Which transactions:** filtered by any of the above, by amount or by description.
- **How it is ranked:** sorted by any figure and cut to the top or bottom few, which is how "top five merchants" is answered.

The assistant first asks Lucra what data is available, and Lucra checks each request and suggests a correction when it does not fit, so reports are not built on guessed field names.

Reports do not group by tax type or by income or deduction type yet. To see what is claimed under a tax type, the assistant lists the transactions with that filter instead.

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

Install the Lucra Tax plugin. The first time the assistant uses Lucra, Cursor opens a browser sign-in and asks for your consent: sign in to Lucra Tax, review what the assistant is asking for, and approve. You are returned to Cursor, connected. Then ask the assistant to "get started with Lucra" and it checks the connection and suggests what to try first.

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
- Changes the assistant makes appear in your change history alongside your own, and they can be undone, by the assistant or by you in Lucra.

## Repository layout

```text
.cursor-plugin/marketplace.json     marketplace manifest (Cursor)
plugins/lucra-tax/                  the Lucra Tax plugin
  plugin.json                       plugin manifest, read by Cursor and ChatGPT
  mcp.json                          the Lucra MCP server
  skills/lucra-get-started/         onboarding skill
  skills/lucra-transactions/        how to review and edit transactions (a copy, see below)
  assets/logo.svg                   logo
scripts/validate-template.mjs       Cursor manifest and frontmatter checks
scripts/validate-package.mjs        ChatGPT package checks
scripts/sync-skills.mjs             copies the packaged skills from their source
scripts/build-zip.mjs               builds the ZIP that is uploaded to ChatGPT
```

This repository was generated from [cursor/plugin-template](https://github.com/cursor/plugin-template). Validate a change before opening a pull request:

```bash
node scripts/validate-template.mjs
node scripts/validate-package.mjs
```

Listing copy for ChatGPT that is not written yet is marked `TODO` in `plugin.json`. The package check lists those fields as a reminder. Before a submission, run it with `--release`, which fails while any remain:

```bash
node scripts/validate-package.mjs --release
```

### One manifest for Cursor and ChatGPT

`plugin.json` and `mcp.json` are in the [Agent Plugins](https://agent-plugins.org) format, which both Cursor and ChatGPT read, so there is one copy of each. ChatGPT's listing details sit in `plugin.json` under `extensions.com.openai`, which Cursor ignores. The format has no logo field, so Cursor takes the logo from the plugin's entry in `.cursor-plugin/marketplace.json`.

The ChatGPT submission is a ZIP of `plugins/lucra-tax/`, so that folder holds no lifecycle hooks and no app references, which ChatGPT does not accept.

### The transactions skill is a copy

`skills/lucra-transactions/` is copied from Lucra's application repository, where the MCP server serves the same files. Do not edit it here. Change the source, then run:

```bash
node scripts/sync-skills.mjs <path to a lucra.money checkout>
```

Before a submission, confirm the copy still matches the source:

```bash
node scripts/sync-skills.mjs --check <path to a lucra.money checkout>
```

### The ChatGPT package

ChatGPT's review needs three things in `plugin.json` under `extensions.com.openai.review`: five positive test cases, three negative ones, and `demo_recording_url`, a link to a video that walks through them. A positive case names the tools it should call in `tools_triggered`, as one comma-separated string. A negative case says in its `description` why the request should not be completed and what the assistant should do instead. Run every case against the reviewer account before submitting, because a case that does not reproduce is a reason for rejection.

The reviewer account's sign-in details are typed into the portal's Review details form. They never go in `plugin.json` or anywhere else in this repository.

Build the ZIP with:

```bash
node scripts/build-zip.mjs <path to a lucra.money checkout>
```

It runs the three checks above, with `--release`, and writes `dist/lucra-tax-<version>.zip` with `plugin.json` at the top of the archive. `--draft` allows placeholders, for a draft upload made before the video exists, and leaves a placeholder `demo_recording_url` out of the ZIP.

The ZIP's `mcp.json` differs from the one in the repository. ChatGPT requires the server's sign-in settings in the package, and Hermes Agent drops a server entry that carries any field besides `type`, `url` and `headers`. So the settings are kept in `scripts/openai-mcp-auth.json` and added to the ZIP's copy only. Change the sign-in addresses there, never in `plugins/lucra-tax/mcp.json`.

Upload it at [platform.openai.com/plugins](https://platform.openai.com/plugins) through "With MCP". The MCP server has to be in the first ZIP: it cannot be added to a skills-only plugin later. The portal then shows a domain-verification token. Lucra Tax serves it at `https://app.lucra.tax/.well-known/openai-apps-challenge` once it is set as the `OPENAI_APPS_CHALLENGE_TOKEN` variable of the production Worker in `lucra.money` (`frontend/wrangler.jsonc`) and deployed.

### Releases

The version is a [semantic version](https://semver.org), and it is set in `plugin.json`. Raise it for every change that is submitted to a marketplace, and tag the commit that was submitted `v<version>`.

Any change to a skill file needs a new ZIP and a new review by ChatGPT before it reaches ChatGPT users, so batch skill changes into a release instead of submitting each one. Changes to the tools the MCP server offers do not need a new ZIP.

## Licence

[MIT](LICENSE)
