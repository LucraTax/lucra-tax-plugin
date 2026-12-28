# Categories and merchants

## Categories

The category is the spending taxonomy (restaurants, groceries, utilities, …), separate from the tax line.

- `list_categories` (default scope `used`) lists the categories present on the user's transactions, with counts — for filtering.
- `list_categories` with `scope: "all"` lists the whole taxonomy — for assigning one the user has not used yet.
- `bulk_update_category` sets one category on a selection, or `null` clears it.

Changing a category keeps the tax assignment (tax type and income/deduction type), exactly as in the UI, unless the new category switches the money direction: then a tax type with no form on the new side is cleared, a kept tax type loses an income/deduction type of the old side, a transfer category clears both, and the app's automatic mapping fills what was cleared. If the user wants a specific tax line, set the category first, then the tax type, then the income/deduction type. Counts as a free review update for non-subscribers.

## Merchants

- `search_merchants` finds merchants the user already has transactions with, by name.
- `search_merchant_catalog` finds existing merchants matching a name (and `domain`, when you pass one) whether or not the user has transactions with them: the shared merchant catalog plus the user's own. It creates nothing. Pick the one the user means and use its `merchant_id` (`in_user_merchants` marks merchants the user already has).
- `create_merchant` creates a merchant. Call it only after `search_merchant_catalog`, when none of its matches is the merchant the user means (or `matches` is empty). It returns the new `merchant_id`. A merchant of exactly the same name that already exists is refused with `MERCHANT_EXISTS` and its `merchant_id`; use that id, or pass `force: true` to skip the check when the user insists.
- Creating looks the brand up, as picking a brand in the detail pane's merchant search does (pass `domain`, e.g. `chevron.com`, when you know its website): when found, the merchant gets its domain and logo, and assigning it sets a default category. If a merchant with that domain already exists, its `merchant_id` is returned instead of a new one. A name with no brand found is created as the pane's "Create" does: private to this user, no logo, `domain` `""`, and no default category.
- `bulk_update_merchant` sets the merchant on a selection, or `null` clears it. Not a counted update. Setting a merchant also sets each transaction's category: the user's latest category at that merchant (same money direction), else the merchant's default, else no category (the rows go back to review). A changed category clears what no longer fits as `bulk_update_category` does, so to give a selection a new merchant and a different category, set the merchant first, then the category. Rows already on that merchant are unchanged; clearing the merchant keeps the category. A category set with `bulk_update_category` becomes this user's default for any merchant on those rows that has none.

## Several fields at once

`bulk_edit_transactions` sets any of `merchant_id`, `category_id`, `tax_type` and `income_deduction_type` on one selection in one change, as the app's Edit dialog does. They apply in that order, so a category in the same call overrides the one the merchant brings, and a tax type overrides what the category's automatic mapping set. It is one undoable history event and one counted free review update; a single field behaves exactly like its own `bulk_update_*` tool.
