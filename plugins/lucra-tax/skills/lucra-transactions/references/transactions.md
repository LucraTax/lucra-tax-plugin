# Adding and editing manual transactions

## Add

`add_transaction` creates a manual transaction on the user's default manual-entry account, like the detail pane's "Add".

- `amount` is a decimal string and signed: positive = money spent (expense), negative = money received (income).
- `currency` is the currency the amount was entered in; the app converts to the account currency with the day's rate.
- Give `merchant_id` (from `search_merchants`, `search_merchant_catalog` or `create_merchant`) or `merchant_name`.
- `gst`, `pst`, `hst` are optional receipt taxes, in the same currency as `amount`.

The new transaction has no tax type; assign one afterwards if the user wants it claimed.

## Edit

`update_transaction_detail` saves the fields the detail pane edits: amount, currency, date, merchant description, receipt taxes, notes.

- `amount`, `currency` and `date` are always required (the row is re-converted), so send the current values for fields the user is not changing.
- `merchant_description` is only written when the transaction has no merchant assigned; with a merchant, the merchant's name is displayed instead.
- Receipt taxes (`subtotal`, `gst`, `pst`, `hst`) are in the same currency as `amount`. When changing `currency`, send them again in the new currency; taxes left out keep their figures, which are then read in the new currency.
- `notes` is saved as its own change; sending the same notes again is ignored.
- Only manual transactions can be edited this way. Bank-imported rows are refused with `NOT_EDITABLE`; their merchant, category and tax fields change through the bulk tools.

`update_transaction_tax_lines` edits only the receipt taxes (`subtotal`, `gst`, `pst`, `hst`) and works on every transaction, bank-imported ones included — use it when a receipt was parsed wrong or the user knows the tax.

- Figures are in the receipt's currency: the transaction's foreign currency when it has one, else its own.
- A tax left out keeps its figure; `null` clears it.

`update_transaction_currency` corrects the currency of an unmatched receipt (a parsed receipt not yet matched to a bank transaction) that was read in the wrong currency.

- The receipt's figures keep their value in the new currency (107.00 CAD becomes 107.00 USD) and are re-converted at the transaction's date; amount and date never change.
- Any other transaction is refused with `NOT_EDITABLE`: a matched receipt takes its bank transaction's currency, and a manual entry changes currency through `update_transaction_detail`.

## Unmerge

`unmerge_transaction` separates one merged transaction from the transaction it was merged into, like the detail pane's Unmerge button.

- Merged transactions are hidden from `list_transactions`. Find the id with `get_history_event` on the merge: the rows whose status became `merged`.
- The separated transaction becomes visible again. The surviving transaction gives back the fields it took from it (merchant, location, receipt taxes, tax classification, notes) unless they were edited after the merge.
- Invoice assignments, an Interac e-Transfer and comments that moved with the merge return to it. The result lists what moved.
- It is not matched again automatically; to merge it with a different transaction, the user selects both and merges them.
- The user can undo it.
