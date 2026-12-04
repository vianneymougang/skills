# Primitives coverage

Which component libraries ship each catalog entry, so the Build mode can pick a primitive before writing code. Checked against each library's source on its main branch in November 2026; behavior changes between versions, so each entry's check stays the proof.

Legend: **yes** built in and on by default · **opt-in** built in, needs a prop or directive · **partial** some of the behavior, the entry says what is missing · **no** app code.

| ID | Entry | React Aria | Radix | Angular CDK | PrimeNG |
| --- | --- | --- | --- | --- | --- |
| IX-01 | Hover intent delay | yes (`TooltipTrigger delay` 1500 ms) | yes (`delayDuration` 700 ms, HoverCard 700/300 ms) | no tooltip | opt-in (`showDelay`, `hideDelay`, default none) |
| IX-02 | Tooltip warm-up | yes | opt-in (`Tooltip.Provider skipDelayDuration`) | no | no |
| IX-03 | Submenu safe triangle | yes (`SubmenuTrigger`) | yes (`*.Sub`) | opt-in (`cdkTargetMenuAim`) | no (TieredMenu, Menubar, ContextMenu, MegaMenu) |
| IX-04 | Target size | theme | theme | theme | theme |
| IX-05 | Hover never the only path | partial (tooltips open on focus) | partial (tooltips open on focus) | no | partial (`tooltipEvent: 'both'`) |
| IX-06 | Focus on open | yes | yes | opt-in (`cdkTrapFocusAutoCapture`, `cdkFocusInitial`) | yes (`focusOnShow`, `focusTrap`) |
| IX-07 | Focus restoration | yes (`restoreFocus`) | yes (`onCloseAutoFocus`) | opt-in (`cdkTrapFocusAutoCapture`); CDK Menu yes | check: not found in Dialog source |
| IX-08 | Escape closes one layer | yes | yes | yes (overlay keyboard dispatcher) | partial: test nested overlays |
| IX-09 | Arrow keys and typeahead | yes | yes | opt-in (`ListKeyManager.withTypeAhead()`); CDK Menu, Listbox yes | yes |
| IX-10 | Keyboard shortcuts | partial (`Keyboard` label in menu items) | no | no | no |
| IX-11 | Command palette | opt-in (`Autocomplete` + `Menu` in a `Modal`) | no (pair with `cmdk`) | no (build from Overlay + Listbox) | no |
| IX-12 | Undo over confirm | toast only (`ToastQueue`) | toast only (`Toast.Action`, 5000 ms) | no (Angular Material `MatSnackBar` has actions) | toast only (`Toast`, `life` 3000 ms) |
| IX-13 | Optimistic update | data layer: React `useOptimistic`, TanStack Query | same | data layer: TanStack Query for Angular; `resource` has no rollback | same as Angular CDK |
| IX-14 | Delayed loading indicator | data layer: `useTransition`, `spin-delay` | same | no | no (spinners show at once) |
| IX-15 | Prefetch on intent | router: TanStack Router, React Router, Next.js | same | router: no hover strategy in Angular Router | same as Angular CDK |
| IX-16 | Scroll restoration | router: `<ScrollRestoration>`, TanStack Router | same | router: `withInMemoryScrolling` (window only) | same as Angular CDK |
| IX-17 | State survives navigation | controllable state, router search params | same | router query params | partial (`Table stateKey`, `stateStorage`) |
| IX-18 | Transitions that keep context | View Transitions API, React `<ViewTransition>` | same | Angular Router `withViewTransitions()` | same as Angular CDK |
| IX-19 | No layout shift | overlay positioning only | overlay positioning only | overlay positioning only | overlay positioning only |

## Choosing when the library lacks an entry

- **PrimeNG app with nested menus (IX-03).** Prefer Angular CDK Menu with `cdkTargetMenuAim`, styled with the PrimeNG theme tokens, for menus that have submenus. Keep PrimeNG menus for flat ones. Second choice: PrimeNG with `autoDisplay` off, so submenus open on click and need no triangle.
- **Radix or React Aria app without a command palette (IX-11).** React Aria: `Autocomplete`. Radix: `cmdk` inside Radix `Dialog`.
- **Angular app and data-heavy writes (IX-13).** TanStack Query for Angular gives snapshots and rollback; hand-written rollback around `resource` is the fallback.
- **Any app, undo (IX-12).** No library ships undo logic. The toast comes from the library; the `apply` / `revert` command is app code.

## Sources

Each row's values come from the sources listed under the entry in `pointer.md`, `focus.md`, `feedback.md` and `continuity.md`. Library repositories:

- React Aria: https://github.com/adobe/react-spectrum
- Radix Primitives: https://github.com/radix-ui/primitives
- Angular CDK: https://github.com/angular/components/tree/main/src/cdk
- PrimeNG: https://github.com/primefaces/primeng
