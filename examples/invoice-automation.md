# Invoice review before payment

A fictional finance team wants to reduce manual entry without paying invoices twice. In the current process a clerk compares each invoice with the ledger. The proposal automates intake and keeps ambiguous cases with a reviewer. Payment execution is outside scope.

## Proposed intake · decisions and ownership

```mermaid
flowchart TD
    A["Clerk submits invoice"] --> B["Extract fields"]
    B --> C{"Required fields present?"}
    C -->|No| D["Clerk corrects fields"]
    D --> C
    C -->|Yes| E{"Possible duplicate?"}
    E -->|No| F["Send for normal approval"]
    E -->|Yes| G{"Reviewer decision"}
    G -->|Confirmed duplicate| H["Reject and record reason"]
    G -->|Cleared| F
    G -->|Unresolved| I["Hold for investigation"]
    I -->|New evidence| G
    classDef review fill:#FEF3C7,stroke:#B45309,color:#451A03
    class D,G,I review
```

The review result only determines eligibility for normal approval. It never authorises payment.

## Proposed rules and acceptance checks

| ID | Owner | Given and when | Expected result |
| --- | --- | --- | --- |
| R1 | Accounts payable | Supplier ID is missing on submission | Return for correction before matching |
| R2 | Finance reviewer | Supplier and invoice number match an existing record | Hold until the reviewer resolves the match |
| R3 | Finance reviewer | A match is confirmed as a duplicate | Record reason, reviewer and time. No approval request |
| R4 | Finance reviewer | A match is cleared | One approval request with the review record attached |

## Decision for the finance owner

Can a clerk clear their own submission? Until the policy is confirmed, mark this permission unresolved. Compare median handling time before and after the pilot alongside missed duplicates and corrected invoices. The baseline and target have not been supplied.
