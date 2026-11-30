# Prior art: object-model UIs and reference components

Research for ticket `wayfinder/unified-app-architecture/tickets/02-prior-art-object-model-and-references.md`. Gathered 2026-11-30.

How to read this file. Every factual claim is followed by its source URL. Paragraphs and bullets marked **Inference** are my reading of the sources, not something a source states. Where a source is silent on a question the ticket asks, the text says so instead of guessing.

Twenty source code was read at commit `8086842b084984d455edd0188ef345f7eab5459b` (2026-11-30). Odoo source was read on branch `18.0`. Short names used below:

- `TW` = `https://github.com/twentyhq/twenty/blob/8086842b084984d455edd0188ef345f7eab5459b/packages`
- `OD` = `https://github.com/odoo/odoo/blob/18.0/addons/web/static/src/views/fields/many2one`

## A. Interfaces driven by an object model

### A.1 Twenty CRM

**Declaring objects, fields and relations**

- A relation is two fields that point at each other, one on each object. Both sides have `type: FieldType.RELATION`. Each names the other through `relationTargetFieldMetadataUniversalIdentifier` and the target object through `relationTargetObjectMetadataUniversalIdentifier`. https://docs.twenty.com/developers/extend/apps/data/relations.md
- The `MANY_TO_ONE` side holds the foreign key and requires `joinColumnName`. The `ONE_TO_MANY` side owns the collection and has no foreign key. https://docs.twenty.com/developers/extend/apps/data/relations.md
- `onDelete` applies to the `MANY_TO_ONE` side only, with four values: `CASCADE`, `SET_NULL`, `RESTRICT`, `NO_ACTION`. https://docs.twenty.com/developers/extend/apps/data/relations.md and `TW/twenty-shared/src/types/RelationOnDeleteAction.ts`
- The `RelationType` enum has only `MANY_TO_ONE` and `ONE_TO_MANY`. `TW/twenty-shared/src/types/RelationType.ts`
- When an app relates to a standard object such as Person, the manifest must also declare the reverse field on that standard object. If it is missing, sync fails with "Relation field target metadata not found". https://docs.twenty.com/developers/extend/apps/data/relations.md
- Many-to-many goes through a junction object. The source object's `ONE_TO_MANY` field sets `junctionTargetFieldUniversalIdentifier`, which features such as timeline fan-out use to traverse the junction. https://docs.twenty.com/developers/extend/apps/data/relations.md
- In the UI, creating a relation means naming two fields, one on the source object and one on the destination object. The user guide says deleting a relation "removes the link but not the related records". https://docs.twenty.com/user-guide/data-model/capabilities/relation-fields.md
- Polymorphic relations exist as a separate field type, `MORPH_RELATION`, next to `RELATION`. `TW/twenty-shared/src/types/FieldMetadataType.ts`, `TW/twenty-shared/src/types/RelationAndMorphRelationFieldMetadataType.ts`. The user guide describes them as "multiple object types": a Note can link to a Person, a Company and an Opportunity at once. CSV import and export do not support them yet. https://docs.twenty.com/user-guide/data-model/capabilities/relation-fields.md

**Rendering a linked object**

