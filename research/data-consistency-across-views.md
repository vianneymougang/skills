# Data consistency across views: concepts and prior art

Research for ticket `wayfinder/unified-app-architecture/tickets/03-prior-art-data-consistency.md`. Gathered 2026-11-30.

How to read this file. The concepts come first, taken from patterns and literature. Products appear only in section 3, as illustrations of a concept. Every factual claim is followed by its source URL. Paragraphs and bullets marked **Inference** are my reading of the sources, not something a source states. Where a source is silent, the text says so.

Not redone here: the object-model and reference-component survey (`research/prior-art-object-model-and-references.md`) and the Feature-Sliced Design survey (`research/prior-art-feature-sliced-design.md`). Ticket 05 records that worksiteos runs TanStack Start, Router, Query and TanStack DB with Electric sync, with data already split by object (`wayfinder/unified-app-architecture/tickets/05-worksiteos-baseline.md`). That is the stack the recommendation in section 6 targets.

## 0. Handling notes

Text addressed to AI agents was found on several pages. None of it was followed, no linked `llms.txt` or `.md` mirror was opened for content, and no MCP server was contacted.

- Apollo docs pages (caching overview, fragments) open with a blockquote pointing to `llms.txt` and a `.md` suffix. It is a navigation pointer, with no instruction beyond that. https://www.apollographql.com/docs/react/caching/overview
- Electric docs pages (shapes, writes, security, HTTP API) carry an "Are you an LLM?" line pointing to Markdown mirrors. https://electric.ax/docs/guides/shapes
- Linear's sync engine post opens with a "For agents" block pointing to Linear's MCP server and `llms.txt`. It is unrelated to the topic. https://linear.app/now/scaling-the-linear-sync-engine
- The earlier ticket 02 report already noted a similar block on a Linear changelog page (`research/prior-art-object-model-and-references.md`, section B.2).

Fetch problems. `electric-sql.com` answers with a 301 to `electric.ax`, which I followed for documentation reading only. https://electric-sql.com/docs/guides/shapes. The HAL record of the 2011 CRDT paper returned a bot-protection denial, the Springer page redirected to a login, and a legacy Electric page failed TLS validation. As a result the 2011 CRDT paper was not read first-hand and the 2018 survey abstract is used instead.

## 1. What "the same data in every view" asks for

**Inference.** The ticket's requirement splits into five guarantees that different mechanisms provide. Mixing them up is the usual source of confusion in cache discussions.

1. One identity, one copy. Two views that show object X read the same record, so they cannot disagree with each other at a given instant. Mechanism: identity map, normalized store.
2. No stale sibling. After a write, every view that shows the written object changes, including lists and detail pages that fetched it by different queries. Mechanism: normalized store plus writes that return the object, or invalidation of every query that could contain it.
3. Own writes are visible at once. The writer never sees the old value after a successful action. Mechanism: optimistic updates reconciled with server state.
4. Convergence with the server and with other users. Mechanism: freshness policy, push sync, or replicated data types.
5. No N+1 and no waterfalls. Related objects load in a bounded number of round trips. Mechanism: batching, compound documents, colocated queries merged into one request.

Guarantees 1 to 3 live in the client. Guarantees 4 and 5 constrain the API. The ticket's "what each concept requires from the API" is therefore mostly about 4 and 5.

## 2. Concepts

### 2.1 Identity map

What it is. Fowler's Identity Map keeps every loaded object in a map so each is loaded only once. https://martinfowler.com/eaaCatalog/identityMap.html

What it guarantees.
- Correctness. Loading one database record into two separate objects creates conflicts when both are updated and written back. https://martinfowler.com/eaaCatalog/identityMap.html
- Performance. Repeated loads of the same data mean repeated expensive remote calls. https://martinfowler.com/eaaCatalog/identityMap.html

Limits.
- The pattern is described for a single business transaction, which is a short scope. https://martinfowler.com/eaaCatalog/identityMap.html
- **Inference.** A UI cache is an identity map with a very long scope, so it inherits a problem the short-scoped original avoids: a copy that outlives the moment it was read goes stale. DataLoader makes the same trade-off explicit by creating a fresh loader per request, because a shared one could leak cached data between users. https://github.com/graphql/dataloader
- It identifies objects only if the object has an identity. Anything without a stable key cannot be shared (see 2.2).

Requires from the API. A stable identifier per object, unique within its type at least. JSON:API states that a `type` and `id` pair must identify exactly one resource within an API. https://jsonapi.org/format/ The GraphQL Global Object Identification spec goes further and asks for ids that are globally unique and sufficient to refetch the object. https://graphql.org/learn/global-object-identification/

### 2.2 Normalized store

What it is. Data is held as one table per type, items keyed by id, and relations stored as ids instead of nested copies. Redux documentation describes this as treating part of the store like a database, with `byId` and `allIds`. https://redux.js.org/usage/structuring-reducers/normalizing-state-shape

