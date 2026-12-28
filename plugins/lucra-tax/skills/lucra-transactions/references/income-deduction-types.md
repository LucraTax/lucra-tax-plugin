# Income/deduction types

An income/deduction type is the tax-form line a transaction claims (advertising, meals, office supplies, rent, …). It depends on the tax type: business lines differ from rental lines.

## One tax type at a time

`list_income_deduction_type_options` and `bulk_update_income_deduction_type` require the selection to share ONE tax type. This is simpler than the app, on purpose.

- A transaction split across two entities of the same tax type counts as that tax type and is fine.
- Rows with no tax type or Personal cannot take an income/deduction type; they are excluded, not an error (`excluded_transaction_ids`).
- A mixed selection is refused with `MIXED_TAX_TYPES` and the types found. Narrow it: add a `tax_types` filter, or pass `transaction_ids` of one type, and retry once per tax type.

## Get the options

Call `list_income_deduction_type_options` with the selection. It returns the tax type the selection shares and the options the popover would offer for it, each with a `tax_mapping_form_id`, its `mapping_type` (expense or income), and two flags:

- `suggested: true` — the app links this line to the transactions' category; prefer these.
- `suggested_default: true` — the app's own default for that category; pick this unless the user asks for something else.

`current_tax_mapping_id` is set when every selected transaction already has the same line.

Only on the Canadian self-employment forms (T2125, T2042, T2121), business parking and supplementary insurance are claimed on the vehicle's motor vehicle chart (Chart A), so on a Canadian vehicle expense they belong to one of the vehicle's activities. They are offered once per activity, with the same `tax_mapping_form_id`, a `tax_entity_id`, and the activity in the label: "Business parking (Acme Consulting)". `current_entity_name` names the activity when the current line is one of these. Every other form tracks parking at the business level, not the vehicle level (T777 employment parking, the US Schedules C / E / F): those options have no `tax_entity_id`.

## Apply

`bulk_update_income_deduction_type` with the selection and one `tax_mapping_form_id`, plus the option's `tax_entity_id` when it has one, which only Canadian Chart A parking and supplementary insurance do (refused with `TAX_ENTITY_REQUIRED` without it). If the form's tax type does not match the selection the call is refused (`TAX_TYPE_MISMATCH`). A form is for expenses or for income (its `mapping_type`), so an expense type for a selection with income transactions, or the reverse, is refused too (`TRANSACTION_TYPE_MISMATCH`): pass `transaction_ids` of the transactions whose `transaction_type` matches (`list_transactions` shows it). A merchant with refunds has both: its purchases are expenses and its refunds income. Counts as a free review update for non-subscribers.

## Filtering by income/deduction type

The `list_transactions` filter `income_deduction_type_ids` uses a different id form, `taxType:taxMappingId` from `list_income_deduction_types`. Those ids are for finding rows, not for assigning.

## With a tax type set in the same call

To give rows a tax type and an income/deduction type together, call `list_income_deduction_type_options` with `assume: { tax_type }` (plus `transaction_type` when the same call changes the category's direction): it returns the options for that tax type instead of the rows' current one. Pass the chosen `tax_mapping_form_id` as `income_deduction_type` to `bulk_edit_transactions` with the `tax_type`. A form of another tax type is refused with `MAPPING_FORM_TAX_TYPE_MISMATCH`, one of the other direction with `MAPPING_FORM_TYPE_MISMATCH`.
