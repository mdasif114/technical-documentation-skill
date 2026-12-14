# Distributed operations

For each boundary record who commits what, what the acknowledgement proves and who retries. Distinguish a request key, a business operation ID, a trace ID and an event ID. Explain key scope, payload conflicts, retention and concurrent duplicates.

| Interrupt the operation here | Evidence to inspect | Observable check |
| --- | --- | --- |
| Before the local commit | Transaction boundary | No committed effect or outgoing work |
| After commit, before publishing | Durable pending work or reconciliation | Restart eventually produces the expected business event |
| After publishing, before marking sent | Relay retry and stable identifiers | Redelivery does not duplicate the effect |
| After a remote effect, before a response | Provider lookup or documented idempotency contract | Lost reply resolves to one known outcome or manual review |
| After processing, before acknowledgement | Consumer state and offset policy | Replay preserves the business invariant |

Apply only relevant rows. A transactional outbox addresses local write and publication gaps. It cannot provide a remote provider's deduplication guarantee. State the boundary of each guarantee.

Check routing keys, ordering scope, stale versions, poison messages, bounded retries with jitter, retry ownership, queue limits, admission control and replay permissions. Tie a dead letter queue to an operator and a safe replay criterion. For sagas distinguish compensation from reversal of an irreversible effect. Show intermediate states to the user when waiting matters.
