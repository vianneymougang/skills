# Focus and keyboard

Entries about where keyboard focus goes and what keys do. Focus that lands in the wrong place costs every keyboard and screen reader user a full Tab walk back, and it breaks shortcuts for everyone else.

## IX-06 Focus on open

**Cue.** A dialog, drawer, popover, menu or inline editor opens.

**Behavior.**
- Dialog and drawer: focus moves inside on open. By default it goes to the first focusable element. For a long dialog it goes to the heading or the content (a static element with `tabindex="-1"`), so the start is not scrolled out of view. For a destructive confirmation it goes to the least destructive button.
- Menu opened with Enter, Space or Down Arrow: focus goes to the first item. Opened with Up Arrow: the last item. Opened by mouse click: the menu gets focus, without a visible focus ring on an item.
- Modal content keeps Tab inside it until it closes.

**Primitives.**
- React Aria `Dialog` / `Modal`, `Menu`: built in (`FocusScope` with `contain`, `autoFocus`, `restoreFocus`).
- Radix `Dialog`, `DropdownMenu`, `Popover`: built in; `onOpenAutoFocus` overrides the target.
- Angular CDK: `cdkTrapFocus` with `cdkTrapFocusAutoCapture`; mark the target with `cdkFocusInitial`. CDK Menu handles menu focus.
- PrimeNG `Dialog`: `focusOnShow` (default true) and `focusTrap` (default true); focuses the first focusable element in the content, then footer, then header.

**Without a primitive.** Use the native `<dialog>` element with `showModal()`: it moves focus inside, makes the rest of the page inert, and closes on Escape. Add `autofocus` on the element that should get focus.

**Check.** Open each dialog and menu from the keyboard: the focus ring is inside it at once, on the element named above. Press Tab repeatedly in a modal: focus cycles inside and never reaches the page behind.

**Sources.**
- WAI-ARIA APG, Dialog (modal) pattern: https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/
- WAI-ARIA APG, Menu button pattern: https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/
- React Aria `FocusScope` source: https://raw.githubusercontent.com/adobe/react-spectrum/main/packages/react-aria/src/focus/FocusScope.tsx
- Radix Dialog: https://www.radix-ui.com/primitives/docs/components/dialog
- Angular CDK focus trap source: https://raw.githubusercontent.com/angular/components/main/src/cdk/a11y/focus-trap/focus-trap.ts
- PrimeNG Dialog source: https://raw.githubusercontent.com/primefaces/primeng/master/packages/primeng/src/dialog/dialog.ts

## IX-07 Focus restoration

**Cue.** Anything that took focus closes: dialog, drawer, menu, popover, inline editor, command palette. Also an item with focus is deleted or moved.

**Behavior.**
- On close, focus returns to the element that opened it, so the user continues where they were. This holds for Escape, the close button, a click outside, and completing the action.
- If that element no longer exists (the dialog deleted the row it came from), focus goes to the next logical place: the next row, or the previous one if it was the last, or the list's container. Never `<body>`.
- When a menu item opens a dialog, focus returns to the menu's trigger after the dialog closes, since the menu item no longer exists.

**Primitives.**
- React Aria: `FocusScope restoreFocus`, on by default in overlays. Recent versions accept a ref or a function for a custom target.
- Radix `Dialog`, `Popover`, `DropdownMenu`: built in; `onCloseAutoFocus` lets you redirect or cancel. A non-modal Radix dialog skips the return if the user clicked elsewhere.
- Angular CDK: `cdkTrapFocusAutoCapture` restores the previously focused element when the trap is destroyed. CDK Menu returns focus to the trigger on Escape.
- PrimeNG `Dialog`: the source shows no step that returns focus to the opener. Run the check, and if it fails, store `document.activeElement` on show and focus it in `onHide`.

**Without a primitive.** Save `document.activeElement` before opening. On close, after the overlay is removed, call `saved.focus()` if `saved.isConnected`, else focus the fallback. Native `<dialog>` restores focus to the opener on close in current browsers.

