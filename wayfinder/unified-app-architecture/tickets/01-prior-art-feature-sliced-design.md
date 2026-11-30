# Prior art: Feature-Sliced Design

Type: research
Status: resolved
Blocked by: —

## Question

What does Feature-Sliced Design specify for its `entities` layer (segments, public API, cross-imports between entities with `@x`), how do `features` and `widgets` compose entities, which tooling enforces it (Steiger, ESLint plugins), how mature and maintained is it, and what should our architecture adopt, adapt or reject from it?

## Answer

Full report: [`research/prior-art-feature-sliced-design.md`](../../../research/prior-art-feature-sliced-design.md).

- FSD v2.1 brings a strictly downward import rule, a public API per slice (`index` with named exports), and the segments `ui`, `api`, `model`, `lib`, `config`. Worth adopting as is, with composition from upper layers (render props, slots) and a query factory per entity.
- It diverges from our idea on the core point: the `entities` layer is optional, CRUD and cache keys default to `shared/api`, v2.1 favours pages first and discourages widgets, and any relation between entities is called a code smell, with `@x` as a last resort. No guidance exists on link or preview components, or on permissions.
- Steiger (0.10.0, still beta) would fight our design through `insignificant-slice` and `no-cross-imports`. The official ESLint config is stale since April 2024. No official Angular guide.
- Proposal to carry into the decision tickets: an `objects/` layer that every project has, features forbidden to import `shared/api`, one `objects/<x>/ref` entry per object (link, peek, type, route) that imports no other object, so references cannot create cycles. The registry contract lives in `shared/object-registry`, each object registers its descriptor from `ref`, and `app` assembles the registry. Enforcement through eslint-plugin-boundaries rather than Steiger, to be confirmed by the tooling research.
