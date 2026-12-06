# Registry types and batcher prototype

Type: prototype
Status: open
Blocked by: —

## Question

Does `ObjectType`, derived from `app/registry.ts` and passed to `shared` by interface augmentation, compile without a type cycle when descriptors name it in their relations? Do the summary batcher and the dependency-based invalidation work as [Data consistency strategy](11-data-consistency-strategy.md) describes?