**Check.**
1. Open each overlay from the keyboard, close it three ways (Escape, close button, completing the action): after each, the focus ring is back on the trigger. `document.activeElement` is never `body`.
2. Delete a row from its row menu: focus lands on the neighbouring row, and pressing Tab or arrows continues in the list.

**Sources.**
- WAI-ARIA APG, Dialog (modal) pattern, focus on close: https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/
- React Aria `FocusScope` source: https://raw.githubusercontent.com/adobe/react-spectrum/main/packages/react-aria/src/focus/FocusScope.tsx
- Radix Dialog source (`onCloseAutoFocus`): https://raw.githubusercontent.com/radix-ui/primitives/main/packages/react/dialog/src/dialog.tsx
- Angular CDK focus trap source: https://raw.githubusercontent.com/angular/components/main/src/cdk/a11y/focus-trap/focus-trap.ts

## IX-08 Escape closes one layer

**Cue.** Overlays that stack: a menu inside a dialog, a popover inside a drawer, a submenu inside a menu, a select inside a form dialog.

**Behavior.** Escape closes only the topmost layer and returns focus to its trigger in the layer below. A second Escape closes the next layer. In a submenu, Left Arrow also closes it and returns to the parent item. Escape inside a text field with a dirty value inside a dialog clears or blurs the field before closing anything, or the dialog warns before discarding typed input.

**Primitives.** React Aria, Radix and Angular CDK (overlay keyboard dispatcher) all handle the stack. PrimeNG overlays each listen for Escape; test nested cases.

**Without a primitive.** Keep a stack of open layers. One `keydown` listener on `document` handles Escape for the top entry only and calls `stopPropagation`.

**Check.** Open a dialog, then a menu or select inside it. Press Escape: only the menu closes and focus is on its trigger inside the dialog. Press Escape again: the dialog closes and focus returns to its opener.

**Sources.**
- WAI-ARIA APG, Menu button pattern: https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/
- WAI-ARIA APG, Menubar pattern (Left Arrow closes a submenu): https://www.w3.org/WAI/ARIA/apg/patterns/menubar/

## IX-09 Arrow keys and typeahead in composites

**Cue.** Composite widgets: menus, listboxes, selects, tabs, toolbars, trees, grids, lists of cards the user moves through.

**Behavior.**
- The composite is one Tab stop. Arrow keys move inside it; Home and End jump to the ends.
- Typing a character moves to the next item starting with it; typing several characters quickly matches the prefix. The buffer resets after a pause (200 ms in Angular CDK, 1000 ms in React Aria and Radix). Recommended for every listbox, especially above seven options.
- Tab returns to the item last focused when coming back into the composite.

**Primitives.**
- React Aria: built in for `Menu`, `ListBox`, `GridList`, `Table`, `Tabs`, `Tree` (typeahead through `useTypeSelect`).
- Radix: built in for menus, `Select`, `Tabs`, `ToggleGroup`, `Toolbar`, `RadioGroup` (roving focus).
- Angular CDK: `ListKeyManager` / `FocusKeyManager` with `withTypeAhead()` (default 200 ms) and `withWrap()`; CDK Menu, CDK Listbox.
- PrimeNG: built in for its menus, `Listbox`, `Select`, `Tree`, `Table` keyboard mode.

**Without a primitive.** Roving tabindex: `tabindex="0"` on the current item, `-1` on the others, `focus()` on arrow keys. Or keep DOM focus on the container and point `aria-activedescendant` at the current item. Use Angular CDK's `ListKeyManager` or React Aria hooks rather than hand-writing typeahead.

**Check.** Tab into the widget: one stop. Arrows move, Home and End work, typing the first letters of an item jumps to it. Tab out and back: focus returns to the same item.

**Sources.**
- WAI-ARIA APG, Developing a keyboard interface: https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/
- WAI-ARIA APG, Listbox pattern (typeahead): https://www.w3.org/WAI/ARIA/apg/patterns/listbox/
- React Aria `useTypeSelect` source: https://raw.githubusercontent.com/adobe/react-spectrum/main/packages/react-aria/src/selection/useTypeSelect.ts
- Angular CDK `ListKeyManager` source: https://raw.githubusercontent.com/angular/components/main/src/cdk/a11y/key-manager/list-key-manager.ts

