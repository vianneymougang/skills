# Data consistency strategy

Type: grilling
Status: resolved
Blocked by: 03, 06

## Question

How does the architecture guarantee one object shows the same data in every view and that lists load related objects without N+1, for an app using TanStack Query or a similar client cache?


Input from [Conceptual foundations](13-conceptual-foundations.md): TanStack Query does not normalize, so decide whether each object type gets a shared summary query.

Input from [Quality scenarios](06-quality-scenarios.md): the strategy must make scenarios 1, 2 and 10 pass; it also decides whether a change by another user or in another tab must show without reload.

Input from [Object module interface](09-object-module-interface.md): each object exports `resolve(ids)`, returning a summary or a state per id; decide how it is batched and cached, and how summaries stay in step with detail and list queries.

Input from [Linkage rules](10-linkage-rules.md): rule 6 (same data) is stated there and its mechanism decided here; after creation in context, the new row must be present in the origin section when focus moves to it.

## Answer

Resolved on 2026-12-06 by grilling. Two choices are recorded as ADRs: [references carry ids](../../../docs/adr/0003-references-carry-ids-not-copied-labels.md) and [readers declare their dependencies](../../../docs/adr/0004-readers-declare-what-they-depend-on.md).

**A contract, not a cache technology.** Each object owns its reads, its writes and `resolve`; the rest of the app does not know which cache is behind them. The reference implementation uses TanStack Query with keys that start with the type. A TanStack DB collection is allowed behind the same contract.

**One source per type and per client.** A page never reads one type from two sources. Two parts of an app count as two clients when they share no screen (worksiteos: offline field and office).

**References.**

- A view keeps the id of a related object and shows its name through `ObjectRef`, which reads the summary at `[type, 'summary', id]`. It never displays a label copied into its own payload.
- A frozen value, such as the client name on an issued invoice, is an attribute of the invoice and does not follow a rename. It appears only on the printed or PDF document; the screen shows a link with the current name. The two can differ after a rename.
- One batcher in `shared` collects ids for 10 ms, removes duplicates and calls `resolve(ids)` once per type, at most 100 ids per call. Rows mounted later form a new batch.
- Lists, details and summaries included by the API fill a missing summary. They overwrite an existing one only if their request started after that summary was last updated. A response whose request started before an announcement on its type fills nothing. So a slow, old response cannot replace a newer value, and a newer one is not ignored ([Registry types and batcher prototype](16-registry-types-and-batcher-prototype.md)).

**Writes.**

- A write lists the types it changes (`changes: ['quote', 'invoice']`). A query that depends on other types lists them (`dependsOn: ['invoice']`). The announcement marks stale every query of the changed types and every query that depends on them, and reloads those on screen. Affected queries already loading at that moment are reloaded again once they finish, because TanStack Query reuses a first load in flight, which may hold the old value.
- Writes are defined in `objects/<x>/write` and called by `features/<x>`, as [Linkage rules](10-linkage-rules.md) requires. A write on several types belongs to the object it produces.
- By default the action stays pending until the server has answered and the visible views have reloaded. The wait for reloads is capped at 2 s after the server's answer; reloads then continue in the background. Scenarios 1 and 2 are measured when the action ends. If the write succeeds and a reload fails, the action is still a success and the view shows its own error.
- Optimistic display is allowed for a frequent, reversible gesture (check, reorder), with rollback; never for an amount, a status change or a creation. Offline entry keeps its own queue.
- After creation in context, the section pins the new row on top until the user leaves the page, even beyond its limit. It uses the object returned by the creation or reads it by id; if that read fails, the row is a link in the `failed` state.

**Other tabs, other users.** Announcements reach the user's other tabs through `BroadcastChannel`. Changes by other users are not live: data older than 30 s reloads on mount, on return to the tab and on reconnection. Live sync is opt-in per type.

**Concurrent edits.** With a version per object, the second save is refused (412), the input is kept and the screen offers to reload. Without one, the last save wins and the app records the gap. A background reload never overwrites a form being edited.

**Enforcement.**

- Lint: `invalidateQueries`, `setQueryData` and hand-written `queryKey`s are forbidden outside `objects/` and `shared/`. Aggregate reads and writes go through two helpers in `shared`.
- TypeScript: `dependsOn` in the aggregate helper and `changes` in the write helper are required, non-empty and made of registry types.
- E2E: scenarios 1, 2 and 10, for each type or relation of the registry.
- Review only: a list that is present but incomplete.

**API requirements**, added to the three of [Object module interface](09-object-module-interface.md): (4) a creation returns at least the new id; (5) a version per object with conditional writes, otherwise last save wins; (6) optionally, summaries of related objects included in lists. [API contract](15-api-contract.md) sets the level and shape of each and adds two.

**Handed on.**
- [Incremental track scope](12-incremental-track-scope.md): which of these checks apply without the architecture.
- Trial migration: three worksiteos field screens use both Electric and Query; check whether any reads one type from both.
- Spec: the batcher and the dependency-based invalidation were tested in [Registry types and batcher prototype](16-registry-types-and-batcher-prototype.md); the rest has not been prototyped.
