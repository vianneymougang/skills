# Folder and layer convention

Type: grilling
Status: resolved
Blocked by: 01, 04

## Question

Do we adopt Feature-Sliced Design as is, a subset of it, or our own convention (`objects/`, `features/`, `shell/`)? Which import rules apply, and how are they enforced?

Input from [Where the object model lives](07-where-the-object-model-lives.md): place three things, the descriptor contract (shared layer), one descriptor per object module (its reference entry point), and the registry assembly (app layer). A relation's source module supplies a section to the target's detail view through the registry, never through an import.

## Answer

Resolved on 2026-12-06 by grilling. The choice of our own convention over Feature-Sliced Design is recorded in [ADR 0002](../../../docs/adr/0002-own-layer-convention-over-fsd.md).

**Our own convention, built from FSD's mechanics without its layer semantics.** Five layers, top to bottom: `app`, `pages`, `features`, `objects`, `shared`. No `widgets`, no `processes`. The layer is named `objects`, not `entities`: FSD treats entities as optional, puts CRUD in `shared/api` and calls relations a smell, and that name would invite readers and Steiger to apply this advice. The skill documentation carries a mapping table for readers coming from FSD.

**Import rules**, all checkable on the import graph:

1. A layer imports only the layers below it.
2. A slice is imported only through its `index.ts`, with named exports and no `export *`. (Extended by [Linkage rules](10-linkage-rules.md): an object's writes leave through `objects/<x>/write/index.ts`, imported only by `features/<x>/*`.)
3. Two slices of the same layer do not import each other. Pages compose features through slots or props.
4. Exception to rule 3: an object may import another object, but only through its `ref`.
5. A `ref` imports no other object, so references stay leaves of the graph and cannot form cycles.
6. Only `objects/*` import `shared/api` for object endpoints.
7. Generic consumers (activity feed, search) go through `shared/object-registry` and import no named object.

**Placement.**

- Descriptor contract and the generic `<ObjectRef type id>` component: `shared/object-registry/`.
- One descriptor per object: `objects/<x>/ref/index.ts`, a folder, so every public entry has the same `index.ts` shape. It holds the descriptor, the type, the route builder and at most a thin `XLink`.
- Registry assembly: `app/registry.ts`, checked by `satisfies Record<ObjectType, ObjectDescriptor>` (superseded by [Object module interface](09-object-module-interface.md): `ObjectType` is derived from this file).
- Inverse related sections: the component lives in the key-holding module (`objects/expense/ui/ExpensesForProject`) and leaves through its `index.ts`, not `ref`. `app/` mounts a `relatedSections` table keyed by relation id; the target's detail page reads it through the slot without importing the source. Descriptors stay data only.
- Detail view: one page per object type, `pages/<x>-detail/`, because a detail view shows actions, which are features, and `objects` cannot import `features`. A unit test checks exactly one detail page per registry type, except `detailView: none`.

**Segments.** `ui`, `api`, `model`, `lib`, `config` are recommended; `ref` is the only mandatory one for objects. Lint checks only slice and layer boundaries, not segments. worksiteos's flat files map as: `query-options.ts`, `queries.ts`, `mutations.ts`, `server-fns.ts` → `api`; `for-principal.ts` → `model`; `labels.ts`, `status-display.ts` → `ui` or `lib`.

**Enforcement in the public skill.** One prescribed tool, eslint-plugin-boundaries v7 with `boundaries/dependencies` and `fileInternalPath` (`entry-point` is deprecated); dependency-cruiser only as an optional note. Two unit tests on the registry: completeness against `objects/*`, and one detail page per type. `@eslint-community/eslint-comments/no-restricted-disable` with `"boundaries/*"` forbids disabling the boundary rules (glob patterns checked in the rule docs, v4.8.1).

**Handed on.**
- [Object module interface](09-object-module-interface.md): what `index.ts` and `ref` each export, and the props of the related-section components wired by `app/`.
- Angular transposition (fog): the same layers and rules on angular-eslint, untested.