- One component, `RecordChip`, renders every reference to a record: avatar or icon, plus the label computed by `useRecordChipData`. It renders a `LinkChip` whose `to` defaults to `getLinkToShowPage(objectNameSingular, record)`, so each chip carries a real show-page URL. `TW/twenty-front/src/modules/object-record/components/RecordChip.tsx`
- On click, the chip resolves where to open the record. If the resolved mode is `SIDE_PANEL`, the click handler calls `openRecordInSidePanel`. Otherwise the link navigates to the record page. `TW/twenty-front/src/modules/object-record/components/RecordChip.tsx`
- The open mode is set per object (`SIDE_PANEL`, `RECORD_PAGE` or `USER_CHOICE`). `USER_CHOICE` defers to a per-user preference. On mobile the side panel is never used: `canDisplaySidePanel: !isMobile`. `TW/twenty-shared/src/types/ObjectOpenRecordIn.ts`, `TW/twenty-front/src/modules/object-record/record-index/hooks/useResolveOpenRecordIn.ts`, `TW/twenty-front/src/modules/object-record/record-index/utils/resolveOpenRecordIn.ts`
- A code comment in `useResolveOpenRecordIn` says the hook is non-throwing on purpose because "a chip must not crash while metadata is loading". `TW/twenty-front/src/modules/object-record/record-index/hooks/useResolveOpenRecordIn.ts`
- Workspace members render as a plain, non-clickable chip, with a TODO noting that they have no show page yet. `TW/twenty-front/src/modules/object-record/components/RecordChip.tsx`
- To-one relation fields render one `RecordChip`. `TW/twenty-front/src/modules/object-record/record-field/ui/meta-types/display/components/RelationToOneFieldDisplay.tsx`
- To-many relation fields render an `OverflowingList` of chips, at most 10 inline (`MAX_RELATION_CHIPS_DISPLAYED_INLINE = 10`), with a "Show all items" overflow. When the server returns fewer records than `totalCount`, the field adds a count of unloaded records. Junction relations are unwrapped so the chips show the far-side records, not the junction rows. `TW/twenty-front/src/modules/object-record/record-field/ui/meta-types/display/components/RelationFromManyFieldDisplay.tsx`, `TW/.../display/constants/MaxRelationChipsDisplayedInline.ts`
- The target's record page has relation sections for to-one, to-many and morph relations (`RecordDetailRelationSectionDropdownToOne`, `...ToMany`, `RecordDetailMorphRelationSection...`). `TW/twenty-front/src/modules/object-record/record-field-list/record-detail-section/relation/components/`
- I found no hover preview on `RecordChip` or in the relation display components (searched for "hovercard", "HoverCard", "preview"). The side panel plays the role of the preview. `TW/twenty-front/src/modules/object-record/components/RecordChip.tsx`

**Forbidden and deleted targets**

- If a to-one relation has its foreign key set but the related record came back empty, the field renders `ForbiddenFieldDisplay`: a lock icon and the text "Not shared". `TW/twenty-front/src/modules/object-record/record-field/ui/meta-types/display/components/RelationToOneFieldDisplay.tsx`, `TW/.../display/components/ForbiddenFieldDisplay.tsx`
- A record page whose record has `deletedAt` set shows a deleted-record banner (`InformationBannerDeletedRecord`) above the page. `TW/twenty-front/src/modules/object-record/record-show/components/PageLayoutRecordPageRenderer.tsx`
- In the timeline, a "deleted" event renders the label as plain text followed by "was deleted by" and the author. `TW/twenty-front/src/modules/activities/timeline-activities/rows/main-object/components/EventRowMainObject.tsx`

**Polymorphic references: timeline, search**

- A timeline activity stores a polymorphic pointer as `linkedRecordId` plus `linkedObjectMetadataId`. `TW/twenty-front/src/modules/activities/timeline-activities/types/TimelineActivity.ts`
- To label these references, `useLinkedRecordsIdentifiers` groups record ids by object type and issues one `filter: { id: { in: [...] } }` query per object type, fetching only `id` and the label field, combined through `useCombinedFindManyRecords`. This avoids one query per row. `TW/twenty-front/src/modules/activities/timeline-activities/hooks/useLinkedRecordsIdentifiers.ts`
- The linked-record row reads the label from the shared record store (`recordStoreIdentifierFamilySelector`) and only becomes openable when that label exists. It is a `role="button"` element with `tabIndex={0}` that opens the side panel on Enter or Space. `TW/twenty-front/src/modules/activities/timeline-activities/rows/generic/components/EventRowGenericLinked.tsx`
- Global search returns one polymorphic shape per hit: `recordId`, `objectNameSingular`, `objectLabelSingular`, `label`, `imageUrl`, plus ranking scores. Results are capped at 30 (`MAX_SEARCH_RESULTS`). `TW/twenty-front/src/modules/command-menu/graphql/queries/search.ts`, `TW/twenty-front/src/modules/command-menu/constants/MaxSearchResults.ts`

**Inference.** Twenty is the closest prior art for this project. It has one chip for every reference, a real URL on each chip, a per-object choice between peek and page, an explicit forbidden state, and batched label loading for polymorphic lists. Two gaps matter for our goals. It has no hover or focus preview. And the timeline's linked record is a `role="button"`, not a link, so it cannot be opened in a new tab.

### A.2 Salesforce Lightning