What it guarantees.
- Nested data duplicates records, and duplicated data is hard to keep updated consistently. Normalization removes the duplicates, so an update touches one record. https://redux.js.org/usage/structuring-reducers/normalizing-state-shape
- Relations as ids support one-to-many through id arrays and many-to-many through a join table, including relations that carry their own data. https://redux.js.org/usage/structuring-reducers/normalizing-state-shape

Limits.
- A normalized store holds partial copies. Each response only carries some fields, so the store merges fields into the record. Apollo says shared fields are overwritten by incoming values and fields found in only one version are kept. https://www.apollographql.com/docs/react/caching/overview
- Objects with no identity stay nested in their parent and are not shared. https://www.apollographql.com/docs/react/caching/overview
- Deleting does not clean references. After an eviction other cached objects keep dangling references, and Apollo keeps them on purpose because the object might be written back. https://www.apollographql.com/docs/react/caching/garbage-collection
- Membership is not normalized away. A new object does not enter existing list fields by itself. https://www.apollographql.com/docs/react/caching/cache-interaction
- Normalizr, the library the Redux page names for normalizing nested API responses, is described as no longer actively maintained. https://redux.js.org/usage/structuring-reducers/normalizing-state-shape

Requires from the API. Responses where every nested object carries its type and id. Without them the client has to guess keys or leave the data nested. Relay also needs the server to expose a way to refetch any object by id (section 3.1).

### 2.3 Single source of truth

What it says. Redux states it as a principle: all global state sits in one object tree in one store. https://redux.js.org/understanding/thinking-in-redux/three-principles The page lists easier debugging, persistence, server state hydration and undo/redo as benefits. https://redux.js.org/understanding/thinking-in-redux/three-principles

What it guarantees. A reader never has to choose between two places that hold the same fact.

Limits.
- The principle governs client state organization. It says nothing about who owns a fact between client and server. The local-first literature makes that choice explicit: the copy on the user's device is the primary one and servers are secondary "cloud peers". https://www.inkandswitch.com/essay/local-first/ Linear and similar "object sync engines" take the opposite choice, a central server holding the authoritative copy and a local store kept in step with it. https://stack.convex.dev/object-sync-engine
- **Inference.** Two sources for one object type (for example a synced collection and a fetched query cache) recreate the problem the principle exists to remove, even when each is internally consistent.

Requires from the API. One authoritative owner per object type on the server, reachable by the same id from every endpoint that returns that object.

### 2.4 Unit of work and optimistic concurrency

Unit of work. Fowler's Unit of Work maintains a list of objects affected by a business transaction and coordinates writing out the changes and resolving concurrency problems. https://martinfowler.com/eaaCatalog/unitOfWork.html It avoids many small database calls and avoids holding a database transaction open across several requests. https://martinfowler.com/eaaCatalog/unitOfWork.html

Optimistic Offline Lock. It prevents conflicts between concurrent business transactions by detecting a conflict and rolling back, and it assumes conflicts are unlikely so several users can work on the same data. https://martinfowler.com/eaaCatalog/optimisticOfflineLock.html The page does not describe version numbers, so the mechanism is left open there. https://martinfowler.com/eaaCatalog/optimisticOfflineLock.html HTTP supplies a concrete mechanism. `If-Match` is used with state-changing methods to prevent the lost update problem when several user agents act on one resource, and the server must not perform the method when the entity tag does not match. https://www.rfc-editor.org/rfc/rfc9110.html (section 13.1.1). The 412 status exists for failed preconditions. https://www.rfc-editor.org/rfc/rfc9110.html (section 15.5.13)

What it guarantees. A group of changes is applied or abandoned together, and a write based on stale data is detected instead of silently overwriting.

Limits.
- A client-side "unit of work" for optimistic UI is not a database transaction. TanStack DB layers whole-row snapshots for overlapping transactions on the same row instead of merging fields. https://tanstack.com/db/latest/docs/guides/mutations
- Optimistic concurrency detects conflicts. It does not resolve them. Resolution is a product decision.

Requires from the API. A version marker per object (entity tag or version column) and conditional writes, plus a mutation that returns the changed objects so the client can reconcile.

### 2.5 Consistency models seen from the UI

Vogels defines the guarantees a client can ask of a store.
- Read-your-writes: after a process updates an item it always sees the updated value. https://www.allthingsdistributed.com/2008/12/eventually_consistent.html
- Session consistency: read-your-writes held for the length of a session. https://www.allthingsdistributed.com/2008/12/eventually_consistent.html
- Monotonic reads: once a value is seen, later reads never return an earlier one. https://www.allthingsdistributed.com/2008/12/eventually_consistent.html
- Eventual consistency: if no new updates arrive, all accesses eventually return the last value. https://www.allthingsdistributed.com/2008/12/eventually_consistent.html

**Inference.** These map onto the UI directly. Optimistic updates are a way to give read-your-writes while the server round trip is in flight. A background refetch that overwrites a newer optimistic value breaks monotonic reads from the user's point of view. TanStack Query's `cancelQueries` call before an optimistic write exists for that reason, as its documentation shows. https://tanstack.com/query/latest/docs/framework/react/guides/optimistic-updates

Limits. None of these models covers consistency between different objects (an invoice total against its lines). Of the sources read, only the Redux and Apollo pages discuss shared records, and none promises cross-object snapshots. **Inference.**

