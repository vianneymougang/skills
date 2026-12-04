# Pointer

Entries about the mouse and touch: when hover content opens and closes, how submenus survive a diagonal path, and how big a target must be. Timings are given as ranges with the library defaults that sit inside them; pick one value per app and reuse it.

## IX-01 Hover intent delay

**Cue.** Content that opens on hover: tooltip, hover card, a menu or panel that opens on hover.

**Behavior.**
- Hover *feedback* on the trigger itself (background, cursor) shows within 100 ms, with no delay.
- Hover *content* opens only after the pointer rests on the trigger for 300 to 700 ms, so a pointer passing through on its way elsewhere opens nothing. A click opens it at once, with no delay.
- Content stays open while the pointer moves from the trigger onto it, and closes only after the pointer has been away for about 300 to 500 ms.
- The content can be dismissed with Escape without moving the pointer, and keyboard focus on the trigger opens it too (WCAG 1.4.13: dismissible, hoverable, persistent).

**Primitives.**
- Radix Tooltip: `delayDuration`, default 700 ms. Radix HoverCard: `openDelay` 700 ms, `closeDelay` 300 ms.
- React Aria `TooltipTrigger`: `delay`, default 1500 ms, `closeDelay` 500 ms. 1500 ms suits icon-only toolbars where users mostly know the icons; lower it to 500 to 700 ms for labels people need.
- PrimeNG `pTooltip`: `showDelay` and `hideDelay` exist but default to no delay. Set them explicitly.
- Angular CDK: no tooltip. Angular Material `matTooltip` has `matTooltipShowDelay` and `matTooltipHideDelay`.

**Without a primitive.** Start a timer on `pointerenter` (ignore `pointerType === 'touch'`), open when it fires, cancel it on `pointerleave`. On leave of an open item, start a close timer and cancel it when the pointer enters the content. Mirror both on `focus` and `blur`, and close on Escape.

**Check.**
1. Sweep the pointer across the trigger in one fast motion: nothing opens.
2. Rest on it: content opens after the chosen delay, not before.
3. Move from trigger onto the content across the gap: it stays open.
4. Tab to the trigger: content opens. Press Escape: it closes and focus stays on the trigger.

**Sources.**
- NN/g, Timing guidelines for exposing hidden content: https://www.nngroup.com/articles/timing-exposing-content/
- NN/g, Response times, the 3 important limits: https://www.nngroup.com/articles/response-times-3-important-limits/
- WCAG 2.2, SC 1.4.13 Content on hover or focus: https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html
- Radix Tooltip source: https://raw.githubusercontent.com/radix-ui/primitives/main/packages/react/tooltip/src/tooltip.tsx
- Radix HoverCard source: https://raw.githubusercontent.com/radix-ui/primitives/main/packages/react/hover-card/src/hover-card.tsx
- React Stately tooltip state: https://raw.githubusercontent.com/adobe/react-spectrum/main/packages/react-stately/src/tooltip/useTooltipTriggerState.ts
- PrimeNG Tooltip: https://primeng.dev/tooltip

## IX-02 Tooltip warm-up

**Cue.** Several tooltips sit side by side: a toolbar, a row of icon buttons, a sidebar in icon mode.

**Behavior.** The first tooltip waits for the full delay. Once one tooltip has opened, moving to a neighbour opens its tooltip at once, without animation, for a short window (300 to 500 ms) after the previous one closed. Only one tooltip is open at a time.

**Primitives.**
- Radix: wrap the toolbar in `Tooltip.Provider` and set `skipDelayDuration` (default 300 ms).
- React Aria: built in. A global "warm" flag makes later tooltips open instantly and resets 500 ms after the last one closes.
- PrimeNG, Angular Material: not built in.

**Without a primitive.** Keep one module-level `warmUntil` timestamp. When a tooltip closes, set it to now plus 300 ms. A tooltip opening before `warmUntil` skips its delay and its entry animation.

**Check.** Rest on the first icon until its tooltip opens, then slide to the next icon: its tooltip appears with no wait and the first one is gone. Leave the toolbar for a second and come back: the delay applies again.

