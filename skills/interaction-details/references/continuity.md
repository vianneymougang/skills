# Continuity

Entries about keeping the user's place: where they were scrolled, what they had filtered and selected, how one view becomes the next, and whether the thing they aim at stays put. Losing any of these makes the user redo work they already did.

## IX-16 Scroll restoration

**Cue.** Back or Forward to a list or feed, returning from a detail to its list, switching tabs that each hold a scrolled list.

**Behavior.**
- Back and Forward return to the exact scroll position the user left, including in infinite or virtualized lists, and in scrollable panels inside the page, not only the window.
- A new navigation (a link, not Back) starts at the top, or at the anchor in the URL.
- The restored position waits for the content to render: restoring before the data arrives lands at the top.
- When content changed since the visit (new items above), the item the user was looking at stays in view, not the pixel offset.

**Primitives.**
- React Router: `<ScrollRestoration>` (keys positions by `location.key` by default; `getKey` changes that, for example to keep one position per pathname).
- TanStack Router: `scrollRestoration: true`; mark inner scroll containers with `data-scroll-restoration-id`; `resetScroll` per navigation.
- Angular Router: `provideRouter(routes, withInMemoryScrolling({ scrollPositionRestoration: 'enabled', anchorScrolling: 'enabled' }))`. The default is `'disabled'`. Window only; inner containers need code.
- Browsers restore window scroll on Back by default (`history.scrollRestoration = 'auto'`), and a page served from the back/forward cache comes back whole. Both break when the app renders lists asynchronously.
- Virtualized lists (TanStack Virtual, CDK `cdk-virtual-scroll-viewport`, PrimeNG `virtualScroll`): store the first visible index and restore with `scrollToIndex`.

**Without a primitive.** Before each navigation, save `{ key: history.state key, top, firstVisibleId }` to `sessionStorage` for each scroll container. On Back, after the list's data renders, scroll the saved item into view, falling back to `top`. Avoid `unload` handlers so the page stays eligible for the back/forward cache.

**Check.** Scroll a long list to the middle, open an item, press Back: the same items are in view, with no jump to the top and no visible scroll animation. Repeat with an inner scroll panel and with a list that loads more on scroll. Then follow a regular link to the same list: it starts at the top.

**Sources.**
- NN/g, Designing scroll behavior, when to save a user's place: https://www.nngroup.com/articles/saving-scroll-position/
- NN/g, Infinite scrolling, when to use it: https://www.nngroup.com/articles/infinite-scrolling-tips/
- MDN, `History.scrollRestoration`: https://developer.mozilla.org/en-US/docs/Web/API/History/scrollRestoration
- React Router, ScrollRestoration: https://reactrouter.com/api/components/ScrollRestoration
- TanStack Router, Scroll restoration: https://tanstack.com/router/latest/docs/framework/react/guide/scroll-restoration
- Angular, InMemoryScrollingOptions: https://angular.dev/api/router/InMemoryScrollingOptions
- web.dev, Back/forward cache: https://web.dev/articles/bfcache

## IX-17 State survives navigation

**Cue.** Filters, sort, search query, active tab, page number, selected rows, expanded rows, panel sizes, unsent form drafts.

**Behavior.**
- View state that defines *what* is shown (filters, sort, query, tab, page) lives in the URL query string, so Back restores it, a reload keeps it, and a link shares it. Changing a filter uses `replaceState` for keystrokes and `pushState` for committed choices, so Back is not flooded with one entry per character.
- Transient state (selection, expanded rows, scroll inside a panel) survives a round trip to a detail and back within the session, kept in memory or `sessionStorage`.
- Text typed into a form or comment box survives an accidental navigation or reload: it is saved as a draft and restored, or the app asks before leaving with unsaved input.
- Data shown again after Back is refreshed in the background, without replacing the restored view with a loading state.

**Primitives.**
- TanStack Router: typed search params with `validateSearch`; Angular Router: `queryParams` with `queryParamsHandling: 'merge'`; React Router: `useSearchParams`.
- PrimeNG `Table`: `stateKey` with `stateStorage: 'session' | 'local'` keeps sort, filters, pagination, selection and column widths.
- React Aria and Radix components are controllable (`selectedKeys`, `value`, `expandedKeys`), so their state can be lifted into the URL or a store; they do not persist it themselves.
- Back/forward cache restores the whole page, JavaScript state included, when the page is eligible.

**Without a primitive.** Parse the query string into the view's state on load and write it back on change. Keep a per-route `sessionStorage` entry for selection and expansion keyed by the URL. Save drafts on input (debounced) keyed by object ID, clear them on submit.