### 2.6 Freshness and invalidation

The problem. Phil Karlton's remark that cache invalidation is one of the two hard things in computer science is attributed on Fowler's page, which also says the earliest web appearance found was Tim Bray's blog. https://martinfowler.com/bliki/TwoHardThings.html

Strategies, from the HTTP caching standard and its extensions.
- Freshness by lifetime. A stored response is reusable while its age is below its freshness lifetime. https://www.rfc-editor.org/rfc/rfc9111 (section 4.2)
- Validation. A stale response is checked with a conditional request, and a 304 refreshes it. https://www.rfc-editor.org/rfc/rfc9111 (section 4.3)
- Invalidation by unsafe methods. A cache must invalidate the target URI after a successful PUT, POST or DELETE, and may invalidate Location and Content-Location URIs of the same origin. https://www.rfc-editor.org/rfc/rfc9111 (section 4.4)
- Stale-while-revalidate serves a stale response for a set time while refreshing in the background. https://www.rfc-editor.org/rfc/rfc5861 (section 3)
- Stale-if-error serves stale data when the origin errors. https://www.rfc-editor.org/rfc/rfc5861 (section 4)

The standard states its own limit: invalidation does not guarantee that all appropriate responses are invalidated globally, and related URIs may exist that it does not cover. https://www.rfc-editor.org/rfc/rfc9111 (section 4.4)

