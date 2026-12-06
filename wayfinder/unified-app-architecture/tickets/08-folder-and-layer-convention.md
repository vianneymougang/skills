# Folder and layer convention

Type: grilling
Status: open
Blocked by: 01, 04

## Question

Do we adopt Feature-Sliced Design as is, a subset of it, or our own convention (`objects/`, `features/`, `shell/`)? Which import rules apply, and how are they enforced?

Input from [Where the object model lives](07-where-the-object-model-lives.md): place three things, the descriptor contract (shared layer), one descriptor per object module (its reference entry point), and the registry assembly (app layer). A relation's source module supplies a section to the target's detail view through the registry, never through an import.
