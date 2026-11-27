# Selecting transactions

The `selection` object mirrors what the app sends when a user ticks rows or ticks "select all" on a filtered table.

```json
{ "transaction_ids": ["…", "…"] }
{ "filters": { "merchant_ids": ["…"], "date_start": "2025-01-01", "date_end": "2025-12-31" } }
{ "filters": {}, "excluded_transaction_ids": ["…"] }
```

- `filters` takes exactly the parameters of `list_transactions`, so a selection built from the filters you just listed with targets exactly those rows.
- `filters: {}` selects every transaction the user has. Always confirm the count first.
- `excluded_transaction_ids` only applies with `filters`; it is the rows a user would untick after select-all.
- Sentinels work here too: `__no_category__`, `__no_tax_type__`, `__unassigned__` (no income/deduction type), `__no_merchant__`.

Use `resolve_transaction_selection` to turn any selection into its ids and count without changing anything.
