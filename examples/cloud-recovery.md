# Can the report service survive a zone outage?

**Proposed decision.** Spread workers across two zones and keep job state in a regional service. The design assumes the queue and job store remain available during a single zone outage. Validate that assumption before making an availability commitment.

## Report generation · regional deployment

The boxes represent runtime placement. Arrows name the operations initiated by each worker. The queue and store are shared dependencies.

```mermaid
flowchart TD
    subgraph Region["One region"]
        Q["Regional job queue"]
        subgraph A["Zone A"]
            WA["Worker pool A"]
        end
        subgraph B["Zone B"]
            WB["Worker pool B"]
        end
        D[("Regional job store")]
        WA -->|Lease work| Q
        WB -->|Lease work| Q
        WA -->|Commit outcome| D
        WB -->|Commit outcome| D
    end
```

## Capacity under failure

Illustrative inputs assume 80 jobs arrive each second, each pool processes 60 jobs per second, and neither shared dependency limits throughput. Losing one pool for 300 seconds creates a backlog of 6,000 jobs. Restoring both pools leaves 40 jobs per second of spare capacity. With steady arrivals the backlog takes another 150 seconds to clear.

| Option | Consequence under those assumptions |
| --- | --- |
| Two pools of 60 | Lower normal capacity cost. Queue age grows during an outage. |
| Two pools of 90 | One remaining pool has 10 jobs per second of headroom. Higher idle capacity. |

## Recovery drill

In a test environment interrupt one pool after a worker writes a result but before it acknowledges the job. Verify that a new lease cannot create a second result. Check oldest job age, missing outputs and duplicate writes after restoration. Revisit sizing if the measured delay breaches the agreed user deadline. A regional outage needs a separate recovery decision.