## IX-10 Keyboard shortcuts

**Cue.** A tool people use daily, with frequent actions on the object in view: create, assign, change status, archive, move between items.

**Behavior.**
- The frequent actions have single-key or modifier shortcuts that act on the focused or selected item, the one under the pointer in a list, or the open detail.
- Every shortcut is discoverable: shown next to the action in menus and tooltips, and listed in a help panel opened by `?` or from the command palette.
- Single-character shortcuts do nothing while focus is in a text field, and can be turned off or remapped (WCAG 2.1.4, A).
- Shortcuts follow platform modifiers: `⌘` on macOS, `Ctrl` elsewhere. They do not override browser or screen reader keys (`⌘L`, `⌘T`, `⌘W`).

**Primitives.** None of the four libraries ships a shortcut registry. React Aria's `Keyboard` component shows a shortcut in a menu item; Radix and PrimeNG leave it to the template. Use a small library (for example `tinykeys` or `hotkeys-js`) behind one app-level registry, so the help panel and menu labels read from the same list.

**Without a primitive.** One registry maps `{ keys, action, label, scope }`. A single `keydown` listener ignores events whose target is an input, textarea, select or `contenteditable`, matches the active scope, and calls the action. Menu items and tooltips render the `keys` from the registry.

**Check.**
1. Each frequent action shows its shortcut in its menu item or tooltip, and the help panel lists it.
2. Type the shortcut letter in a text field: the letter is typed and no action runs.
3. Use the shortcut on a selected list item: the action applies to that item.

**Sources.**
- WCAG 2.2, SC 2.1.4 Character key shortcuts: https://www.w3.org/WAI/WCAG22/Understanding/character-key-shortcuts.html
- Linear changelog, keyboard shortcuts help (2021): https://linear.app/changelog/2021-03-25-keyboard-shortcuts-help
- WAI-ARIA APG, Developing a keyboard interface (shortcut conflicts): https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/

## IX-11 Command palette

**Cue.** An app with more actions or objects than fit in its menus: more than a handful of commands, or many records the user jumps between.

**Behavior.**
- `⌘K` / `Ctrl+K` opens one search field over the app, from anywhere, including from inside other views.
- It searches both commands and objects (go to a client, create an invoice, change status of the current issue). Commands relevant to the current view and selection rank first.
- Each command shows its shortcut, so the palette teaches the shortcuts (IX-10).
- Focus stays in the input while arrows move the active result; Enter runs it; Escape closes and returns focus (IX-07).
- Results appear as the user types, with no submit, and an empty query shows recent items or suggested commands.

**Primitives.**
- React Aria `Autocomplete` wrapping a `Menu` inside a `Modal`; the React Aria docs build a command palette from it.
- `cmdk` (React): `Command.Dialog`, `Command.Input`, `Command.List`, `Command.Item`, `Command.Group`, `Command.Empty`, with `keywords` and a custom `filter`. Used with Radix Dialog.
- Angular: no command palette primitive. Build it from a CDK Overlay or PrimeNG `Dialog`, an input, and a CDK `Listbox` or `ActiveDescendantKeyManager`.

**Without a primitive.** A modal with a `combobox` input whose `aria-activedescendant` points into a `listbox` of results. Rank by match quality, then by context (actions on the current object), then by recency.

**Check.**
1. Press `⌘K` / `Ctrl+K` from three different screens: the palette opens with focus in the input.
2. Type a few letters of a command and of an object name: both appear; arrows move through them while the caret stays in the input; Enter runs the action.
3. Open it on a detail view: actions on that object are at the top.
4. Escape: the palette closes and focus is back where it was.

**Sources.**
- Linear changelog, New command menu (2019): https://linear.app/changelog/2019-12-18-new-command-menu
- React Aria command palette example: https://react-spectrum.adobe.com/react-aria/examples/command-palette.html
- React Aria Autocomplete: https://react-aria.adobe.com/Autocomplete
- cmdk README: https://raw.githubusercontent.com/pacocoursey/cmdk/main/README.md
- WAI-ARIA APG, Developing a keyboard interface (`aria-activedescendant`): https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/
