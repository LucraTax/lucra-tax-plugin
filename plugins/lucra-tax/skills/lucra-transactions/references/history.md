# History and undo

Every change the app or these tools make records a history event, bank syncs (`plaid_sync_new`, `plaid_sync_removed`) and deletions included; the app's Undo button walks the most recent undoable one back.

- `list_history_events` lists events newest first: type, description, actor, when, how many transactions, and their ids (the first 100; `transaction_ids_truncated` says whether there are more). Filter by `transaction_ids` (events that touched any of them), a `date_start`/`date_end` range on the event time (UTC calendar days) and/or `since` (an ISO timestamp, inclusive). Undo events carry `undone_event_id`, the event they reverted.
- `get_history_event` shows one event as the Undo dialog does: for each transaction, `before` (the values an undo would restore) and `after` (the current values), plus `state`. Rows in state `not_undoable` were changed again since and would be skipped by an undo. An undo event has no rows of its own; follow its `undone_event_id`.

Use these to answer "what changed", to check your own bulk update, or to show the user exactly what an undo would revert. Undo itself is done in the app.

## Webhook events

A user who registers a webhook gets one JSON POST per history event, sent right after the change is saved:

```json
{
	"id": "<event id>",
	"type": "update_category",
	"description": "Update category",
	"actor": { "role": "regular_user" },
	"createdAt": "2026-09-23T18:04:11.000Z",
	"undoneEventId": null,
	"transactionCount": 3,
	"transactionIds": ["…", "…", "…"],
	"transactionIdsTruncated": false
}
```

The event is a summary; follow up with the tools. Every event sent has already happened.

- **Which rows:** `list_transactions` with `transaction_ids` set to the event's `transactionIds`. Rows a bank sync just added may still be deduplicating and not listed yet.
- **Deleted rows:** `delete_transaction` keeps its rows as hidden tombstones the user's Undo button restores; `plaid_sync_removed`, `account_deletion` and `tax_year_deletion` remove their rows for good. Either way no tool can read those rows afterwards. These events carry `deletedTransactions` (date, amount, currency, description of up to 100 rows, read just before the delete); name the deleted transactions from it.
- **What changed:** `get_history_event` with the event's `id` gives before and after for edits (category, tax type, income/deduction type, merchant, notes, details); for a delete or a merge it shows each row's status (`ready`, `merged`, `deleted`) before and after. Creates and bank syncs have no before/after; list the rows instead.
- **Automatic changes:** `exchange_rate_update`, `description_match`, `merchant_category`, `auto_assign`, `tax_profile_reprocess`, `invoice_link`, `invoice_unlink`, `stripe_fee_import` and `interac_placeholder` are an audit trail of what an import, a sync, a rate refresh, a tax-profile change or an invoice did to the rows they list. They are never undoable and have no before/after; list the rows instead. The user cannot undo them from the app either, so never suggest it.
- **Many rows:** `transactionIds` holds at most 100 ids and `transactionCount` is the true total. When `transactionIdsTruncated` is true (a first bank sync, a tax-year deletion), summarise by count and use `list_transactions` with dates or the account for detail.
- **Undo:** `type` is `undo`, `transactionIds` are the transactions it restored, and `undoneEventId` names the reverted event; call `get_history_event` on that id to see what was reverted. An undo that reaches you succeeded: failed undos are never sent.
- **Test:** `type` is `test` when the user connects or tests the webhook. It is not a change: do what its `message` asks and nothing else.
- **Chat:** `type` is `chat.message` when the user types in the chat panel inside the Lucra app; `message` is their text, and there are no transaction fields. The user cannot see your own chat. Immediately call `acknowledge_chat_message` (optionally with a short `note` such as "Looking up your Starbucks spend") so the panel shows you are working on it; then use the other tools as needed, and answer with ONE call to `send_chat_message` (short plain text). Its status is `delivered` (shown in the panel) or `stored` (the panel is closed; the reply is kept and shown when it opens). Nothing else to do.

  ```json
  {
  	"id": "<delivery id>",
  	"type": "chat.message",
  	"createdAt": "2026-10-29T18:04:11.000Z",
  	"message": "How much did I spend at Starbucks in March?",
  	"guidance": "…"
  }
  ```

- **Repeats and gaps:** `X-Lucra-Event` carries the type and `X-Lucra-Delivery-Id` the event id; a delivery can repeat after a timeout, so skip ids you have handled. Events arrive in the order they were saved, but a delivery can be lost. After a gap, call `list_history_events` with `since` set to the `createdAt` of the last event you handled; that event comes back too.

### MCP Events

An MCP client that supports MCP Events (ChatGPT does) subscribes with `events/subscribe` instead of registering a webhook; `events/list` names the two events and their filters. Each delivery wraps its payload in an envelope:

```json
{
	"eventId": "evt_<event id>",
	"name": "history_event.created",
	"timestamp": "2026-09-23T18:04:11.000Z",
	"data": { "id": "<event id>", "type": "update_category", "transactionIds": ["…"] },
	"cursor": null
}
```

- **`history_event.created`:** `data` is the webhook event above, so everything in this section applies to it.
- **`transactions.imported`:** new transactions, after duplicates were merged. `data` holds `historyEventId`, `uploadId` (the file upload the rows came from; null for a bank sync), `source` (`bank_sync`, `csv_upload`, `pdf_statement` or `receipt_upload`), `accountIds`, `transactionCount`, `transactionIds` and `transactionIdsTruncated`. List the rows with `list_transactions` and `transaction_ids`; when truncated, use the account and dates instead.
- **One import, two events:** an import also records a history event, so a client subscribed to both events receives it under each name; `transactions.imported`'s `historyEventId` is the other's `data.id`.
- **Repeats and gaps:** the `webhook-id` header equals `eventId` and stays the same across retries, so skip ids you have handled. There are no `test` events and no `X-Lucra-*` headers. After a gap, catch up with `list_history_events` as above.

### Describing an event to the user

- Say what changed in plain words: which transactions (merchant, amount, date), and the old and new values.
- Use the app's names, not stored codes: tax type `n/a` is **Personal** (say "Personal", never "n/a" or "non-deductible"); no tax type is **unreviewed**.
- Leave out internal details: event and transaction ids, delivery headers, and whether the change can be undone.