**Check.**
1. Apply a filter, a sort and a second tab, open an item, press Back: all three are as you left them. Reload: still there. Copy the URL into a new window: same view.
2. Select three rows, open one, go Back: the three rows are still selected.
3. Type in a comment box, reload the page: the text is still there, or the app warned before reloading.

**Sources.**
- NN/g, Alternatives to pagination on product-listing pages (pogo-sticking, keeping the user's spot): https://www.nngroup.com/articles/alternatives-pagination-listing-pages/
- web.dev, Back/forward cache: https://web.dev/articles/bfcache
- PrimeNG Table, stateful: https://primeng.dev/table
- Angular, InMemoryScrollingOptions and router features: https://angular.dev/api/router/InMemoryScrollingOptions

## IX-18 Transitions that keep context

**Cue.** List to detail, expanding a card in place, opening a side panel, reordering or filtering a list, moving between sibling tabs or steps.

**Behavior.**
- The transition shows where the new view came from: the detail grows from the clicked card or row, a side panel slides from its edge, siblings move along one axis in the direction of travel, reordered items slide to their new position instead of jumping.
- The transition is short (about 150 to 300 ms), never blocks input, and can be interrupted by the next click.
- With `prefers-reduced-motion: reduce`, spatial movement is replaced by a short cross-fade or removed; the state change itself still happens.
- Motion style, easing and timing scales belong to the design system (in `impeccable`, the `animate` reference); this entry asks only that the transition preserves where things are.

**Primitives.**
- View Transitions API: `document.startViewTransition()` for same-document changes; `@view-transition { navigation: auto }` for cross-document navigations. Give the source and destination elements the same `view-transition-name` to morph one into the other.
- Angular Router: `withViewTransitions()`. React: `<ViewTransition>` (check its release status in the React version used).
- List reorder: FLIP animation, or a layout animation from the motion library the project uses.

**Without a primitive.** FLIP: measure the element's first position, apply the change, measure the last position, set a `transform` that inverts the difference, then transition the transform to none.

**Check.**
1. Click a card that opens a detail: the motion visibly connects the card to the detail; clicking Back runs the reverse.
2. Click twice quickly during a transition: the second click is honored, the UI does not wait.
3. Turn on reduced motion in the OS or devtools rendering panel: no element travels across the screen, and the state still changes.

**Sources.**
- MDN, View Transition API: https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API
- Chrome for Developers, View transitions: https://developer.chrome.com/docs/web-platform/view-transitions
- Apple HIG, Motion ("add motion purposefully", "let people cancel motion"): https://developer.apple.com/design/human-interface-guidelines/motion
- Material Design 3, Transition patterns (container transform, shared axis, fade through): https://m3.material.io/styles/motion/transitions/transition-patterns
- MDN, `prefers-reduced-motion`: https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion
- React, ViewTransition: https://react.dev/reference/react/ViewTransition

## IX-19 No layout shift under the pointer

**Cue.** Content that loads late, grows or reorders near where the user is about to click: images, banners, async rows above the fold, live lists, toolbars whose buttons change with selection.

**Behavior.**
- Space for late content is reserved before it arrives (fixed aspect ratio, skeleton of the final size), so nothing below moves.
- New items in a live list do not push the item under the pointer: they wait behind a "3 new items" control, or insert below the viewport, or the list keeps its scroll anchor on the visible item.
- A toolbar that changes with selection keeps the position of the actions that remain, so a second click lands on the same action.
- Shifts caused by the user's own click (expand a section) are fine; shifts during hover or scroll are not.

**Primitives.**
- CSS `overflow-anchor` (on by default in Chromium and Firefox) keeps the visible item in place when content is inserted above, in scroll containers.
- `aspect-ratio` and `width`/`height` attributes on images and embeds.
- Component libraries position overlays with collision detection (Floating UI in Radix and React Aria, CDK Overlay, PrimeNG overlays), so popovers flip instead of covering their trigger; no library prevents shifts in app content.

**Without a primitive.** Reserve space with `min-height` or `aspect-ratio`; buffer incoming live items and insert them on user request; keep toolbar slots fixed and disable an action instead of removing it when it does not apply.

**Check.** Record a load and a typical session in the devtools Performance panel with the Layout Shifts track on, or log `PerformanceObserver({ type: 'layout-shift' })` entries: no shift without `hadRecentInput` above 0.05 in the area the user interacts with. By hand, aim at a row while new data arrives: the row stays under the pointer.

**Sources.**
- web.dev, Cumulative Layout Shift (500 ms input exclusion, `hadRecentInput`): https://web.dev/articles/cls
- web.dev, Optimize CLS (shifts during hover and scroll count): https://web.dev/articles/optimize-cls
- MDN, `overflow-anchor`: https://developer.mozilla.org/en-US/docs/Web/CSS/overflow-anchor
