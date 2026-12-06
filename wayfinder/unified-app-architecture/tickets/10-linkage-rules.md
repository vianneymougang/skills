# Linkage rules

Type: grilling
Status: open
Blocked by: 02, 06

## Question

What is the final list of linkage rules (link everywhere, both directions, edit in the right place, creation in context, same gestures, same data), each stated so it can be checked?


Input from [Conceptual foundations](13-conceptual-foundations.md): decide when an inverse view is required and how the one-way exception is declared.

Input from [Quality scenarios](06-quality-scenarios.md): the rules must make scenarios 3, 5, 7, 8 and 9 pass; scenario 6 fixes what Back restores (filters, sort, tab in the URL; scroll and focus on the origin row).

Input from [Where the object model lives](07-where-the-object-model-lives.md): relations are declared once by the key holder; decide the criterion under which a relation may be marked one-way, and its required `reason`.

Input from [Object module interface](09-object-module-interface.md): `inverse` carries either the inverse section or `oneWay: true` with a `reason`; creation in context goes through the `createAction` prop of a related section.
