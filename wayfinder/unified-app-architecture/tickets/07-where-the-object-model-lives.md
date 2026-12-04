# Where the object model lives

Type: grilling
Status: open
Blocked by: 01, 02

## Question

Where is the object model (objects, relations, attributes, representation) declared and kept authoritative: a registry in code, a document, or a document generated from code? How does it relate to the domain glossary without overloading it?

Input from [Quality scenarios](06-quality-scenarios.md): scenario tests are parameterized by the registry, so it must list every object type, its detail view or an explicit "no view" flag, and every relation with its inverse or a one-way marker.
