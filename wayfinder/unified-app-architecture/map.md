# Unified app architecture

## Destination

Every architecture decision needed to write a spec is taken: a front-end architecture and its rules that make an app built module by module feel like one product (shared objects, linkage rules, structural and incremental tracks). The map then hands off to `/to-spec`, then `/to-tickets` (reference implementation, lint rules, quality-scenario tests, trial migration of worksiteos, skill writing).

## Notes

- Domain: front-end architecture for web apps. Conceptual base: OOUX (objects, relationships, attributes, one representation per object). Prior discussion: `research/product-unification.md`, `research/product-map-ooux-review.md`.
- Skills to consult: `grilling` for decisions, `research` for research tickets, `codebase-design` for module shape, `domain-modeling` to record ADRs in `docs/adr/`, `prototype` for a throwaway answer to a design question.
- Stacks: concept framework-agnostic; reference implementation in React (worksiteos, TanStack Query); Angular checked on paper for transposition.
- Scope: front end only, with explicit requirements on the API. Quality bar for publishing: quality scenarios as automated tests, architecture rules enforced by lint, trial migration of worksiteos without regression.
- The public version must not depend on the author's personal workflow; personal bindings live in the author's own rules.
- Research tickets run in subagents on the Sonnet model.
- Conversation in French; code, file names and skill files in English.
- `product-map` v1 stays until replaced; the new skill takes its name. `interaction-details` stays separate.

## Decisions so far

- [Baseline of worksiteos](tickets/05-worksiteos-baseline.md): already split by object for data; references are plain text (11 vs 2 links), client is a ghost object, 2 inverse relations missing. Good pilot.
- [Prior art: Feature-Sliced Design](tickets/01-prior-art-feature-sliced-design.md): adopt downward imports, public API and segments; FSD treats entity relations as a smell, so references need our own `objects/<x>/ref` entry and registry.
- [Prior art: object-model UIs and reference components](tickets/02-prior-art-object-model-and-references.md): one reference component with a real URL, representation declared by the target, explicit access states, keyboard preview, batched resolution per type; eight guarantees proposed.

## Not yet specified

- Migration plan for an existing app, object by object, with redirects of old routes.
- Transposition of the rules to Angular.
- Junction with `interaction-details` (peek, return to origin, prefetch inside the link component).
- Split between the public skill and the personal layer.
- Exact API contract the architecture expects (inverse relations, batched related objects, per-object permissions).
- Which design question, if any, needs a throwaway prototype before the spec.

## Out of scope

- React Native: a different navigation model; revisit after the web version.
- Backend implementation: the architecture only states what it needs from the API.
- Reference implementation, trial migration and skill writing: built after the map, through `/to-spec` and `/to-tickets`.
