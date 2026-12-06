# Our own layer convention instead of Feature-Sliced Design

Date: 2026-12-06

The unified app architecture uses five layers (`app`, `pages`, `features`, `objects`, `shared`) with FSD's mechanics (downward imports, one public `index.ts` per slice, segments) but not its layer semantics. The object layer is mandatory, named `objects` rather than `entities`, owns its data access, and objects reference each other through a `ref` entry that imports no other object. We chose this over adopting FSD as is because FSD makes entities optional, defaults CRUD to `shared/api`, treats relations between entities as a code smell and ships a linter (Steiger) whose rules flag our design; calling the layer `entities` would invite that advice to be applied. Enforcement uses eslint-plugin-boundaries, not Steiger. Context: [Folder and layer convention](../../wayfinder/unified-app-architecture/tickets/08-folder-and-layer-convention.md).
