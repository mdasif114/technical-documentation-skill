# Implementation design for one operation

## Contract

Name the caller, permission, valid request, response meaning and error contract. State the invariant.

## State and interactions

Describe schema keys, atomic writes and concurrency checks. Trace one request in a sequence diagram. Identify which side owns a retry after an ambiguous reply.

## Verification and release

List success, invalid input, duplicate, interruption and recovery cases where relevant. Include compatibility, monitoring and rollback checks.
