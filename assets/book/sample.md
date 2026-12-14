# The missing receipt

A field guide to reliable payments

## What did the timeout mean?

A customer cancels order 17. The shop requests a €42 refund. The connection closes before the payment provider replies.

The request could have been lost. The provider could also have paid the refund and lost the reply. Either way, the shop has no receipt.

> **Support note.** “We are checking your refund. You do not need to submit another request.”

### Follow the evidence

```mermaid
flowchart TD
  B{"Receipt received?"}
  B -->|Yes| C["Confirm refund"]
  B -->|No| D["Check provider record"]
  D -->|Paid| C
  D -->|Unclear| E["Hold for review"]
```

*The recovery decision depends on the provider record.*

Before retrying, look up the original transaction. A second request could issue a second refund.

## One cancellation, one refund

The store assigns an operation ID before sending the request. Repeating the operation uses the same ID. The provider must honour the key for the full retry window.

### A record the worker can recover

```sql
CREATE TABLE refunds (
    cancellation_id TEXT PRIMARY KEY,
    amount_cents INTEGER NOT NULL,
    provider_receipt TEXT
);
```

The key prevents two local records for the same cancellation. It cannot stop a remote provider from paying twice. That requires an agreement about how repeated requests behave.

### Test the point of uncertainty

| Interruption | What the test must show |
| --- | --- |
| The reply disappears | The customer sees a pending check. |
| A second worker starts | Both workers use the same operation ID. |
| The receipt arrives late | One refund matches one local receipt. |

> **Review question.** What should happen when the provider forgets the key before the shop stops retrying?

Pause automated payment attempts and reconcile the provider ledger. A human reviewer needs the cancellation ID, amount and latest confirmed state.
