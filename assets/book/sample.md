# The missing receipt

A field guide to reliable payments

## When a timeout tells you too little

A customer cancels order 17. The shop asks its payment provider to return €42. The connection closes before the provider replies. What should the customer see?

### One symptom, two outcomes

The request may have stopped before it reached the provider. Or the provider may have completed the refund and lost the reply. In either case, the shop has the same evidence. It has no receipt.

> **Support note.** “We are checking your refund. You do not need to submit another request.”

### Follow the evidence

```mermaid
flowchart TD
  A["Refund requested"] --> B{"Receipt received?"}
  B -->|Yes| C["Confirm refund"]
  B -->|No| D["Check provider record"]
  D -->|Paid| C
  D -->|Unclear| E["Hold for review"]
```

*The recovery decision depends on the provider record.*

In this fictional store, a missing reply opens a review. Only a confirmed result closes it.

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
