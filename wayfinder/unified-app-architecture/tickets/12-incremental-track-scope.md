# Incremental track scope

Type: grilling
Status: resolved
Blocked by: 09, 10

## Question

When the team does not control the architecture, which rules and checks of the structural track still apply screen by screen, and what does the audit report hand to the team instead of a refactor?

Input from [Quality scenarios](06-quality-scenarios.md): the incremental track uses a ratchet (violation counts may only go down); decide what is counted and where the counts are stored.

Input from [Linkage rules](10-linkage-rules.md): six rules, several checked through the registry; decide which ones apply without it, and how.

Input from [Data consistency strategy](11-data-consistency-strategy.md): the lint against scattered invalidations and copied labels assumes objects own their data; decide what is counted when they do not.

## Answer

Resolved on 2026-12-06 by grilling.

**Who it is for.** A team that edits its own screens and can add files, but does not move folders, change the API or touch other teams' code. A team that could refactor but lacks the time follows the same track, as a step before the structural one. Someone who cannot edit the code gets only the audit and its report, without counts or CI.

**An inventory replaces the registry.** One data file, read only by the tests and the audit; the app never imports it. It lists object types, each with its URL pattern or the absence of a view, relations in both directions, and the team's screens. It uses the descriptor's field names, so it can seed a later migration. It may be partial: an object left out is not checked, and the report says so.

**Rules that remain**, on the team's screens. Everything else goes to the report.

| Rule of [Linkage rules](10-linkage-rules.md) | Applies | Check |
|---|---|---|
| 1. Link everywhere | if the target has a URL; one link component per type is enough, without `ObjectRef` | E2E page sweep (scenario 3), link names (7), deleted or forbidden target (8) |
| 2. Both directions | if the team owns the target's view and the API can filter by the relation | E2E from the inventory's relations (5) |
| 3. Edit in the right place | no new form for an object that already has one | review, not counted |
| 4. Create in context | if the existing form accepts a prefilled value | E2E (2) |
| 5. Same gestures | real `href` and return to origin; keyboard preview optional | E2E (3, 6) |
| 6. Same data | by visible effect, below | E2E (1, 2, 10) |

Dropped: import rules, one representation (9), adding a module (11). Ghost objects (4) go to the report.

**Data: count effects, never code style.** Counted: stale views after a rename (1), lists missing the created object (2), requests per type beyond one (10). Scattered invalidations are not counted: without an owner per object, one may be the only correct way to refresh another screen, so removing it to lower a count would break the app. Copied labels are not counted either, because lint cannot recognize them. The report names both as probable causes.

**What each screen owes.** Violations are held per rule and per screen, so a fix on invoices cannot hide a regression on quotes. An existing screen never gets worse, and editing it creates no duty to clean it. A new screen starts at zero. A violation the team cannot fix (missing view, API gap) becomes an exception with a written reason, and appears in the report.

**Storage.** A versioned `violations.json` next to the inventory lists each violation: rule, screen, object or relation, plus a reason for an exception. It holds no line numbers or CSS selectors, which change too often. A list rather than totals, because a total lets one violation replace another on the same screen.

- The test fails on a violation missing from the file, and on an entry already fixed, which must be removed.
- CI compares the file with the main branch and refuses a new entry, with two allowances: an existing screen or object inventoried for the first time, and an exception with its reason.
- Without access to CI, the same command runs locally.

**Audit report.** One or two pages of Markdown, ranked by the key journeys that are blocked:

1. Measured state per rule and per screen, and what the inventory does not cover.
2. Fixes the team can make alone, each the size of one PR.
3. Requests to others (API, missing view, another team's screen), written to be forwarded, with the affected screen and the evidence.
4. Recurring causes, with the number of violations each explains.

The report proposes no refactor. Part 4 lets whoever decides judge whether the structural track is worth its cost.

**Handed on.**
- [Migration of an existing app](14-migration-of-an-existing-app.md): the inventory as a starting point.
- [Skill split](19-skill-split.md): the two tracks and the audit in the public skill.
