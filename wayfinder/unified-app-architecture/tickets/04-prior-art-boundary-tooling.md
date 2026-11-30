# Prior art: tooling that enforces architecture boundaries

Type: research
Status: resolved
Blocked by: —

## Question

Which concepts make an architecture rule hold over time rather than by memory: architectural fitness functions (Ford, Parsons, Kua, Building Evolutionary Architectures), dependency rules and layered or hexagonal boundaries, public module interfaces? Then which tools implement them for React and Angular codebases (eslint-plugin-boundaries, Steiger, Nx module boundaries, dependency-cruiser, Angular options), how mature each is, and which can express 'features import objects only through their public entry' and 'only object modules call the API'?

## Answer

Full report: [`research/architecture-boundary-enforcement.md`](../../../research/architecture-boundary-enforcement.md).

- **Concepts.** Fitness functions (Ford, Parsons, Kua, Sadalage), the dependency rule (Clean and hexagonal architecture, FSD), public interfaces (Parnas 1972) and architectural erosion (Perry and Wolf 1992, de Silva 2012, Li et al. 2021 and 2022). A rule kept only in a document erodes; it must be an automated check that fails in CI. No empirical study found on the effectiveness of lint rules themselves.
- **Rules 1 to 3** (public entry only, only object modules call the API, `ref` imports no other object) are static checks on the import graph. eslint-plugin-boundaries 7.4.5, dependency-cruiser 18.9.0 and Sheriff 0.21.1 each expressed them and caught all five planted violations in a sandbox. Nx constrains projects (libs), not folders; ArchUnitTS gives tests without editor feedback.
- **Rule 4** (every object type registered) is about a value, not imports: `satisfies Record<ObjectType, ObjectKind>` at compile time, plus a unit test comparing `objects/*` folders with registry keys and checking link, peek and route per type.
- **Recommendation.** React: eslint-plugin-boundaries (about 30 lines of config, section 4.2), dependency-cruiser in CI as an optional second check. Angular: the same boundaries config on angular-eslint (untested on Angular), Nx if the repo already uses it, Sheriff as an alternative (still 0.x). Steiger not retained.
- **Caveats.** boundaries shipped majors 5, 6 and 7 in 20 months and deprecated `entry-point` (use `boundaries/dependencies` with `fileInternalPath`). Open: one or two tools in the public skill, `ref/index.ts` or `ref.ts`, a real Angular trial during migration, a policy against `eslint-disable` on `boundaries/*`.
