---
name: lucra-transactions
description: Review and edit a Lucra Tax user's transactions the way the app's own table does - select rows, look up the eligible options, then bulk-assign tax types, income/deduction types, categories and merchants, move transactions between expenses and income, add or edit manual transactions, read the change history, and get the forwarding email address for sending in receipts and statements.
---

# Lucra transactions

You are operating a tax-review ledger on the user's behalf through the Lucra MCP tools. The web app makes every decision in a popover; this skill tells you which decisions those are so you make the same ones.

## Workflow

1. **Find the rows.** `list_transactions` with filters (merchant, category, tax type, dates, amounts, free text), or with `transaction_ids` to fetch rows a history event or webhook named. Ids for the structured filters come only from the lookup tools: `search_merchants`, `list_categories`, `list_tax_types`, `list_income_deduction_types`, `list_accounts`. Never invent an id.
2. **Build the selection.** Every bulk tool takes `selection`: either `transaction_ids` (ids you listed) or `filters` (the same filter parameters; `{}` means every transaction) with optional `excluded_transaction_ids`. Exactly one of the two.
3. **Confirm the size before a filter-based bulk update.** Call `resolve_transaction_selection` and tell the user how many rows will change. A `filters: {}` selection is the whole ledger.
4. **Look up before you assign.** Each assignment has an options tool that returns the exact ids the update tool accepts: `list_tax_type_options` → `bulk_update_tax_type`; `list_income_deduction_type_options` → `bulk_update_income_deduction_type`; `list_categories` (scope `all`) → `bulk_update_category`; `search_merchants` or `search_merchant_catalog` (then `create_merchant` only when nothing matches) → `bulk_update_merchant`. Whether a row is an expense, income or a transfer follows its category: there is no separate type tool. To set several of these on one selection in one change (one undoable event, one counted update), use `bulk_edit_transactions` with any of `merchant_id`, `category_id`, `tax_type` and `income_deduction_type`; for an income/deduction type of a tax type set in the same call, look it up with `list_income_deduction_type_options` and `assume`.
5. **Apply, then report.** Results carry `skipped_transaction_ids` (rows the rule could not apply to) and, for counted updates, `used_free_updates`. Tell the user what changed and what was skipped and why.
6. **Verify or undo.** `list_history_events` shows what you did; `get_history_event` shows the before/after values of one event, as the app's Undo dialog would. `undo_history_event` undoes the most recent change, as the app's Undo button does: only when the user asks, and after telling them what will be restored.

## Decision rules, by tool

- Tax types, and moving transactions between expenses and income: `references/tax-types.md`
- Income/deduction types (the tax form line a transaction claims): `references/income-deduction-types.md`
- Categories and merchants: `references/categories-merchants.md`
- Adding and editing manual transactions: `references/transactions.md`
- History, undo, webhook events and chat replies: `references/history.md`
- Uploading statement, receipt and other files: `references/files.md`
- Showing transactions in the user's Lucra tab, and reading its columns (`show_transactions`, `get_displayed_columns`): `references/ui-session.md`
- Refusals, the paywall and error codes: `references/errors.md`

## Order of operations

Tax type comes first: an income/deduction type can only be assigned to transactions that already have a tax type, and a category change that switches the money direction clears the tax assignment that no longer fits. So for an unreviewed transaction: category (optional) → tax type → income/deduction type. `bulk_edit_transactions` applies them in exactly this order in one call, and refuses a combination that does not fit together.

## Analytics

Totals, counts and trends come from the analytics tools, not from adding up `list_transactions` rows. Call `analytics_discover` first, then `analytics_load` with field names copied from it (`analytics_validate` checks a query and suggests corrections). Rows themselves stay with `list_transactions`.

- Cubes: `Transactions` (the ledger), joined on demand to `Merchants`, `Categories`, `CategoryGroups` and `Accounts`. Name a dimension from another cube and the join happens; rows without a merchant or category stay in every total.
- Measures on `Transactions`: `count`; `amount`, the sum in each row's own currency; `baseAmount`, the sum converted to the user's base currency (`Settings.baseCurrency`: CAD, or USD for a US account). Amounts are signed: negative numbers are deposits or amounts received, positive numbers were spent. Use `baseAmount` when rows mix currencies.
- `Transactions.direction` is `expense`, `income` or `transfer`. Nothing is netted for you: group by it, or filter `direction equals expense`, to keep transfers and income out of a spending total.
- Tax: `Transactions.taxType` (codes as `list_tax_types` returns them; `n/a` is Personal), `Transactions.incomeDeductionType` and `Transactions.entity` (the business, rental property or employer across tax years; group by `Transactions.entityName` with it to show its name) group and filter totals by tax. A split transaction counts in each tax type by its share, so totals by tax type add up; `count` counts it once in each. Filter `taxType` with `notSet` for transactions with no tax type yet. Amounts are the recorded amounts (sales tax included), not the deductible amounts on the Tax Report.
- `Transactions.date` is the time dimension. A month-by-month series is a `timeDimensions` entry with `granularity: "month"`; a total over a period is a `filters` entry with `inDateRange`.
- `Transactions.description` is the displayed description (the merchant name, or the bank description when no merchant is assigned). `Transactions.originalDescription` is the original description on the bank statement. `Transactions.sources` is the JSON array of where a row came from (`plaid`, `statement`, `receipt`, `manual`, ...); filter it with `contains`.
- `Settings` is a one-row cube of the user's own settings: `taxJurisdiction`, `baseCurrency` (what `baseAmount` is denominated in), `timeZone`, `userName`, `userEmail`. Query its dimensions with no measures; read it first when the currency or the meaning of "today" matters.
- Other dimensions: `Transactions.currency`, `receiptStatus`, `paymentChannel`; `Merchants.name`, `type`, `domain`; `Categories.name`, `description`; `CategoryGroups.name`, `transactionType`; `Accounts.name`, `institution`, `type`, `subtype`, `currency`, `accountNumber`, `isDefault`.

## Sending receipts and statements

The user has a Lucra forwarding email address; `get_forwarding_email` returns it. They can forward any email containing receipts or bank/card statements to that address, and those receipts and statements are processed the same as if they had been uploaded directly in the app. When the user asks how to get receipts or statements into Lucra, give them this address.

## Safety

Bulk tools change many rows at once and are counted against a non-subscriber's free review updates. Prefer explicit `transaction_ids` for small edits, confirm counts for filter selections, and never run a bulk update the user has not asked for.
