# Baseline of worksiteos

Type: task
Status: resolved
Blocked by: —

## Question

Inventory the worksiteos web app: its modules, the objects each displays, components that duplicate an object's representation, references shown as plain text, relations visible in one direction only, per-module data fetching and cache keys. Confirm it suits as the pilot and record the baseline numbers the trial migration will be compared against.

## Answer

Baseline taken on 2026-11-30 at commit `4e14f35`, `apps/web` (TanStack Start, Router, Query, TanStack DB with Electric sync, 520 TS files).

**Structure.** The code is already split by domain object, not by screen: `src/project`, `src/quote`, `src/invoice`, `src/worker`, `src/expense`, `src/attendance`, `src/payroll`, each with `query-options.ts`, `queries.ts`, `mutations.ts`, `server-fns.ts`, `labels.ts`, `for-principal.ts` (permissions), `status-display.ts`. Related lists already live in the owning module and are mounted on the parent: the project detail shows `ProjectQuotesSection`, `ProjectInvoicesSection`, `ProjectExpensesSection`, `ProjectReportsSection`, `TeamSection`, `WorkPackagesSection`. worksiteos is half-way to the structural track: objects own their data, but not their **references**.

**Ruptures found** (each is a candidate quality-scenario failure):

| Signal | Where |
|---|---|
| Reference as plain text | Invoice detail shows `clientName · projectName` as text (`routes/app/invoices/$id.tsx:246`). Invoice list shows the project as text (`invoices/index.tsx:203`), same for quotes (`quotes/index.tsx:155`). Payslip detail shows the worker name as a heading without a link (`payroll/payslips/$id.tsx:141`) and its project allocations as text (`:222`). Attendance anomalies and rejections show the project as text (`attendance/anomalies.tsx:243`, `rejections.tsx:168`). |
| Object without a detail view | Client: no route, queries live in `project/query-options.ts` (`clientsQueryOptions`), rendered by `project/client-picker.tsx`. A ghost object in OOUX terms. |
| Relation visible in one direction | Payslip → worker exists; worker detail shows no payslips (`workers/$id.tsx`, 0 mention). Project → client exists; client has nowhere to show its projects. |
| Representation rewritten per screen | The project name is rendered inline in at least 8 places with different markup; only `dashboard-screen.tsx` and `workers/$id.tsx` wrap it in a `Link`. No shared `ProjectLink`, `WorkerLink` or `ClientLink`. `worker/worker-avatar.tsx` and `worker/display.ts` are the closest thing to a shared representation. |
| Routes reaching data directly | Route files import `server-fns` of other modules directly (`@/project/server-fns` ×4, `@/invoice/server-fns` ×4, `@/quote/server-fns` ×3) besides `query-options`. |

**Baseline numbers for the trial migration:**
- Detail routes: 5 objects with a detail view (project, quote, invoice, worker, payslip); 1 ghost (client).
- Object mentions found as plain text in screens (PDF documents excluded): 11. Mentions that are links: 2 (both to project).
- Inverse relations missing: at least 2 (worker → payslips, client → projects).

**Pilot fit.** Good pilot: real modules built one after another, data already per object, so the migration can focus on the reference layer (link components, ghost client, inverse lists) without a full re-architecture. It also exercises a sync engine (Electric with TanStack DB), relevant to the data-consistency ticket.
