---
name: lucra-get-started
description: Set up the Lucra Tax connection for a new user - check that the Lucra MCP server is connected, walk them through the browser sign-in and consent if it is not, help them get their first transactions in, and offer first things to ask. Use right after the plugin is installed, when the user asks how to connect or get started with Lucra, or when a Lucra tool fails because the user is not signed in.
---

# Get started with Lucra Tax

Lucra Tax keeps one ledger of the user's bank and card transactions, statements, receipts and invoices, and sorts it into the income and deductions their tax return needs. This plugin connects you to that ledger through the Lucra MCP server at `https://app.lucra.tax/mcp`.

Keep this short and conversational. Do one step at a time and stop as soon as the user is connected and has something to try.

## 1. Check the connection

Call `list_accounts`. It only reads, and it shows at once whether you are connected.

- **It returns a result:** the user is connected. Go to step 3.
- **It fails because authorization is needed, or the Lucra tools are not available:** go to step 2.

## 2. Connect

Authorization is OAuth. There are no API keys, and you must never ask the user for their Lucra password.

Tell the user what is about to happen, in this order:

1. Their assistant app opens a browser window on Lucra Tax. If it does not open by itself, they start it from the app's MCP or connector settings, where the Lucra server shows a connect or sign-in button.
2. They sign in to Lucra Tax, with Google, a passkey, or their email and password. If they have no account yet, they create one at https://app.lucra.tax first.
3. Lucra shows what the assistant is asking for. They approve it.
4. The browser returns them to the assistant, connected.

Then call `list_accounts` again to confirm. If it still fails, say so plainly and suggest they remove the Lucra server in their app's settings, add it again, and repeat the sign-in.

## 3. See what is there

Call `list_transactions` for a small page of recent transactions.

- **There are transactions:** tell the user in a line what you can see (for example the accounts from `list_accounts` and the date of the latest transaction), then go to step 4.
- **There are none:** offer the ways to get data in, and let the user pick:
  - Upload a statement, receipt or invoice from this conversation. Follow the upload steps in the `lucra-transactions` skill: `request_file_upload`, then `get_file_upload_status`.
  - Forward emails with receipts or statements attached to their Lucra forwarding address. `get_forwarding_email` returns it.
  - Link a bank or credit card account on the Integrations page in Lucra Tax. You cannot do this for them.

## 4. Offer first things to ask

Offer these two, worded for what the user actually has:

- "List my expenses this month."
- "Upload this statement and tell me what it added."

If they already have transactions, also offer: "Which transactions still need a tax review?"

## After setup

For all work on transactions, follow the `lucra-transactions` skill. It has the rules for selecting transactions, looking up the allowed options before assigning anything, and confirming the size of a bulk change before making it.

The user can see every connected assistant on the Integrations page in Lucra Tax, and remove its access there at any time.
