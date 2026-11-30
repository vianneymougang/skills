# Silo audit

The Audit mode of `product-map`. It reads the code and the running app, never edits them. Output: a ranked report, then an updated map once the user approves.

## 1. Route inventory

Find the router (Next.js `app/` directory, Angular route configs, React Router tree, native navigators) and list **every** route. For each route record: the object it serves, the view type (list, detail, hub, form, settings), the links into it, the links out of it, and the menu entry that reaches it if any. Links come from the code (`<Link>`, `routerLink`, `navigate(...)`, `href`), not from guesses.

Done when the route count in the inventory equals the route count in the router, and every route has an object or the tag `no-object`.

## 2. Silo signals

Check every route and every map row against each signal. Each hit is a finding.

| Signal | Test |
|---|---|
| Duplicate list | Two routes list the same object with different columns, filters or actions. |
| Second detail | The same object has two detail views, or opens a modal in one module and a page in another. |
| Missing relationship link | A relationship in the map has no link on one of the two detail views. |
| Orphan | A route reached only from the global menu, or from nowhere. |
| Dead end | A detail view with no link to any related object. |
| Feature menu entry | A menu label names a feature or module ("Billing", "Planning tool") instead of an object or a hub. |
| Stranded action | An action on an object is available only inside one module, not on the object's detail view. |
| Broken object | Shapeshifter, frankenobject, ghost or zombie (see `object-discovery.md`). |
| `no-object` route | A route that serves no object and is not a hub or settings. |
| Lost state | A list's filters, sort, tab or selected record live only in component state: reload or Back loses them, and the view cannot be shared by link. |
| Role module | A role gets its own module or menu section for an object other roles reach elsewhere, instead of a filtered view of the same object. |
| Untested journey | A key journey with no E2E test that crosses its objects, or no tracking on its hops. |

Done when every signal has been tested on every route and the map's relationships.

## 3. Journey replay

Replay each key journey of the map in the running app with `dev-browser` (global rules), or, if the app cannot run, by following links in the code. At each hop note the screen, the link used, and whether the global menu was needed. A journey with no map yet: take the 3 to 5 most frequent tasks from `PRODUCT.md` or ask the user.

Done when each journey has a measured menu-hop count and the hops that broke the flow are named.

## 4. Report

Write `docs/product-map-audit-YYYY-MM-DD.md`:

- Summary: routes, objects, findings by signal, menu hops per journey before the fix.
- Findings ranked: first those that add menu hops to a key journey, then duplicates and broken objects, then the rest. Each finding gives the route or file, the signal, and the proposed fix: add contextual link, merge lists, move action to the object detail, rename, nest under parent, remove menu entry, delete zombie.
- Target navigation: the menu and home after the fixes, and the expected menu hops per journey.

Show the summary and the top findings to the user. Restructuring starts on their approval, fix by fix or as a batch they choose. After the fixes land, update `docs/product-map.md` and replay the journeys again; the audit is closed when the measured menu hops match the target.
