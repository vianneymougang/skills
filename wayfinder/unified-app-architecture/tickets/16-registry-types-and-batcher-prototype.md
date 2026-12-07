# Registry types and batcher prototype

Type: prototype
Status: resolved
Blocked by: —

## Question

Does `ObjectType`, derived from `app/registry.ts` and passed to `shared` by interface augmentation, compile without a type cycle when descriptors name it in their relations? Do the summary batcher and the dependency-based invalidation work as [Data consistency strategy](11-data-consistency-strategy.md) describes?

## Answer

Resolved on 2026-12-07 by prototype; the changes were validated by the user. The types do not compile as decided. The batcher and invalidation work, except in three cases where a view keeps an old value. Each has a tested fix, now written into [Object module interface](09-object-module-interface.md) and [Data consistency strategy](11-data-consistency-strategy.md).

**Types.** Tested with three objects (a typed relation, a trait relation) on TypeScript 5.7.3 and 7.0.2.

| Descriptor typing | Result |
|---|---|
| names `ObjectType` through `satisfies`, a type alias or a `defineObject` helper | type cycle (TS7022, TS2502) |
| annotated with an `interface` | compiles; trait names cannot be checked |
| each `ref` augments the list of types | compiles; a type can be declared without being registered |
| **targets as strings, checked at assembly** (chosen) | compiles; wrong types and traits are caught, with the error shown in `app/registry.ts` |

The chosen form leaves `ObjectType` derived from the registry:

```ts
// objects/quote/ref/index.ts: literals kept, targets typed as string
export const quote = defineObject({ /* ... */ target: { type: 'project' } })

// app/registry.ts
export const registry = { project, quote, comment }
declare module '@/shared/object-registry' {
  interface Register { registry: typeof registry }
}
registry satisfies Record<string, ObjectDescriptor>  // checks every target and trait
```

`defineObject` is constrained by a base descriptor that does not mention `ObjectType`. A thin `XLink` in `ref` adds no cycle.

**Batcher and invalidation.** Tested on TanStack Query 5.108.6 against a simulated server. As decided: 50 React rows referencing two types send one request per type, 250 ids split into 100, 100 and 50, a rename shows in mounted readers before the write ends, `dependsOn` reloads only what depends on the change, a failed reload leaves the write successful, another client on the same `BroadcastChannel` follows.

| Failure | Cause | Fix |
|---|---|---|
| a write during a summary's first load leaves the old name | `invalidateQueries` reuses a fetch in flight that has no data yet | reload those queries again once they finish |
| a list read before the write fills a missing summary with the old name | the rule protected only summaries already filled | a counter per type, raised by each announcement; a response that started under an older count fills nothing |
| after another user's rename, the detail shows the new name and a mounted link the old one | "never overwrite" also refuses newer values | overwrite when the request started after the summary's last update |
| the action stays pending 7 s when a reload keeps failing | three retries by default | cap the wait at 2 s; reloads continue in the background |

**Limit.** When reloads take over 2 s, the action ends while a view may still show the old value.

**Not tested.** Server rendering, real browser tabs, TanStack DB behind the same contract.

**Code.** Branch `prototype/registry-and-batcher`, throwaway, not to be merged.
