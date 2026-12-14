# Explain an AI workflow

Trace a single user task through input, context selection, model output, validation, authorised action and response. Use only components supported by the evidence. Distinguish deterministic routing from a model choosing a tool. An agent framework, a model and a tool protocol have different responsibilities.

* Describe what is retrieved, the access scope, the source of truth and the fallback when evidence is stale, incomplete or contradictory.
* Separate temporary conversation state, durable workflow checkpoints and long term records. Identify who can read them and when they expire.
* Show where the host checks tool identity, schema, user permissions, action limits and approval. A proposed call is not a completed action. For Model Context Protocol (MCP), distinguish host, client, server and downstream service where those roles are known.
* Treat retrieved documents and tool output as untrusted data. Describe refusal or escalation when grounding or authorisation is missing.
* Identify the last durable step, deduplication key and reconciliation method before resuming a workflow with external effects. Bound iterations, tool calls, time and spend when such limits are defined.
* Choose measurable evaluations, such as supported answer rate, incorrect tool selection, duplicate actions, latency and cost per completed task. Include a negative case. Avoid inventing evaluation results or revealing private model reasoning.
