# Where the object model lives

Type: grilling
Status: resolved
Blocked by: 01, 02

## Question

Where is the object model (objects, relations, attributes, representation) declared and kept authoritative: a registry in code, a document, or a document generated from code? How does it relate to the domain glossary without overloading it?

Input from [Quality scenarios](06-quality-scenarios.md): scenario tests are parameterized by the registry, so it must list every object type, its detail view or an explicit "no view" flag, and every relation with its inverse or a one-way marker.

## Answer

Resolved on 2026-12-06 by grilling. Ownership of relations is recorded in [ADR 0001](../../../docs/adr/0001-relations-owned-by-the-key-holder.md).

**Source of truth depends on the phase.** Before code exists, `docs/product-map.md` is authoritative. When code starts, `product-map` generates skeleton descriptors from the document once. From then on the registry is authoritative and the document's "Objects and relationships" section is generated from it between markers (`<!-- generated:objects -->` … `<!-- /generated -->`); CI reruns the generator and fails on any diff. The rest of the document (journeys, actions by role, decision log) stays hand-written. Nothing flows from the document back to code after the seed.

**The registry is minimal.** Per object type: canonical name, id format, route pattern and `previousRoutes` (the router derives 308 redirects from them), label field, icon name, preview fields, open mode, detail view or `detailView: none` with a mandatory `reason`, relations, read permission. Full attributes stay in the API types and validation schemas, so the registry holds only what another module needs to reference an object without importing it.

**The registry is distributed and holds data only.** Each object module exports one descriptor; the contract type lives in the shared layer; the app assembles the registry. Descriptors are serializable data (icon name, field names, route pattern), no components: each framework's reference component reads them, which keeps the contract identical in React and Angular and lets the document generator read it without rendering.

**A relation is declared once, by the module that holds the key** (the many-to-one side), naming both ends with their own labels ("Expenses" on a project, "Project" on an expense). That module also supplies the inverse section; the target's detail view exposes a related-sections slot filled from the registry. The target module is never edited and never imports the source. This is the only option that passes scenario 5 (inverse relations) and scenario 11 (adding a module touches nothing else) without a central relations file. It reverses worksiteos's current habit, where the project detail mounts `ProjectQuotesSection` itself.

**Glossary and registry split meaning from structure.** `GLOSSARY.md` gives meaning in words (definition, synonyms to avoid, translated business term); it lists no relations or attributes. A unit test checks that every registry type has a glossary entry under the same English name.

**What counts as an object type.** Anything the user names and finds again by its identity (project, client, payslip). A value without its own identity (address, amount, status) is not one. A type without a detail view says so with `detailView: none` and a `reason`, so scenario 4 counts an omission as an error and an assumed choice as a choice; in worksiteos the client becomes either a view or a written exception.

**Handed on.**
- [Object module interface](09-object-module-interface.md): shape of the related-sections slot (order, tabs, cap on to-many lists); many-to-many and polymorphic relations, where no single side holds the key; shape of the read permission.
- [Linkage rules](10-linkage-rules.md): the criterion that allows a relation to be one-way.
- [Folder and layer convention](08-folder-and-layer-convention.md): folder names for the contract, the descriptors and the assembly.
- Rewrite of the `product-map` skill (after the map): the step that seeds skeleton descriptors and the section generator.
