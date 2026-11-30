# Object module interface

Type: grilling
Status: open
Blocked by: 02, 03, 07

## Question

What does an object module expose: which components (link, card, row, picker, peek, related list), which data access, routes, permission checks, and how do polymorphic references resolve through a registry?


Input from [Conceptual foundations](13-conceptual-foundations.md): the registry contract must name how a relation is declared (both ends, one-way marker, cardinality), the API fields it requires, and the reference states (moved, gone, unknown, forbidden) borrowed from HTTP semantics.
