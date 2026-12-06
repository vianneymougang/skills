# Incremental track scope

Type: grilling
Status: open
Blocked by: 09, 10

## Question

When the team does not control the architecture, which rules and checks of the structural track still apply screen by screen, and what does the audit report hand to the team instead of a refactor?

Input from [Quality scenarios](06-quality-scenarios.md): the incremental track uses a ratchet (violation counts may only go down); decide what is counted and where the counts are stored.

Input from [Linkage rules](10-linkage-rules.md): six rules, several checked through the registry; decide which ones apply without it, and how.

Input from [Data consistency strategy](11-data-consistency-strategy.md): the lint against scattered invalidations and copied labels assumes objects own their data; decide what is counted when they do not.
