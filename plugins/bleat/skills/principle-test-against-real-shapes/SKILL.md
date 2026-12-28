---
name: principle-test-against-real-shapes
description: "Apply when writing a test, a seed, a fixture, or a migration, or when checking a change before it ships. Exercise the data shapes production actually holds (old rows, missing settings, several tenants, large numbers, rows another client wrote), not only the clean fixture the change was written against."
user-invocable: false
---

# Test Against Real Shapes

A change written against a clean fixture passes against that fixture. Production holds rows the fixture never had: records made before a column existed, an account with no settings, two tenants sharing a catalog, numbers in the millions, duplicates an old bug left behind, rows written by another client. Most bugs that reach a shared environment live in those shapes.

**Why:** a green test on the happy fixture proves the change works on data nobody has. The failure shows up only where real data lives, after the merge.

**The pattern:**
- **Seed the odd shapes on purpose.** Keep a fixture that carries the shapes production has: missing optional settings, several tenants or subsidiaries, records made through every write path (UI, API, agents, imports), very large and very small values, one empty parent, and more rows than one page of every list the change reads. A picker, filter, export or count built from the first page is wrong for every account past that page.
- **Page through rows that tie on the sort key.** Rows written in one statement (a copy, a seed, a batch link) share a timestamp. A cursor with less precision than the column (a JS `Date` keeps milliseconds, Postgres `now()` keeps microseconds), or a tiebreaker column that the filter holds constant, drops every tied row past the cut. Write several rows in one statement, walk the list with a page size of 1, and assert each row comes back exactly once. Run the same walk on every list built on the same cursor helper.
- **Run a migration against data that already breaks it.** A new constraint, unique index, or NOT NULL column meets existing rows. Seed a violating row, and make the migration clean, backfill, or refuse with a clear message before it adds the constraint.
- **Run a migration against the code that is still live.** A deploy changes the schema while the old code still serves requests, and a rollback runs the old code on the new schema. Drop or rename a column or table only in a release after the last code that reads it has shipped everywhere. A copy into a new table must catch writes the old code makes after the copy, or the new code loses them. Never edit a migration that already ran; add a new one. Check each schema change against the code on the default branch today, not only against the branch's code.
- **Run a new rule under every mode the domain names.** When a change adds a rule to shared logic, list the variants and modes its inputs can take: each value of an enum, each override tier, each kind of parent or child, and the record that lacks the part the rule assumes. Test the rule's definition under each one, with the expected value taken from the domain's own definition. A rule that is right for the case it was written for and wrong for a mode nobody listed is the most common cross-feature bug.
- **Round-trip every value that becomes text.** Copy and paste, CSV, URL parameters and saved filters turn values into strings and back. Copy a cell and paste it back unchanged, and nothing changes. Test with a name that holds the separator (`Paint, Exterior`), a quote, and a name that equals two others joined. Store ids, not display names, so a rename keeps saved filters and links working. Cut and paste is a move: every field, child and breakdown arrives, and a row that has not saved yet moves as itself, not as its last saved copy.
- **Run on the user's clock and on every machine the team uses.** A date the user sees is a day on the user's clock. `new Date().toISOString().slice(0, 10)` is the UTC day, which is already tomorrow on a US evening, and a "today" taken once at module load stays the day the tab opened. Work out today from the user's zone each time it is used, and run date tests under `TZ=America/Regina` in the evening and `TZ=Pacific/Kiritimati`, so a test that only passes in UTC fails on your machine first. Scripts run on Windows too: spawn a tool's own script with `process.execPath` instead of a `.cmd` shim (Node refuses those without a shell), and turn paths into `/` form before you hash, sort or compare them. Two files whose names differ only by case (`rowChanges.ts` beside `RowChanges.tsx`) are one file on a Mac or Windows disk. A shortcut hint names the keys of the user's platform: build it from the one helper that reads the platform, never from typed `⌘ ⌃ ⌥ ⇧` glyphs, and when you change a shortcut, grep every hint, tooltip and doc that names the old keys.
- **Check a number everywhere it shows.** When a change touches a value that several screens, exports, or documents display, assert the same value in each place for the same record.
- **Ask where the data came from.** Before calling a bug "can't reproduce", find out which client wrote the record and reproduce with a record written the same way.

**The tests:**
- "Which rows in production would this change see that my fixture does not have?" Name them, then add them.
- "Do rows written in one statement each come back once when I page one at a time?"
- "Would this migration succeed on yesterday's data, not just an empty database?"
- "What does the code serving requests right now do once this migration has run?"
- "Which modes and variants of these inputs did I not run the new rule under?"
- "If I copy this value out and paste it back, or rename what it points to, is it still the same value?"
- "Does this still pass with `TZ=America/Regina` at 7 pm, and on Windows?"

Distinct from [Test Behavior, Not Implementation](../principle-test-behavior-not-implementation/SKILL.md), which is about what a test asserts. This one is about the data it runs on.
