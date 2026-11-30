# Data consistency strategy

Type: grilling
Status: open
Blocked by: 03, 06

## Question

How does the architecture guarantee one object shows the same data in every view and that lists load related objects without N+1, for an app using TanStack Query or a similar client cache?


Input from [Conceptual foundations](13-conceptual-foundations.md): TanStack Query does not normalize, so decide whether each object type gets a shared summary query.