- The compact layout drives three things: the highlights panel at the top of a record, the card shown when hovering a lookup link in record details, and how records appear in the mobile app. https://trailhead.salesforce.com/content/learn/modules/lex_customization/lex_customization_compact_layouts
- The hover card uses the compact layout of the linked record's object, not the one of the page being viewed. In the module's example, hovering an account link on an opportunity shows fields from the account compact layout. https://trailhead.salesforce.com/content/learn/modules/lex_customization/lex_customization_compact_layouts
- The same card appears when expanding an activity in the timeline. https://trailhead.salesforce.com/content/learn/modules/lex_customization/lex_customization_compact_layouts
- Related records appear as related lists on the parent's page, for example contacts in the Related tab of an account. https://trailhead.salesforce.com/content/learn/modules/data_modeling/object_relationships
- In master-detail relationships, deleting the master deletes its detail records, and the master controls who can view the detail's data. https://trailhead.salesforce.com/content/learn/modules/data_modeling/object_relationships
- Dynamic related lists show a "+" next to the record count when more records exist. "View All" opens a list view with up to 2,000 records. Before that feature, users saw at most 30 records in the list on the record page. https://admin.salesforce.com/blog/2023/view-all-for-dynamic-related-lists-learn-moar-spring-23
- Lookup names and permissions. With the "Require permission to view record names in lookup fields" setting, users must have read access to the related record, or the "View All Lookup Record Names" permission, to see its name in lookup and system fields. https://help.salesforce.com/s/articleView?id=platform.networks_community_user_visibility.htm&language=en_US&type=5 and https://help.salesforce.com/s/articleView?id=shared_contacts_considerations.htm&language=en_US&type=5
- That permission covers "viewing record names in all lookup and system fields" and "only applies to lookup record names in list views and record detail pages". https://help.salesforce.com/s/articleView?id=platform.users_profiles_view_all_mod_all.htm&language=en_US&type=5
- A known issue reports that in Salesforce Classic, record names leaked through hyperlinks in some user lookup fields even with the setting on. https://help.salesforce.com/s/issue?id=a028c00000gAwb0AAC&language=en_US
- Polymorphic references: Task's `WhoId` points to a person (Contact or Lead), and `WhatId` points to a non-human record. SOQL's `TYPEOF` clause selects different fields per referenced type. https://developer.salesforce.com/docs/atlas.en-us.soql_sosl.meta/soql_sosl/sforce_api_calls_soql_relationships_and_polymorph_keys.htm and https://developer.salesforce.com/docs/platform/salesforce-soql-sosl/guide/sforce-api-calls-soql-select-typeof.html

**Inference.** The key Salesforce idea is that the target object owns its preview. The compact layout is declared once per object and reused by the highlights panel, the lookup hover card, timeline expansion and mobile. That is "one representation per object" applied to the preview. The permission rule shows that a reference label can itself leak data, so the name must be gated by the same access check as the record.

I could not read the Salesforce help articles on lookup delete options (they render client-side), so this file makes no claim about what a lookup shows after its target is deleted.

### A.3 Odoo

- `many2one` options: `no_open` (default false) stops the field from redirecting to the record when clicked in readonly mode. `no_create`, `no_quick_create` and `no_create_edit` hide the "Create" and "Create and Edit" items of the dropdown. `can_create` takes precedence over `no_create`. https://www.odoo.com/documentation/18.0/developer/reference/frontend/javascript_reference.html
- In readonly mode the widget renders a real anchor, `href="/odoo/<model>/<id>"`, and prevents the default click so it can open the record through the action service instead. `OD/many2one_field.xml`, `OD/many2one_field.js`
- Opening calls the target model's `get_formview_action` on the server, then `doAction` with the result. So the target model decides which form view opens. `OD/many2one_field.js` (`openAction`)
- In edit mode, an "Internal link" button sits next to the autocomplete. Inside a dialog it opens the record in another dialog (`openDialog`). Outside a dialog it runs the same form-view action. The button has `tabindex="-1"`. `OD/many2one_field.xml`, `OD/many2one_field.js` (`onExternalBtnClick`)
- `many2one_avatar` shows the related record's image next to its `display_name`, and the docs note that the name "isn't a clickable link in this case". `many2one_avatar_user` opens a chat window with the user when the avatar is clicked. https://www.odoo.com/documentation/18.0/developer/reference/frontend/javascript_reference.html
- `one2many` usually shows a sub list or sub kanban view, with `create` and `delete` options that take domains. `many2many` adds `link` and `unlink`. `many2many_tags` opens the related record on click only when `edit_tags` is true. https://www.odoo.com/documentation/18.0/developer/reference/frontend/javascript_reference.html
- `many2many_checkboxes` is limited to 100 values, and the docs recommend a list view for larger sets because it "allows pagination and filtering". https://www.odoo.com/documentation/18.0/developer/reference/frontend/javascript_reference.html

