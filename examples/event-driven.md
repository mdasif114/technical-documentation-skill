# What if a refund succeeds but the reply is lost?

In this hypothetical design, cancellation and a pending refund event share a transaction. The payment provider is outside that transaction. The invariant is one refund per cancellation.

## Cancellation C42 · event delivery and recovery

Solid arrows show requests or work. Dashed arrows show replies. The Orders participant includes the relay. The relay can publish the same event again if it stops before marking delivery.

```mermaid
sequenceDiagram
    participant O as Orders and relay
    participant D as Order database
    participant K as Kafka
    participant W as Refund worker
    participant P as Provider
    O->>D: Commit cancellation C42 and outbox row
    D-->>O: Committed
    O->>D: Read pending row
    O->>K: Publish refund request C42
    K-->>O: Acknowledge write
    O->>D: Mark event sent
    W->>K: Poll refund requests
    K-->>W: C42
    W->>P: Request refund with stable key C42
    alt Confirmed
        P-->>W: Receipt
        W->>W: Persist receipt for C42
        W->>K: Commit offset
    else Reply missing
        W->>W: Persist uncertain outcome for review
    end
```

The local commit proves that work is pending. The broker acknowledgement proves neither payment nor customer receipt.

## Proposed recovery contract

The worker must check its durable record before processing a replay. A confirmed record suppresses a second call. An uncertain record triggers reconciliation. Concurrent attempts require an atomic claim. The crash window after the provider acts but before local persistence still requires a provider guarantee.

Assume the provider honours the same key for the same merchant, cancellation and amount during an agreed window. Confirm that contract and window before enabling automated retry. If the result cannot be established, hold the operation for a payment specialist. Do not retry under a new key.

## Failure test

Drop the reply after the provider records C42, then redeliver the event. Compare the provider ledger with the worker record. Expect one monetary effect and either a matched receipt or a visible unresolved case. Alert on the oldest unresolved case. If offset advancement is blocked, consider partition lag when defining the review procedure.
