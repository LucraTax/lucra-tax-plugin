# Lucra Tax

Connect your AI assistant to your [Lucra Tax](https://app.lucra.tax) account. Lucra Tax is tax deduction tracking and bookkeeping software for self-employed people, landlords and small businesses in Canada and the US. It keeps one ledger of your bank and credit card transactions, statements, receipts and invoices, and sorts it into the income and deductions your tax return needs.

With this plugin, an assistant reads that ledger, answers questions about it and does the tax review with you.

## What the assistant can do

- **Find tax deductions.** List the transactions that still need a tax review, assign each to a business, a rental property or another part of your return, and pick the income or deduction line it claims.
- **Separate business from personal.** Split a transaction between business and personal use, or mark it as personal.
- **Categorize expenses.** Set categories and merchants on one transaction or many, and add a cash expense.
- **Add documents.** Upload bank statements, receipts and invoices, and report what they added.
- **Report totals and trends** by category, merchant, account or period.
- **Show and undo changes.** Every change is recorded in your change history and can be undone, newest first and only when you ask.

It does not prepare, sign or file a tax return, give tax advice, move money or link bank accounts. Bank and credit card accounts are linked in Lucra Tax itself.

## What is in this package

- `mcp.json`: the address of Lucra's hosted MCP server, `https://app.lucra.tax/mcp`.
- `skills/`: two instruction files for the assistant, one for getting started and one for reviewing and editing transactions.
- `plugin.json`: the manifest and listing details.
- `.claude-plugin/plugin.json` and `.mcp.json`: the same manifest and server address in the form Claude reads.

There is no program code. The package runs no shell commands and no background processes, and it sends no telemetry.

## What you need

A Lucra Tax account. Create one at [app.lucra.tax](https://app.lucra.tax). Some actions need a paid plan: an account without one has a limited number of free review updates, and exporting transactions needs an active subscription.

## Sign in

You sign in through your browser and approve the connection on a Lucra Tax page. There is no API key or password to paste, and none is stored in this package. Your assistant's app stores and refreshes the sign-in token.

Most apps open the sign-in the first time the assistant uses Lucra. In Hermes Agent, sign in once after installing and enabling the plugin:

```bash
hermes mcp login lucra
```

Then ask the assistant to "get started with Lucra".

## What is sent where

- Every tool call goes to Lucra Tax's server at `app.lucra.tax`, signed in as you. The assistant works only with the account you signed in to and approved.
- What the tools return enters your conversation: your transactions, merchants, amounts, accounts and the contents of uploaded documents. Your assistant's app sends that to the AI model provider it uses.
- Files you ask the assistant to upload are sent to Lucra Tax and stored in your account.
- Tools that make changes act on your own Lucra Tax ledger: categories, merchants, tax assignments, manual transactions and uploads. Before a change that covers many transactions, the assistant tells you how many it will touch.
- The list of tools comes from Lucra Tax's server when the assistant connects, so it can change without a new version of this package.

## Disconnect

Every assistant you have connected is listed on the Integrations page in Lucra Tax, where you can remove its access at any time.

## More

- Full description, example questions and reports: the [repository README](../../README.md).
- Help centre: [help.lucra.tax](https://help.lucra.tax)
- Privacy policy: [app.lucra.tax/auth/docs/privacy](https://app.lucra.tax/auth/docs/privacy)
- Terms of service: [app.lucra.tax/auth/docs/tos](https://app.lucra.tax/auth/docs/tos)
