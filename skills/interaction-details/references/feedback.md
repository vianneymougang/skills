# Feedback

Entries about what happens between a click and its result: whether to ask first or offer undo, whether to wait for the server, when to show a spinner, and how to make the next screen ready before the click. The reference points are Nielsen's limits: under 100 ms feels instant, under 1 s keeps the flow of thought, past 10 s loses attention.

## IX-12 Undo over confirm

**Cue.** Delete, archive, remove from a list, move, bulk edit, status change: any frequent action the user may regret.

**Behavior.**
- The action runs at once, with no "Are you sure?" dialog. A toast or snackbar names what happened ("Invoice INV-204 deleted") and offers **Undo**.
- Undo restores the exact prior state, including position in the list and selection, and focus returns to the restored item.
- The undo window lasts long enough to read and react: 5 to 10 s, and the toast stays while the pointer is over it or focus is inside it. For keyboard and screen reader users, the toast does not auto-dismiss while it holds the only Undo, or Undo is also reachable another way (a shortcut such as `⌘Z`, or the item's history).
- The server-side delete is either deferred until the window closes, or reversible (soft delete with a restore endpoint).
- A confirm dialog stays only for rare actions that cannot be undone (delete a workspace, send money, publish to others). It names the object and the consequence, and its default button is the safe one.

**Primitives.**
- Toast with an action: Radix `Toast` (`duration` default 5000 ms, pauses on hover and focus; `Toast.Action` requires `altText`, for example "Undo (Alt+U)"), React Aria `ToastRegion` / `ToastQueue`, PrimeNG `Toast` (`life` default 3000 ms; raise it for undo, or set `sticky`), Angular Material `MatSnackBar` with an action (its docs advise against a `duration` when an action is present).
- Undo logic itself is app code in every library: a command with `do` and `undo`, or a soft delete.

**Without a primitive.** Model each undoable action as `{ apply(), revert(), label }`. Apply it optimistically (IX-13), push it on a stack, show the toast. Undo calls `revert()` and pops it. Commit to the server after the window, or call the restore endpoint on undo.

**Check.**
1. Delete an item: no dialog; a toast names the item and offers Undo; the item is gone from the list.
2. Click Undo within the window: the item returns at the same position, selected as before, with focus on it.
3. Hover the toast and wait past its duration: it stays. Tab to it: it stays and Undo is reachable.
4. Reload after the window closes: the deletion persisted. Reload after Undo: the item exists.

**Sources.**
- Aza Raskin, Never use a warning when you mean undo (A List Apart, 2007): https://alistapart.com/article/neveruseawarning/
- Apple HIG, Alerts ("avoid displaying alerts for common, undoable actions"): https://developer.apple.com/design/human-interface-guidelines/alerts
- Apple HIG, Undo and redo: https://developer.apple.com/design/human-interface-guidelines/undo-and-redo
- NN/g, Confirmation dialogs can prevent user errors, if not overused: https://www.nngroup.com/articles/confirmation-dialog/
- Jetpack Compose snackbar durations (Short 4 s, Long 10 s): https://raw.githubusercontent.com/androidx/androidx/androidx-main/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/SnackbarHost.kt
- Angular Material snack bar guide: https://raw.githubusercontent.com/angular/components/main/src/material/snack-bar/snack-bar.md
- Radix Toast source: https://raw.githubusercontent.com/radix-ui/primitives/main/packages/react/toast/src/toast.tsx
- PrimeNG Toast: https://primeng.dev/toast

## IX-13 Optimistic update

**Cue.** Small, frequent writes that almost always succeed: toggle, checkbox, rename, reorder, status or assignee change, like, add to list.

**Behavior.**
- The UI shows the new state within 100 ms of the click, before the server answers.
- While the request is in flight, nothing blocks further edits. A subtle pending mark is fine; a spinner over the item is not.
- On failure, the UI returns to the server's state, and a message names what failed and offers Retry. The user's input is never silently lost.
- Concurrent edits to the same item resolve in order: an older response never overwrites a newer optimistic value.
- Not for writes that often fail or have consequences the user must see confirmed (payments, sending to others): those wait for the server and show progress.

**Primitives.**
- React `useOptimistic`: the optimistic value lasts while the Action runs, then falls back to the real state, which is the old value on failure. The setter must run inside an Action or `startTransition`.
- TanStack Query (React and Angular): `onMutate` cancels queries, snapshots with `getQueryData`, writes with `setQueryData` and returns the snapshot; `onError` restores it; `onSettled` invalidates. A lighter variant renders `variables` while `isPending`.
- Angular `resource`: a local `.set()` or `.update()` gives the `'local'` status, but there is no mutation or rollback API; write the rollback by hand or use TanStack Query for Angular.
- Component libraries (Radix, React Aria, PrimeNG, CDK) do not handle data and have no part here.

**Without a primitive.** Keep the previous value, apply the new one, send the request with a version or sequence number, ignore responses older than the latest request, and restore the previous value on error with a toast that offers Retry.

**Check.**
1. Throttle the network to Slow 3G in devtools. Toggle or rename: the UI changes at once.
2. Block the request (devtools "Block request URL" or an offline toggle) and repeat: the UI returns to the previous value and a message offers Retry.
3. Toggle the same item three times quickly on a slow network: the final state matches the last click after all responses arrive.

**Sources.**
- React, `useOptimistic`: https://react.dev/reference/react/useOptimistic
- TanStack Query, Optimistic updates (React): https://tanstack.com/query/latest/docs/framework/react/guides/optimistic-updates
- TanStack Query, Optimistic updates (Angular): https://tanstack.com/query/latest/docs/framework/angular/guides/optimistic-updates
- Angular, Async reactivity with resources: https://angular.dev/guide/signals/resource
- NN/g, Response times, the 3 important limits: https://www.nngroup.com/articles/response-times-3-important-limits/

## IX-14 Delayed loading indicator

**Cue.** Any wait that is usually short but sometimes long: route changes, search results, saving, opening a detail.

**Behavior.**
- Under about 500 ms, show no spinner: a spinner that flashes for 100 ms reads as a glitch. Keep the previous content on screen (dimmed or with a thin progress bar) instead of replacing it with an empty loading state.
- Past the threshold, show the indicator, and once shown keep it at least 200 to 500 ms so it does not flicker.
- Past 1 s, the indicator says what is loading. Past 10 s, show progress (percent or steps) and a way to cancel.
- Skeletons replace only content that has never been shown; refreshes keep the stale content visible.

**Primitives.**
- React: `useTransition` and Suspense keep already-revealed content on screen during a transition instead of falling back to a spinner; Suspense batches reveals at most once every 300 ms.
- `spin-delay` (React hook): `delay` 500 ms, `minDuration` 200 ms.
- Angular, PrimeNG, CDK: no built-in delay; PrimeNG `ProgressSpinner`, `ProgressBar` and Table `loading` show at once. Wrap the `loading` flag in a delayed signal.

**Without a primitive.** Derive `showSpinner` from `isLoading`: turn it on only if `isLoading` is still true after the delay; once on, turn it off no earlier than `shownAt + minDuration`.

**Check.**
1. With a fast network, click through ten navigations or saves: no spinner flashes.
2. With Slow 3G: the indicator appears after the delay, the old content stays visible until the new one replaces it, and the indicator never blinks on and off.

**Sources.**
- NN/g, Response times, the 3 important limits: https://www.nngroup.com/articles/response-times-3-important-limits/
- NN/g, Progress indicators make a slow system less insufferable: https://www.nngroup.com/articles/progress-indicators/
- React, `useTransition`: https://react.dev/reference/react/useTransition
- React, Suspense: https://react.dev/reference/react/Suspense
- spin-delay README: https://raw.githubusercontent.com/smeijer/spin-delay/main/README.md

## IX-15 Prefetch on intent

**Cue.** Links, rows and cards that open another route or a detail panel.

**Behavior.** When the pointer rests on a link for 50 to 200 ms, or a touch starts on it, or a row gets keyboard focus, the app starts loading that route's code and data. By the click, it is often ready, and the click feels instant. Prefetch is cancelled or ignored if the pointer leaves first, respects data-saver settings, and never triggers writes.

**Primitives.**
- TanStack Router: `defaultPreload: 'intent'`, `defaultPreloadDelay` 50 ms, `defaultPreloadStaleTime` 30 s.
- React Router (framework mode): `<Link prefetch="intent">` waits 100 ms; default is `none`.
- Next.js `<Link>`: prefetches links in the viewport in production by default; `prefetch` takes `"auto"`, `true` or `false`.
- Angular Router: no hover strategy. `PreloadAllModules` loads all lazy routes; ngx-quicklink preloads links in the viewport. For hover, a small directive calls the route's loader and the data service on `pointerenter` after a delay.
- Browser: Speculation Rules with `eagerness: "moderate"` prerender a link after 200 ms of hover on desktop (Chromium only; MDN marks it limited availability).

**Without a primitive.** On `pointerenter` and `focus`, start a timer (about 100 ms); on fire, import the route chunk and prime the data cache with the same query key the destination uses. Cancel on `pointerleave` and `blur`. Skip when `navigator.connection?.saveData` is true.

**Check.** In the devtools network panel, rest the pointer on a list row for half a second without clicking: the destination's code and data requests start. Then click: the detail renders without a loading state. Sweep the pointer across the list quickly: no burst of requests.

**Sources.**
- TanStack Router, Preloading: https://tanstack.com/router/latest/docs/framework/react/guide/preloading
- React Router, Link: https://reactrouter.com/api/components/Link
- React Router source, `usePrefetchBehavior`: https://raw.githubusercontent.com/remix-run/react-router/main/packages/react-router/lib/dom/ssr/components.tsx
- Next.js, Link: https://nextjs.org/docs/app/api-reference/components/link
- Angular, PreloadingStrategy: https://angular.dev/api/router/PreloadingStrategy
- ngx-quicklink README: https://raw.githubusercontent.com/mgechev/ngx-quicklink/master/README.md
- Chrome, Prerender pages (Speculation Rules eagerness): https://developer.chrome.com/docs/web-platform/prerender-pages
- MDN, Speculation rules: https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script/type/speculationrules
