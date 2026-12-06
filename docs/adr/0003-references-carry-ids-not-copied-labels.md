# References carry ids, not copied labels

Date: 2026-12-06

In the unified app architecture, a view that mentions another object keeps its id and reads the label from one cached summary per object, even when the API already returns the label (`quote.projectName`). We chose this over displaying the copied label because every list holding a copy must then be found and reloaded when the object is renamed, which is how worksiteos goes stale. The cost is one extra request per referenced type on first display, unless the API includes the summaries. Context: [Data consistency strategy](../../wayfinder/unified-app-architecture/tickets/11-data-consistency-strategy.md).
