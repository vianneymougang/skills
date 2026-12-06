# Data consistency strategy

Type: grilling
Status: open
Blocked by: 03, 06

## Question

How does the architecture guarantee one object shows the same data in every view and that lists load related objects without N+1, for an app using TanStack Query or a similar client cache?


Input from [Conceptual foundations](13-conceptual-foundations.md): TanStack Query does not normalize, so decide whether each object type gets a shared summary query.

Input from [Quality scenarios](06-quality-scenarios.md): the strategy must make scenarios 1, 2 and 10 pass; it also decides whether a change by another user or in another tab must show without reload.

Input from [Object module interface](09-object-module-interface.md): each object exports `resolve(ids)`, returning a summary or a state per id; decide how it is batched and cached, and how summaries stay in step with detail and list queries.

Input from [Linkage rules](10-linkage-rules.md): rule 6 (same data) is stated there and its mechanism decided here; after creation in context, the new row must be present in the origin section when focus moves to it.
