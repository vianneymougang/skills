# Prior art: Feature-Sliced Design

Research ticket: `wayfinder/unified-app-architecture/tickets/01-prior-art-feature-sliced-design.md`.
Date of research: 2026-11-30.

## Question

What does Feature-Sliced Design (FSD) specify for its `entities` layer, how do `features` and `widgets` compose entities, which tooling enforces it, how mature is it, and what should our object-module architecture adopt, adapt or reject from it?

## How to read this file

Sections 1 to 4 hold sourced facts. Each claim carries its URL. Section 5 holds my inference and recommendation, marked as such. Where I looked and found nothing, I say so.

Sources were read from the official site `fsd.how` and from the MDX sources in `github.com/feature-sliced/documentation` (branch `main`), which build that site. The repository's homepage field points to `https://fsd.how` (GitHub API, `repos/feature-sliced/documentation`). The older domain `feature-sliced.design` still serves the docs, but a fetch on 2026-11-30 returned a footer full of unrelated betting links, so I cite `fsd.how` throughout. Steiger's own rule docs also link to `fsd.how` (https://github.com/feature-sliced/steiger/tree/master/packages/steiger-plugin-fsd/src/forbidden-imports).

## 1. What FSD specifies

### Layers and the import rule

- Seven layers, from most to least responsibility: App, Processes (deprecated), Pages, Widgets, Features, Entities, Shared. Projects use only the layers they need; most have at least Shared, Pages and App. Adding new layers is "not recommended" because their semantics are standardized. https://fsd.how/docs/reference/layers
- Import rule: "A module (file) in a slice can only import other slices when they are located on layers strictly below." App and Shared have no slices, only segments, and their segments import each other freely. https://fsd.how/docs/reference/layers#import-rule-on-layers
- Processes is deprecated; its contents go to `features` and `app`. https://fsd.how/docs/reference/layers

### Slices and segments

- Slices group code by business meaning; their names are not standardized. An ideal slice has zero coupling with other slices on its layer and high cohesion. https://fsd.how/docs/reference/slices-segments
- Standard segments: `ui`, `api` (request functions, data types, mappers), `model` (schemas, interfaces, stores, business logic), `lib`, `config`. Custom segments are allowed and should be named by purpose, so `components`, `hooks` and `types` are called bad names. https://fsd.how/docs/reference/slices-segments
- Slice groups: related slices may sit in a common folder, but with "no code sharing" in that folder. https://fsd.how/docs/reference/slices-segments

### Public API

- Rule: "Every slice (and segment on layers that don't have slices) must contain a public API definition", and outside modules reference only that API. https://fsd.how/docs/reference/slices-segments
- Usually an `index` file with named re-exports. Wildcard re-exports (`export *`) are called bad practice. https://fsd.how/docs/reference/public-api
- The docs list known costs of barrel files: circular imports, broken tree-shaking in `shared/ui` and `shared/lib` (fix: one index per component), slower dev servers on large projects (citing TkDodo), and "no real protection" against deep imports, which they hand to Steiger. Inside a slice, use relative imports; across slices, absolute imports. https://fsd.how/docs/reference/public-api

### Entities

- Entity slices "represent concepts from the real world", for example User, Post, Group. A slice may hold `model`, `api` and `ui`. https://fsd.how/docs/reference/layers#entities
- On entity UI: "The visual representation doesn't have to produce a complete UI block [...] it is primarily meant to reuse the same appearance across several pages in the app, and different business logic may be attached to it through props or slots." https://fsd.how/docs/reference/layers#entities
- The entities layer is optional. "Excessive Entities" says it is "completely fine for the application to have no `entities` layer", recommends deferred decomposition in v2.1, says not to create an entity for every piece of business logic, recommends putting CRUD in `shared/api` rather than in entities, and recommends keeping auth data in `shared` rather than a `user` entity. https://fsd.how/docs/guides/issues/excessive-entities
- "Handling API Requests" warns against placing API calls and response types in `entities` "prematurely", because backend responses may differ from what the front end needs. https://fsd.how/docs/guides/examples/api-requests

### Relations between entities and the `@x` notation

- Interaction logic between entities "is preferably kept in higher layers, like Features or Pages." https://fsd.how/docs/reference/layers#entities
- When one entity's data contains another, FSD recommends an explicit cross-reference API: entity A exposes `entities/A/@x/B` for B alone, read "A crossed with B". Example: `entities/artist/model/artist.ts` imports `type { Song }` from `entities/song/@x/artist`. https://fsd.how/docs/reference/public-api#public-api-for-cross-imports
- Use `@x` "only ... on the Entities layer" and keep it to a minimum. https://fsd.how/docs/reference/public-api#public-api-for-cross-imports
- The cross-imports guide calls every same-layer import a code smell and `@x` "a last resort", "a necessary compromise, not a recommended approach". It suggests first checking whether entities were split too finely and should merge. https://fsd.how/docs/guides/issues/cross-imports
- Nested DTOs (a song response carrying full artist objects) are the case where FSD says entities cannot avoid knowing each other, and it prefers explicit `@x` imports over indirect mechanisms. https://fsd.how/docs/guides/examples/types#data-transfer-objects-and-mappers
- The same guide notes that keeping requests and types in `shared/api` lets intertwined types (Song references Artist) import each other freely, which it calls "a benefit of storing your requests in Shared". https://fsd.how/docs/guides/examples/types#business-entities-and-their-cross-references

### Entities displayed inside each other

- FAQ, "Can I embed pages/features/entities into each other?": possible, "but the composition must happen in a higher layer", with components passed "through props or children". https://fsd.how/docs/get-started/faq
- The cross-imports guide shows the pattern: `features/commentList` takes a `renderUserAvatar` render prop, and `pages/PostPage` injects `<UserAvatar />`. Vue uses named slots. https://fsd.how/docs/guides/issues/cross-imports
- I found no FSD page that addresses an entity's UI showing a link or chip of another entity. The documented answers are inversion of control from a higher layer, or `@x`, which the examples only apply to types and model code.

## 2. Composition, routes, data

### Features and widgets

- Features are "the main interactions in your app, things that your users care to do", and "not everything needs to be a feature". A good signal is reuse on several pages. A feature may hold `ui`, `api`, `model`, `config`. https://fsd.how/docs/reference/layers#features
- Features must not import other features. https://fsd.how/docs/get-started/faq. The guide lists four strategies when they must interact: merge slices, push shared domain logic down to `entities`, compose from `pages`/`app` with render props, slots or dependency injection, or as a last option import only another feature's public API. https://fsd.how/docs/guides/issues/cross-imports
- The current docs discourage the Widgets layer ("This guide discourages using the Widgets layer"), because widgets and features overlap once UI blocks carry data fetching and state. Screen-specific compositions stay in `pages`, reused actions with their UI go to `features`, business-free UI to `shared`, app-wide layouts to `app`. https://fsd.how/docs/reference/layers#widget
- v2.1 changed the mental model to "pages first", "and possibly even stopping there". v2.0 had recommended decomposing the UI into entities and features first. v2.1 has no breaking changes and also standardized `@x`. https://fsd.how/docs/guides/migration/from-v2-0

### Routes and navigation

- `shared/routes` holds "route constants or patterns for matching routes". `app/routes` holds the router configuration. https://fsd.how/docs/reference/layers#shared and https://fsd.how/docs/reference/layers#app
- Pages hold page UI, loading states, error boundaries and page-level data requests. https://fsd.how/docs/reference/layers#pages
- Layouts: screen-specific in the page, business-free reusable ones in `shared/ui`, app-wide or route-structure ones in `app`. https://fsd.how/docs/get-started/faq
- I found no FSD guidance on building a link to an entity, on object-level navigation, or on peek or preview patterns.

### Data access and cache

- Default home for requests is `shared/api` (client plus `endpoints/`), with slice-specific requests in that slice's `api` segment. Generated OpenAPI clients go in `shared/api`, for example `shared/api/openapi`. https://fsd.how/docs/guides/examples/api-requests
- With TanStack Query or Pinia Colada, put shared types, cache keys and common query options in `shared`. https://fsd.how/docs/guides/examples/api-requests#server-state-libraries
- The React Query guide offers two places for keys. In `shared/api` with one query factory per controller, or "If the project already has a division into entities, and each request corresponds to a single entity", in `entities/<name>/api/<name>.query.ts`, with `@x` for related entities such as Country listing Cities. It recommends a query factory built on `queryOptions`, mutations kept apart from queries, and mutation keys stored next to the factory. Its worked examples import from `@/shared/api/post`. https://fsd.how/docs/guides/tech/with-react-query

### Permissions

- I found no FSD reference page or guide on per-object permissions. The auth guide covers tokens and sessions, and "Excessive Entities" puts auth data in `shared/auth` or `shared/api`. https://fsd.how/docs/guides/issues/excessive-entities

## 3. Tooling

Counts below come from the GitHub API and the npm registry and downloads API on 2026-11-30.

| Tool | Status | Latest version | Activity | Stars | Weekly npm downloads |
|---|---|---|---|---|---|
| Steiger (`steiger` + `@feature-sliced/steiger-plugin`), official | README: "The project is in beta and in active development. Some APIs may change." | steiger 0.10.0 (2026-11-09), plugin 0.8.2 (2026-11-01) | last push 2026-11-26, 35 open issues | ~460 | ~234k / ~270k |
| `@feature-sliced/eslint-config`, official | README: "WIP: At the moment at beta-testing" | 0.1.1 (2024-04-30) | last push 2024-10-17 | ~165 | ~18k |
| `@conarti/eslint-plugin-feature-sliced`, community | listed in the awesome list | 2.0.1 (2026-09-18) | last push 2026-09-19 | ~55 | ~20k |
| `eslint-plugin-fsd-lint`, community | | 1.2.1 (2026-04-29) | last push 2026-04-29 | ~66 | not checked |
| `eslint-plugin-boundaries`, generic, used by the official eslint-config | | 7.4.5 | last push 2026-11-30 | ~1,030 | ~3.1M |

Sources: https://github.com/feature-sliced/steiger, https://www.npmjs.com/package/steiger, https://github.com/feature-sliced/eslint-config, https://www.npmjs.com/package/@feature-sliced/eslint-config, https://github.com/conarti/eslint-plugin-feature-sliced, https://github.com/effozen/eslint-plugin-fsd-lint, https://github.com/javierbrea/eslint-plugin-boundaries, and the awesome list https://github.com/feature-sliced/awesome.

What Steiger checks, from its rule folder (https://github.com/feature-sliced/steiger/tree/master/packages/steiger-plugin-fsd/src):

- `forbidden-imports`, split into `no-higher-level-imports` and `no-cross-imports`. `no-cross-imports` exempts imports that go through an `@x` public API (`isCrossImportPublicApi` in its source).
- `no-public-api-sidestep`, `no-wildcard-exports`, `public-api`, `no-layer-public-api`, `no-segmentless-slices`, `no-segments-on-sliced-layers`, `segments-by-purpose`, `no-reserved-folder-names`, `typo-in-layer-name`, `no-processes`, `no-ui-in-app`, `shared-lib-grouping`, `ambiguous-slice-names`, `inconsistent-naming`, `repetitive-naming`, `import-locality`.
- `insignificant-slice` flags slices with zero references, and slices with one reference as candidates to merge upward. Pages are exempt. https://github.com/feature-sliced/steiger/tree/master/packages/steiger-plugin-fsd/src/insignificant-slice
- `excessive-slicing` flags more than 20 ungrouped slices on a layer, a threshold the README calls arbitrary. https://github.com/feature-sliced/steiger/tree/master/packages/steiger-plugin-fsd/src/excessive-slicing
- Editor extensions exist for VS Code, Open VSX and JetBrains. https://github.com/feature-sliced/steiger

Framework support:

- FSD states "There are no restrictions on what programming language, UI framework, or state manager you use." https://fsd.how/docs/get-started/overview
- Official tech guides exist for Astro, Electron, Next.js, Nuxt, React Query and SvelteKit. There is no Angular guide. https://github.com/feature-sliced/documentation/tree/main/src/content/docs/docs/guides/tech
- A code search of the docs repository finds "Angular" only in background pages (motivation, alternatives, architecture), not in any how-to. https://github.com/feature-sliced/documentation
- The awesome list has templates for React and Flutter and none for Angular. https://github.com/feature-sliced/awesome
- Angular use is documented by third parties only, for example a codecentric article with an Angular e-commerce sample. https://www.codecentric.de/en/knowledge-hub/blog/feature-sliced-design-and-good-frontend-architecture

## 4. Maturity, adoption, criticism

- Current methodology version: v2.1, with no breaking changes from v2.0. https://fsd.how/docs/guides/migration/from-v2-0
- `feature-sliced/documentation`: ~2,400 stars, last push 2026-11-29, 66 open issues. Recent commits are mostly translations (Vietnamese, Turkish). https://github.com/feature-sliced/documentation/commits/main
- Community channels: Telegram, Discord, GitHub Discussions. https://fsd.how/docs/get-started/faq. Several cross-import guide references point to Telegram threads, so part of the reasoning lives outside the docs. https://fsd.how/docs/guides/issues/cross-imports

Criticism, starting with what the maintainers say:

- Over-structuring. v2.1 reversed v2.0's entity-and-feature-first decomposition toward pages first, and Steiger ships rules to merge slices used once. https://fsd.how/docs/guides/migration/from-v2-0. "Excessive Entities" says excessive entities cause ambiguity, coupling and "constant import dilemmas". https://fsd.how/docs/guides/issues/excessive-entities
- Cross-imports. The docs treat them as a code smell and spend a full guide on workarounds. `@x` is a "last resort". https://fsd.how/docs/guides/issues/cross-imports
- Widgets. The docs discourage them because their boundary with features is unclear. https://fsd.how/docs/reference/layers#widget
- Barrel files. The docs list circular imports, tree-shaking and dev-server cost. https://fsd.how/docs/reference/public-api

Third-party criticism, practitioner opinion only:

- A 2024 review reports a steep learning curve (naming slices, `lib` vs `model`), lost productivity, and barrel-file trouble with Next.js server and client components. https://dev.to/algoorgoal/feature-sliced-design-review-22k0
- Russian-language posts on Habr describe teams mixing FSD with ad hoc placement and losing track of where code lives. https://habr.com/en/companies/T1Holding/articles/890652/comments

I did not find adoption figures beyond stars and downloads. Steiger's ~234k weekly downloads are the best adoption signal I have.

## 5. Recommendation (inference)

Everything in this section is my reading, not FSD's position.

### The core mismatch

FSD and our architecture want different things from the same folder.

FSD organizes code so a newcomer can find it, and it optimizes for cheap refactoring. That is why v2.1 makes entities optional, pushes CRUD and cache keys to `shared/api`, keeps entity UI to "the same appearance" and treats links between entities as a smell.

We want one representation per object across the whole app. That needs the object module to be mandatory, to own the object's data access and cache key, and to expose reference components that every other module must use. FSD's defaults work against each of these. Calling our layer `entities` would invite readers and Steiger to apply advice that undoes the design, such as "consider having no entities layer" or "put CRUD in shared/api".

So I recommend borrowing FSD's mechanics, not its layer semantics.

### Adopt as is

1. **One-way layer import rule.** Lower layers never import upper ones. It is simple, well understood and easy to lint.
2. **Public API per slice through a named-export index, no `export *`.** Our `objects/client/index.ts` exposing `ClientLink`, `ClientCard`, `ClientRow`, `ClientPicker`, `ClientPeek` and the hooks is exactly an FSD public API.
3. **Segment names `ui`, `api`, `model`, `lib`, `config`** inside each object and feature, named by purpose. They cost nothing and are familiar to FSD users.
4. **Composition by inversion of control in upper layers.** Render props, slots and DI for feature-to-feature interaction. It fits "features assemble objects".
5. **Generated API client in `shared/api`.** A neutral transport layer, matching FSD's advice for OpenAPI generators.
6. **Query factory on `queryOptions`, mutations apart from queries.** As in the React Query guide, but placed in the object module. See below.
7. **Router assembled in `app`.** It is the only place that sees every route.

### Adapt

1. **Rename the layer to `objects/` and make it mandatory.** Our object layer carries duties FSD entities do not: data ownership, reference components, routes, permissions. A distinct name prevents FSD's "optional, defer it" advice from being applied to it.
2. **Data ownership: choose FSD's "in entities" option and forbid the "in shared" option for object data.** FSD offers both. We pick one: the object module is the only owner of its query keys and request functions. Features may not import `shared/api` for object endpoints. FSD has no rule like this, since every layer may import `shared`. It needs a custom lint rule, for example `no-restricted-imports` or `eslint-plugin-boundaries` element rules, allowing `shared/api` imports only from `objects/*`.
3. **Replace `@x` with a single "reference entrypoint" per object.** FSD's `@x` is declared per consumer pair (`song/@x/artist`) and used mostly for types. Our need is different. `ClientCard` shows a `ProjectLink`, `ProjectCard` shows a `ClientLink`, and that is the normal case, not a smell. I propose that each object exposes `objects/<name>/ref` (Link, Peek, Chip, the type, the route builder), and that object modules may import other objects only through `ref`. The cycle risk FSD warns about is handled by one more rule: a `ref` entrypoint must not import any other object. Reference components then stay leaves of the graph, and Client↔Project mutual display cannot form an import cycle. This keeps `@x`'s intent, an explicit and narrow surface for cross-entity references, and generalizes it from per-pair to per-object.
4. **Routes live in the object, the router in `app`.** FSD puts route constants in `shared/routes`. We need `ClientLink` to build its own URL, so the path pattern and builder belong in `objects/client/ref`. `app/routes` imports the page components and the patterns to assemble the router. This also gives the migration ticket one place per object to declare redirects from old routes.
5. **Permissions as part of the object's public API.** FSD is silent here. Each object exposes `useClientPermissions(id)` or a `can(action, client)` helper next to its data, so that `ClientLink` can render as plain text when the user cannot open the target.

### The object registry in FSD terms

The activity feed and search must render a reference to any object type from a `{type, id}` pair. In FSD terms, a lower layer cannot know every entity, and features cannot import entities they do not name. The FSD-consistent answer is inversion of control from `app`, because App is the layer that "combines all business domains" (https://fsd.how/docs/reference/layers):

- `shared/object-registry` defines the contract only: an `ObjectKind` interface (label, icon, `Link`, `Peek`, route builder, query options for a summary) and a lookup function. No object imports.
- Each `objects/<name>/ref` exports its `ObjectKind` descriptor.
- `app/` registers all descriptors at startup, or builds a typed map from them.
- Polymorphic consumers (activity feed, global search, mentions) use a generic `<ObjectRef type id />` from `shared/object-registry` and never import a specific object.

This respects FSD's import rule to the letter: shared imports nothing above it, objects import shared, app imports everything. It also makes "every object type is registered" a checkable property, which can become a quality-scenario test: iterate over the registry and assert each kind renders a Link and a Peek.

### Reject

1. **Steiger as the main enforcer.** It is beta (0.x), its rules are bound to FSD layer names, and two of its rules fight our design. `insignificant-slice` would flag an object used by one feature, and `no-cross-imports` only exempts `@x` paths, not a `ref` entrypoint. I would use `eslint-plugin-boundaries`, which is generic, maintained, ~3.1M weekly downloads and already the engine under the official FSD ESLint config, plus a few custom rules. ESLint also runs on Angular TypeScript through angular-eslint, which keeps the Angular transposition on one toolchain. I have not tested this on an Angular project.
2. **The official `@feature-sliced/eslint-config`.** Beta, last published April 2024.
3. **"Pages first, maybe stop there" as the default decomposition.** It is sound for code navigation, but it produces one representation of Client per page, which is the silo problem we are trying to remove. Our counterweight is to keep object modules thin: reference components, data access, routes, permissions. Business flows stay in features. FSD's warning that low layers are costly to change still applies, so the object public API should be small and stable.
4. **The Widgets layer.** FSD itself discourages it. "Features assemble objects, pages assemble features" needs no extra layer.
5. **`@x` per consumer pair.** Replaced by the per-object `ref` entrypoint above.

### Open points for later tickets

- Whether `ref` should also export a summary query, so that `ClientPeek` fetches its own data. That touches the API contract ticket (batched related objects) and the `interaction-details` junction (prefetch on hover).
- Whether to stay "FSD-compatible" in naming, with `entities` instead of `objects`, to attract FSD users. My recommendation is no, for the reasons above, but it is a positioning choice for the public skill.
- Angular: FSD gives nothing to transpose. Our rules will have to be expressed on standalone components and `inject()`-based services ourselves.
