# API contract

Type: grilling
Status: resolved
Blocked by: —

## Question

Which of the six API requirements are mandatory and which optional, and what shape does each take? Requirements 1 to 3 are in [Object module interface](09-object-module-interface.md), 4 to 6 in [Data consistency strategy](11-data-consistency-strategy.md). Where does an app record a gap?

## Answer

Resolved on 2026-12-07 by grilling.

**The contract states results, not a technology.** It says what each object module must be able to obtain, as types. The module translates the real API (REST, GraphQL, RPC or other) into that result. The front end often does not choose its API, so imposing one technology would exclude many projects.

**Eight requirements.** One is mandatory when the architecture cannot keep a promise without it. Requirements 7 and 8 are new: earlier decisions assumed them without saying so.

| # | Requirement | Level | Without it | Scenario |
|---|---|---|---|---|
| 1 | Several summaries in one request | mandatory | one request per row | 10 |
| 2 | Objects related to another, with a limit and the total | mandatory | related sections cannot be shown | 5 |
| 3 | Distinct states for moved, gone, forbidden, unknown | optional, gap recorded | all show as `unknown` | none |
| 4 | A creation returns the new id | mandatory | the created object cannot be found and shown | 2 |
| 5 | Detection of concurrent edits | optional, gap recorded | the last save wins | none |
| 6 | Summaries of related objects included in lists | optional, nothing recorded | a few more requests | none |
| 7 | Every response carries the ids of related objects | mandatory | no link is possible | 3 |
| 8 | A read started after a write is confirmed sees that write | mandatory | the old value stays on screen | 1, 2 |

**Shape of each.**

| # | The front end asks for | It must obtain |
|---|---|---|
| 1 | up to 100 ids of one type | per id, a summary or a state; one bad id does not fail the others |
| 2 | an object, a relation, a limit | the first items, the total and a way to load more, counting only what the user may read |
| 3 | (in the answer to 1) | `moved` with the new id, `gone`, `forbidden` or `unknown` |
| 4 | a new object | at least its id |
| 5 | a save with the version read at the start | a refusal if the object has changed since |
| 6 | a list | its items with the related summaries |
| 7 | an object or a list | the id of each related object |
| 8 | a read after a confirmed write | the new value |

The total of requirement 2 may be approximate ("100+"), because an exact count is costly on very large sets.

**Workaround that is not a gap.** Without requirement 1, a module may load the whole list and look the summaries up in it, if the list fits in one response and holds at most 500 objects. Beyond that, it is a gap. The threshold is a cautious choice, not a measurement.

**Where a gap is recorded.** In one data file, `app/api-gaps.ts`, read only by the tests and the generator of `docs/product-map.md`. It doubles as the list of requests to the API's developers. The descriptors stay minimal. The incremental track keeps `violations.json`. Each entry names the requirement, the object type or relation, and the reason.

**Effect of a gap.**

- A missing mandatory requirement does not block the app, which is reported as "conforms, except...". The front-end team does not always control the API.
- The matching scenario is expected to fail for that type or relation. If it passes, the test run fails until the entry is removed.
- An optional gap does not affect conformance. Requirements 3 and 5 match no scenario, so only review catches an outdated entry.
