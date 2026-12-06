# Readers declare the types they depend on

Date: 2026-12-06

In the unified app architecture, a write announces only the object types it changes; each query that also depends on other types declares them, and the announcement marks it stale. We chose this over the usual mutation that lists the queries to invalidate, because a new module reading invoices would then have to edit the invoice module, which breaks quality scenario 11. The cost is some unnecessary reloads, and a forgotten dependency that only review catches. Context: [Data consistency strategy](../../wayfinder/unified-app-architecture/tickets/11-data-consistency-strategy.md).
