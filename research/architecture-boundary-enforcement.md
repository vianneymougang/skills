# Prior art: enforcing architecture boundaries over time

Research ticket: `wayfinder/unified-app-architecture/tickets/04-prior-art-boundary-tooling.md`.
Date of research: 2026-11-30.

## Question

Which concepts make an architecture rule hold over time instead of by memory (architectural fitness functions, dependency rules, public module interfaces, the erosion literature)? Which tools implement them for React and Angular codebases, how mature are they, and can they express the four rules of our architecture?

1. A feature imports an object only through its public entry (`objects/<x>/index` or `objects/<x>/ref`).
2. Only object modules call the API (`shared/api`).
3. The `ref` entry of an object imports no other object.
4. A completeness check: every object type is registered in the registry.

## How to read this file

Section 1 holds concepts, section 2 maps them to our four rules, section 3 evaluates tools, section 4 gives the recommendation and two example configurations. Each factual claim carries a URL or a reference. My own reasoning is marked "**Inference**". Claims I checked by running code are marked "**Verified in sandbox**" and the setup is described in section 3.1. Where I looked and could not read a source, I say so.

Steiger and the FSD ESLint configs were already evaluated in `research/prior-art-feature-sliced-design.md` (section 4). I only restate its conclusion in one line and do not redo it.