**Sources.**
- Radix Tooltip, `skipDelayDuration`: https://raw.githubusercontent.com/radix-ui/primitives/main/packages/react/tooltip/src/tooltip.tsx
- React Stately tooltip state (`TOOLTIP_COOLDOWN = 500`): https://raw.githubusercontent.com/adobe/react-spectrum/main/packages/react-stately/src/tooltip/useTooltipTriggerState.ts

## IX-03 Submenu safe triangle

**Cue.** Any menu with nested submenus: dropdown menus, context menus, menubars, mega menus.

**Behavior.** When the pointer leaves a parent item and heads for its open submenu, the path often crosses sibling items. A naive menu switches submenus on each sibling it touches, and the user has to move in an L shape. A correct menu keeps the current submenu open while the pointer is inside the triangle formed by the pointer and the near edge of the submenu, and moving toward it. If the pointer stops or turns away, the sibling under it takes over after about 300 ms (1000 ms in React Aria). The submenu itself opens on hover after 100 to 200 ms, so sweeping down a list does not flash every submenu.

**Primitives.**
- React Aria `SubmenuTrigger` (`useSafelyMouseToSubmenu`): built in. Compares the angle of the pointer's movement with the angles to the submenu's top and bottom corners, with 15° padding; after two consistent moves it sets `pointer-events: none` on the parent menu so siblings cannot steal hover; gives up after 1000 ms. Mouse only; submenu open `delay` 200 ms.
- Radix `DropdownMenu.Sub`, `ContextMenu.Sub`, `Menubar.Sub`: built in. On leave it builds a polygon from the exit point and the submenu's four corners; siblings ignore hover while the pointer is inside it and heading toward the submenu; the grace period ends after 300 ms. Submenus open after 100 ms. Not mentioned in the docs; it is in `menu.tsx`.
- Angular CDK Menu: opt-in. Add `cdkTargetMenuAim` to the `cdkMenu` or `cdkMenuBar`. Samples every 3rd mouse move, keeps 5 points, closes the sibling after 300 ms if the pointer stops short.
- PrimeNG TieredMenu, Menubar, ContextMenu, MegaMenu: not built in. Submenus switch on `mouseenter`. Options: build menus with Angular CDK Menu and style them, or turn off `autoDisplay` so submenus open on click.
- Angular Material `mat-menu`: not built in.

**Without a primitive.** Follow the React Aria approach, which is the most complete public write-up:
1. On `pointermove` over the parent menu (mouse only, throttled to about 50 ms), compute the angle from the pointer to the submenu's top and bottom corners on the facing side, widened by about 15°.
2. If the movement vector's angle falls between them, count a valid move; otherwise decrement.
3. After two valid moves, set `pointer-events: none` on the parent menu (the submenu keeps its own) so sibling items get no hover.
4. Restore pointer events when the pointer enters the submenu, when moves stop being valid, or after a timeout (300 to 1000 ms). Then dispatch a synthetic `pointerover` at the current position so the item under the pointer reacts.

A simpler variant, from the Smashing article: render an invisible `position: fixed` SVG triangle between the pointer and the submenu with `pointer-events` on its path only, updated on each move; it catches the pointer before the siblings do. It handles the geometry but not the stop-short timeout.

**Check.**
1. Open a submenu from an item in the middle of the menu. Move the pointer diagonally to an item low in the submenu, crossing two siblings: the submenu stays open and the target item is reachable without an L-shaped path.
2. Move off the parent item straight down onto a sibling and stop: within about 300 ms (1 s in React Aria) the sibling's submenu replaces the first.
3. Sweep the pointer quickly down the parent menu: submenus do not flash open one after another.
4. On a touch viewport, tapping a parent item opens its submenu and nothing depends on the triangle.