**Inference.** The HTTP model invalidates by URL. A UI shows one object through many URLs (detail, list pages, filtered lists, parent's embedded list), so URL-keyed invalidation misses relations by construction. Client caches therefore need either a normalized store, where the object is the unit, or an explicit map from "object changed" to "which query keys are affected".

What it guarantees. Bounded staleness. The bound is the lifetime, or the time to the next event if the invalidation is event-driven.

Requires from the API. Honest validators (entity tags, versions), mutation responses that name every object they touched, and ideally a change feed (section 2.9) so the client does not have to guess.

### 2.7 Colocation of data with components

The principle. Kent C. Dodds states it as placing code as close to where it is relevant as possible, and credits Dan Abramov with the related idea that things that change together should be located as close as reasonable. https://kentcdodds.com/blog/colocation

Applied to data, the GraphQL clients make it a mechanism. A component declares the fields it needs in a fragment next to its code. Relay compiles nested fragments into one query statically, which removes serial fetching where each component fetches after its parent renders. https://relay.dev/docs/principles-and-architecture/thinking-in-relay/

Data masking is the second half. A component can read only the fields in its own fragment, which prevents implicit dependencies between siblings. https://relay.dev/docs/principles-and-architecture/thinking-in-relay/ Apollo offers the same behind a `dataMasking` option, with an `@unmask` escape hatch. https://www.apollographql.com/docs/react/data/fragments

What it guarantees.
- Each component's data requirement is declared once, next to its use, so deleting or changing a component updates its requirement.
- With masking, a field removed from one fragment cannot break another component.
- Merged requirements give one request per screen. https://relay.dev/docs/principles-and-architecture/thinking-in-relay/

Limits.
- Colocation only moves the declaration. It does not create consistency. Consistency comes from the store underneath.
- The compile-time merge needs a typed query language. REST has no equivalent in the sources read. The TanStack Query waterfall guide instead recommends hoisting queries, prefetching at router level and restructuring the API into combined endpoints. https://tanstack.com/query/latest/docs/framework/react/guides/request-waterfalls
- Relay fields are nullable by default so components handle missing data. https://relay.dev/docs/principles-and-architecture/thinking-in-relay/

Requires from the API. For the fragment model, a graph API with typed fields. For the REST model, endpoints that can return an object together with chosen related objects (section 2.8).

### 2.8 Batching, DataLoader and compound documents

The N+1 shape. GraphQL's documentation describes it on the server: one request for a hero, one for the friends, then one per friend. The fix it recommends is batching requests collected over a short period into one data-source request, naming DataLoader. https://graphql.org/learn/performance/

DataLoader contract. Individual loads made in the same tick are combined into one call to a batch function. https://github.com/graphql/dataloader The batch function gets an array of keys and must return an array of the same length, with each index matching the key at that index, filling gaps with null or an error. https://github.com/graphql/dataloader Caching is per request and does not replace a shared cache. https://github.com/graphql/dataloader Callers must clear the loader after mutations because cached values may be stale. https://github.com/graphql/dataloader

The same positional-alignment idea appears in the GraphQL Global Object Identification spec for plural root fields: one list argument, a list result of the same length and order, nullable items so a missing entry keeps positions aligned. https://graphql.org/learn/global-object-identification/

Compound documents are the REST-side equivalent. JSON:API lets a server return related resources in an `included` array on request via `include`, requires full linkage from the primary data, and forbids two resource objects with the same type and id in one document. https://jsonapi.org/format/

What it guarantees. A bounded number of round trips for a fan-out of related ids. The batch happens where requests originate, so the number of queries stops depending on the number of rows.

Limits.
- Batching works within a tick or a request. It does not remove a waterfall caused by dependent data. Waterfalls need hoisting, prefetching or API restructuring. https://tanstack.com/query/latest/docs/framework/react/guides/request-waterfalls
- The client-side version of the problem is a list of references each resolving its label. The earlier report found Twenty groups ids by object type and fetches only id and label field per type. https://github.com/twentyhq/twenty/blob/8086842b084984d455edd0188ef345f7eab5459b/packages/twenty-front/src/modules/activities/timeline-activities/hooks/useLinkedRecordsIdentifiers.ts

Requires from the API. A fetch-many-by-ids operation per type that preserves order and signals missing items, or an `include`-style way to return related objects in the same response.

### 2.9 Sync engines, local-first software and replicated data types

Local-first. Kleppmann, Wiggins, van Hardenberg and McGranaghan list seven ideals, among them no spinners because the primary copy is local, work not trapped on one device, the network optional, and seamless collaboration. https://www.inkandswitch.com/essay/local-first/ They write that CRDTs have the potential to be a foundational technology for it. https://www.inkandswitch.com/essay/local-first/ Their limits: the technology was work in progress at publication, concurrent edits to the same property can still conflict and need app or user resolution, CRDTs keep history that is hard to truncate, and open questions remain on schema migration and permissions. https://www.inkandswitch.com/essay/local-first/ The essay appeared at Onward! 2019. https://www.inkandswitch.com/essay/local-first/

CRDTs. The 2018 survey abstract defines a CRDT as an abstract data type designed to be replicated, where any replica can be modified without coordination and replicas that received the same updates reach the same state deterministically. https://arxiv.org/abs/1805.06358 The JSON CRDT paper claims no lost updates and convergence for nested lists and maps, without ordering guarantees from the network. https://arxiv.org/abs/1608.03960 The CRDT site, maintained by Kleppmann, Bieniusa and Shapiro, describes merging into a consistent state without custom conflict code. https://crdt.tech/ The abstract of the JSON paper does not say what the converged state is, only that replicas agree. https://arxiv.org/abs/1608.03960

Server-ordered sync is the other family. **Inference.** A central server that assigns a total order to all changes avoids the need for CRDT merge rules, at the price of requiring the server for ordering. The only description of such an engine I found is the unofficial analysis of Linear in section 3.6, which contrasts a server-assigned total order with the partial order CRDTs usually need.

What it guarantees. Local reads from one local store, so every view reads the same copy by construction, plus a defined convergence rule.

Limits.
- Conflict policy remains a design decision, even with CRDTs (same-property conflicts). https://www.inkandswitch.com/essay/local-first/
- Permissions and schema migration are open questions in the literature. https://www.inkandswitch.com/essay/local-first/
- Initial sync size. A sync engine that loads the whole dataset needs lazy or partial loading once the dataset is large (section 3.6).

Requires from the API. A change feed with a monotonic position (offset or sync id), tombstones for deletions, a way to scope the data a client may receive per user, and writes that can be matched back to the feed (section 3.4 and 3.5).

## 3. Illustrations

### 3.1 Relay

- Identity map and normalization. The store is a map from data id to record, with links as references. Objects without a stable id get path-based client ids. https://relay.dev/docs/principles-and-architecture/runtime-architecture/
- Normalizing a response. The query and response are traversed together into a fresh record source, then published to the store, where records are merged, nulls delete, and a sentinel supports un-publishing optimistic records. https://relay.dev/docs/principles-and-architecture/runtime-architecture/
- One change reaches every view. A reader gets a snapshot with the data ids it read. After publish, `notify()` first tests whether changed ids overlap a snapshot's ids, then re-reads and compares before calling the callback. https://relay.dev/docs/principles-and-architecture/runtime-architecture/ `useFragment` keeps the component subscribed so it re-renders when its data changes anywhere in the app. https://relay.dev/docs/guided-tour/rendering/fragments/
- Colocation and masking. See section 2.7. https://relay.dev/docs/principles-and-architecture/thinking-in-relay/
- Writes. A mutation response with an object id merges into the existing record, and components using those fields re-render. https://relay.dev/docs/guided-tour/updating-data/graphql-mutations/ An `optimisticResponse` is written at once and rolled back when the mutation succeeds or errors, after which the real response is written. https://relay.dev/docs/guided-tour/updating-data/graphql-mutations/ Adding items to a connection needs declarative directives or an updater. https://relay.dev/docs/guided-tour/updating-data/graphql-mutations/
- Freshness. Data is not stale because it is old. It becomes stale by explicit invalidation (`invalidateStore()` for all, `invalidateRecord()` for one record) or by exceeding `queryCacheExpirationTime`. https://relay.dev/docs/guided-tour/reusing-cached-data/staleness-of-data/ Invalidation alone does not update what is already on screen, so `useSubscribeToInvalidationState` exists. https://relay.dev/docs/guided-tour/reusing-cached-data/staleness-of-data/
- Memory. Relay periodically deletes data no component references, and retaining a query prevents that. https://relay.dev/docs/guided-tour/reusing-cached-data/presence-of-data/
- What it requires of the server. A `Node` interface with a `node(id)` root field, globally unique ids (opaque, base64 suggested), and connections for paginating one-to-many relations. https://relay.dev/docs/guides/graphql-server-specification/ The spec requires that two `Node` objects with the same id be equal on every field queried on both. https://graphql.org/learn/global-object-identification/

### 3.2 Apollo Client

- Normalization. The cache finds each object, builds an id from `__typename` plus `id` or `_id`, replaces nested objects with `__ref` references, and merges objects with the same id into a flat table. https://www.apollographql.com/docs/react/caching/overview Objects without an id stay inside the parent. https://www.apollographql.com/docs/react/caching/overview
- Custom identity. `keyFields` per type can name other fields, take a nested array, take a function, use an empty array for singletons or `false` to disable normalization. https://www.apollographql.com/docs/react/caching/cache-configuration The global `dataIdFromObject` is documented as error-prone, mainly for migration. https://www.apollographql.com/docs/react/caching/cache-configuration
- Writes. A mutation response is normalized by type and id and overwrites the fields it provides. https://www.apollographql.com/docs/react/data/mutations It does not add the object to existing list fields, so an `update` function (`cache.modify`, `writeFragment`) or `refetchQueries` is needed. https://www.apollographql.com/docs/react/caching/cache-interaction https://www.apollographql.com/docs/react/data/mutations
- Optimistic UI. `optimisticResponse` is cached until the mutation completes, and `update` runs twice, once with the optimistic and once with the real result. https://www.apollographql.com/docs/react/data/mutations
- Cache memory and deletion. `cache.gc()` removes objects unreachable from root objects, `evict` removes an object or field without cleaning references, and `retain` protects objects. https://www.apollographql.com/docs/react/caching/garbage-collection Lists drop dangling items on read, single fields do not. https://www.apollographql.com/docs/react/caching/garbage-collection
- Answering a detail query from list data. `toReference` is available inside field `read` functions to return a reference to an object already normalized in the cache. https://www.apollographql.com/docs/react/caching/cache-field-behavior The page I read does not document the detail-from-list recipe, so the recipe itself is unconfirmed.
- Colocated fragments and `useFragment` give a live, network-free view of fragment data. https://www.apollographql.com/docs/react/data/fragments
- The cache is described as a partial copy of the graph, and the page makes no formal guarantee on staleness. https://www.apollographql.com/docs/react/caching/overview

### 3.3 TanStack Query

- Identity is a query key, not an object id. Keys must be serializable arrays, are hashed deterministically, and each unique key is a separate cache entry. https://tanstack.com/query/latest/docs/framework/react/guides/query-keys
- It is a document cache, not a normalized one. The comparison page says React Query, SWR and RTK-Query do not currently support automatic normalized caching, and lists Apollo as supporting it. https://tanstack.com/query/latest/docs/framework/react/comparison
- **Inference.** A project fetched through a list key and a detail key lives in two entries. Consistency across them is a convention the team maintains, with no automatic guarantee.
- Freshness defaults. Cached data is stale by default, inactive queries are garbage collected after 5 minutes, and stale queries refetch on new mount, window focus and reconnect. https://tanstack.com/query/latest/docs/framework/react/guides/important-defaults Structural sharing keeps the old reference when new data equals old, for JSON-compatible values. https://tanstack.com/query/latest/docs/framework/react/guides/important-defaults
- Invalidation. `invalidateQueries` marks matching queries stale and refetches the rendered ones in the background. Keys match by prefix, `exact` narrows, a `predicate` gives control. https://tanstack.com/query/latest/docs/framework/react/guides/query-invalidation It writes no data and does not refetch queries that are not rendered. https://tanstack.com/query/latest/docs/framework/react/guides/query-invalidation
- Seeding. A detail query can start from list data through `initialData` and `initialDataUpdatedAt`. The page warns against partial data there and points to `placeholderData` for that. https://tanstack.com/query/latest/docs/framework/react/guides/initial-query-data
- Optimistic updates. Two ways: via UI variables, or via the cache with `onMutate`, `cancelQueries`, `setQueryData`, rollback in `onError`, and `invalidateQueries` in `onSettled`. The cache route updates all dependent components, while the UI route fits one place. https://tanstack.com/query/latest/docs/framework/react/guides/optimistic-updates
- Waterfalls. Parent and child queries that wait on each other multiply latency, and the remedies are API restructuring, hoisting, prefetching and server-side work. https://tanstack.com/query/latest/docs/framework/react/guides/request-waterfalls
- I found no batching helper in the documentation pages read, so grouping ids into one request is left to the app or the API. **Inference** from absence.

### 3.4 TanStack DB

- What it is. A client-side reactive store that extends TanStack Query with collections, live queries and optimistic mutations. Its stated goals include fewer endpoints and waterfalls, fast client-side querying and instant optimistic writes. https://tanstack.com/db/latest/docs/overview The overview links a migration guide to a 1.0 release candidate, which suggests that stage. https://tanstack.com/db/latest/docs/overview
- Identity. Collections are typed sets keyed by `getKey`. https://tanstack.com/db/latest/docs/collections/query-collection **Inference.** A collection is an identity map per type, and live queries read from it, so every view that uses a collection reads the same row.
- Live queries filter, order and join across collections, and are incremental because the engine is built on d2ts, a TypeScript implementation of differential dataflow. https://tanstack.com/db/latest/docs/overview The 0.7 ms update on 100,000 rows is the project's own benchmark. https://tanstack.com/db/latest/docs/overview Join conditions must be equalities. https://tanstack.com/db/latest/docs/guides/live-queries
- Inverse relations. **Inference.** A relation visible from both ends is two live queries on the same collections (join on the foreign key), so the inverse needs no extra fetch once the data is in the collections.
- Query-driven sync. In `on-demand` mode the where, orderBy and limit of live queries are passed to the `queryFn`. https://tanstack.com/blog/tanstack-db-0.5-query-driven-sync Identical predicates from different components produce one request, and joins fetch related rows in one filtered request such as `id_in`. https://tanstack.com/blog/tanstack-db-0.5-query-driven-sync The post claims this avoids N+1 and gives fewer requests than view-specific APIs, with no benchmark or request count behind it. https://tanstack.com/blog/tanstack-db-0.5-query-driven-sync
- Bridge from a REST API. A query collection treats the `queryFn` result as the complete state: missing rows are deleted, new rows inserted, changed rows updated, and an empty array deletes everything. https://tanstack.com/db/latest/docs/collections/query-collection Direct writes patch other collections sharing the query, and mutation handlers do not refetch unless they say so. https://tanstack.com/db/latest/docs/collections/query-collection
- Writes. Optimistic state sits over synced data, is dropped when the handler succeeds, and rolls back when it throws, with no automatic retry. https://tanstack.com/db/latest/docs/guides/mutations Overlapping transactions on one row layer as whole-row snapshots. https://tanstack.com/db/latest/docs/guides/mutations `createOptimisticAction` can touch several collections. https://tanstack.com/db/latest/docs/guides/mutations
- Reconciliation with Electric. The backend returns a Postgres transaction id, the handler calls `awaitTxId`, and incoming sync data is held until the mutation is confirmed so the optimistic row is not removed and re-added. https://tanstack.com/db/latest/docs/collections/electric-collection The txid must come from the same transaction as the mutation, otherwise the wait stalls until its 15 s default timeout. https://tanstack.com/db/latest/docs/collections/electric-collection
- Limits. Opaque `fn.where` and `fn.select` cannot use indexes, and result ordering is not inherited from sources. https://tanstack.com/db/latest/docs/guides/live-queries

### 3.5 Electric

- What it syncs. A shape is a subset of Postgres data: one root table, an optional where clause (subqueries allowed), optional columns including the primary key. https://electric.ax/docs/guides/shapes
- Single table only. The shape contains rows of the root table, not related data, and related data needs several shapes joined on the client or denormalized keys. https://electric.ax/docs/guides/shapes
- Protocol. Clients read a log of insert, update and delete entries plus control messages over HTTP, starting at `offset=-1` and moving to long-poll or SSE. https://electric.ax/docs/api/http Control messages include `up-to-date`, `must-refetch` and `snapshot-end`. https://electric.ax/docs/api/http On a handle change or schema change the client receives a 409 or `must-refetch`, drops its data and resyncs. https://electric.ax/docs/guides/shapes
- Caching. Responses carry `cache-control` and `etag` and work with CDNs, and live requests can be collapsed. https://electric.ax/docs/api/http
- Consistency. I found no formal consistency guarantee on the current pages read. The shapes page does not state one, and the HTTP API page gives no ordering or transaction-boundary semantics beyond snapshot metadata. https://electric.ax/docs/guides/shapes https://electric.ax/docs/api/http A web search surfaced legacy pages describing a different, older model, but I could not open them, so nothing is claimed from them.
- Writes are out of scope. Electric handles only the read path and the writes guide describes four patterns from online writes to an embedded PGlite database. https://electric.ax/docs/guides/writes Pattern 3 computes displayed rows by applying pending writes over synced data, so concurrent changes are rebased. https://electric.ax/docs/guides/writes
- Authorization. Electric is meant to sit behind an authorizing proxy. By default it exposes any data its database user can access to any client reaching the API, and the page describes no per-row permission. https://electric.ax/docs/guides/security

### 3.6 Linear

Primary material is thin. Linear's own page is an announcement of a talk by Tuomas Artman dated 2023-06-29. It says the talk covers scaling challenges, how the API around the sync engine took shape, and how the engine works today, but the post does not explain internals. https://linear.app/now/scaling-the-linear-sync-engine I could not read the talk itself. Everything below comes from an unofficial analysis by a GitHub user who says they are not affiliated with Linear and that it may contain inaccuracies, and it should be read as such. https://github.com/wzhudev/reverse-linear-sync-engine The same source says Artman called it probably the best documentation that exists, which I could not verify independently.

- Identity map. Loaded models live in an object pool, a map from UUID to model object, so other code can get the same model instance by id. https://github.com/wzhudev/reverse-linear-sync-engine Properties are made observable with MobX so views re-render on change. https://github.com/wzhudev/reverse-linear-sync-engine
- Writes. A change updates the in-memory model at once, a transaction is queued and sent in batches as a GraphQL mutation, and the local IndexedDB tables are not changed until the server approves. https://github.com/wzhudev/reverse-linear-sync-engine A rejected mutation rolls the client change back. https://github.com/wzhudev/reverse-linear-sync-engine
- Ordering. A database-wide, totally ordered `lastSyncId` acts as a version, and delta packets arrive over a WebSocket with actions such as insert, update, archive and delete. https://github.com/wzhudev/reverse-linear-sync-engine The analysis contrasts this server-assigned total order with the partial order CRDTs usually need. https://github.com/wzhudev/reverse-linear-sync-engine
- Conflicts. The analysis mentions last-write-wins only as a simpler approach that may suffice for metadata, and does not say Linear uses it. It also describes cancelling a local creation whose UUID collides. https://github.com/wzhudev/reverse-linear-sync-engine Search results contained contradictory forum claims about last-write-wins and CRDTs for Linear, which I could not confirm from a primary source and do not rely on.
- Loading and N+1. Data such as comments is hydrated lazily, partial indexes record which queries were already fetched, and a `BatchModelLoader` combines hydration requests into one request. https://github.com/wzhudev/reverse-linear-sync-engine The analysis never uses the term N+1, so reading this as an N+1 remedy is **Inference**.
- Partial bootstrap. Sync groups scope data to a user or team. https://github.com/wzhudev/reverse-linear-sync-engine Linear's docs also say archived issues load on demand and are not stored in the client. https://linear.app/docs/delete-archive-issues (as quoted in `research/prior-art-object-model-and-references.md`)
- Architecture split. A third-party post says Linear's client queries a GraphQL server while a separate sync server tails the Postgres replication log, and that preloading avoids local queries waiting on the network. https://stack.convex.dev/object-sync-engine
- The analysis does not state that the single pool is what guarantees consistency across views. That reading is **Inference** from the pool, MobX and delta mechanisms.

## 4. Concepts against implementations

**Inference.** This table is my synthesis of sections 2 and 3. "Manual" means the sources describe the guarantee as something the developer builds.

| Concept | Relay | Apollo | TanStack Query | TanStack DB | Electric | Linear (unofficial) |
|---|---|---|---|---|---|---|
| Identity map | Store keyed by data id | Cache keyed by typename and id | Query key per request, no object identity | Collection keyed by `getKey` | Rows keyed by primary key in shape log | Object pool keyed by UUID |
| Normalized relations | References | References | No | Joins at query time | Single table per shape | Lazy references |
| New object enters lists | Directives or updater | `update` or refetch | Invalidate or `setQueryData` | Live query recomputes | Next shape log entry | Delta packet |
| Optimistic writes | Optimistic response, rollback | Optimistic response, `update` twice | `onMutate` and rollback | Layer over synced data | Out of scope, four patterns | In-memory model, rollback on rejection |
| Freshness | Explicit invalidation, expiry | Eviction, refetch | Stale by default, invalidate | Inherits source policy | Push over HTTP log | Delta over WebSocket |
| Colocation | Fragments, masking | Fragments, optional masking | `queryOptions` per module (not researched here) | Live query per component | Not applicable | Not applicable |
| Batching | Merged query | Not covered in pages read | Manual | Predicate dedupe, batched joins | Not applicable | `BatchModelLoader` |

## 5. Consolidated requirements on the API

Each line names what the concepts above ask of the API, with where it comes from.

1. Stable identity. Every object returned carries its type and an id that is unique within the type, and the same id means the same object from every endpoint. https://jsonapi.org/format/ https://graphql.org/learn/global-object-identification/
2. Field stability. The same object returned by two endpoints agrees on every field both return. https://graphql.org/learn/global-object-identification/
3. Refetch by id. One way to fetch any object from its identity alone. https://relay.dev/docs/guides/graphql-server-specification/
4. Fetch many by ids. Positionally aligned result, nullable items for missing or forbidden entries. https://github.com/graphql/dataloader https://graphql.org/learn/global-object-identification/
5. Related objects in one response. An `include` mechanism with full linkage, or equivalent. https://jsonapi.org/format/
6. Inverse relations as queries. **Inference.** Each relation has a filterable collection from the other end (payslips by worker) so the inverse view is a query, not a field maintained twice. Relay's connection model with pagination is the typed form. https://relay.dev/docs/guides/graphql-server-specification/
7. Mutations return what they changed. The response includes the changed objects with ids, and the parents whose lists change, since normalized caches do not add new members to lists by themselves. https://www.apollographql.com/docs/react/caching/cache-interaction
8. Versions and conditional writes. Entity tag or version per object, `If-Match` style preconditions, 412 on conflict. https://www.rfc-editor.org/rfc/rfc9110.html
9. Change feed. A monotonic position and entries for insert, update and delete, with a "start over" signal. https://electric.ax/docs/api/http https://github.com/wzhudev/reverse-linear-sync-engine
10. Write acknowledgement that can be matched to the feed. A transaction id returned from the same transaction as the mutation. https://tanstack.com/db/latest/docs/collections/electric-collection
11. Access state per object. The earlier report already ties a per-reference access state and batched labels by id to this list (`research/prior-art-object-model-and-references.md`, C.5). Electric adds that permissions must be enforced by a proxy since shapes have no per-row rule. https://electric.ax/docs/guides/security

## 6. Recommendation

### 6.1 For an app like worksiteos

The facts that matter from ticket 05. The app has per-object modules with `query-options.ts`, `queries.ts`, `mutations.ts`, `server-fns.ts` and `for-principal.ts` (permissions), uses Query, TanStack DB and Electric, and has 11 object mentions as plain text, a ghost client object and at least 2 missing inverse relations (`wayfinder/unified-app-architecture/tickets/05-worksiteos-baseline.md`).

**Inference.** The following rules follow from sections 2 to 5.

1. One owner per object type. Each object type is held either in a TanStack DB collection fed by Electric, or in a query collection or Query cache fed by server functions, never both. This is the single-source-of-truth rule (2.3).
2. A collection per object type is the identity map. Views, reference components and relation lists read through live queries on that collection, so they share rows (2.1, 3.4). Reference labels resolve through the same collections, which removes the N+1 label fetch for any type already in a collection.
3. Inverse relations become live queries on the foreign key. Worker to payslips and client to projects are filters on already-synced collections. The cost is that Electric shapes are single-table, so each side needs its own shape and the join happens on the client (3.5).
4. Writes go through one mutation function per object, as the unit of work for that object (2.4). It does the optimistic change, calls the server, and waits for acknowledgement with the transaction id for Electric-backed types or `refetch` for query-backed types (3.4). The txid-in-same-transaction rule has to be encoded in the server function helper, since the failure mode is a silent stall.
5. Query-backed types follow key discipline. Entity key is `[type, id]`, list keys share the `[type]` prefix, a mutation invalidates by that prefix and by the prefixes of related types declared in the object module, and detail queries seed from lists with `initialDataUpdatedAt` (3.3). This is the only place guarantee 2 depends on convention, so it is where the lint rule and the quality scenario should concentrate.
6. Server functions per principal enforce permissions, and the Electric proxy defines shapes per principal, since shapes carry no row-level rule (3.5). Access state (forbidden, not found) must reach the reference component as data, not as a missing row.
7. Every cache or collection write path is tested with the quality scenario "change X in view A, observe X in view B without a reload", once per owner type.

Risks to check in the trial migration. Query collections replace state with each `queryFn` result, so a partial response deletes rows (3.4). Whole-row optimistic layering overwrites a concurrent field edit (3.4). TanStack DB's maturity is a release candidate by its own docs (3.4). Electric states no formal consistency guarantee on the pages read, so cross-object snapshots (invoice total against lines) cannot be assumed (3.5).

### 6.2 For the generic case where the API is not controlled

**Inference.** In order of increasing machinery. Stop at the first level that meets the quality scenarios.

1. Document cache with discipline (TanStack Query alone). Entity and list keys as in 6.1 rule 5. Accept eventual consistency bounded by `staleTime` and by the invalidation map. Seed details from lists. Group id lookups at the app level if the API has a batch endpoint, and if not, accept N+1 for small lists and cap larger ones with a link to the full list, as the earlier report recommends for to-many relations.
2. Client-side normalization through a query collection. Wrap each list and detail endpoint in a collection with a `getKey` based on the API's id (3.4). Requirements on the API are the minimum: stable ids and complete payloads. Partial list projections of the same object are a trap because the replace-on-result rule deletes or conflicts, so give each projection its own collection or fetch complete objects. This level is the cheapest way to get guarantee 1 without owning the API.
3. Declare the API gaps as requirements for the day it can change. The list in section 5 is ordered by value for this case. Items 1 to 4 and 7 give most of the benefit with ordinary REST or GraphQL. Items 9 and 10 are what turns the app into a sync-based one, and are worth asking for only when freshness across users matters.
4. Do not adopt a CRDT or a general sync engine for line-of-business objects with a single authoritative server. The literature says concurrent same-property edits still need a resolution policy and that the technology had open questions on permissions and migration at publication (2.9). A server-ordered change feed plus optimistic concurrency covers the stated need with less risk. This is an opinion, held loosely.

## 7. Open points

- Whether TanStack Query has an official or widely used batching helper for ids. Not found in the pages read.
- Linear's real conflict policy and sync internals from a primary source. The talk was not readable. The conclusions in 3.6 rest on an unofficial analysis.
- A current Electric statement of its consistency guarantee, including whether a shape log preserves transaction boundaries to clients. Not found on current pages.
- Apollo's recipe for answering a detail query from list data was not confirmed in the page read.
- The first-hand text of Shapiro et al., 2011, and its definition of strong eventual consistency. Not read. The 2018 survey abstract was used. https://arxiv.org/abs/1805.06358
- How TanStack DB behaves with permission changes at the proxy (a row leaving a shape for one principal). Not covered by the pages read.
