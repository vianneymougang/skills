---
name: product-map
description: Product map, the object model, navigation and key journeys that make an app one product instead of a stack of feature modules. Use before the first screens of an app, when a feature needs a home ("where does this go?"), or for a unification pass that hunts silos in an app already built.
---

# Product map

An app built feature by feature drifts into **silos**: one menu entry per feature, each with its own list, form and detail page, linked to nothing. Users think in **objects** (a client, a site, an invoice) and in **journeys** that cross objects. This skill keeps the app organised around objects, following the ORCA method (Objects, Relationships, CTAs, Attributes) of Object-Oriented UX.

The **map** is one file per project, `docs/product-map.md`, built from [`references/map-template.md`](references/map-template.md). It is the single source of truth for objects, relationships, actions, navigation and journeys. Every mode reads it first and writes it last.

Three rules hold in every mode:

- **Object first.** A feature attaches to an existing object, as an action, a view, an attribute or a nested list, before it becomes a new object.
- **Relationships are navigation.** Every relationship in the map is a contextual link on both detail views. The global menu holds P1 objects and hubs (home, inbox, search), never features.
- **One detail view per object.** Every list, card or mention of an object leads to that same view.

## Pick the mode

- No `docs/product-map.md` yet → **Map**.
- The map exists and a feature is about to be built or just shipped → **Update**.
- The user asks to unify the app, or 3 to 4 features have shipped since the last audit → **Audit**. With no map yet, run Map first, from the code.

## Map

1. **Gather sources.** Read in this order whatever exists: the domain glossary (`CONTEXT.md` or `GLOSSARY.md` from `domain-modeling`), `PRODUCT.md`, specs and PRD, database schema, API routes, the router of an existing front end. Done when each source is read or noted as absent.
2. **Forage objects.** List every noun that may be an entity, run the litmus test and the broken-object check from [`references/object-discovery.md`](references/object-discovery.md), and settle one canonical name per object with its aliases. Ask the user only about the nouns the test leaves ambiguous, one question at a time. Done when each candidate is classed object, attribute or metadata.
3. **Relate.** Fill the relationship matrix: each pair tested in both directions, with cardinality. Done when every cell of the matrix is filled or marked "none".
4. **Act.** Fill the action matrix, objects × roles: create, edit, lifecycle moves, share, export, and the counter-actions (cancel, archive, undo, report). Mark one primary action per object. Done when every object has a primary action for each role that sees it.
5. **Prioritise.** Each object is Keep (P1 core, P2, P3), Downgrade (to an attribute of another object), Combine (with another object) or Eliminate. The user decides; you propose with a reason. Done when every object carries a decision.
6. **Navigate.** Derive the navigation model:
   - global menu (P1 objects and hubs) and home (what needs the user's attention, across objects);
   - cross-cutting surfaces: search or command palette, notifications, activity feed, and which objects each covers;
   - per object: list view, detail view, nested lists, and the URL of each, with list filters and sort in the query string so any state can be linked and restored by Back;
   - per role: what the menu, the home and each detail view show. A role sees fewer objects, actions or attributes; it never gets a separate module.

   Done when every P1 and P2 object has a list or a parent that nests it, a detail view with a stable URL, and every role has its menu and home written down.
7. **Trace journeys.** Write the 3 to 5 key journeys as object hops (`Client → Invoice → Payment reminder`), each with the screen and the link used at every hop. Count the **menu hops**, hops that go through the global menu. Target: zero. Done when each journey has its menu-hop count.
8. **Write the map** to `docs/product-map.md`, then show the user a summary: objects by priority, menu entries, journeys with their menu-hop counts, open questions.

## Update

1. Read the map. Name the object the feature belongs to, and what it adds: an action, a view, an attribute, a nested list, or a new object.
2. A new object goes through steps 2 to 5 of Map, alone, with its relationships to the existing objects.
3. A new global menu entry needs a written reason in the map's decision log. Without one, the feature lives on its object.
4. Write the **screen brief** for each screen the feature touches, the input of `impeccable shape`:
   `<screen>: serves <object>, view <list | detail | hub | form>, primary action <action>, links to <objects>, journeys <ids>`.
5. Update the map: matrices, navigation, any journey the feature shortens, and one line in the decision log.
6. For each journey the feature touches, hand off two follow-ups: the journey's E2E test (one test per journey, crossing objects, run with `dev-browser`), and its tracking (`product-tracking-skills:product-tracking-instrument-new-feature`, one event per hop).

Done when every screen of the feature has a brief, every touched journey has its test and tracking follow-up named, and the map shows the change.

## Audit

Follow [`references/silo-audit.md`](references/silo-audit.md). It inventories every route against the map, detects the silo signals, replays the key journeys and writes a ranked report. Restructuring starts only after the user approves the report. Visual consistency (`impeccable extract`, `audit`) comes after the structure is fixed, never before.

## Credit

The litmus test, broken objects and prioritisation decisions adapt the `ooux` skill by Siddarth Kengadaran (MIT License), itself built on Sophia Prater's ORCA process (ooux.com). See [`references/object-discovery.md`](references/object-discovery.md) for the notice.
