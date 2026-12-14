# Choosing a view

Choose the smallest view that answers the question. Give it a title naming scope and viewpoint. Add a caption explaining one consequence a reader might miss.

* Who depends on the system? Use a C4 context view with people, the system as one box and external systems.
* Where does responsibility live? Zoom into that box for a container view. Show applications and data stores, with purpose and known technology. A container here need not be a Docker container.
* How does one application work? Expand only that application into components. Keep neighbours outside its boundary. Use a code view only when classes or interfaces matter.
* Which path runs? Use a flowchart with decision edges labelled by conditions and explicit outcomes.
* When does work finish? Use a sequence diagram with participants in call order. Use alt for exclusive outcomes and par only for genuine concurrency. For lifecycle rules, prefer a state diagram with events on transitions.

Use Mermaid flowcharts with named subgraphs for portable C4 views. Mark element types in labels or a key. Identify the initiator and action on each relationship. Show external dependencies outside the ownership boundary. Preserve external relationships when zooming in. Distinguish an emitted event from a consumer polling a broker.

## Worked example

In this fictional export service, the portal can show a job ID before the report exists. The following views explain ownership and timing separately.

~~~mermaid
flowchart TD
  P["External system · Portal"]
  subgraph E["Export service"]
    A["Application · Jobs API"]
    D[("Data store · Jobs")]
    W["Application · Report worker"]
  end
  P -->|Requests export via HTTPS| A
  A -->|Inserts pending job| D
  W -->|Claims job and records outcome| D
~~~

Both applications use the job store. The API can accept requests while the worker is offline.

~~~mermaid
sequenceDiagram
  participant P as Portal
  participant A as Jobs API
  participant D as Jobs
  participant W as Report worker
  P->>A: Request export
  A->>D: Insert pending job
  alt Commit succeeds
    D-->>A: Job ID
    A-->>P: 202 Accepted with job ID
    W->>D: Claim pending job
    D-->>W: Job details
    W->>W: Generate report
    W->>D: Record outcome
  else Insert rejected
    D-->>A: Store unavailable
    A-->>P: 503 Service Unavailable
  end
~~~

The sequence shows one possible schedule. The worker can claim a committed job before the portal receives the response. A lost response after commit raises a separate question about duplicate requests.

## Presentation

Prefer a vertical flow on narrow pages. Use whitespace and boundaries before adding colour. Reserve one accent for the path under discussion and label exceptions directly. Split crowded diagrams at a handoff, repeating its name on both sides. Ensure the figure remains intelligible in grayscale. If a target lacks Mermaid support, supply rendered artwork plus editable source when possible.
