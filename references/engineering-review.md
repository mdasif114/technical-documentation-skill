# Review as a distinguished engineer

Begin with an invariant in user language, such as “a cancelled order must never be dispatched”. Trace the smallest sequence that could violate it. Select checks that could change the decision.

* **Correctness.** Identify the durable write, acknowledgement and visibility point. Interleave two actors reading the same version. Look for an atomic condition that selects one winner. A unique identifier alone provides no exclusion.
* **Scale.** Separate external requests, internal calls and background work. Name the time window and units. For a stated steady arrival rate multiply by calls per request and mean attempts per call. Identify hot keys, connection limits and downstream quotas. Do not multiply unrelated peak values into an observed load.
* **Capacity.** For a sustained backlog, estimated drain time equals queued items divided by spare throughput in items per second. If service capacity is at or below arrivals, the queue does not drain. Include measured values, or retain symbols and propose a load test.
* **Latency.** Follow the critical path and timeout budget. Parallel branches wait for the slowest required result. Avoid adding percentile values as though they were measurements of the whole path.
* **Operations.** Pair a user symptom with a diagnostic signal, responding role, action and proof of recovery. Separate process health from successful business outcomes.
* **Change safety.** Test mixed versions, a partially applied migration and rollback after new writes. Identify irreversible transitions. Compare restore drills against supplied recovery time and data loss objectives.
* **Economics and debt.** Compare cost per successful operation including retries, storage and operator time. Describe when a temporary compromise needs revisiting.

Report the highest consequence first. Give a reproducible test and expected observation. A missing control in the inspected excerpt is a question about coverage until the broader system is checked.
