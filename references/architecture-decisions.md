# Make decisions reviewable

Use the [decision outline](../assets/templates/adr.md) for a durable decision. Mark the status proposed until there is evidence of approval. Preserve earlier decisions through explicit supersession.

Define the discriminator before selecting a winner. Example: a synchronous export avoids a worker but occupies the client connection. A queued export allows deferred work but introduces a status interface and recovery process. Compare both against the same report size, client timeout and operational budget. If those values are unknown, describe the measurement that would decide.

State an adverse consequence of the preferred option, a mitigation, and a trigger for reconsideration. Attach supporting tests or decisions. Avoid numerical scores without defined weights and evidence.
