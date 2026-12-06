# Linkage rules

Type: grilling
Status: resolved
Blocked by: 02, 06

## Question

What is the final list of linkage rules (link everywhere, both directions, edit in the right place, creation in context, same gestures, same data), each stated so it can be checked?


Input from [Conceptual foundations](13-conceptual-foundations.md): decide when an inverse view is required and how the one-way exception is declared.

Input from [Quality scenarios](06-quality-scenarios.md): the rules must make scenarios 3, 5, 7, 8 and 9 pass; scenario 6 fixes what Back restores (filters, sort, tab in the URL; scroll and focus on the origin row).

Input from [Where the object model lives](07-where-the-object-model-lives.md): relations are declared once by the key holder; decide the criterion under which a relation may be marked one-way, and its required `reason`.

Input from [Object module interface](09-object-module-interface.md): `inverse` carries either the inverse section or `oneWay: true` with a `reason`; creation in context goes through the `createAction` prop of a related section.

## Answer

Resolved on 2026-12-06 by grilling.

Six rules. Every exception is written in code with a reason; those held in the registry also appear in the generated section of `docs/product-map.md`.

| # | Rule | Check |
|---|---|---|
| 1 | Link everywhere: every mention of an object renders through `ObjectRef` | E2E page sweep (scenario 3), lint (9), component tests (7, 8) |
| 2 | Both directions: every relation shows its inverse on the target's view, unless declared one-way | static test on the registry (5) |
| 3 | Edit in the right place: an object is written only through its own features | lint on imports |
| 4 | Create in context: an inverse section offers creation, and a picker can create a missing target | static test on the registry and wiring, E2E (2) |
| 5 | Same gestures: an object opens and acts the same way on every screen | component test on `ObjectRef`, lint of rule 3, E2E (6) |
| 6 | Same data: an object shows the same data in every view | E2E (1, 2, 10); mechanism in [Data consistency strategy](11-data-consistency-strategy.md) |

**1. Link everywhere.** An object's name may stay plain text in four cases only: its title on its own view, picker options, text typed by the user, printed or PDF documents. A type with `detailView: none` still goes through `ObjectRef`, without a link. The sweep gives each fixture object a unique name, visits the pages and fails when that name appears outside a link, the cases above excepted. Lint also forbids hand-written object URLs. Lint alone is not enough: it cannot know that `invoice.projectName` names a project.

**2. Both directions.** The inverse is required by default. `oneWay` needs a cause from a closed list, plus a sentence:

- `no-view`: the target has no detail view; a test verifies it.
- `audit`: the relation records who acted (`createdBy`).
- `catch-all`: nearly every object points to the same target (company, currency), so the inverse would repeat the global list.

Refused: "too many items" (the section shows 5 and "See all"), "not allowed to see it" (`readPermission` hides the section), "the API does not provide it" (recorded as an API gap, see [Object module interface](09-object-module-interface.md)).

**3. Edit in the right place.** From another object's view, the user follows the link or opens the object's own form in place. No local form. Changing which client a project has edits the project, which holds the key. Each object's writes leave through `objects/<x>/write/index.ts`, imported only by `features/<x>/*`. An action on two objects (quote to invoice) belongs to the object it produces. Not yet tested in eslint-plugin-boundaries.

**4. Create in context.** The section's create action opens the form with the relation field prefilled and locked; otherwise a quote created from project A could land in project B. After creation the user stays on the origin view, with focus on the new row, which is a link. A picker lets a user with the right to do so create a missing target: the target's form opens on top, the input of the first form is kept, and the new object is selected on return. Features do not import each other, so the page passes the target's form in through a slot. Either creation is waived only by `create: none` with a reason (a payslip comes from the payroll run).

**5. Same gestures.** The target type declares its open mode and no screen overrides it. Click or Enter opens, Cmd/Ctrl+click opens a tab, the preview opens on hover and from the keyboard, Back restores what scenario 6 fixes. An action such as "Archive" keeps one label and one confirmation because it comes from a single feature.

**Change to the relation declaration:**

```ts
create: { none: true, reason: '...' },    // optional: the picker cannot create the target
inverse: {
  label: 'Quotes', order: 20, filterParam: 'project',
  create: { none: true, reason: '...' },  // optional: the section has no create action
},
// or
inverse: { oneWay: 'no-view' | 'audit' | 'catch-all', reason: '...' }
```

**Handed on.**
- [Data consistency strategy](11-data-consistency-strategy.md): rule 6; the new row must be present in the origin section when focus moves to it.
- [Incremental track scope](12-incremental-track-scope.md): which of these rules apply without the registry.
- Spec: test the `write` import rule in eslint-plugin-boundaries.
