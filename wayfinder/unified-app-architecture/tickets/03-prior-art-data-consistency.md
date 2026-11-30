# Data consistency across views: concepts and prior art

Type: research
Status: claimed
Blocked by: —

## Question

Which concepts guarantee that one object shows the same data in every view and that related objects load without N+1 fetching, independent of any library? Start from the patterns: identity map and unit of work (Fowler, Patterns of Enterprise Application Architecture), normalized entity stores, single source of truth, cache invalidation strategies, data colocation with components, sync engines and local-first software (replicated state, CRDT), batching and the dataloader pattern. Then use Relay, Apollo, TanStack Query and TanStack DB, Electric and Linear's sync engine as illustrations of how each concept is implemented, and state what each concept requires from the API.
