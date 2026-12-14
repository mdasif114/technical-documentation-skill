# Can an order be cancelled after packing starts?

In this fictional store, a cancellation succeeds only if the order is still open. Packing and cancellation compete for the same transition. The orders service decides which one wins.

## Order fulfilment · C4 container view

The boundary encloses the applications and database owned by the store. The warehouse client belongs to a separate operator. Each arrow names the initiating action.

```mermaid
flowchart TD
    Buyer["Person · Customer"]
    Warehouse["External system · Warehouse client"]
    subgraph Shop["Store"]
        Portal["Web app · Customer portal"]
        Orders["Service · Orders API"]
        Store[("Database · PostgreSQL orders")]
    end
    Buyer -->|Requests cancellation| Portal
    Portal -->|Cancel via HTTPS| Orders
    Warehouse -->|Claim for packing via HTTPS| Orders
    Orders -->|Conditionally update via SQL| Store
    classDef service fill:#DBEAFE,stroke:#1D4ED8,color:#172554
    classDef data fill:#DCFCE7,stroke:#15803D,color:#14532D
    class Portal,Orders service
    class Store data
```

The warehouse must receive a successful claim before packing. A cached screen showing an open order grants no right to pack it.

## One winner for order 17

Both commands use a conditional update. Only the authenticated owner may cancel, and only the authorised warehouse may claim. The following illustrates the state check after authorisation.

```sql
UPDATE orders
SET state = 'CANCELLED'
WHERE id = 17 AND state = 'OPEN'
RETURNING id, state;
```

Packing uses the same predicate and writes PACKING. A command reports success only after commit. If no row changes, the service reads the allowed current state and distinguishes a repeated cancellation from a lost race. A lost response requires reconciliation before the client states an outcome.

## Test the boundary

Start both commands for one open order at a barrier. In a run where both transactions complete, exactly one transition should commit. Verify that no warehouse work starts for a cancelled order. This design does not cover refunds or physical packing that bypasses the claim.
