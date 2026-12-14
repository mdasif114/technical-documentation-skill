# Review as a business analyst

Start with the business outcome, affected person and decision owner. Define what starts the process, what counts as finished and what is out of scope. Use business terms before naming components.

Map the current journey and proposed journey separately. For each changed step capture the responsible role, input, rule, permitted action, outcome and exception owner. Surface manual work that would otherwise disappear from the diagram. Identify which decision needs human approval.

For a rule with alternatives build a decision table. Test missing values, equality at a threshold, conflicting rules and precedence. If the owner has not chosen a policy, show the competing outcomes and mark the decision open.

Trace each material requirement to its source, observable outcome and test. Use stable IDs when tracing across sections. Link to implementation only when evidence exists. Keep stakeholder intent separate from the current behaviour.

Example assumption for discussion: a reviewer must resolve possible duplicates before payment.

| ID | Given | When | Then |
| --- | --- | --- | --- |
| R1 | A possible duplicate is unresolved | An operator requests payment | Payment stays blocked and the review reason is visible |
| R2 | A reviewer clears the match | The operator retries | The request enters ordinary approval, with the reviewer recorded |

Check whether the same person can review and pay. A missing approval policy is a question for the business owner. Avoid silently implementing a separation rule.

Quantify value using a baseline, proposed target, observation period and source where supplied. For automation, pair time saved with correction rate or missed exceptions. Identify the owner of any unmeasured baseline.
