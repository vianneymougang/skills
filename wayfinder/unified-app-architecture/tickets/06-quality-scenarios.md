# Quality scenarios

Type: grilling
Status: resolved
Blocked by: —

## Question

Which testable scenarios define 'the app feels like one product'? For example: a client renamed in one module shows renamed everywhere without reload; every displayed object opens its own view; every relation is visible from both ends; returning from a related object restores the origin view. Which become automated tests, and which stay manual checks?


Input from [Conceptual foundations](13-conceptual-foundations.md): include information scent per link (can the user tell what is behind it?) and Back returning to the origin; both also serve the incremental track.

## Answer

Resolved on 2026-12-04 by grilling.

**Format.** Given / When / Then plus a mandatory **Measure** line with a number (current value against the worksiteos baseline where one exists). ATAM's extra fields (source, artifact) are dropped: they change nothing in the test.

**Catalogue.**

| # | Scenario | Measure | Level |
|---|---|---|---|
| 1 | Identity: renaming an object in one view updates every mounted view without reload | stale views after the write: 0 | E2E |
| 2 | Write visible: an object created from a related object's context (quote from project) shows in the related list and the global list without reload | missing lists: 0 | E2E |
| 3 | Addressability: every mention of an object that has a detail view is a link with a real `href`, openable in a new tab | plain-text mentions: 0 (baseline 11) | lint (prevention) + E2E page sweep (measure) |
| 4 | No ghost object: every object type has a detail view or is explicitly declared without one | ghosts: 0 (baseline 1, client) | static (type + unit test on registry) |
| 5 | Inverse relations: every relation is declared at both ends or marked one-way; every declared inverse is shown on the target's view | missing inverses: 0 (baseline 2) | static |
| 6 | Return to origin: from a filtered, scrolled list, open a related object, press Back | filters, sort and tab restored from the URL; scroll and focus back on the origin row; expanded rows optional | E2E |
| 7 | Information scent: a link's accessible name carries the target's type and label; a preview opens from the keyboard | automated part: name and keyboard preview present; manual part: review checklist on whether the label predicts the target | component test + manual review |
| 8 | Reference states: a deleted, forbidden, moved or unknown target renders an explicit state; no crash, no silent 404; moved redirects | unhandled states: 0 | component test |
| 9 | One representation: a referenced object renders through its type's reference component, never local markup | local renderings: 0 | static (lint) |
| 10 | No N+1: a 50-row list with references issues at most one request per referenced type | requests per type: ≤ 1 | E2E (network) |
| 11 | Adding a module: adding an object type requires no edit in other modules besides the registry | files touched outside the new module and the registry: 0 | static |

**Automated or manual.** Automate everything observable in the DOM, the network or the code; keep manual only what needs judgement. Only the second half of scenario 7 stays manual.

**Generic tests.** Scenarios ship as tests parameterized by the registry (each object type, each declared relation), with fixtures supplied by the app. A new object type is covered as soon as it is registered. The registry's shape is decided in [Where the object model lives](07-where-the-object-model-lives.md).

**Threshold.** Structural track: zero violations. Incremental track: a ratchet, violation counts may only go down; its tuning belongs to [Incremental track scope](12-incremental-track-scope.md).

**Handed on.** Changes made by another user or in another tab (convergence with the server) go to [Data consistency strategy](11-data-consistency-strategy.md). Focus return on Back is also where this ticket meets `interaction-details`.
