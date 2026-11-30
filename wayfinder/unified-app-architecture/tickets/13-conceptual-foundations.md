# Conceptual foundations of connected interfaces

Type: research
Status: resolved
Blocked by: —

## Question

Which established concepts, models and patterns, independent of any one product, describe an interface where every object is addressable, every reference leads to its object, relations are visible from both ends, and the interface follows from the domain model? For each, what does it prescribe, how mature and tested is it, and what should our architecture take from it?

Candidate fields, to confirm or extend rather than to treat as a closed list:
- Hypertext theory: the Dexter Hypertext Reference Model (components, anchors, links), bidirectional links and backlinks, transclusion (Nelson), link integrity and dangling links.
- Object-oriented user interfaces: object-action (noun-verb) interaction in IBM CUA, Collins' OOUI, direct manipulation (Shneiderman), and OOUX as a later descendant.
- Interfaces derived from the domain model: the Naked Objects pattern (Pawson) and its maintained implementation Apache Causeway, model-driven and metadata-driven UI generation.
- Web architecture: resource identity and URIs (REST, "Cool URIs don't change"), hypermedia as the engine of application state.
- Information foraging and information scent (Pirolli and Card), wayfinding.
- Any other body of work the research turns up that covers the same ground.

Products (Notion, Linear, Twenty, Salesforce) serve only as illustrations of a concept, never as its source.

## Answer

Full report: [`research/conceptual-foundations-connected-interfaces.md`](../../../research/conceptual-foundations-connected-interfaces.md). Eleven concepts, each with what it prescribes, origin, evidence and limits.

- **Best supported:** object identity and addressability (REST, Cool URIs, Relay global ids, JSON:API, Google AIP-122, DDD all converge) and information scent (Pirolli and Card). **Weakest:** the general "object first" claim; OOUX is practitioner doctrine without controlled studies, and Kunkel et al. (1995) did not confirm a general object-first advantage. No study found on backlinks.
- **Inverse relations are a standard, not a product habit:** OData CSDL 4.01 requires a navigation property's partner to point back, which makes "every relation declared at both ends, or explicitly marked one-way" checkable. Berners-Lee (one-way web links) and Nelson (two-way links) disagree, hence the one-way marker.
- **Reference states can borrow HTTP semantics** (RFC 9110): moved (308), gone (410), unknown (404), plus forbidden. Hyper-G showed link integrity is cheap when links are data kept in one place.
- **Naked Objects:** keep the principle (the domain model is the source of truth for the UI), not the generator. Pawson's own list of cases where a generated UI fails gives our list of exceptions.
- **The registry maps to Dexter's storage layer plus its resolver**, and can carry a completeness test at startup and 308 redirects for renamed routes.
- TanStack Query does not normalize by entity, so "same label everywhere" needs a shared summary query per object type, decided explicitly.
- Sources read second-hand (Dexter, Collins, CUA, Shneiderman 1983, Pirolli and Card 1999, Conklin) are marked "secondary" in the report.
