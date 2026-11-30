# Conceptual foundations of connected interfaces

Research for ticket `wayfinder/unified-app-architecture/tickets/13-conceptual-foundations.md`. Gathered 2026-11-30.

Question: which established concepts, models and patterns describe an interface where every object is addressable, every reference leads to its object, relations are visible from both ends, and the interface follows from the domain model? For each: what it prescribes, where it comes from, how mature and tested it is, its known limits, and what our architecture should take from it.

## How to read this file

- Every factual claim is followed by its URL or bibliographic reference. A claim with no source is my own and is labelled **Inference**.
- Concepts come first, products only illustrate. The two earlier reports (`research/prior-art-feature-sliced-design.md`, `research/prior-art-object-model-and-references.md`) are not repeated. They are cited as "report 01" and "report 02".
- Access limits. Several primary papers were fetched as PDF and read as extracted text (Gronbaek and Trigg 1996, Pawson 2004, Schwabe and Rossi, Chi et al. 2001). Others I could only reach through abstracts or secondary summaries: Halasz and Schwartz on Dexter, Collins and IBM CUA on OOUI (read through Pawson's quotations), the Shneiderman 1983 full text, the Pirolli and Card 1999 full text, Conklin 1987 (second-hand quotations). Each such case is marked "secondary" in the text.
- Text aimed at AI agents. None of the pages I fetched contained any. The only instruction-like lines in my tool output were the search tool's own reminders to list sources, which are tool boilerplate and not page content.

## Candidate fields: kept, added, set aside

Kept from the ticket: hypertext theory (sections 1 to 4), object-oriented user interfaces (section 7), interfaces derived from the domain model (sections 8 and 9), web architecture (section 5), information foraging and wayfinding (section 10).

Added after the research turned them up:

- **Link integrity and reference rot** (section 2). A body of work of its own, and it decides what a reference must do when its target moves or disappears.
- **Inverse relations in data-modeling standards** (section 4): OWL, schema.org, OData, Object-Role Modeling. This is where "visible from both ends" is written down as a rule.
- **Object identity in API and cache layers** (section 6): GraphQL Object Identification, JSON:API, Google AIP-122, normalized client caches, Domain-Driven Design's reference by identity.
- **Model-based UI development and hypermedia design methods** (section 8): CAMELEON, IFML, OOHDM.
- **Conceptual models and domain languages** (section 9): Johnson and Henderson, Domain-Driven Design.

Set aside:

- **Faceted navigation and information architecture** (Rosenfeld and Morville tradition). It organizes browsing of collections, not the identity and linkage of single objects. I did not research it.
- **Personal knowledge-management backlink tools.** These are products with no primary literature. Their one useful idea, backlinks, is covered through Nelson and Webmention.
- **The full Semantic Web stack** (SPARQL, reasoners, ontologies). Too heavy for a front-end architecture. Only its identity and inverse-property ideas are kept (sections 4 and 5).
- **Event sourcing and CQRS.** They concern write models, outside front-end scope.
- **WebML.** I could not confirm from the OMG page that IFML derives from it (the page does not mention WebML, https://www.omg.org/spec/IFML), so I did not research it separately.
- **Kevin Lynch on urban wayfinding and Chen's entity-relationship paper (1976).** Both are plausible foundations but I did not open a source for either. They are not claimed here.

## 1. The Dexter Hypertext Reference Model

**What it prescribes.** A reference model for hypertext systems with three layers: a storage layer (the network of components and links), a run-time layer (presentation and interaction), and a within-component layer (the content inside a node, outside the model's scope). Gronbaek and Trigg, Hypertext '96, list exactly these three layers. https://cs.au.dk/~kgronbak/homepage/pubs/ht96-gronbaek.pdf Links are first-class objects joining anchored locations. An endpoint is addressed by a component identifier plus an anchor identifier, and each endpoint carries a direction: TO, FROM or BIDIRECT, where BIDIRECT models links in which no traversal direction is privileged. https://cs.au.dk/~kgronbak/homepage/pubs/ht96-gronbaek.pdf Their extended model resolves a location specifier to a component through a `RefSpecResolver` operation. https://cs.au.dk/~kgronbak/homepage/pubs/ht96-gronbaek.pdf

**Origin.** Halasz and Schwartz, "The Dexter Hypertext Reference Model", Communications of the ACM 37(2), 30-39, February 1994, DOI 10.1145/175235.175237. https://dblp.dagstuhl.de/rec/journals/cacm/HalaszS94.html An earlier 1990 version came out of the Dexter workshop. https://cs.au.dk/~kgronbak/homepage/pubs/ht96-gronbaek.pdf I read Dexter only through secondary sources (Gronbaek and Trigg, and a Malta lecture summary surfaced by search).

**Maturity and validation.** Reference model, not a product. Its value is vocabulary and a formal split between structure and presentation. Gronbaek and Trigg report it fits anchor-based systems and static structures well but is less clear for systems whose linking is embedded in documents, such as the Web, and for dynamic hypermedia. https://cs.au.dk/~kgronbak/homepage/pubs/ht96-gronbaek.pdf

**Known limits.** In the extended model, a link is an aggregation of zero or many endpoints, so "dangling" links with zero or one endpoint are legal. https://cs.au.dk/~kgronbak/homepage/pubs/ht96-gronbaek.pdf The authors note that matching a location specifier when the content locator cannot be resolved is a problem for dangling links. https://cs.au.dk/~kgronbak/homepage/pubs/ht96-gronbaek.pdf Dexter names the problem and leaves enforcement to the implementation.

**What our architecture should take.**

- **Inference.** Split three things the way Dexter does. The registry of object types and their relations (storage layer), the reference component that renders a link and resolves it (run-time layer), and each object's own content and fields (within-component layer). A rule such as "a module may not render another object's fields itself" is the within-component boundary.
- **Inference.** A reference is an address (type plus id) separate from its anchor (which part of the target to land on, for example a tab or a line item). Keeping the two apart gives deep links without a second reference format.
- **Inference.** Give every relation a declared direction policy. Dexter's BIDIRECT is the default we want. One-way relations should be an explicit exception in the registry.

## 2. Link integrity and reference rot

**What it prescribes.** Links must keep working when targets move, change or vanish, or fail visibly and predictably when they cannot. Ashman's survey, ACM Computing Surveys 32(3), 201-212, 2000, covers the strategies used on the Web and in other hypertext systems to keep references intact. https://www.springerprofessional.de/doi/10.1145/367701.367702 Remedies attributed to it by a citing source include prohibiting change, keeping versions, updating all links, aliasing endpoints and posting change notifications (secondary, not the paper's own wording). https://www.springerprofessional.de/doi/10.1145/367701.367702

**Prior art in systems.** Hyper-G keeps links in a separate link database rather than inside documents, and its p-flood protocol distributes update information so that moves and deletions do not leave dangling references. Kappe, Journal of Universal Computer Science 1(2), 84-104, 1995. https://www.jucs.org/jucs_1_2/a_scalable_architecture_for.html Because links live outside documents, the system can show both directions of navigation. https://ftp.isds.tugraz.at/pub/papers/inet93.pdf

**Protocol-level vocabulary.** HTTP separates "permanently moved" from "gone". 308 means the resource has a new permanent URI and future references ought to use it. 410 means access is no longer available and likely permanent, and it exists so that owners can ask that remote links be removed. Where permanence is unknown, 404 is the right code. RFC 9110 sections 15.4.9 and 15.5.11. https://www.rfc-editor.org/rfc/rfc9110.html

**Maturity and validation.** Measured at scale. Klein et al. (PLoS ONE 2014) processed more than 3.5 million articles and tested over one million web references. About one in five STM articles suffered from reference rot, which combines dead links and content that changed. https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0115253 That is the open Web, not an application's own objects, so it supports the problem, not a solution.

**Known limits.** Berners-Lee lists nine reasons URIs change, and most are organizational (restructuring, ownership changes, naming by topic or status), not technical. https://www.w3.org/Provider/Style/URI

**What our architecture should take.**

- **Inference.** The states report 02 proposed for a reference (resolved, forbidden, not found, archived, moved) match the HTTP vocabulary: moved is 308, deleted on purpose is 410, unknown is 404. Naming them after HTTP semantics keeps the front-end states and the API contract aligned. Report 02 section C.3.
- **Inference.** Hyper-G's lesson is that integrity is cheap when links are data in one place (the registry and the API's relation fields) and expensive when they are strings in components. This argues for forbidding hand-built hrefs and copied labels, which report 02 already found in worksiteos (11 links against 2, plain-text references).
- **Inference.** Object ids must never encode mutable facts. Berners-Lee's advice to leave out status, author, topic and file extension from URIs transposes directly to route patterns such as `/clients/:id` and against `/active-clients/:name`. https://www.w3.org/Provider/Style/URI

## 3. Bidirectional links, backlinks and transclusion in hypertext

**What it prescribes.** Nelson argues that links should run both ways and be addressable independent of the content they connect. In "Xanalogical Structure, Needed Now More than Ever" (ACM Computing Surveys 31(4), December 1999) he describes content links as separate units laid over content, says scholarship needs bidirectional and profuse links, and says the Web's one-way links are fragile. https://cs.brown.edu/memex/ACM_HypertextTestbed/papers/60.html He defines transclusion as visible reuse of the same content in several places, distinct from copies that lose track of their origin. https://cs.brown.edu/memex/ACM_HypertextTestbed/papers/60.html

**What happened on the Web.** Links stayed one-way. Berners-Lee's Linked Data note describes "browsable" data where a lookup returns statements in which the term appears as subject or object, so incoming links are visible. He also notes that keeping links consistent in both directions takes coordination, and that some links should run one way only. https://www.w3.org/DesignIssues/LinkedData.html Two W3C Recommendations later added backlinks across site boundaries. Webmention (12 January 2017) has a sender POST `source` and `target`, and the receiver must fetch the source and check that it contains the target before using the mention. https://www.w3.org/TR/webmention/ Linked Data Notifications (2 May 2017) defines an inbox per resource, discovered by a `Link` header. https://www.w3.org/TR/ldn/ RFC 8288 deprecated the `rev` link parameter, which expressed a link in the reverse direction, because it confused authors, and recommends a separate relation type instead. https://www.rfc-editor.org/rfc/rfc8288

**Maturity and validation.** Webmention and LDN are Recommendations. The Webmention spec points to an implementation report and test suite, and cites no count of implementations. https://www.w3.org/TR/webmention/ I found no controlled user study on whether backlinks help people navigate. Report 02 found backlinks shipped by GitHub, Notion and Linear, which is adoption evidence, not effect evidence. Report 02 section C.1, item 5.

**Known limits.**

- Receiving unverified backlinks invites spam and abuse. The Webmention spec requires verification, asynchronous processing and optional moderation. https://www.w3.org/TR/webmention/
- Nelson's own proposal was never deployed at Web scale (this is my reading of the one-way Web, not a statement in the paper).
- Berners-Lee's caveat applies to us. A two-way link is a promise to maintain a second view, so a relation without a meaningful inverse should be one-way on purpose.

**What our architecture should take.**

- **Inference.** Inside one app we control both ends, so the Webmention problem (verifying a foreign claim) does not arise. What we keep is the idea that the inverse view is derived from the stored link, never entered a second time. It is the same stance as Hyper-G's link database. Store each relation once, show it from both ends.
- **Inference.** The `rev` deprecation is a warning for naming. Give the inverse its own name in the registry ("Projects" on a client, "Client" on a project), as RFC 8288 recommends, not a generic "reverse of".
- **Inference.** Transclusion is the web-level name for "one representation per object". A client's card shown in a project page is the client's own component, not a copy of its fields. A transcluded card keeps its link to the origin, which is the rule Nelson states for visible reuse. https://cs.brown.edu/memex/ACM_HypertextTestbed/papers/60.html

## 4. Inverse relations declared in data-modeling standards

**What it prescribes.** Several standards put the inverse of a relation into the schema, not into the application.

- **OWL 2** has an inverse-object-property expression (section 6.1.1) and an `InverseObjectProperties` axiom (section 9.2.4). W3C Recommendation, 11 December 2012. https://www.w3.org/TR/owl2-syntax/ I saw the section titles, not their text.
- **schema.org** has `inverseOf`, which "relates a property to a property that is its inverse", with the pair `alumni` and `alumniOf` as its example. It also notes properties with no explicit inverse, for which RDFa and JSON-LD offer reverse-property syntax. https://schema.org/inverseOf
- **OData CSDL 4.01** (OASIS Standard, 11 May 2020), section 8.3: a navigation property's partner must either name the current property as its partner, forming a bidirectional relationship, or name no partner. https://docs.oasis-open.org/odata/odata-csdl-xml/v4.01/odata-csdl-xml-v4.01.html Per the standards body's issue tracker, a single-valued partner must lead back to the source entity from every related entity, and a collection-valued partner must include the source entity. https://issues.oasis-open.org/browse/ODATA-1575 The same tracker records that some spec examples omit the attribute although it is meant for bidirectional relationships. https://issues.oasis-open.org/browse/ODATA-184
- **Object-Role Modeling** gives a binary fact type a forward reading and an optional inverse reading. Halpin's example is "Country officially uses Language" and "is officially used by". https://www.brcommunity.com/articles.php?id=b780 A research paper cautions that the two readings need not be a true inverse predicate. https://arxiv.org/pdf/cs/0702089
- **JSON:API 1.1** says nothing about inverse relationships. Its relationship objects carry `links.self`, `links.related`, `data` and `meta`, and the `related` link must stay valid even when the relationship is empty. https://jsonapi.org/format/

**Origin and maturity.** All four are maintained standards or widely used methods (OWL and OASIS Standards, schema.org vocabulary, ORM as a modeling method). Their adoption is in data exchange and modeling, not in front-end guidance.

**Known limits.** OData's partner declaration is a consistency promise the server must keep, and the spec's own examples sometimes skip it (ODATA-184 above). JSON:API's silence shows that a transport format can leave the inverse to the application.

**What our architecture should take.**

- **Inference.** The registry should declare each relation once with both ends named, like OData's partner pair, and check that the other end exists. A lint or startup test can fail when a relation has no partner and no `oneWay: true` marker. This turns report 02's finding (two inverse relations missing in worksiteos) into a checkable rule.
- **Inference.** Because JSON:API and GraphQL leave inverses to the schema author, the API requirements ticket should ask for the inverse as a real field or link on the server, not a client-side join. The OData partner rule gives the exact semantics to require: following the relation and then its partner returns to the source.

## 5. Web architecture: resources, URIs, hypermedia

**What it prescribes.**

- A resource is a conceptual target, defined as a membership function that maps over time to a set of equivalent values, so it can change while its identifier stays the same. A resource identifier names it. Fielding, dissertation section 5.2.1.1. https://ics.uci.edu/~fielding/pubs/dissertation/rest_arch_style.htm
- The uniform interface has four constraints, including hypermedia as the engine of application state. Dissertation section 5.1.5. https://ics.uci.edu/~fielding/pubs/dissertation/rest_arch_style.htm
- Fielding's 2008 post says an API should not hard-code resource names or hierarchies on the client, should not rely on out-of-band information, and should need only an entry URI plus standard media types, with later transitions offered by the server. https://roy.gbiv.com/untangled/2008/rest-apis-must-be-hypertext-driven
- "Cool URIs don't change" (Berners-Lee, 1998) treats URIs as permanent and tells authors to leave out information that may change. https://www.w3.org/Provider/Style/URI
- The Linked Data rules (2006): name things with URIs, use HTTP URIs, return useful information on lookup, and include links to other URIs. https://www.w3.org/DesignIssues/LinkedData.html
- RFC 8288 defines a link as a context, a relation type and a target, and keeps a registry of relation types at IANA. https://www.rfc-editor.org/rfc/rfc8288

**Maturity and validation.** The most widely deployed concept in this report. Its hypermedia constraint is the least followed part. Fowler's maturity model puts hypermedia controls at the top level (level 3) and notes there is no absolute standard for representing them. He calls the model a learning tool, not an assessment. https://martinfowler.com/articles/richardsonMaturityModel.html

**Known limits.** Hypermedia as the engine of application state targets API clients that discover transitions. It does not say how a front end should lay out objects or relations. Fowler records that links do not fully document behavior (his `self` and `cancel` example shares a URI). https://martinfowler.com/articles/richardsonMaturityModel.html

**What our architecture should take.**

- **Inference.** Identity and addressability transpose with little loss. One canonical URL per object, built in one place (`objects/<x>/ref`, as report 01 proposed), stable under renames. This is the strongest, best-validated rule available to us.
- **Inference.** Fielding's "no hard-coded hierarchies" means clients should not build another object's URL from a template they copy. That is the same rule as "only the owning object module builds its URLs". It gives the lint rule a source, since the Web has run on this principle since the 1990s.
- **Inference.** The hypermedia constraint is worth borrowing in one narrow form: let the API say which actions and related objects exist for a given object (permissions, available relations), and have the front end render them. That is the API requirement hidden in report 02's access states. I would not adopt the constraint as an API style for the whole app.

## 6. Object identity in APIs, caches and domain models

**What it prescribes.**

- **GraphQL Object Identification.** A `Node` interface with one non-null `id` field and a root `node(id)` field, so that any object can be refetched from its id alone. Two `Node` objects with the same id must be equal in every field both query, which keeps cached data consistent. The refetch is best effort and may return null, for example after an account deletion. https://relay.dev/graphql/objectidentification.htm
- **JSON:API resource identifier objects.** Each carries a `type` and an `id`, both strings. https://jsonapi.org/format/
- **Google AIP-122.** A resource's `name` field is its unique identifier. A reference to another resource is a string holding that resource's name, and resources should not embed other resources, with narrow exceptions. Users should store names as canonical identifiers and aliases like `users/me` must not appear in returned data. https://google.aip.dev/122
- **Normalized client caches.** Apollo Client splits each response into objects, gives each a cache ID built by default from `__typename` and `id`, stores each once, and replaces nested objects with references to that ID. An object without a usable ID stays embedded and is not normalized. https://www.apollographql.com/docs/react/caching/overview
- **Domain-Driven Design.** Vernon's "Effective Aggregate Design" tells authors to reference other aggregates by their globally unique identity, not by holding the object, and notes this keeps the model movable across distributed contexts. https://www.dddcommunity.org/wp-content/uploads/files/pdf_articles/Vernon_2011_2.pdf The book version adds that using only reference by identity can make it harder to serve clients that assemble and render UI views. https://www.informit.com/articles/article.aspx?p=2020371&seqNum=4

**Maturity and validation.** All are maintained and widely used. The Relay and JSON:API specs are published specifications, AIP is Google's published API design guidance, Apollo is a maintained library. These converge independently on "a reference is a typed identity, not a copy".

**Known limits.**

- TanStack Query, the cache in the reference stack, keys by query, not by entity. Its documentation does not say it normalizes entities, and keys are described as unique to the query's data. https://tanstack.com/query/latest/docs/framework/react/guides/query-keys So a rename seen through one query is not automatically reflected in another. Report 02 reached the same shape for Twenty.
- Vernon's caveat above is the UI cost of identity-only references. A list of projects each showing the client name needs the client label fetched. Batching by type is the answer report 02 found. Report 02 section C.4.

**What our architecture should take.**

- **Inference.** The input to the reference component is `{type, id}`, which every source above agrees on. Report 02's guarantee 1 is validated from four independent directions here.
- **Inference.** Adopt Relay's equality rule as a test: two representations of the same `{type, id}` must show the same label, icon and status, and the "reference summary" must come from a single query per type, so that a rename propagates. With TanStack Query this needs an explicit shared summary query per object type, since the library does not normalize. This is an architecture requirement, not a library feature.
- **Inference.** AIP-122's "do not embed resources in other resources" supports the API requirement for the batch contract: the API returns ids, the front end resolves labels in one request per type.

## 7. Object-oriented user interfaces and direct manipulation

**What it prescribes.**

- **Collins**, as quoted by Pawson: an OOUI shows three characteristics. Users perceive and act on objects. Users can classify objects by how they behave. All interface objects fit together into a coherent overall representation. https://causeway.apache.org/docs/2.0.0/_attachments/Pawson-Naked-Objects-thesis.pdf (Collins, *Designing Object-Oriented User Interfaces*, 1995, read through Pawson only.)
- **Noun-verb interaction.** The user selects an object, then a behavior that belongs to it. The Xerox Star described features in terms of the objects users manipulate. Pawson argues noun-verb is the most important OOUI characteristic and that IBM's Common User Access was the most thorough set of practical OOUI guidelines. https://causeway.apache.org/docs/2.0.0/_attachments/Pawson-Naked-Objects-thesis.pdf (secondary for CUA.)
- **OVID** (Object, View and Interaction Design), from IBM, centers on objects the user is aware of, views of those objects, and interactions. A view exposes part of an object and is itself shown as an object on the diagram, connected to the associations between the viewed object and others. https://adtmag.com/Articles/2004/03/09/Better-programs-through-better-interaction-design.aspx It grew out of the CUA design method (1992 edition). https://adtmag.com/Articles/2004/03/09/Better-programs-through-better-interaction-design.aspx
- **Direct manipulation.** Shneiderman, "Direct manipulation: a step beyond programming languages", IEEE Computer 16(8), 57-69, 1983. https://doi.org/10.1109/mc.1983.1654471 Summaries describe continuous representation of the objects of interest, physical actions in place of command syntax, and rapid, reversible, incremental actions. https://www.cl.cam.ac.uk/~pr10/iui/shneiderman83.pdf (the search tool could not confirm exact wording from the garbled scan.) Hutchins, Hollan and Norman (1985) split directness into semantic and articulatory distance across the gulfs of execution and evaluation, and treat directness as a continuum with trade-offs against flexibility. https://vis.csail.mit.edu/classes/6.859/readings/pdfs/Hutchins-DirectManipulationInterfaces.pdf
- **OOUX** (Prater, from 2012 and her CNN work) is a design process that extracts objects from the brief, lists core content and metadata, nests objects to define relationships and cross-links, and ranks elements, with actions derived from the object model afterward. https://alistapart.com/article/object-oriented-ux/ It draws on Collins and on content modeling. https://alistapart.com/article/object-oriented-ux/

**Maturity and validation.** Mixed, and I want to be plain about it.

- Direct manipulation and the Star lineage are foundational and historically validated by decades of products, and the Hutchins analysis is a theory, not an experiment.
- **Empirical evidence for noun-verb order is weak.** Kunkel, Bannert and Fach (1995, Behaviour and Information Technology, 64 novices) rejected the general object-first hypothesis, though a more detailed analysis found significant differences in performance time and syntactically correct actions. https://portal.fis.tum.de/en/publications/the-influence-of-design-decisions-on-the-usability-of-direct-mani/ A search surfaced Moynihan (1995) as an experiment in which participants judged functional decomposition better than object models for communicating system functionality to users. https://api.crossref.org/works/10.1016%2F0164-1212%2895%2900185-9 (DOI record only, not opened.) That concerns requirements communication, not interface use.
- **OOUX is practitioner doctrine.** Its article cites no controlled studies and rests on professional experience and anecdote. https://alistapart.com/article/object-oriented-ux/ Our map already treats OOUX as the conceptual base, so this matters. It is a good modeling discipline and an unproven usability claim.
- Pawson notes that "OOUI" is used loosely and that many labelled examples are plain direct manipulation, visual metaphors or just GUIs, and that CUA's principles were not carried forward with their original purity. https://causeway.apache.org/docs/2.0.0/_attachments/Pawson-Naked-Objects-thesis.pdf

**Known limits.** Noun-verb order is not always faster. Tasks that span many objects (batch work, reports, imports) fit a verb-first path better. OVID's own premise, that views and associations are explicit, is the part most useful to us.

**What our architecture should take.**

- **Inference.** Adopt the structure (objects, views of objects, associations, cross-links) as the design discipline, and drop any claim that it is proven to speed users up. Our quality scenarios in the map are the right place to test it, because the literature will not.
- **Inference.** OVID's "a view is an object connected to the associations of the viewed object" is a close description of our reference component: Link, Chip, Card and Peek are views of one object, each declared by the target. It gives report 02's guarantee 3 a source older and more formal than any product.
- **Inference.** Keep a verb-first path for multi-object tasks (bulk actions, imports) and say so in the spec, since OOUX defers actions rather than forbidding them.

## 8. Model-based interface derivation: CAMELEON, IFML, OOHDM

**What it prescribes.**

- **CAMELEON Reference Framework.** Four levels of abstraction: task and concepts, abstract UI, concrete UI, final UI. Calvary, Coutaz, Thevenin, Limbourg, Bouillon and Vanderdonckt, "A Unifying Reference Framework for Multi-Target User Interfaces", Interacting with Computers 15(3), 289-308, 2003, DOI 10.1016/S0953-5438(03)00010-9. https://www.w3.org/2005/Incubator/model-based-ui/wiki/Cameleon_reference_framework Concrete UIs are modeled for a class of device and the final UI is generated. https://www.w3.org/2005/Incubator/model-based-ui/wiki/Cameleon_reference_framework W3C ran a Model-Based UI group that produced an introduction note on this approach. https://www.w3.org/TR/mbui-intro/
- **IFML.** An OMG specification (version 1.0, February 2015) to model the front end of an application: view containers and components, objects holding state, bindings between view components and data or events, and the control logic after an event. https://www.omg.org/spec/IFML
- **OOHDM** (Schwabe and Rossi). Its first cornerstone is that navigation objects are views, in the database sense, of conceptual objects. Others are navigational contexts, separation of interface from navigation, and design decisions that only matter for implementation. https://archives.iw3c2.org/www2002/_west2001/iwwost01/files/contributions/DanielSchwabe/TAPOSRevised.pdf The paper says relationships express an important aspect of the domain and should not be hidden in class attributes, and that nodes and links are defined as object-oriented views of conceptual objects and relationships. https://archives.iw3c2.org/www2002/_west2001/iwwost01/files/contributions/DanielSchwabe/TAPOSRevised.pdf A navigation model is a view over the conceptual model and can differ by user profile. https://archives.iw3c2.org/www2002/_west2001/iwwost01/files/contributions/DanielSchwabe/TAPOSRevised.pdf (I confirmed the title and content; I did not confirm the journal venue.)

**Maturity and validation.** Low in practice. W3C's own wiki says CAMELEON has been implemented only in research tools such as UsiXML and MARIA. https://www.w3.org/2005/Incubator/model-based-ui/wiki/Cameleon_reference_framework IFML is a published standard, and I found no adoption data in the pages I read. OOHDM is an academic method with a long record in the hypermedia literature, and I saw no controlled evaluation in the paper I read.

**Known limits.** Generating the final UI from abstract models is where this field is least convincing, and it is also the part our architecture does not need. We keep the idea (the UI derives from the domain model) and drop the generator.

**What our architecture should take.**

- **Inference.** OOHDM states our central rule in older terms: relationships belong in the model, and navigation is a view over it. A relation that appears only as a prop or a string in a component is the "hidden in class attributes" error the paper warns against.
- **Inference.** CAMELEON's levels map onto our layers. Task and concepts are the object model and registry. The abstract UI is the set of declared representations per object (label field, preview fields, open mode). The concrete and final UIs are the components. We need the first two levels in data, and can leave the last two hand-written.
- **Inference.** OOHDM's "different navigation models per user profile" is permission-aware navigation, which report 01 already put in each object's public API.

## 9. Conceptual models and domain languages

**What it prescribes.**

- **Conceptual models first.** Johnson and Henderson, "Conceptual Models: Begin by Designing What to Design", interactions, January and February 2002, argue that designers should settle what the system is conceptually before drawing screens, and that the model should be as simple as the functionality allows. https://courses.dubberly.com/frameworks_2024_fall/Conceptual_ModelsInteractionsPaper.pdf The authors say the practice stayed fairly uncommon and expanded the article into a book, with a second edition in 2024. https://jarango.com/readings/conceptual-models/ (secondary.)
- **Domain-Driven Design.** Evans (2003) coined the term and centers on a ubiquitous language shared by domain experts and developers that embeds domain terminology in the software. https://www.martinfowler.com/bliki/DomainDrivenDesign.html Part II of the book is "Model-Driven Design". https://domainlanguage.com/wp-content/uploads/2016/05/DDD_Reference_2015-03.pdf (table of contents only.)

**Maturity and validation.** DDD is widely used in back-end design, and practitioner experience is its main evidence. Johnson and Henderson's article is an argued position with no experimental test in what I read.

**Known limits.** Both address what the model is called and contains, not how screens connect. They are the discipline that feeds the registry, not a mechanism.

**What our architecture should take.**

- **Inference.** The registry vocabulary is the ubiquitous language. The object names in the registry, the API, the routes and the screens should be the same words, which supports the project's rule of English names in code with business terms translated once.
- **Inference.** The model has to be settled before the first screen, which is the existing `product-map` skill's premise. This literature supports its order but does not prove it.

## 10. Information foraging, information scent and disorientation

**What it prescribes.** People navigate by estimating the value of a destination from cues near the link. Pirolli and Card, "Information foraging", Psychological Review 106(4), 643-675, 1999, DOI 10.1037/0033-295X.106.4.643, present patch models for time allocation, scent models for judging value from cues, and diet models for choosing items. https://psycnet.apa.org/doiLanding?doi=10.1037%2F0033-295X.106.4.643 (abstract only.) Chi et al. define information scent as the imperfect perception of the value, cost or access path of information sources obtained from proximal cues such as links or icons. https://cs.fit.edu/~pkc/apweb/related/chi-chi01.pdf

**Maturity and validation.** The best-tested concept in this report for link design. Chi et al. (CHI 2001) simulated users on 19 Web sites with human judges rating the output, and ran a second evaluation with eight participants from Xerox PARC. https://cs.fit.edu/~pkc/apweb/related/chi-chi01.pdf Fu and Pirolli's SNIF-ACT 2.0 was validated on a data set from 74 subjects and fit human data better than a position-only model. https://apps.dtic.mil/sti/html/tr/ADA462156/index.html The samples are small and the studies concern Web pages and text cues.

**Known limits.**

- The CHI paper itself says extracting proximal cues from graphics is hard and needs more work. https://cs.fit.edu/~pkc/apweb/related/chi-chi01.pdf
- The Nielsen Norman Group article that popularized scent for designers gives no quantitative findings and illustrates its points with screenshots. https://www.nngroup.com/articles/information-foraging/ Its design guidance is plausible and consistent with the theory, but is not itself evidence.
- Disorientation: Conklin (IEEE Computer 20, 17-41, 1987) names disorientation and cognitive overhead as hypertext's two main problems. I read these through a secondary site that quotes him. https://www2.iath.virginia.edu/elab/hfl0098.html The same source notes that Bernstein argued the disorientation problem was exaggerated. https://www2.iath.virginia.edu/elab/hfl0098.html

**What our architecture should take.**

- **Inference.** The label and icon on a reference are the proximal cue. A reference that shows a raw id, "Details" or "More" gives almost no scent. The registry should require a label field and a type icon for every object, which makes high scent the default and not a per-screen decision.
- **Inference.** Scent is about cost as well as value. Hover or peek that shows the target's status and one or two key fields before navigating is the front-end version of "access path" cues, and a Back that returns to the origin addresses Conklin's disorientation. I would not claim hover preview is proven. Report 02 recorded that some well-used products ship without it, and the theory does not say which cue form wins.
- **Inference.** Scent is a good audit criterion for the incremental track: for each link on a screen, can a user tell what is behind it? That check needs no access to the architecture.

## 11. Naked Objects and Apache Causeway

**What it prescribes.** Domain objects are behaviourally complete, and the user interface is generated from them by a completely generic viewing mechanism, so that all required business functionality must sit on the domain objects. Pawson, PhD thesis, Trinity College Dublin, June 2004. https://causeway.apache.org/docs/2.0.0/_attachments/Pawson-Naked-Objects-thesis.pdf (record: https://edepositireland.ie/handle/2262/86687) A search summary reports that Reenskaug, inventor of MVC, was the external examiner (not confirmed on the repository page I could reach). https://edepositireland.ie/handle/2262/86687 Pawson positions the pattern as going beyond Smalltalk's single objects to a structure of interrelated objects, with the manifest model matching the user's mental model. https://causeway.apache.org/docs/2.0.0/_attachments/Pawson-Naked-Objects-thesis.pdf (this passage sits in the thesis front matter as a foreword-style text, and the lines I extracted do not name its author.)

**Maintained implementation.** Apache Causeway says it "enables domain-driven application development by dynamically generating a UI and API" for Spring Boot apps, producing a generic UI, a GraphQL API and a hypermedia REST API inferred from domain objects. https://causeway.apache.org/ The project was accepted into the Apache Incubator in September 2010, graduated in October 2012, and was renamed from Isis to Causeway (the status file says October 2022, the 2.0.0 release notes list the rename with a March 2023 release candidate). https://apache.googlesource.com/causeway/+/refs/heads/3.0.0/STATUS https://causeway.apache.org/relnotes/2.0.0/about.html The release notes list 3.3.0 on 8 April 2025 and the release catalog shows later versions. https://causeway.apache.org/relnotes/3.3.0/about.html https://release-catalog.apache.org/causeway/index.html The Causeway documentation hosts Pawson's thesis, which is the link between the two. https://causeway.apache.org/docs/2.0.0/_attachments/Pawson-Naked-Objects-thesis.pdf

**Maturity and validation.** The thesis reports case studies, among them a comparison of conventional and naked-objects implementations, and cites a government department (Irish Department of Social Protection) as an adopter. https://causeway.apache.org/docs/2.0.0/_attachments/Pawson-Naked-Objects-thesis.pdf (adoption as reported by one secondary source). The evidence is case-study evidence from the author. The framework itself has been maintained for over a decade under the Apache Software Foundation.

**Known limits, from Pawson himself.**

- An auto-generated UI leaves no room to hand-design the interface for a task or a user. Safety-critical UIs, accessibility needs, highly graphical applications and typographically critical ones need a hand-built UI. https://causeway.apache.org/docs/2.0.0/_attachments/Pawson-Naked-Objects-thesis.pdf
- Users may take longer to learn the system for lack of scripted guidance, so it suits frequent use more than infrequent self-service. https://causeway.apache.org/docs/2.0.0/_attachments/Pawson-Naked-Objects-thesis.pdf
- Batch processing strained the mapping between business objects and the relational database. https://causeway.apache.org/docs/2.0.0/_attachments/Pawson-Naked-Objects-thesis.pdf
- He recommends the approach where the user is a problem-solver rather than a process-follower, where agility matters, or where requirements are uncertain. https://causeway.apache.org/docs/2.0.0/_attachments/Pawson-Naked-Objects-thesis.pdf

**What our architecture should take.**

- **Inference.** Take the principle, not the generator. "The interface follows from the domain model" holds when the registry is the source of truth for names, relations and representations, and screens are hand-built from it. That keeps the benefit Pawson claims (one model, one vocabulary) without his first limit (no hand design).
- **Inference.** Pawson's list of unsuitable cases is our list of exceptions: wizards, bulk tools and marketing surfaces stay verb-first, outside the object grid, with a documented reason.
- **Inference.** Causeway exposes a hypermedia REST API and a GraphQL API from the same model. Our architecture can ask the same of the real API: one model, relations visible from both ends. It is the backend counterpart of this front-end rule.

## Synthesis

### How the concepts fit together

Read in order, the sections describe one stack, with each layer asking something of the next.

1. **Conceptual model (sections 7, 9).** Objects, relations and names are settled before screens, in the user's words. OOUX and Johnson and Henderson say what to build first, DDD says how to keep the words consistent.
2. **Identity (sections 5, 6).** Every object is a resource with a stable identifier, and references hold the identity, not a copy. REST, Relay, JSON:API, AIP-122, normalized caches and DDD agree independently.
3. **Relation (sections 1, 3, 4).** A relation is a typed link whose inverse is derived. Dexter gives the vocabulary (component id, anchor, direction), Nelson gives the two-way ideal, OWL, schema.org and OData's partner give the schema form, and Berners-Lee supplies the caution that some links should be one-way.
4. **Integrity (section 2).** A reference can fail in a small set of named ways, and HTTP already names them (moved, gone, not found). Hyper-G shows integrity is cheap when links are data in one place.
5. **Derivation (sections 8, 11).** Navigation and screens are views over the model (OOHDM), and the registry is the abstract layer from which representations come (CAMELEON, Naked Objects).
6. **Perception (section 10).** A user judges a link by its cue before following it, so the label and icon the registry requires are the scent, and returning to the origin limits disorientation.

### Mapping to our architecture

- **Objects.** Each object type has a registry entry with canonical name, id format, route pattern, label field, icon, preview fields, open mode and permissions. Sources: OOHDM, CAMELEON's abstract UI, Naked Objects' metamodel, AIP-122, Cool URIs. The entry is the one place a rename or route change happens.
- **References.** One reference component taking `{type, id}`, rendering a real anchor, with named states aligned to HTTP semantics. Sources: Vernon, Relay, JSON:API, REST resource identity, RFC 9110, Nelson's visible transclusion, information scent. This is report 02's eight guarantees, now supported from the older literature, with two refinements: the state names come from HTTP, and the label and icon are required because scent depends on them.
- **Bidirectional relations.** Declared once with both ends named, and a check that the partner exists or the relation is marked one-way on purpose. Sources: OData partner (section 8.3), OWL and schema.org inverses, ORM readings, Nelson, Dexter's BIDIRECT, Hyper-G's link database. The inverse is derived, never entered twice, and named, not "reverse of" (RFC 8288's `rev` lesson).
- **Registry.** The registry is Dexter's storage layer (types and links) plus its resolver (turning a specifier into a component), and the object catalog of OOHDM and Naked Objects. Report 01 placed the contract in `shared`, the descriptors in each object's `ref`, and registration in `app`. The literature does not contradict that and adds two jobs: a startup test that every object has an entry with both ends of every relation, and the single place where redirects (308) for renamed routes live.
- **Structural track** (the team controls the architecture, per ticket 12's wording). Here the strongest concepts apply as enforced rules: model first, identity by reference, relations declared with partners, routes built only by the owning object, and a registry completeness test. Evidence level: high for identity and addressability (widely deployed), medium for model-first (practitioner evidence), low for derived navigation and for noun-verb benefits (little experimental support).
- **Incremental track** (the team does not control the architecture). The concepts that survive are those that need no refactor. Information scent per link (can the user tell what is behind it?), disorientation checks (does Back return to the origin?), reference rot checks (what does a deleted target show?), and the presence of inverse views on object pages. Linked Data's "discover and tolerate incomplete links" attitude fits here, since it does not require both ends to be maintained by one team. **Inference** (my reading of ticket 12's title and the map, not stated by the sources).

### Where the concepts disagree or run out

- **Both-ends visibility versus one-way links.** Nelson wants two-way links everywhere, while Berners-Lee says some should run one way. https://cs.brown.edu/memex/ACM_HypertextTestbed/papers/60.html https://www.w3.org/DesignIssues/LinkedData.html The registry needs an explicit marker for the exception, and I do not know a published criterion for when an inverse is not worth showing. That decision is ours, and a good candidate for a grilling session.
- **Identity-only references versus rendering cost.** Vernon names the cost. The batching answer comes from report 02, not from the identity literature. https://www.informit.com/articles/article.aspx?p=2020371&seqNum=4
- **Generation versus craft.** Naked Objects and CAMELEON generate the UI, and Pawson lists the cases where that fails. https://causeway.apache.org/docs/2.0.0/_attachments/Pawson-Naked-Objects-thesis.pdf We take the model-as-source principle and hand-build the components.
- **No normalization in the reference stack.** TanStack Query keys by query, so Relay's equality rule must be built on top by a shared per-type summary query. https://tanstack.com/query/latest/docs/framework/react/guides/query-keys
- **Evidence gaps.** I found no controlled study of backlinks, none showing OOUX or noun-verb interfaces outperform alternatives (Kunkel et al. rejected the general object-first hypothesis), and no adoption data for IFML. Identity, addressability and scent are the well-supported parts. The quality scenarios in the map are how our own claims will be tested.

### Suggested follow-ups for the map

1. A ticket on the registry contract that names the relation declaration (both ends, one-way marker, cardinality) and the API fields it requires. Inputs: sections 3, 4, 6.
2. A decision on state names for the reference component, adopting HTTP semantics. Inputs: section 2.
3. A decision on the shared summary query per object type, given that TanStack Query does not normalize. Inputs: section 6.
4. A decision on when an inverse view is required, with the one-way exception. Inputs: section 3.
5. Add information scent per link and Back-to-origin as quality scenarios, usable in the incremental track. Inputs: section 10.