**Inference.** Odoo keeps a real `href` for new-tab and copy-link while routing ordinary clicks through its action stack, which carries the breadcrumb back to the origin. Asking the target model for its form view (`get_formview_action`) is the same principle as Salesforce's compact layout: the target object decides how it opens. Odoo shows no hover preview on many2one. The Odoo sources I read do not describe a forbidden or deleted target state.

## B. Reference components in products

### B.1 Notion

- Shows: an `@`-mention (also `[[` or `+`) inserts an inline reference that works "more like a hyperlink" and does not create a sidebar entry. A "Link to page" block is a separate block and appears in the sidebar like a sub-page. https://www.notion.com/help/create-links-and-backlinks
- Inverse: @-mentioning a page creates a backlink automatically, shown under the title through a backlinks control. https://www.notion.com/help/create-links-and-backlinks
- Inverse for database relations: they are one-way by default. A "Show on [related database]" toggle creates the matching property on the other side, and "the edits work both ways". https://www.notion.com/help/relations-and-rollups
- Stored data: in the API, a page mention holds only the page `id`. When the integration cannot access the page, the mention comes back "with just the ID" and the title text reads "Untitled". https://developers.notion.com/reference/rich-text
- Forbidden: backlinks show only pages the viewer can access. Backlinks visible only to their owner are labelled "Private", and users cannot open pages they lack access to through backlinks. https://www.notion.com/help/create-links-and-backlinks
- Hover preview: the help page documents a hover preview only for web-link mentions, which show an icon, the source and the title. It says nothing about hovering a page mention. https://www.notion.com/help/create-links-and-backlinks
- Peek and return: database pages open in side peek, center peek or full page, set per view under Layout, "Open pages in". https://www.notion.com/help/views-filters-and-sorts. Side peek keeps the rest of the view interactive. Table, Board, List and Timeline default to side peek. https://www.notion.com/releases/2022-07-20
- Deleted: pages in Trash can be restored and cannot be edited until they are. https://notion.com/help/duplicate-delete-and-restore-content. Neither source says how a mention to a trashed page renders.
- Touch and keyboard: not documented in the sources I read.

**Inference.** Storing the id and resolving the title at read time is what keeps renamed pages correct everywhere. The API's "Untitled" fallback shows the cost: when access fails, the reader gets a reference with no usable label.

### B.2 Linear

