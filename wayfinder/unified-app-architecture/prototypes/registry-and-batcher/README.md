# PROTOTYPE: registry types and batcher

Throwaway code, not to be merged. The verdict is in the ticket "Registry types and batcher prototype".

Install with `npm install && npm install --prefix ts7`, then:

- `node types-check.mjs` and `node types-check2.mjs`: which descriptor typings compile. Most variants are expected to fail.
- `npx vitest run`: batcher and invalidation. Three `spec` tests are expected to fail: they show the stale-value cases that the `amended` mode fixes.
