# Migration of an existing app

Type: grilling
Status: open
Blocked by: —

## Question

In what order does an existing app move to the structural track, object by object? What marks one object as migrated, how do old and new code coexist under the lint rules, and how are old routes redirected?

Input from [Incremental track scope](12-incremental-track-scope.md): the inventory uses the descriptor's field names and can seed the registry; decide when the inventory and `violations.json` disappear.

Input from [API contract](15-api-contract.md): API gaps move from `violations.json` to `app/api-gaps.ts`; a mandatory gap does not block the app, so decide whether an object with one counts as migrated.