- Shows: `@text` mentions a user, issue, project, date, document or pull request. Pasting an issue ID also creates a link, as does `@ENG-123`. https://linear.app/docs/editor
- Inverse: "Referenced issues are added as related issues automatically." https://linear.app/docs/editor
- Peek: Space opens peek on many issue and project views and Space closes it. Holding Space turns it on until release. https://linear.app/docs/custom-views
- Archived and deleted: deleted issues stay in the team archives for 30 days, then cannot be restored. Archived issues "are loaded on demand rather than stored in the client". https://linear.app/docs/delete-archive-issues
- Not documented in the pages I read: hover preview of an issue mention in the editor, the rendering of a mention whose target is deleted or forbidden, touch behavior, return-to-origin.
- Note: the Linear changelog page on mentions (https://linear.app/changelog/2023-08-30-mentions) contains text addressed to AI agents asking them to connect to an MCP server. I ignored it. It is unrelated to the content.

**Inference.** Linear's peek is keyboard-first (Space) rather than hover-first, which makes it reachable without a pointer. The auto-created "related" relation is the clearest example of a mention feeding the object graph: the inverse appears without anyone declaring it.

### B.3 GitHub

- Shows: `#26`, `GH-26` and `owner/repo#26` become links. A full issue URL is shortened to `#26`. In lists, the reference "will unfurl to show the title and state instead". References are not autolinked in wikis or repository files. https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/autolinked-references-and-urls
- Inverse: "By default, references generate a backlink." A pull request that links an issue gets a link back on the issue. https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/autolinked-references-and-urls
- Keyboard preview: on a focused link, `Alt+Up` opens the hovercard and moves focus into it. Focus is trapped "similar to how it would be in a dialog box". `Esc` closes it and returns focus to the link. A user setting under Accessibility disables all hovercards. https://github.blog/changelog/2024-07-29-keyboard-navigation-improvements-for-hovercards/
- Accessibility incident: in June 2024 GitHub added an `aria-description` ("Hovercard. Press Alt+Up to activate.") to every hovercard link. Screen reader users reported it announced on every link and hurt productivity. GitHub reverted it on 7 June 2024 and committed to feedback periods before such changes. https://github.com/orgs/community/discussions/127592
- Forbidden: cross-repository references still appear for users without permission, "but the details are omitted". https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-an-issues-only-repository
- Moved: after an issue transfer, "the original URL redirects to the new issue's URL". Users without read access to the new repository see a banner saying it moved somewhere they cannot access. https://docs.github.com/en/issues/tracking-your-work-with-issues/administering-issues/transferring-an-issue-to-another-repository
- Touch: not documented in the sources I read.

### B.4 Atlassian Smart Links

- Shows: four views. Inline shows the title instead of the URL. Card adds context such as "project details and summary". Embed shows the content in the page. List shows search results with editable fields. https://support.atlassian.com/platform-experiences/docs/smart-link-view-options/
- Preview: in card view, hovering lets readers interact with the card or preview the content. "Open preview" shows it near page width without leaving the page. https://support.atlassian.com/platform-experiences/docs/smart-link-view-options/
- Access: link resolution reports one of four access states, `granted`, `forbidden`, `unauthorized`, `not_found`. Requests "are executed in the context of the user". Data is fetched in real time as the link renders. https://developer.atlassian.com/platform/forge/manifest-reference/modules/teamwork-graph-smart-link/
- Readers must be logged in to the third-party app for a Smart Link to display in the correct view. https://support.atlassian.com/platform-experiences/docs/use-smart-links-to-collaborate-across-products/
- Not documented in the pages I read: exactly what each access state renders, keyboard and touch behavior, return-to-origin.

**Inference.** The four access states are the most complete public model I found for the failure cases of a reference. `not_found` (deleted or never existed), `forbidden` (exists, no right to see) and `unauthorized` (identity not established) need three different renderings, and each pairs with a different next action: nothing, request access, sign in.

### B.5 Figma, Slack

Not researched for this pass. The four products above already cover the questions. Slack unfurls appear only indirectly through Linear's Slack docs, which describe expanded issue links with title, status and assignee. https://linear.app/docs/slack

## C. Synthesis

### C.1 Recurring behaviors (sourced, seen in at least two products)

1. **The reference stores an id and resolves the label at read time.** Notion mentions hold only a page id (https://developers.notion.com/reference/rich-text). Twenty chips and timeline rows read labels from a shared record store (`RecordChip.tsx`, `EventRowGenericLinked.tsx`). Smart Links fetch on render (Forge docs above).
2. **The reference is a real URL.** Twenty chips carry the show-page `to` (`RecordChip.tsx`). Odoo renders `href="/odoo/<model>/<id>"` (`OD/many2one_field.xml`). GitHub and Linear references are links (docs above).
3. **The target object decides how it previews or opens.** Salesforce compact layouts (Trailhead link above). Odoo's `get_formview_action` (`OD/many2one_field.js`). Twenty's per-object `openRecordIn` (`ObjectOpenRecordIn.ts`).
4. **Opening defaults to a peek that keeps the origin in place.** Twenty's side panel, Notion's side and center peek, Linear's Space peek, Odoo's dialog inside a dialog, Atlassian's "Open preview" (sources above).
5. **References create inverses.** GitHub backlinks, Notion backlinks and two-way relations, Linear's auto-related issues, Twenty's two-sided relation declaration (sources above).
6. **A forbidden target still shows that a reference exists, without the details.** Twenty's "Not shared" chip, GitHub's minimal cross-references, Notion's "Untitled" and "Private" fallbacks, Salesforce's name gating (sources above).
7. **To-many references are capped inline with an overflow.** Twenty: 10 chips and "Show all items". Salesforce related lists: "+" count and "View All". Odoo: 100 checkboxes, list view beyond (sources above).

### C.2 Variations

- **Hover preview: present or absent.** Salesforce (lookup hover card), GitHub (hovercards) and Atlassian (card hover) have one. Twenty, Odoo and Linear's editor show none in the sources I read. Linear swaps hover for a keyboard peek.
- **Peek or page.** Twenty lets each object or each user choose, and falls back to the page on mobile. Notion chooses per database view. Odoo chooses by context (dialog or not).
- **Who declares the inverse.** Declared explicitly on both sides: Twenty, Notion's two-way toggle. Created implicitly by the mention: GitHub, Linear.
- **Polymorphic storage.** Twenty uses a separate `MORPH_RELATION` type and `linkedRecordId` plus `linkedObjectMetadataId`. Salesforce uses polymorphic lookup fields queried with `TYPEOF`. Search results in Twenty carry `objectNameSingular` with each hit.

### C.3 What a generic reference component should guarantee (inference)

Derived from C.1 and C.2. These are my proposals, not quotes.

1. **Input is a typed id**, `{ objectType, id }`, never a copied label. The component resolves the label, icon and status through the shared object cache so a rename shows everywhere.
2. **Output is a real anchor** to the canonical object URL, so middle-click, copy link and new tab work. Plain clicks may be intercepted to open a peek. Never a `div` or `role="button"` (Twenty's timeline row is the counter-example).
3. **The target object type registers its own representation**: label field, icon, compact preview fields, and its open mode (peek or page). The referencing module provides none of these.
4. **Explicit states**: loading (skeleton at the final size), resolved, `forbidden` (lock, generic wording, no label leak), `not_found` or deleted (struck or muted label, not clickable or opening a tombstone), archived (muted with a badge, still opens), moved (follows the redirect). The four Smart Link access states plus archived are the minimum set.
5. **Preview reachable without a mouse**: on focus or a documented key, focus moves in, `Esc` returns focus to the reference, per GitHub's model and WCAG 1.4.13 (dismissible, hoverable, persistent, https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html). On touch, tap opens the peek or page directly, with no hover state.
6. **Batched resolution**: references rendered in one list resolve in one request per object type, as Twenty's `useLinkedRecordsIdentifiers` does.
7. **To-many lists cap inline and link to the full related list** on the target's page.
8. **Return to origin**: a peek closes back to the exact origin. A full navigation keeps history so Back restores scroll and selection.

### C.4 Documented pitfalls

- **N+1 label fetches in polymorphic lists.** Twenty groups ids by object type and fetches only `id` plus the label field per type. https://github.com/twentyhq/twenty/blob/8086842b084984d455edd0188ef345f7eab5459b/packages/twenty-front/src/modules/activities/timeline-activities/hooks/useLinkedRecordsIdentifiers.ts. Twenty also keeps perf stories for relation displays (`RelationFromManyFieldDisplay.perf.stories.tsx`, `RelationToOneFieldDisplay.perf.stories.tsx`) in `TW/twenty-front/src/modules/object-record/record-field/ui/meta-types/display/components/__stories__/perf/`, which suggests chips in large tables were a hotspot worth measuring (**inference** from the file names).
- **Large related collections.** Salesforce caps related lists at 2,000 records behind "View All" and showed only 30 before that feature (admin.salesforce.com link above). Odoo caps `many2many_checkboxes` at 100 and steers large sets to a paginated list (Odoo docs link above).
- **Label leak.** Salesforce added a dedicated permission because lookup names exposed records users could not read, and a known issue documents a leak through hyperlinks in Classic (help.salesforce.com links above).
- **Hover-only previews exclude keyboard users.** Radix's HoverCard docs state: "The hover card is intended for sighted users only, the content will be inaccessible to keyboard users." Default delays are 700 ms to open and 300 ms to close. https://www.radix-ui.com/primitives/docs/components/hover-card
- **Screen reader noise.** GitHub's announced hint on every hovercard link was reverted after complaints, and users reported it back in June 2025. https://github.com/orgs/community/discussions/127592
- **Previews that get in the way.** GitHub ships a setting to disable all hovercards (changelog link above). WCAG 1.4.13 requires hover content to be dismissible without moving the pointer, hoverable and persistent (W3C link above).
- **Crash while metadata loads.** Twenty made open-mode resolution non-throwing so a chip cannot crash before metadata arrives (`useResolveOpenRecordIn.ts`).

### C.5 Questions this research leaves open for the map

- What a reference renders for a deleted target in Twenty chips, Linear, Notion and Salesforce: none of the sources I read say.
- Whether hover preview is worth its cost given that Twenty and Linear ship without it. A throwaway prototype could settle this (see the map's "Not yet specified").
- API contract: the batched "labels by ids per type" query and the per-reference access state are the two server requirements that fall out of C.3.