No page I read contained text addressed to AI agents. The Sheriff repository lists an `agents.md` at its root (GitHub tree API, https://github.com/sheriff-arch/sheriff). I did not open it.

Sources that failed: the O'Reilly pages of the book returned HTTP 403 to the fetch tool, so the book's definition of a fitness function comes from InfoQ and Thoughtworks pages that cite it. The DCL paper (Terra and Valente) was not readable (PDF without extractable text), so I cite it nowhere below.

## 1. Concepts

### 1.1 Architectural fitness functions

- The book is *Building Evolutionary Architectures* by Neal Ford, Rebecca Parsons, Patrick Kua and, in the second edition, Pramod Sadalage. https://www.infoq.com/articles/fitness-functions-architecture/
- Definition as relayed by InfoQ: any mechanism that gives an objective assessment of whether an architectural characteristic still holds. The article insists that the measure is objective, not an opinion. https://www.infoq.com/articles/fitness-functions-architecture/
- Thoughtworks Radar (Trial, published 2017-11-30, last updated 2018-05-15, no longer on the current Radar) cites the book for the definition, says a fitness function can reuse unit tests, metrics and monitors, and says the point is to communicate, validate and preserve characteristics automatically and continuously. https://www.thoughtworks.com/radar/techniques/architectural-fitness-function
- The InfoQ article gives dependency examples written with ArchUnit: a rule that back-end code must not depend on front-end code, a `slices()` rule for cycle-free vertical domains, and a rule that code in `..api..` must not depend on `..impl..`. https://www.infoq.com/articles/fitness-functions-architecture/
- The Thoughtworks article "fitness function-driven development" describes running these checks in delivery pipelines as automated gatekeepers, in the manner of test-first development. It has no dependency or layering example. https://www.thoughtworks.com/en-de/insights/articles/fitness-function-driven-development
- I could not read the book's chapter that lists the categories (atomic or holistic, triggered or continual, and so on), so I do not classify with them as authority.
- ArchUnitTS itself says its features "can very well be used as architectural fitness functions". https://github.com/LukasNiessen/ArchUnitTS (README, section "Architecture Fitness Functions")

### 1.2 Dependency rules and boundaries

- Clean Architecture: source code dependencies can only point inward. An inner circle must not name anything declared in an outer one. When control flow must cross a boundary the other way, the inner circle defines an interface and the outer circle implements it. Data crossing a boundary should be simple structures, not entities or database rows. https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html
- Hexagonal architecture (Cockburn, 2005-09-04, HaT Technical Report 2005.02): a port is "a purposeful conversation" at the edge of the application, and technology-specific adapters plug into it. https://alistair.cockburn.us/hexagonal-architecture/
- FSD states the same shape as a layer rule: a slice may import other slices only from layers strictly below. https://fsd.how/docs/reference/layers#import-rule-on-layers
- **Inference.** Our rules 2 and 3 are dependency rules on the Clean Architecture model. `shared/api` is the outer adapter, object modules are the only ring allowed to talk to it, and `ref` is a leaf that depends on nothing at its own level.

### 1.3 Public module interface

- Parnas (1972) is credited with first publishing information hiding: modules are cut around a design decision that is hidden from the others. Communications of the ACM 15(12), pp. 1053 to 1058, DOI 10.1145/361598.361623. Secondary summaries: https://cs.uwaterloo.ca/~dberry/parnas.html
- FSD makes it a rule that every slice has a public API and that outsiders import only that API. https://fsd.how/docs/reference/slices-segments
- FSD's docs list the costs of barrel files (circular imports, lost tree-shaking in some layers, slower dev servers) and say a barrel gives "no real protection" against deep imports, which they delegate to Steiger. https://fsd.how/docs/reference/public-api
- Sheriff's docs recommend barrel-less modules because barrels hurt tree-shaking, and define encapsulation by an `internal` folder instead. https://github.com/sheriff-arch/sheriff/blob/main/docs/docs/module_boundaries.md
- **Inference.** The concept (a small stable entry per module) is separable from the mechanism (an `index.ts` barrel). A tool that checks the path of the imported file, as eslint-plugin-boundaries and dependency-cruiser do, supports both.

### 1.4 Erosion over time

- Architecture erosion was named by Perry and Wolf in 1992 (ACM SIGSOFT Software Engineering Notes 17(4), pp. 40 to 52). A summary distinguishes erosion (violations of the architecture) from drift (insensitivity to it). I could not read the original. https://www.cerias.purdue.edu/apps/reports_and_papers/view/1334 and the secondary summary at https://arxiv.org/pdf/2112.10934
- Erosion is commonly defined as the divergence between the intended and the implemented architecture. Search summary of the mapping study's sources: https://ar5iv.arxiv.org/html/2103.11392
- de Silva and Balasubramaniam, "Controlling software architecture erosion: A survey", Journal of Systems and Software 85(1), 2012, pp. 132 to 151. It sorts techniques into those that minimize, prevent and repair erosion, and argues that no single strategy is enough and that strategies should be combined. https://research-portal.st-andrews.ac.uk/en/publications/controlling-software-architecture-erosion-a-survey/
- Li, Liang, Soliman, Avgeriou, "Understanding software architecture erosion: a systematic mapping study" (73 studies, Journal of Software: Evolution and Process, 2022). Both technical and non-technical factors cause erosion, and the authors argue non-technical causes deserve as much attention. https://arxiv.org/abs/2112.10934
- Li et al., "Understanding architecture erosion: the practitioners' perceptive" (ICPC 2021, 10 survey respondents and 4 interviews on top of mined discussions). Developers report that no dedicated detection tools are widely used and that they spot erosion through symptoms. A very small sample. https://arxiv.org/abs/2103.11392
- Murphy, Notkin, Sullivan, "Software reflexion models: bridging the gap between design and implementation", IEEE TSE 27(4), 2001, pp. 364 to 380. The engineer writes a high-level model and a mapping to the source, and a tool computes where model and source agree and differ. It was applied to design conformance and to a million-line Excel reengineering. https://dblp.org/rec/journals/tse/MurphyNS01 and https://www.cs.ubc.ca/%7Emurphy/papers/rm/fse95.html
- Passos et al., "Static architecture-conformance checking: an illustrative overview", IEEE Software 27(5), 2010, pp. 82 to 89, compares dependency-structure matrices, source code query languages and reflexion models. https://homepages.dcc.ufmg.br/~mtov/pub/2010_ieeesw.pdf (I read the abstract only, via search summary.)
- **Inference.** Three lessons carry over. (a) A rule that lives only in a document erodes, so it must be a check that runs on every change, which is the fitness-function idea. (b) The check has two inputs, a declared model (element types, allowed edges) and the extracted import graph, which is the reflexion-model structure. All tools below follow it. (c) Since non-technical causes dominate, the check has to fail the build or the editor, not produce a report nobody reads. I did not find an empirical study measuring whether ESLint-level boundary rules reduce erosion. The evidence for it is conceptual.

## 2. What the concepts say about our four rules

| Rule | Concept | Kind of check |
|---|---|---|
| 1. Objects only through `index` or `ref` | Public module interface (Parnas, FSD public API) | Static, on the import graph, by path of the imported file |
| 2. Only object modules import `shared/api` | Dependency rule with a restricted adapter (Clean Architecture, ports) | Static, by element type of importer and target |
| 3. `ref` imports no other object | Dependency rule, leaf entry that prevents cycles (FSD report, section 5, "Adapt" item 3) | Static, from a file subset to an element type |
| 4. Every object type is registered | Completeness of a runtime registry | Not an import-graph property. A type-level check plus a unit test, optionally a static reachability backstop |

**Inference.** Rules 1 to 3 are the same kind of fitness function (static, automated, run on commit and in CI), so one tool can hold all three. Rule 4 depends on the content of a value (the registry object), not on who imports whom, so no import-graph tool can express it fully (section 3.6).

## 3. Tools

### 3.1 How I tested

I installed `eslint@9.39.5`, `eslint-plugin-boundaries@7.4.5`, `dependency-cruiser@18.9.0`, `@sheriff-arch/sheriff-core@0.21.1`, `typescript-eslint` and `eslint-import-resolver-typescript` with `--ignore-scripts` in a scratch directory outside the repo. The fixture is a 20-file TypeScript project with `objects/{client,project,task}`, `features/invoice`, `shared/{api,object-registry}` and `app/registry.ts`. It contains three valid imports and five deliberate violations (feature deep import into an object, feature import of `shared/api`, object importing another object's `index`, object importing another object's internals, `ref` importing another object's `ref`). Each tool had to flag exactly the violations and nothing else. The fixture and configs are not committed. The configs that passed are the ones printed in section 4.

Not tested: Nx, ArchUnitTS, `eslint-plugin-import`, `eslint-plugin-import-access`, and any Angular project. For these I rely on documentation and source reading, and I say so.

### 3.2 Maturity, measured 2026-11-30

Versions and dates come from the npm registry (`registry.npmjs.org/<pkg>`), weekly downloads from `api.npmjs.org/downloads/point/last-week/<pkg>`, stars and pushes from the GitHub API (`api.github.com/repos/<owner>/<repo>`).

| Tool | Latest | Last release | Stars | Weekly npm downloads | Last push | Notes |
|---|---|---|---|---|---|---|
| eslint-plugin-boundaries | 7.4.5 | 2026-11-25 | 1,026 | 3.10M | 2026-11-30 | Created 2020-06. v6.0.0 on 2026-03-15, v7.0.0 on 2026-07-05. 24 open issues |
| dependency-cruiser | 18.9.0 | 2026-11-22 | 7,486 | 9.40M | 2026-11-29 | Created 2016-11. 36 open issues |
| Nx (`@nx/eslint-plugin`) | 24.1.0 | 2026-11-27 | 29,497 (nrwl/nx) | 4.73M | 2026-11-30 | `@nx/conformance` 24.1.0, 109k weekly. 409 open issues across the monorepo |
| Sheriff (`@sheriff-arch/sheriff-core`) | 0.21.1 | 2026-11-21 | 333 | 2.6k under the new scope, 194k under the old `@softarc/sheriff-core` | 2026-11-22 | Pre-1.0. First published 2023-03. Renamed at 0.21.0, the old scope is deprecated with a rename notice |
| ArchUnitTS (`archunit`) | 2.5.5 | 2026-11-13 | 524 | 85k | 2026-11-17 | First 1.0.0 on 2025-05-24, 92 versions since |
| eslint-plugin-import | 2.32.0 | 2025-06-20 | not checked | 73.5M | not checked | Generic import rules |
| eslint-plugin-import-x | 4.18.1 | 2026-11-09 | not checked | 9.3M | not checked | Fork of the above |
| eslint-plugin-import-access | 3.1.1 | 2026-11-27 | 426 | 40k | 2026-11-27 | Directory-level `@package` visibility |
| Steiger | 0.10.0 | 2026-11-09 | ~460 | ~234k | 2026-11-26 | Beta, FSD-specific. See the FSD report, section 4 |

Sources: https://www.npmjs.com/package/eslint-plugin-boundaries, https://github.com/javierbrea/eslint-plugin-boundaries, https://www.npmjs.com/package/dependency-cruiser, https://github.com/sverweij/dependency-cruiser, https://www.npmjs.com/package/@nx/eslint-plugin, https://github.com/nrwl/nx, https://www.npmjs.com/package/@sheriff-arch/sheriff-core, https://github.com/sheriff-arch/sheriff, https://www.npmjs.com/package/archunit, https://github.com/LukasNiessen/ArchUnitTS, https://www.npmjs.com/package/eslint-plugin-import, https://www.npmjs.com/package/eslint-plugin-import-x, https://github.com/uhyo/eslint-plugin-import-access.

Download counts include CI installs and transitive use, so they signal reach, not the number of teams that enforce boundaries. **Inference.** The 194k weekly figure for the old Sheriff scope is likely residual traffic from the 2026-11-21 rename and from Angular projects pinned to old versions, not 194k active users of the new scope.

### 3.3 Frameworks supported

- eslint-plugin-boundaries works on JavaScript and TypeScript through ESLint. Since 5.0.0 it supports ESLint 9 and above (flat config). TypeScript path aliases need `eslint-import-resolver-typescript`. https://www.jsboundaries.dev/docs/installation/ and https://github.com/javierbrea/eslint-plugin-boundaries/blob/master/packages/website/docs/guides/typescript-support.md
- By default it analyses `import`, `export`, `require` and `dynamic-import` nodes, which covers `React.lazy(() => import(...))` and Angular `loadComponent: () => import(...)`. https://github.com/javierbrea/eslint-plugin-boundaries/blob/master/packages/website/docs/settings/settings.md
- dependency-cruiser handles JavaScript and TypeScript, including jsx and tsx out of the box and Vue and Svelte with extra setup. Dynamic imports in TypeScript need a `tsConfig` option. https://github.com/sverweij/dependency-cruiser/blob/main/doc/faq.md
- Nx's `enforce-module-boundaries` works on Nx projects (libraries and apps in the project graph), for any TypeScript import. The rule source has handling for secondary entry points of Angular libraries. https://github.com/nrwl/nx/blob/master/packages/eslint-plugin/src/rules/enforce-module-boundaries.ts and https://nx.dev/docs/features/enforce-module-boundaries
- Sheriff targets TypeScript. Its install page has an Angular flat-config and legacy-config example, and the repository has six Angular test projects and one Next.js test project. https://github.com/sheriff-arch/sheriff/blob/main/docs/docs/installation.md and https://github.com/sheriff-arch/sheriff/tree/main/test-projects
- ArchUnitTS runs inside Jest, Vitest or Jasmine, plus any other framework through a generic path, and has Nx project-graph support. https://github.com/LukasNiessen/ArchUnitTS
- **Inference.** Angular standalone components receive their dependencies through an `imports: []` array of identifiers that come from TypeScript imports, and routes use `import()`. So an import-graph tool sees Angular's component coupling. I did not run any tool on an Angular project, and templates that rely on NgModule re-exports or on `inject()` tokens provided at a distance are invisible to every tool here.

### 3.4 Rule-by-rule expressibility

Legend: **Yes** means expressible and verified in the sandbox. "Yes (docs)" means the docs show the mechanism but I did not run it. "Partial" and "No" are explained.

| Rule | eslint-plugin-boundaries | dependency-cruiser | Sheriff | Nx module boundaries | ArchUnitTS | ESLint core `no-restricted-imports` | eslint-plugin-import `no-restricted-paths` |
|---|---|---|---|---|---|---|---|
| 1. Public entry only (`index` or `ref/index`) | **Yes**, `fileInternalPath` | **Yes**, `pathNot` regex | **Yes**, barrel encapsulation, `ref` as a nested module | Partial, unit is a project and entry is a tsconfig path alias | Yes (docs), by folder patterns or a custom rule | Partial, matches the import string, not the resolved file | Partial, `except` globs, one zone per object |
| 2. Only objects import `shared/api` | **Yes**, element types | **Yes**, `from.pathNot` | **Yes**, tags | Yes (docs), at project level via tags | Yes (docs), `shouldNot().dependOnFiles()` | Yes, per-folder override with a pattern | Yes, zone `target` features, `from` `shared/api` |
| 3. `ref` imports no other object | **Yes**, `from.fileInternalPath: "ref/**"` | **Yes**, `$1` group matching | **Yes**, `ref` module tagged `type:ref` | Partial, needs `ref` as its own project | Yes (docs), not tested | Partial, per-object override | No, `target` and `from` take no captures, so one zone per object pair |
| 4. Registry completeness | No | Partial, `reachable: false` finds a `ref` that the registry never reaches | No | No | Partial, a custom rule runs arbitrary checks on file content | No | No |
| Editor feedback | Yes, ESLint | Not evaluated | Yes with the ESLint plugin, also CLI | Yes, ESLint | Test failure only | Yes | Yes |

Evidence per cell:

- eslint-plugin-boundaries. Policies are `from`, `to`, `allow`, `disallow` with `default`, last matching policy wins, and `disallow` is evaluated before `allow` inside one policy. https://www.jsboundaries.dev/docs/rules/dependencies/ (source: https://github.com/javierbrea/eslint-plugin-boundaries/blob/master/packages/website/docs/rules/dependencies.md). The `element.fileInternalPath` selector matches the path inside the element, for example `index.js`. https://github.com/javierbrea/eslint-plugin-boundaries/blob/master/packages/website/docs/selectors/element.md. Elements nest and can capture path fragments. https://github.com/javierbrea/eslint-plugin-boundaries/blob/master/packages/website/docs/classification/elements.md. Imports inside one element are skipped unless `checkInternals` is true, which is why rule 3 does not trip on a `ref` importing its own object. **Verified in sandbox**: 5 of 5 violations flagged, 3 of 3 valid imports passed.
- The dedicated `boundaries/entry-point` rule is deprecated since 7.x and slated for removal in a future major. The docs show its replacement with `boundaries/dependencies` and `fileInternalPath`, and note that the new form can also allow different entry points per importer. https://github.com/javierbrea/eslint-plugin-boundaries/blob/master/packages/website/docs/rules/entry-point.mdx. **Inference.** Build on `boundaries/dependencies` only. Older blog posts and the FSD ESLint config still use `entry-point` and `element-types`.
- dependency-cruiser. Rules are `forbidden` entries with `from` and `to` conditions on `path` and `pathNot` regular expressions, and "group matching" lets a capture in `from` be reused as `$1` in `to`. https://github.com/sverweij/dependency-cruiser/blob/main/doc/rules-reference.md (section "group matching"). `reachable: false` flags modules not reachable from the `from` modules, and `required` rules state dependencies a module must have. Same file, sections `reachable` and `required`. **Verified in sandbox**: 5 violations flagged including the unregistered `task` ref, nothing else.
- Sheriff. Modules are barrel modules (an `index.ts`) or barrel-less (an `internal` folder). Tags are assigned in `sheriff.config.ts`, `depRules` map a tag to the tags it may reach, placeholders such as `<name>` repeat a pattern, and `entryFile` is where Sheriff starts traversing imports. https://github.com/sheriff-arch/sheriff/blob/main/docs/docs/dependency-rules.md and https://github.com/sheriff-arch/sheriff/blob/main/docs/docs/configuration.md. **Verified in sandbox**: `sheriff list` showed `ref` as a module nested inside each object module with its own tag, and `sheriff verify` reported the dependency violations for rules 2 and 3 and the encapsulation violations for deep imports. Two limits from the sandbox. Files not reachable from `entryFile` are not checked, so a fixture or a real app needs the right entry. And in my run the same line could appear under both an encapsulation and a dependency report, so messages need reading, not counting.
- Nx. Tags go in `project.json` or `package.json`, constraints are `sourceTag` with `onlyDependOnLibsWithTags`, with `*`, regex and simple glob matching. https://nx.dev/docs/features/enforce-module-boundaries. The rule source has `notDependOnLibsWithTags`, `bannedExternalImports`, `allowedExternalImports` and a message "Projects cannot be imported by a relative or absolute path, and must begin with a npm scope". It has no message id for deep imports, so the public entry is enforced indirectly by what the tsconfig path alias exposes. https://github.com/nrwl/nx/blob/master/packages/eslint-plugin/src/rules/enforce-module-boundaries.ts. `@nx/conformance` (`enforce-project-boundaries`) runs the same tag constraints on the project graph through `nx conformance:check`, is MIT licensed, and needs no Nx key. Cloud-defined rules need Nx Cloud Enterprise. https://nx.dev/docs/reference/conformance/overview. **Inference.** Nx constrains edges between projects, not between folders of one project. Using it for rules 1 to 3 means making each object, each `ref` and `shared/api` an Nx project with a tag. Not tested.
- ArchUnitTS. Rules are written as tests, for example `projectFiles().inFolder('src/presentation/**').shouldNot().dependOnFiles().inFolder('src/database/**')`, with `haveNoCycles()`, slices, metrics, and `adhereTo(customRule)` for arbitrary checks on a file. It fails by default when a pattern matches no file. https://github.com/LukasNiessen/ArchUnitTS (README). Not tested.
- ESLint core `no-restricted-imports` supports `patterns` with `group` (gitignore-style) or `regex`, and applies per `files` block in flat config. It matches the import string as written. https://github.com/eslint/eslint/blob/main/docs/src/rules/no-restricted-imports.md. **Inference.** It enforces rule 2 well and rule 1 only if every import goes through one alias form, since a relative path to the same file does not match an alias pattern.
- `import/no-restricted-paths` takes zones with `target`, `from`, `except`, `message`, matched against the resolved path. https://github.com/import-js/eslint-plugin-import/blob/main/docs/rules/no-restricted-paths.md. Zones take paths or globs and I found no capture mechanism in the doc, which is why rule 3 needs one zone per object.
- `eslint-plugin-import-access` hides an export marked `@package` from files outside its directory. https://github.com/uhyo/eslint-plugin-import-access. **Inference.** It is a way to mark internals, not a way to declare "features may import only `index` or `ref`", and it needs a comment on every export.

### 3.5 Where the tools differ in a way that matters here

- **Entry model.** boundaries and dependency-cruiser check the path of the imported file against a rule you write. Sheriff derives the public surface from a barrel or an `internal` folder, so it supports one entry per module and a second entry (`ref`) has to be modelled as a nested module. That worked in the sandbox. FSD's docs warn that barrels give no protection against deep imports, and boundaries and Sheriff are the kind of tool that supplies it. https://fsd.how/docs/reference/public-api
- **Where the declared model lives.** boundaries keeps it in the ESLint config (element types and policies), dependency-cruiser in a regex list, Sheriff in `sheriff.config.ts` with tags, Nx in project tags. **Inference.** For a public skill, the ESLint config is the lowest-friction place because users already have ESLint, and the policies read as the architecture model (reflexion-model style).
- **Regex versus selectors.** dependency-cruiser rules are regular expressions on paths, so a folder rename breaks them silently unless a test cruises a known violation. boundaries uses element types with captured names, so a rename touches the element patterns only. **Inference.**
- **Failure feedback.** boundaries prints which element types sit on each side of the offending import, for example "no policy allowing dependencies from elements of type feature to elements of type shared-api" (sandbox output). It also lets a policy carry a custom `message`.
- **Churn risk.** boundaries went through majors 5, 6 and 7 in 20 months (2024-11-05, 2026-03-15, 2026-07-05) and 7.x deprecates three rules. Sheriff is pre-1.0 and renamed its package scope on 2026-11-21. Pin versions and read migration guides. https://www.npmjs.com/package/eslint-plugin-boundaries and https://github.com/sheriff-arch/sheriff/blob/main/docs/docs/installation.md

### 3.6 Rule 4: is the completeness check an architecture-tool job?

Mostly no. The question "is each object type registered" compares two sets, the set of object types and the keys of the registry. The registry holds runtime values (descriptors with components), and an import-graph tool sees only that some file imports another. Three layers work together:

1. **Compile time.** Declare the object types as a string union, ideally generated from the API schema, and type the registry with `satisfies Record<ObjectType, ObjectKind>`. TypeScript 4.9's `satisfies` checks that an object has exactly the keys of a union, no missing and none extra, and keeps the precise types. https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-9.html. This fails in the editor and in `tsc` the moment a new type is added without a registry entry, which is stronger than a startup check.
2. **Unit test.** One test in the normal suite. It lists the `objects/*` folders from the file system (or the schema's type list), compares them to the registry keys, then asserts each kind exposes a Link, a Peek and a route builder, and that each `ref` entry renders. It is a plain test because it needs values, not edges. This is the quality-scenario test already planned in the FSD report (section 5, "The object registry in FSD terms").
3. **Static backstop (optional).** dependency-cruiser's `reachable: false` rule from `app/registry.ts` to `objects/*/ref/index.ts` flags a `ref` entry the registry never imports. **Verified in sandbox**: the unregistered `task` object was reported. It breaks if the registry is built with a glob import, because the graph then lacks the edge. ArchUnitTS custom rules could run a similar check on file content (not tested).

**Inference.** If the user wants a check "at startup", add a dev-only assertion at app boot that runs the same comparison as the unit test, so that a missing registration shows up during development even without a CI run. The unit test remains the gate.

## 4. Recommendation

### 4.1 Decision

- **React reference implementation.** Use `eslint-plugin-boundaries` with the `boundaries/dependencies` rule for rules 1 to 3. Reasons from the evidence above: it expressed all three rules in about 30 lines in the sandbox, it reports in the editor and in CI with the element types in the message, it is actively released (7.4.5 on 2026-11-25), it has about 3.1M weekly downloads, and it is the engine under the official FSD ESLint config (FSD report, section 4). Add a TypeScript registry type check and a unit test for rule 4 (section 3.6).
- **Cross-check in CI.** Add dependency-cruiser with the five rules in 4.3 as a second implementation. It verified the same fixture, adds the reachability backstop for rule 4, and its regex rules do not share a failure mode with the ESLint plugin (a major-version migration in one does not blind the other). **Inference.** Whether the duplication is worth the maintenance is a judgement for the spec. If one tool only, keep boundaries.
- **Angular.** Keep the same boundaries config on `angular-eslint`, so the architecture rules are written once for both stacks. If the Angular repo is already an Nx workspace, express the same rules as Nx tags. Sheriff is the Angular-native alternative with an official install example and Angular test projects, but it is pre-1.0 and models a public surface as one barrel per module.
- **Not chosen.** Steiger (beta, FSD-specific, rules that conflict with our design, see the FSD report). ArchUnitTS as the primary tool (rules live in the test suite with no editor feedback, and I did not test it). `no-restricted-imports` alone (string matching misses relative paths to the same file).

### 4.2 React: `eslint.config.js` (tested in the sandbox)

```js
import boundaries from "eslint-plugin-boundaries";
import tseslint from "typescript-eslint";

export default [
  {
    files: ["src/**/*.{ts,tsx}"],
    languageOptions: { parser: tseslint.parser },
    plugins: { boundaries },
    settings: {
      "import/resolver": { typescript: { project: "./tsconfig.json" } },
      "boundaries/elements": [
        { type: "object", pattern: "src/objects/*", capture: ["name"], partialMatch: false },
        { type: "feature", pattern: "src/features/*", capture: ["name"], partialMatch: false },
        { type: "shared-api", pattern: "src/shared/api", partialMatch: false },
        { type: "shared", pattern: "src/shared/*", partialMatch: false },
        { type: "app", pattern: "src/app", partialMatch: false },
      ],
    },
    rules: {
      "boundaries/dependencies": [2, {
        default: "disallow",
        policies: [
          // app wires features and shared
          { from: { element: { type: "app" } },
            allow: { to: { element: { type: ["feature", "shared"] } } } },
          // rule 1: app and features reach an object only through its public entries
          { from: { element: { type: ["app", "feature"] } },
            allow: { to: { element: { type: "object", fileInternalPath: ["index.ts", "ref/index.ts"] } } } },
          { from: { element: { type: "feature" } },
            allow: { to: { element: { type: "shared" } } } },
          // rule 2: only objects see shared/api. Objects reach other objects only through ref
          { from: { element: { type: "object" } },
            allow: { to: [
              { element: { type: ["shared", "shared-api"] } },
              { element: { type: "object", fileInternalPath: "ref/index.ts" } },
            ] } },
          // rule 3: a ref entry imports no other object (last matching policy wins)
          { from: { element: { type: "object", fileInternalPath: "ref/**" } },
            disallow: { to: { element: { type: "object" } } },
            message: "An object ref entry must not import another object" },
        ],
      }],
    },
  },
];
```

Notes on this config, all from the sandbox run unless marked.

- `partialMatch: false` anchors element patterns at the project root. The default matches from the right of the path. https://github.com/javierbrea/eslint-plugin-boundaries/blob/master/packages/website/docs/classification/elements.md
- Element order matters. `shared-api` is listed before `shared` so that `src/shared/api` takes the narrower type (first matching descriptor wins, same doc).
- Rule 2 holds because `feature` has no policy allowing `shared-api` and the default is `disallow`. Adding `shared-api` to the feature policy would silently break it.
- Type-only imports pass through the same policies. To allow type-only imports of internals, a policy can add `dependency: { kind: "type" }`. Not tested.
- The rule 3 policy uses `disallow` after the allow policies. Inside the whole list the last match wins (docs), and the sandbox confirmed it.
- **Inference.** In a real app, add `boundaries/no-unknown-files` to catch a folder under `src/` that no element pattern covers, otherwise a new top-level folder is outside every rule. I did not test this rule.

### 4.3 React cross-check: `.dependency-cruiser.cjs` (tested in the sandbox)

```js
module.exports = {
  forbidden: [
    { name: "objects-only-through-public-entry", severity: "error",
      from: { pathNot: "^src/objects/" },
      to: { path: "^src/objects/", pathNot: "^src/objects/[^/]+/(index|ref/index)\\.ts$" } },
    { name: "objects-only-through-ref", severity: "error",
      from: { path: "^src/objects/([^/]+)/" },
      to: { path: "^src/objects/[^/]+/",
            pathNot: ["^src/objects/$1/", "^src/objects/[^/]+/ref/index\\.ts$"] } },
    { name: "ref-imports-no-other-object", severity: "error",
      from: { path: "^src/objects/([^/]+)/ref/" },
      to: { path: "^src/objects/[^/]+/", pathNot: "^src/objects/$1/" } },
    { name: "only-objects-call-the-api", severity: "error",
      from: { path: "^src/", pathNot: "^src/(objects|shared/api)/" },
      to: { path: "^src/shared/api/" } },
    { name: "every-ref-is-reachable-from-registry", severity: "error",
      from: { path: "^src/app/registry\\.ts$" },
      to: { path: "^src/objects/[^/]+/ref/index\\.ts$", reachable: false } },
  ],
  options: { tsConfig: { fileName: "tsconfig.json" }, doNotFollow: { path: "node_modules" } },
};
```

Run with `npx depcruise src --config .dependency-cruiser.cjs` in CI. Rule 4's last entry assumes the registry is a plain module that imports each `ref` explicitly.

### 4.4 Angular: same boundaries config on angular-eslint (not tested on Angular)

Only the file globs, parser setup and element patterns change. The policies from 4.2 stay as they are, with `index.ts` and `ref/index.ts` as the public entries. The Angular flat-config shape below follows Sheriff's install page, which shows how to combine `typescript-eslint`, `angular-eslint` and a third plugin. https://github.com/sheriff-arch/sheriff/blob/main/docs/docs/installation.md

```js
// eslint.config.js
const tseslint = require("typescript-eslint");
const angular = require("angular-eslint");
const boundaries = require("eslint-plugin-boundaries");

module.exports = tseslint.config(
  {
    files: ["**/*.ts"],
    extends: [...tseslint.configs.recommended, ...angular.configs.tsRecommended],
    processor: angular.processInlineTemplates,
  },
  {
    files: ["src/app/**/*.ts"],
    languageOptions: { parser: tseslint.parser },
    plugins: { boundaries },
    settings: {
      "import/resolver": { typescript: { project: "./tsconfig.json" } },
      "boundaries/elements": [
        { type: "object", pattern: "src/app/objects/*", capture: ["name"], partialMatch: false },
        { type: "feature", pattern: "src/app/features/*", capture: ["name"], partialMatch: false },
        { type: "shared-api", pattern: "src/app/shared/api", partialMatch: false },
        { type: "shared", pattern: "src/app/shared/*", partialMatch: false },
        { type: "app", pattern: "src/app/shell", partialMatch: false },
      ],
    },
    rules: {
      "boundaries/dependencies": [2, { default: "disallow", policies: [
        /* same five policies as the React config, with "index.ts" and "ref/index.ts" */
      ] }],
    },
  },
);
```

Things to check on the first Angular trial. All are **Inference** because I ran nothing on Angular.

- Route files with `loadComponent: () => import(...)` are covered by the default `dynamic-import` node, but the policies must allow `app` or a route file to reach features.
- `app.config.ts` and route files act as the composition root, so give them the `app` element.
- The ESLint config above uses the CommonJS `require` form that Sheriff's page shows. An ESM Angular config needs the equivalent `import` form.
- If Sheriff is preferred, the tested TypeScript config is below. Its `entryFile` must be the app entry (`src/main.ts`) so that all code is reachable, and each feature needs an `index.ts`.

```ts
import { SheriffConfig } from "@sheriff-arch/sheriff-core";

export const config: SheriffConfig = {
  entryFile: "src/main.ts",
  enableBarrelLess: false,
  modules: {
    "src/objects/<name>": ["type:object"],
    "src/objects/<name>/ref": ["type:ref"],
    "src/features/<name>": ["type:feature"],
    "src/shared/api": ["type:api"],
    "src/shared/object-registry": ["type:shared"],
  },
  depRules: {
    root: ["type:feature", "type:object", "type:ref", "type:shared"],
    "type:feature": ["type:object", "type:ref", "type:shared"],
    "type:object": ["type:ref", "type:api", "type:shared"],
    "type:ref": ["type:shared"],
    "type:api": [],
    "type:shared": [],
  },
};
```

## 5. Open points

- Whether the public skill ships one enforcement tool or two (boundaries plus dependency-cruiser). Cost: two configs to keep aligned. Benefit: two independent checks and the reachability backstop.
- Whether `ref` should be `ref/index.ts` (directory, can grow) or `ref.ts` (single file). The config above assumes the directory form. Changing it means changing three `fileInternalPath` values.
- No Angular run. The Angular trial belongs in the migration or transposition ticket, with one fixture app and the violations from section 3.1.
- No evidence found on how often lint-level boundary rules are bypassed in practice (`eslint-disable` comments, overrides). **Inference.** A policy to ban `eslint-disable` for `boundaries/*` rules (for example through `--report-unused-disable-directives` plus a review rule) deserves a line in the spec. ESLint documents `reportUnusedDisableDirectives` but I did not check whether it can ban the disable directive itself.
- Nx, ArchUnitTS, `eslint-plugin-import-access` and `eslint-plugin-project-structure` were not exercised. `eslint-plugin-project-structure` (3.14.6, 2026-11-05, ~148k weekly, 510 stars per npm and GitHub) is a folder-structure linter, and I did not read its docs. https://www.npmjs.com/package/eslint-plugin-project-structure
