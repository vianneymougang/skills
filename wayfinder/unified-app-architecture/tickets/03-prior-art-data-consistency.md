# Prior art: data consistency across views

Type: research
Status: open
Blocked by: —

## Question

How do Relay (fragment colocation, normalized store), Apollo (normalized cache), TanStack Query (query key factories, invalidation) and Linear's sync engine keep one object consistent across every view and avoid N+1 fetching of related objects? What does each require from the API?