**Sources.**
- React Aria blog, Creating a pointer-friendly submenu experience: https://react-spectrum.adobe.com/blog/creating-a-pointer-friendly-submenu-experience.html
- React Aria source: https://raw.githubusercontent.com/adobe/react-spectrum/main/packages/react-aria/src/menu/useSafelyMouseToSubmenu.ts and https://raw.githubusercontent.com/adobe/react-spectrum/main/packages/react-aria/src/menu/useSubmenuTrigger.ts
- Radix Menu source (`GraceIntent`, `isPointInPolygon`): https://raw.githubusercontent.com/radix-ui/primitives/main/packages/react/menu/src/menu.tsx
- Angular CDK Menu, Smart Menu Aim: https://raw.githubusercontent.com/angular/components/main/src/cdk/menu/menu.md and https://raw.githubusercontent.com/angular/components/main/src/cdk/menu/menu-aim.ts
- Smashing Magazine, Better context menus with safe triangles (2023): https://www.smashingmagazine.com/2023/08/better-context-menus-safe-triangles/
- Ben Kamens, jQuery-menu-aim, the original technique from Amazon's mega dropdown (300 ms delay, 75 px tolerance): https://raw.githubusercontent.com/kamens/jQuery-menu-aim/master/jquery.menu-aim.js
- PrimeNG TieredMenu source: https://raw.githubusercontent.com/primefaces/primeng/master/packages/primeng/src/tieredmenu/tieredmenu.ts

## IX-04 Target size

**Cue.** Icon buttons, inline row actions, close buttons, checkboxes in dense tables, any control used on a touch viewport.

**Behavior.**
- Every target is at least 24 × 24 CSS px, or has enough empty space that a 24 px circle centred on it touches no other target (WCAG 2.2 SC 2.5.8, AA).
- Primary actions and anything used on touch reach 44 × 44 CSS px (WCAG SC 2.5.5, AAA; Apple's iOS default of 44 pt) or 48 × 48 dp on Android.
- A small visible icon can keep its look: grow the hit area with padding or a transparent pseudo-element, without moving the layout.

**Primitives.** No primitive enforces this; it comes from the theme's size tokens. Check the "small" sizes of the library's buttons and the row height of dense tables.

**Without a primitive.** `.icon-button { position: relative } .icon-button::after { content: ""; position: absolute; inset: -8px }` grows a 24 px icon to a 40 px target. Keep the inset smaller than half the gap to the next target, or the areas overlap.

**Check.** In devtools, inspect each icon-only control and inline action: the box that receives clicks (including pseudo-elements) is at least 24 × 24 px, or spaced so the 24 px circles do not overlap. On a 375 px wide viewport, the main actions measure at least 44 × 44 px.

**Sources.**
- WCAG 2.2, SC 2.5.8 Target size (minimum): https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html
- WCAG 2.2, SC 2.5.5 Target size (enhanced): https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html
- Apple Human Interface Guidelines, Accessibility (hit targets): https://developer.apple.com/design/human-interface-guidelines/accessibility
- Android developers, Make apps more accessible (48 dp): https://developer.android.com/guide/topics/ui/accessibility/apps

## IX-05 Hover never the only path

**Cue.** Row actions that appear on hover, menus that open on hover only, information shown only in a tooltip.

**Behavior.** Anything revealed on hover is also reachable by keyboard focus and on touch. Row actions revealed on hover also appear when the row or a control inside it has focus (`:focus-within`), and are always visible on devices without hover. A tooltip never holds information needed to complete a task; that goes in visible text.

**Primitives.** Tooltips in React Aria and Radix open on focus. Hover-revealed row actions are app code in every library.

**Without a primitive.** Reveal with `.row:hover .actions, .row:focus-within .actions { opacity: 1 }`, and wrap the hover-only hiding in `@media (hover: hover) and (pointer: fine)` so touch devices always see the actions.

**Check.**
1. Tab through a list: each row's actions become visible when focus enters the row, and are reachable with Tab.
2. In a mobile emulation (touch, no hover), every action visible on desktop hover is visible or reachable with one tap.

**Sources.**
- WCAG 2.2, SC 1.4.13 Content on hover or focus: https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html
- MDN, `hover` media feature: https://developer.mozilla.org/en-US/docs/Web/CSS/@media/hover
