# Tax types

A tax type says which part of the return a transaction belongs to: business, employment, rental, home office, vehicle, medical, donations, childcare, and so on. Personal means "not claimed".

## Get the options

`list_tax_type_options` returns what the Tax Type popover would show:

- one option per eligible (tax type, entity) pair — a user with two businesses gets two business options, each named by the entity;
- the always-available types (medical, childcare, donations);
- Personal, last, with `is_personal: true`.

Each option has an `option_key`. Call it without `tax_year` for keys valid across every year (right for bulk updates that may span years).

## Choose

- The user names a type and an entity → the option whose `tax_type` and `entity_name` match.
- The user names a type and there is one option of that type → that option.
- Several entities of the same type and the user did not say which → ask; do not guess.
- "Not deductible", "personal", "don't claim" → the Personal option.
- "Remove the tax type" / "put it back to unreviewed" → `clear: true` (no assignment). This is different from Personal.

## Splits

A split claims one transaction across entities, e.g. 60% business A / 40% business B. Send several assignments each with `deduction_percent`; the total must be ≤ 100 and the remainder is Personal. Only options with `can_split: true` can be split; shared-expense types (home office, vehicle) and Personal cannot.

## What happens

The app re-resolves the concrete entity per transaction year, auto-assigns the income/deduction type where it can, and skips rows the option is not eligible for. `skipped_transaction_ids` and `skipped` explain those. Counts as a free review update for non-subscribers.

A selection mixing expenses and income can only take tax types both sides have (such as business, or Personal). A type for one side only, such as Medical, is refused with `TRANSACTION_TYPE_MISMATCH`: assign each side separately, with options from `list_tax_type_options` and its `transaction_type`.

## Moving between expenses, income and transfers

Every transaction is an expense, income or a transfer (`transactionType` in `list_transactions` rows). Expenses and income show on the app's Expenses and Income tabs; transfers — money moved between the user's own accounts, such as a credit card payment or a savings transfer — show only on the All tab. The type is separate from the amount's sign: a refund of a purchase is money received but stays an expense. The category decides it: a Transfer-group category makes a row a transfer, any other re-derives expense or income from the sign, so `bulk_update_category` can change it (`retyped_transactions` in its result says how many rows it did).

A transfer has no tax type and no income/deduction type (its `taxStatus` is `transfer`, never needing review); `bulk_update_tax_type` and `bulk_update_income_deduction_type` skip transfer rows, and `list_tax_type_options` with `transaction_type: "transfer"` returns nothing.

`bulk_update_transaction_type` with `transaction_type: "income"`, `"expense"` or `"transfer"` moves a selection, as the app's Type picker does. Rows already of that type are skipped. A tax type the other side also has (for example business, or Personal) is kept, but its income/deduction type is cleared; any other tax type is removed, so those rows need review again. A move to transfer removes every tax assignment. Not a counted update.
