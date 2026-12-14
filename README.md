# Technical Documentation Skill

**Technical Writing & Software Architecture Diagrams**

Technical Content Architect guides a coding agent through a real request in your codebase. It turns what it finds into technical articles, system design reviews and editable Mermaid diagrams. It separates existing behaviour from proposed changes and flags missing evidence.

## Try it in Codex

From the root of the project where you want to use the skill, run these commands to install it for that project.

```sh
mkdir -p .agents/skills
git clone https://github.com/mdasif114/technical-documentation-skill.git .agents/skills/technical-content-architect
```

For a manual installation, create `.agents/skills/technical-content-architect/` in your project and copy [SKILL.md](SKILL.md), [agents/](agents/) and [references/](references/) into it. If you already have the skill installed, update the existing copy instead of cloning over it.

Open the project in Codex and try this prompt.

> Use $technical-content-architect to explain how an export request moves through our system. Show a C4 container view and a sequence diagram. Identify what the client knows when it receives a response and what can still fail.

## Example · Does 202 mean the report is ready?

In this example the API returns a job ID once the database commits the request. The worker may still be offline.

```mermaid
sequenceDiagram
    participant C as Client
    participant A as Export API
    participant D as Job store
    participant W as Worker
    C->>A: Request report
    A->>D: Save pending job
    alt Commit succeeds
        D-->>A: Job ID
        A-->>C: 202 Accepted with job ID
        W->>D: Claim job
        W->>W: Generate report
        W->>D: Record result
    else Store unavailable
        D-->>A: Write rejected
        A-->>C: 503 Service Unavailable
    end
```

A client that times out after the commit cannot tell whether the job exists. Before recommending retries, check whether repeated requests reuse the same job ID.

## Choose a view

| Reader's question | Suggested diagram |
| --- | --- |
| Who depends on this system? | C4 context |
| Where does each responsibility live? | C4 container or component |
| Which validation path runs? | Mermaid flowchart |
| When is a change durable? | Sequence diagram |
| Which transitions are allowed? | State diagram |

See the [diagram guide](references/views.md) for a worked example and the [skill instructions](SKILL.md) for the writing process.

Markdown is the default. HTML, PDF and slide exports depend on the tools available to your agent.

## Licence

[MIT](LICENSE) © 2026 Mohammed Asif
