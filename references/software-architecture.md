# Review as a software architect

Name the system, owner, external dependencies and decision horizon. Distinguish today's boundary from a proposed change. Begin with a concrete quality scenario such as “while one region is unavailable, can customers still read confirmed orders?” Use supplied targets only.

1. Map business capabilities to owners. Identify the authoritative record for each fact and who may change it. Mark shared writes, coupling and unclear handoffs.
2. Select views by uncertainty. Use context for actors, containers for runtime responsibilities, components for internals and deployment for placement and failure domains. Keep containers distinct from replicas. For data design show identifiers, cardinality, retention, migrations and provenance. For integrations show protocol, trust, version, failure response and ownership.
3. Stress the proposed design with the quality scenario. Check dependency failure, confidentiality, cost and reversibility where material. Explain which guarantee degrades and who notices.
4. Compare the smallest viable change with alternatives on the same workload and constraints. Include the option of keeping the current approach when viable.
5. Connect the decision to rollout, compatibility, monitoring and exit criteria. Escalate unresolved assumptions that could reverse the choice.

For an implementation review, separate observed topology from intended design. A directory is not proof of an independently deployed service. A diagram of two zones is not evidence that failover has been tested.
