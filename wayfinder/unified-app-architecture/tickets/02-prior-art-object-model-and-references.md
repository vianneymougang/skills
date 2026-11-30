# Prior art: object-model UIs and reference components

Type: research
Status: resolved
Blocked by: —

## Question

How do metadata-driven record UIs (Twenty, Salesforce, Odoo) declare objects, relations and inverse relations, and render any object generically? How do products render references to other objects (Notion mentions and page links, Linear issue chips, GitHub hovercards, Atlassian smart links): link, preview on hover or focus, return to origin, deleted or forbidden targets, polymorphic references in feeds and search?

## Answer

Full report: [`research/prior-art-object-model-and-references.md`](../../../research/prior-art-object-model-and-references.md).

- **Relations.** Twenty declares each relation as two fields that point at each other (MANY_TO_ONE holds the key and `onDelete`, ONE_TO_MANY is the inverse), with a separate `MORPH_RELATION` type for polymorphic references.
- **One reference component.** Twenty renders every reference with a single `RecordChip` that carries a real URL; the click opens a side panel or the page, per object or per user, and always the page on mobile. Odoo's many2one also renders a real `href` but routes the click through the target model.
- **Representation declared by the target.** Salesforce's compact layout of the target object drives the hover card, the record header and mobile at once.
- **Explicit states.** Twenty shows "Not shared" with a lock when the key exists but the record is unreadable, and a banner on a deleted record. Atlassian classifies a link as granted, forbidden, unauthorized or not_found. Notion stores only the id and resolves the title on read ("Untitled" without access). Salesforce applies read permissions to the displayed name.
- **Keyboard preview.** GitHub opens its hovercard from the keyboard (Alt+Up, focus trapped, Escape returns focus) and lets users turn hovercards off. Linear opens its peek with Space. Twenty and Odoo have no hover preview.
- **Batching.** Twenty resolves the labels of a polymorphic activity feed with one query per object type.
- **Eight guarantees proposed** for a generic reference component: typed id in, real link out, representation declared by the target object, explicit states, preview reachable without a mouse, batched resolution per type, a cap on to-many lists, return to origin.
- **Open:** no source shows how a reference to a deleted target renders in Twenty, Linear, Notion or Salesforce; Figma and Slack not covered.
