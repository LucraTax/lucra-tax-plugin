# Uploading files

Statements, receipts and invoices reach Lucra as files, exactly as if the user had dropped them on the Files page. File contents never go in a tool argument: you send them to a one-time link from your own computer.

1. **Ask for a link.** `request_file_upload` with `file_name` (with its extension). Leave out `upload_type` unless you are sure what the document is: Lucra works it out. A declared type is checked, and a file that is not that type is refused (`not_a_receipt`, `not_a_statement`, `not_an_invoice`). `upload_type` is not allowed for `.eml` or `.zip` files, whose contents are each classified on their own.
2. **Send the bytes.** HTTP PUT the file to `upload_url` before `expires_at` (15 minutes), for example `curl -sS -T ./statement.pdf "<upload_url>"`. The link works once. The response is JSON:
   - `queued`: accepted and being processed.
   - `duplicate`: the same file was uploaded before; nothing new was added.
   - `rejected`: the contents are not what the file name says (a renamed file).
   - `limit_reached`: the account's plan has no room for another statement or receipt; `error` says why.
3. **Follow it to the end.** `get_file_upload_status` with the `upload_id` and `wait_seconds` (up to 25) instead of polling quickly. `queued` (the desktop app waiting for Lucra's website; `error` says why), `classifying` and `parsing` are still in progress. `finished: true` means nothing changes without the user:
   - `completed`: `transaction_ids` lists what the file brought in; use `list_transactions` for detail.
   - A photo or scan holding several receipts is cut into one upload per receipt, each read on its own: `receipts` lists their `upload_id`s and statuses, and the file's `status` is what they add up to. `transaction_ids` covers them all.
   - `awaiting_user_preview`: a CSV, TSV or XLSX file sent without `tabular_import`, or whose `tabular_import` didn't fit (`import_request_rejection` says why). The user maps it on the Files page, where the mapping dialog opens on its own. See Spreadsheets below.
   - `edits_required`: read, but the user must review it on the Files page.
   - `not_a_receipt` / `not_a_statement` / `not_an_invoice`: not the declared type. Upload it again without `upload_type`.
   - `unsupported`: not a document Lucra handles. `limit_reached`: as above.
   - `failed`, `parse_failed`, `classify_failed`: processing failed; the user can retry it from the Files page.

Accepted types: PDF, JPEG, PNG, HEIC, WebP, EML (a saved email: its attachments are processed), ZIP (each file inside is processed), and CSV, TSV, XLSX. Up to 32MB.

## Spreadsheets

A CSV, TSV or XLSX file imports on its own when you describe it up front: pass `tabular_import` on `request_file_upload`. Read the file yourself first. Lucra checks the description once it has read the file, with the same rules as the Files-page mapping dialog. Without `tabular_import`, or when it doesn't fit, the file waits for the user (`awaiting_user_preview`) and they map it on the Files page. Then it is theirs: don't upload it again (it would be refused as a duplicate), and `import_request_rejection` on `get_file_upload_status` says what didn't fit.

- **`column_mappings`:** one per column, left to right; `ignore` skips a column. Lucra decides whether the file is a statement, receipts or invoices, so use the mappings for what the file is:
  - Bank statement (`statement_type: bank_account`, the default): `transaction_date`, `description`, `withdrawal`, `deposit` are required; `balance` is optional.
  - Credit card statement (`statement_type: credit_card`): `transaction_date` or `posting_date`, plus `description` and `amount`.
  - Receipts: `transaction_date`, `amount`, and `merchant` or `description`; optional `iso_currency`, `subtotal`, `gst`, `hst`, `pst`, `tip`.
  - Invoices: `invoice_date`, `customer`, `amount`; optional `invoice_number`, `subtotal`, `gst`, `hst`, `pst`, `iso_currency`. Without an `iso_currency` column, give `currency`.
  - Each value at most once.
- **Account:** `account_id` from `list_accounts`, or `new_account` (`institution_name`, `account_name`, `iso_currency`, optional `mask`). Statements and receipts need one.
- **PayPal activity export:** no `column_mappings`; give `account_id` or `new_account` with the PayPal email as `account_name`.
- **`header_row_index`:** only when Lucra would pick the wrong header row: the 0-based row of the column names, or `null` for a file without one.
- **`currency`:** invoices without an `iso_currency` column.

While it imports the status is `parsing`, then `completed` (with `transaction_ids`) or `parse_failed`.

## Upload events

Clients subscribed to MCP Events can subscribe to `file_upload.finished` (optionally filtered by `upload_ids` or `statuses`) instead of waiting. A Grok Bot webhook receives the same event as a JSON POST with `type: "file_upload.finished"`, except for `completed`, which it already hears about as the import history event:

```json
{
	"id": "upload_<upload id>_not_a_statement",
	"type": "file_upload.finished",
	"createdAt": "2026-10-27T18:04:11.000Z",
	"uploadId": "…",
	"fileName": "td-visa-april.pdf",
	"status": "not_a_statement",
	"uploadType": "statement",
	"error": "This file is not a statement",
	"transactionCount": 0,
	"transactionIds": [],
	"transactionIdsTruncated": false
}
```

The event is a summary: call `get_file_upload_status` or `list_transactions` for detail. Files the user uploads themselves send the same event.
