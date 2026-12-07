# Unified app architecture

## Destination

Every architecture decision needed to write a spec is taken: a front-end architecture and its rules that make an app built module by module feel like one product (shared objects, linkage rules, structural and incremental tracks). The map then hands off to `/to-spec`, then `/to-tickets` (reference implementation, lint rules, quality-scenario tests, trial migration of worksiteos, skill writing).

## Notes

- Research is concept-first: established models, patterns and literature are the sources; products only illustrate a concept.
- Domain: front-end architecture for web apps. Conceptual base: OOUX (objects, relationships, attributes, one representation per object). Prior discussion: `research/product-unification.md`, `research/product-map-ooux-review.md`.
- Skills to consult: `grilling` for decisions, `research` for research tickets, `codebase-design` for module shape, `domain-modeling` to record ADRs in `docs/adr/`, `prototype` for a throwaway answer to a design question.
- Stacks: concept framework-agnostic; reference implementation in React with TanStack Query; Angular checked on paper for transposition.
- worksiteos is a test case, never a reference. Every decision must be justified without it, for any app and any framework.
- The spec separates each principle, valid everywhere, from its React implementation.
- Scope: front end only, with explicit requirements on the API. Quality bar for publishing: quality scenarios as automated tests, architecture rules enforced by lint, trial migration of worksiteos without regression.
- The public version must not depend on the author's personal workflow; personal bindings live in the author's own rules.
- Research tickets run in subagents on the Sonnet model.
- Conversation in French; code, file names and skill files in English.
- `product-map` v1 stays until replaced; the new skill takes its name. `interaction-details` stays separate.

## Decisions so far

- [Baseline of worksiteos](tickets/05-worksiteos-baseline.md): already split by object for data; references are plain text (11 vs 2 links), client is a ghost object, 2 inverse relations missing. Good pilot.
- [Prior art: Feature-Sliced Design](tickets/01-prior-art-feature-sliced-design.md): adopt downward imports, public API and segments; FSD treats entity relations as a smell, so references need our own `objects/<x>/ref` entry and registry.
- [Prior art: object-model UIs and reference components](tickets/02-prior-art-object-model-and-references.md): one reference component with a real URL, representation declared by the target, explicit access states, keyboard preview, batched resolution per type; eight guarantees proposed.
- [Conceptual foundations of connected interfaces](tickets/13-conceptual-foundations.md): identity and addressability are the best-supported concepts; inverse relations checkable via OData partners with a one-way marker; reference states from HTTP; registry as Dexter storage plus resolver; object-first itself is weakly evidenced.
- [Data consistency across views: concepts and prior art](tickets/03-prior-art-data-consistency.md): five guarantees, three client-side and two on the API; TanStack Query needs a key discipline, TanStack DB collections can serve as identity map; three levels for the generic case.
- [Tooling that enforces architecture boundaries](tickets/04-prior-art-boundary-tooling.md): rules must fail in CI to resist erosion; eslint-plugin-boundaries recommended (tested), dependency-cruiser as second check; registry completeness is a type plus a unit test, not a lint rule.
- [Quality scenarios](tickets/06-quality-scenarios.md): eleven Given/When/Then scenarios with a numeric measure, run as tests parameterized by the registry; only half of information scent stays manual; zero violations on the structural track, a ratchet on the incremental track.
- [Where the object model lives](tickets/07-where-the-object-model-lives.md): document authoritative before code, then a distributed, data-only registry with the document section generated from it; minimal descriptor, `detailView: none` needs a reason; a relation is declared once by the key holder, which also supplies the inverse section; glossary holds meaning, registry structure.
- [Folder and layer convention](tickets/08-folder-and-layer-convention.md): own convention on FSD's mechanics, five layers with `objects/` mandatory; seven import rules; contract in `shared/object-registry`, descriptor in `objects/<x>/ref/index.ts`, assembly and related-sections table in `app/`; detail views are pages; eslint-plugin-boundaries alone, disabling its rules forbidden.
- [Object module interface](tickets/09-object-module-interface.md): only `ref` is mandatory, link and preview are generic; batched `resolve(ids)` wired by `app/`; traits for polymorphic relations, a data-carrying many-to-many link becomes an object; uniform section props, seven reference states, three API requirements.
- [Linkage rules](tickets/10-linkage-rules.md): six checkable rules; plain-text mentions allowed in four cases; inverse required unless `no-view`, `audit` or `catch-all`; writes only through `objects/<x>/write`; creation in context mandatory and returns to the origin; open mode set by the target type.
- [Data consistency strategy](tickets/11-data-consistency-strategy.md): a contract rather than a cache technology; references hold ids and read one summary per object; writes announce changed types, readers declare dependencies; confirmed by the server by default; other tabs notified, other users within a bounded delay.
- [Incremental track scope](tickets/12-incremental-track-scope.md): for a team that edits only its screens; a test-only inventory replaces the registry; rules checked by visible effects; a list of known violations that may only shrink, exceptions aside; a report of fixes and requests, without a refactor.
- [Registry types and batcher prototype](tickets/16-registry-types-and-batcher-prototype.md): naming `ObjectType` in descriptors is a type cycle, so targets are strings checked in `app/registry.ts`; batcher and invalidation work, with fixes for three stale-value cases and a 2 s cap on the wait for reloads.
- [API contract](tickets/15-api-contract.md): eight requirements stated as results, whatever the API technology; five mandatory, three optional; gaps listed in `app/api-gaps.ts`, where a mandatory gap makes the app "conforms, except..." rather than blocking it.

## Not yet specified

Nothing at present.

## Out of scope

- React Native: a different navigation model; revisit after the web version.
- Backend implementation: the architecture only states what it needs from the API.
- Reference implementation, trial migration and skill writing: built after the map, through `/to-spec` and `/to-tickets`.
