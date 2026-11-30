# Object discovery

Used by Map step 2 and by the Audit. Adapted from `references/object-discovery.md` of the `ooux` skill (notice at the end).

## Where nouns hide

In an existing codebase, the cheapest sources come first: the domain glossary, database tables and ORM entities, API resources, route segments, menu labels, page titles. Then specs, PRD, user research transcripts and support tickets. A noun that appears in the code but never in the UI is a candidate **hidden object**; a noun in the UI with no table or resource behind it is a candidate **ghost**.

## Litmus test

For each noun, count the yes answers. Many yes → object. Few → attribute of another object.

| Question |
|---|
| Does it deserve its own detail view? |
| Can a user create one? |
| Would a user search for it? |
| Would a user bookmark or share it? |
| Does it have a lifecycle (created, changed, archived, deleted)? |
| Does it have its own permissions? |
| Does it carry several attributes? |
| Can it exist without its parent? |
| Would a developer give it its own table? |
| Does it hold nested objects of its own? |

Object, attribute, metadata:

- **Object**: detail view, own lifecycle, own actions, browsable. *Project, Invoice, User.*
- **Attribute**: describes an object, no independent existence. *Due date, Status.*
- **Metadata**: system information, rarely shown. *Created timestamp, internal ID.*

## Broken objects

An object that behaves inconsistently across the product:

- **Shapeshifter**: one object, several names (*project* in the menu, *workspace* in settings, `Board` in code).
- **Frankenobject**: two different things merged into one entity, whose fields only half apply to each record.
- **Ghost**: mentioned in the UI with no detail view or stable structure.
- **Zombie**: the remains of a dropped feature, still in menus or forms.

## Synonyms

1. List every name in use: UI labels, code identifiers, what users and the business say.
2. Pick one canonical name, preferably the users' word. Code identifiers stay in English per the global rules; the alias table maps UI label ↔ code name.
3. Record the aliases in the map and in the domain glossary, so renaming is a one-place decision.

## Notice

Portions adapted from the `ooux` skill, https://github.com/s1dd4rth/ooux-skill

MIT License. Copyright (c) 2026 Siddarth Kengadaran.

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED.
