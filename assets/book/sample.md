# The missing receipt

A field guide to reliable payments

## What did the timeout mean?

A customer cancels order 17. The shop requests a €42 refund. The connection closes before the payment provider replies.

The request could have been lost. The provider could also have paid the refund and lost the reply. Either way, the shop has no receipt.

> **Support note.** “We’re checking your refund. No further action is needed.”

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

Check the original payment before retrying. A second request could pay the customer twice, even if the shop recorded only one cancellation.

## One cancellation, one refund

The store assigns an operation ID before sending the request. Repeating the operation uses the same ID. The provider must honour the key for the full retry window.

### What the database guarantees

```sql
CREATE TABLE refunds (
    cancellation_id TEXT PRIMARY KEY,
    amount_cents INTEGER NOT NULL,
    provider_receipt TEXT
);
```

The key prevents two local records for the same cancellation. It cannot stop a remote provider from paying twice. That requires an agreement about how repeated requests behave.

### Test the recovery process

| Interruption | What the test must show |
| --- | --- |
| The reply disappears | The customer sees a pending check. |
| A second worker starts | Both workers use the same operation ID. |
| The receipt arrives late | One refund matches one local receipt. |

> **Review question.** What if the provider stops recognising the key while the shop can still retry?

Pause automated payment attempts and reconcile the provider ledger. A human reviewer needs the cancellation ID, amount and latest confirmed state.
