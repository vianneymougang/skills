# `docs/product-map.md` template

Copy the skeleton below into the project. Keep tables as tables: the Audit reads them line by line. Object names match the domain glossary; code identifiers in English.

```markdown
# Product map

Last updated: YYYY-MM-DD, by <mode: Map | Update | Audit>

## Objects

| Object | Priority | Definition (one line) | UI label | Code name | Aliases |
|---|---|---|---|---|---|
| Client | P1 | A company that buys from us | Client | `Client` | customer, account |

Decisions on candidates: Downgraded, Combined, Eliminated, each with its reason.

## Relationships

Row object → column object. Cardinality and display (nested list, link, count).

| | Client | Site | Invoice |
|---|---|---|---|
| Client | | 1:n, nested list | 1:n, nested list |
| Site | n:1, link | | 1:n, nested list |
| Invoice | n:1, link | n:1, link | |

## Actions

| Object | Role | Primary action | Other actions | Counter-actions |
|---|---|---|---|---|
| Invoice | Accountant | Send | Edit, duplicate, export PDF | Cancel, credit note |

## Navigation

- Global menu: <P1 objects and hubs, in order>
- Home: <what needs attention, which objects it aggregates>
- Cross-cutting: <search or command palette, notifications, activity feed, and what each covers>
- Per object:

| Object | List view | Detail view | Nested lists on detail | Reached from |
|---|---|---|---|---|
| Invoice | /invoices | /invoices/:id | Payments, Reminders | Client, Site, Home |

Roles: what each role sees in the menu and on the home.

## Journeys

### J1. <name>
Role: <role>. Goal: <outcome>.

| Hop | From | To | Screen and link | Menu hop? |
|---|---|---|---|---|
| 1 | Home | Invoice | "Overdue" card | no |

Menu hops: N (target 0).
E2E test: <path or "missing">. Tracking: <event names or "missing">.

## Decision log

| Date | Feature | Attached to | Adds | Why (new menu entry or new object only) |
|---|---|---|---|---|
```
