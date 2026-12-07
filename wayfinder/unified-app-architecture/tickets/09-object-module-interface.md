# Object module interface

Type: grilling
Status: resolved
Blocked by: 02, 03, 07

## Question

What does an object module expose: which components (link, card, row, picker, peek, related list), which data access, routes, permission checks, and how do polymorphic references resolve through a registry?


Input from [Conceptual foundations](13-conceptual-foundations.md): the registry contract must name how a relation is declared (both ends, one-way marker, cardinality), the API fields it requires, and the reference states (moved, gone, unknown, forbidden) borrowed from HTTP semantics.

Input from [Where the object model lives](07-where-the-object-model-lives.md): the descriptor is serializable data (canonical name, id format, route pattern, `previousRoutes`, label field, icon name, preview fields, open mode, `detailView` or `none` with `reason`, relations, read permission). A relation is declared once by the key holder, naming both ends with labels, and the key holder supplies the inverse section. Decide here the related-sections slot (order, tabs, cap), many-to-many and polymorphic relations, and the shape of the read permission.

Input from [Folder and layer convention](08-folder-and-layer-convention.md): an object exposes two entries, `objects/<x>/index.ts` (full public API) and `objects/<x>/ref/index.ts` (descriptor, type, route builder, at most a thin `XLink`; imports no other object). Related-section components live in the key-holding module, leave through its `index.ts`, and are wired by `app/` into a `relatedSections` table keyed by relation id. Detail views are pages (`pages/<x>-detail/`), not object components. Decide here what each entry exports and the props of a related-section component.

## Answer

Resolved on 2026-12-06 by grilling. The extension of relation ownership to many-to-many and polymorphic relations is added to [ADR 0001](../../../docs/adr/0001-relations-owned-by-the-key-holder.md).

**What a module exposes.** Only `ref` is mandatory.

- `ref/index.ts`: descriptor, id type, route builder, optional thin `XLink`.
- `index.ts`: data access, `resolve`, related sections, and the rich components (row, card, picker), which exist only when a screen uses them.
- The link, the preview and the reference states are generic: written once in `shared/object-registry` and driven by the descriptor.

**Reference resolution.** Each object exports `resolve(ids)` from `index.ts`. For each id it returns a summary (label and preview fields) or a state. `app/` wires these functions into a `resolvers` table provided by context, as it does for `relatedSections`, because descriptors hold data only and `shared` imports no object. Resolution is batched per type (scenario 10); caching belongs to [Data consistency strategy](11-data-consistency-strategy.md).

**`ObjectType` comes from the assembly.** It is derived from `app/registry.ts` and reaches `shared` through TypeScript interface augmentation (the pattern of TanStack Router's `Register`), so adding an object edits nothing in `shared`. This replaces `satisfies Record<ObjectType, ObjectDescriptor>`, which would be circular; the completeness unit test covers it. A descriptor names its relation targets and traits as plain strings, because naming `ObjectType` there is a type cycle; `app/registry.ts` checks them all ([Registry types and batcher prototype](16-registry-types-and-batcher-prototype.md)).

**Relations.** Full form, in the key holder's descriptor:

```ts
relations: [{
  id: 'quote.project',
  cardinality: 'many-to-one',          // or 'one-to-one', 'many-to-many'
  target: { type: 'project' },         // or { trait: 'commentable' }
  field: 'projectId',
  label: 'Project',                    // translation key in a multilingual app
  inverse: { label: 'Quotes', order: 20, filterParam: 'project' },
  // or: inverse: { oneWay: true, reason: '...' }
}]
```

[Linkage rules](10-linkage-rules.md) supersedes the `oneWay` form with a closed list of causes, and adds `create: none`.

- **Many-to-many.** A link with its own data becomes an object type (`assignment`) with two many-to-one relations. A bare link is declared by the module whose form edits the set or, if both do, by the one that depends on the other to exist in the product. The declaring module supplies both sections.
- **Polymorphic.** The relation targets a trait, and each target type lists its traits in its own descriptor (`traits: ['commentable']`). The target still imports nothing from the source.

**Related sections.** Every section takes the same props:

```ts
type RelatedSectionProps = {
  target: { type: ObjectType; id: string };
  limit: number;              // 5 unless the relation overrides it
  createAction?: ReactNode;   // wired by app/, since objects cannot import features
};
```

The section loads its own data and handles its loading, error and empty states. An empty section stays visible only if it has a create action. Sections sort by `order`, then alphabetically. The page chooses stacked or tabbed display. Each section shows its first items, the total and a "See all" link to the filtered list, built from an optional `listRoute` in the descriptor. Without `listRoute`, the section paginates in place.

**Read permission.** A serializable key for the whole type (`readPermission: 'payslip:read'`) hides related sections and menu entries. Access to one object comes from the server through `resolve`; only the server enforces rights.

**Reference states.**

| State | HTTP | Rendering |
|---|---|---|
| `ok` | 200 | link with icon and label |
| `moved` | 308 | link to the new id (merged objects) |
| `gone` | 410 | "deleted", no link, old label if the API gives it |
| `forbidden` | 403 | type and "restricted access", no label, no link |
| `unknown` | 404 | "not found", no link |
| `pending` | | reserved space |
| `failed` | network or server error | link kept, with the type name |

An API that answers 404 instead of 403 to hide existence yields `unknown`.

**API requirements.** (1) Batched summaries with one state per id (`GET /projects?ids=1,2,3`); without it, scenario 10 fails. (2) Lists filtered by relation, with a limit and the total (`GET /quotes?projectId=42&limit=5`). (3) Distinct answers for gone, forbidden and unknown; without it, all become `unknown`. The app records each gap as a known exception. [API contract](15-api-contract.md) sets the level and shape of each; the URLs above are examples.

**Handed on.**
- [Data consistency strategy](11-data-consistency-strategy.md): caching and batching behind `resolve`.
- [Linkage rules](10-linkage-rules.md): creation in context goes through `createAction`.
- Fog: the three API requirements start the API contract.
