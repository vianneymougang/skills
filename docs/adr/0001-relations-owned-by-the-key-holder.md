# Relations are declared by the module that holds the key

Date: 2026-12-06

In the unified app architecture, each relation between object types is declared once, by the module on the many-to-one side (the one that holds the key), which names both ends and also supplies the inverse section shown on the target's detail view through a registry slot. The target module is never edited and never imports the source. We chose this over each side declaring its half (adding a module would then edit the target module, which breaks quality scenario 11) and over a central relations file (one conflict point that imports every module). It deliberately reverses the common habit, seen in worksiteos, of a parent detail view mounting its children's sections itself. Context: [Where the object model lives](../../wayfinder/unified-app-architecture/tickets/07-where-the-object-model-lives.md).

Extended on 2026-12-06 to relations where no single side holds the key. A bare many-to-many link is declared by the module whose form edits it or, if both do, by the dependent one; a link with its own data becomes an object type. A polymorphic relation targets a trait, which each target type lists in its own descriptor, so the source never enumerates its targets. Context: [Object module interface](../../wayfinder/unified-app-architecture/tickets/09-object-module-interface.md).
