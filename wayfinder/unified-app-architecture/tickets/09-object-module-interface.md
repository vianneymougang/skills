# Object module interface

Type: grilling
Status: open
Blocked by: 02, 03, 07

## Question

What does an object module expose: which components (link, card, row, picker, peek, related list), which data access, routes, permission checks, and how do polymorphic references resolve through a registry?


Input from [Conceptual foundations](13-conceptual-foundations.md): the registry contract must name how a relation is declared (both ends, one-way marker, cardinality), the API fields it requires, and the reference states (moved, gone, unknown, forbidden) borrowed from HTTP semantics.

Input from [Where the object model lives](07-where-the-object-model-lives.md): the descriptor is serializable data (canonical name, id format, route pattern, `previousRoutes`, label field, icon name, preview fields, open mode, `detailView` or `none` with `reason`, relations, read permission). A relation is declared once by the key holder, naming both ends with labels, and the key holder supplies the inverse section. Decide here the related-sections slot (order, tabs, cap), many-to-many and polymorphic relations, and the shape of the read permission.

Input from [Folder and layer convention](08-folder-and-layer-convention.md): an object exposes two entries, `objects/<x>/index.ts` (full public API) and `objects/<x>/ref/index.ts` (descriptor, type, route builder, at most a thin `XLink`; imports no other object). Related-section components live in the key-holding module, leave through its `index.ts`, and are wired by `app/` into a `relatedSections` table keyed by relation id. Detail views are pages (`pages/<x>-detail/`), not object components. Decide here what each entry exports and the props of a related-section component.
