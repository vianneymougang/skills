# Data consistency across views: concepts and prior art

Type: research
Status: resolved
Blocked by: —

## Question

Which concepts guarantee that one object shows the same data in every view and that related objects load without N+1 fetching, independent of any library? Start from the patterns: identity map and unit of work (Fowler, Patterns of Enterprise Application Architecture), normalized entity stores, single source of truth, cache invalidation strategies, data colocation with components, sync engines and local-first software (replicated state, CRDT), batching and the dataloader pattern. Then use Relay, Apollo, TanStack Query and TanStack DB, Electric and Linear's sync engine as illustrations of how each concept is implemented, and state what each concept requires from the API.

## Answer

Full report: [`research/data-consistency-across-views.md`](../../../research/data-consistency-across-views.md).

- "Same data in every view" splits into five guarantees: one identity one copy, no stale sibling, writes visible at once, convergence with the server, no N+1 or cascade. The first three are client-side; the last two constrain the API.
- Nine concepts covered (identity map, normalized store, single source of truth, unit of work and optimistic locking, consistency models such as read-your-writes, invalidation per RFC 9111 and 5861, colocation and masking, batching with DataLoader and JSON:API, local-first and CRDT), each with what it guarantees, its limits and what it requires from the API.
- TanStack Query is a document cache, not normalized: list and detail consistency is a key discipline, not an automatic guarantee. Relay and Apollo normalize by id but do not insert a new object into existing lists without an updater or refetch. TanStack DB collections act as an identity map; Electric shapes are single-table, without joins or row-level permissions, and no formal consistency guarantee was found.
- Linear's sync engine is documented officially only by a talk announcement; details come from an unofficial analysis, flagged as such.
- **For worksiteos:** one owner per object type (an Electric or a Query collection, never both), one collection per type as identity map, inverse relations as live queries on the foreign key, one mutation function per object with the txid in the same transaction, `[type, id]` keys with prefix invalidation, permissions through a proxy.
- **Generic case without control of the API:** level 1, TanStack Query with a key discipline; level 2, client-side normalization through a query collection with `getKey` (a partial result deletes rows); level 3, the list of API requirements in section 5. No CRDT for single-server business objects.
- Pages addressing AI agents (Electric docs, Apollo `llms.txt`, Linear post) were ignored and flagged.
