---
name: interaction-details
description: Interaction details, the small behaviors that make a web app feel fast and forgiving, like a submenu that stays open on a diagonal path, focus that returns where it was, undo instead of a confirm dialog. Use while building menus, popovers, lists, forms and navigation, or to audit an existing web interface for how it feels to use.
---

# Interaction details

Products people enjoy using get dozens of small behaviors right: a submenu that survives a diagonal mouse path, a tooltip that waits for intent, focus that lands back on the button that opened a dialog, a delete that offers undo instead of asking "are you sure?". Each one is invisible when present and irritating when missing. This skill is a catalog of those behaviors, each with the numbers, the primitive that already ships it, and a **check** that proves it works.

The catalog lives in four files, indexed below. Every entry has the same parts: **cue** (when it applies), **behavior** (what correct looks like, with numbers), **primitives** (which libraries ship it), **without a primitive** (how to build it), **check** (a test you can run), **sources**.

Two rules hold in every mode:

- **Primitive first.** Before writing any behavior from this catalog by hand, check whether the project's component library already ships it. React Aria, Radix, PrimeNG and Angular CDK cover most entries; [`references/primitives.md`](references/primitives.md) says which. Pick the primitive that includes the behavior, or switch primitives, over re-implementing it. Hand-written code is the fallback for a missing primitive, and it follows the entry's "without a primitive" section.
- **Checked, not claimed.** An entry counts as applied when its check passes in a browser, by hand or in an E2E test. Reading the code and believing it works does not count.

## Pick the mode

- A screen or component is being built or about to be → **Build**.
- An interface exists and the user asks how it feels, why it is annoying, or to polish its interactions → **Audit**.

## Build

1. **Inventory the components** the screen uses: menus, submenus, popovers, tooltips, dialogs, lists and tables, forms, links to other routes, destructive actions. Done when each component is listed with the library it comes from, or "custom".
2. **Match entries.** For each component, scan the index below and keep every entry whose cue matches. Done when each component has its list of entry IDs, or "none".
3. **Choose primitives.** For each kept entry, read its primitives row. When the project's library ships it, use that component and set the props the entry names. When it does not, say so to the user and propose the swap (for example, Angular CDK Menu with `cdkTargetMenuAim` in place of a PrimeNG TieredMenu) before building by hand. Done when each kept entry is marked `primitive: <component and props>` or `custom`.
4. **Build.** Apply each entry. Custom ones follow their "without a primitive" section.
5. **Run every check** of every kept entry. Done when each check passes, or the failure is reported with the entry ID.

Cite entries by ID in commits, tickets and code comments (`// IX-03: safe triangle, see interaction-details`) so the reason behind a delay or a timeout survives the next refactor.

## Audit

1. **Inventory** as in Build step 1, from the running app and its code.
2. **Run the check** of every entry whose cue matches a component. Use a real browser: pointer, keyboard and a narrow touch viewport.
3. **Report** one finding per failed check: entry ID, component and location, what happened, what the check expected, and the fix (primitive swap or custom build). Rank by severity:
   - `blocking`: data loss or a dead end (no undo and no confirm on a destructive action, focus lost to `<body>` after a dialog closes, a menu that cannot be reached by keyboard);
   - `significant`: the user notices friction on every use (submenu closes on diagonal paths, scroll position lost on Back, spinner on every click);
   - `minor`: noticed only by attentive users (tooltip delay off, no prefetch).

   Done when every matching entry has a pass or a finding.
4. **Fix** only after the user approves the report, in severity order, then rerun the failed checks.

## Index

| ID | Entry | Cue | File |
| --- | --- | --- | --- |
| IX-01 | Hover intent delay | Content that opens on hover: tooltip, hover card, menu on hover | [pointer](references/pointer.md) |
| IX-02 | Tooltip warm-up | Several tooltips side by side, toolbars, icon rows | [pointer](references/pointer.md) |
| IX-03 | Submenu safe triangle | Any menu with nested submenus, mega menus | [pointer](references/pointer.md) |
| IX-04 | Target size | Icon buttons, inline actions, dense rows, touch viewports | [pointer](references/pointer.md) |
| IX-05 | Hover never the only path | Actions revealed on hover, hover-only menus | [pointer](references/pointer.md) |
| IX-06 | Focus on open | Dialog, popover, menu, drawer opens | [focus](references/focus.md) |
| IX-07 | Focus restoration | Any overlay or inline editor closes, an item is deleted | [focus](references/focus.md) |
| IX-08 | Escape closes one layer | Stacked overlays, menus in dialogs | [focus](references/focus.md) |
| IX-09 | Arrow keys and typeahead in composites | Menus, listboxes, tabs, trees, grids | [focus](references/focus.md) |
| IX-10 | Keyboard shortcuts | Frequent actions in a tool used daily | [focus](references/focus.md) |
| IX-11 | Command palette | An app with more than a handful of actions or objects | [focus](references/focus.md) |
| IX-12 | Undo over confirm | Delete, archive, move, bulk edit | [feedback](references/feedback.md) |
| IX-13 | Optimistic update | Toggles, renames, reorders, likes, status changes | [feedback](references/feedback.md) |
| IX-14 | Delayed loading indicator | Any wait that is usually short | [feedback](references/feedback.md) |
| IX-15 | Prefetch on intent | Links and rows that open another route or detail | [feedback](references/feedback.md) |
| IX-16 | Scroll restoration | Back or forward to a list, returning from a detail | [continuity](references/continuity.md) |
| IX-17 | State survives navigation | Filters, sort, tabs, selection, expanded rows, drafts | [continuity](references/continuity.md) |
| IX-18 | Transitions that keep context | List to detail, expand in place, reorder | [continuity](references/continuity.md) |
| IX-19 | No layout shift under the pointer | Content that loads, grows or reorders near where the user aims | [continuity](references/continuity.md) |

## Scope

This skill covers behavior and timing. Visual design, the full set of component states (hover, focus, disabled, loading, error), motion style and edge-case hardening are out of scope: if the `impeccable` skill is installed, its `polish`, `animate` and `harden` references cover them, and this skill supplies only what they lack.
