# CHANGES — applied substitutions

This port applies the Cursor → Claude Code substitutions in skill bodies. Earlier drafts left them flagged; this revision resolves them. A later pass added a Codex build that shares the same skills; see [Codex port](#codex-port) below.

## 1.22.0 — reuse the helper that exists, every machine's keys and file names

Port-specific: lessons from Quote-Goat/quote-goat-core for 2026-12-21 to 2026-12-28. Keep them on the next sync.

- `principle-laziness-protocol`: reuse before you write. Human review asked for an existing helper instead of a new copy on about 19 of the 26 reviewed PRs this week, nearly all moving stories to browser tests (#7261, #7308, #7320, #7348, #7363, #7402): a new `eventuallyFound` beside `findEl`, a second `openActions`, `ALL` beside `FULL_ACCESS`, a cost-line builder that matched `estimateLine` field for field. The check: grep the shared folders and sibling files for the selector or call before writing one, and move a private copy to the shared folder in the same change. Its description and the just-bleat-it index now name helpers, fixtures and test waits.
- `principle-test-against-real-shapes`: "every machine" also covers file names that differ only by case (`rowChanges.ts` beside `RowChanges.tsx` broke on a Mac or Windows checkout, #7308) and shortcut hints. Three bugs in two days showed Mac glyphs on Windows (#7278, #7310, #7334), and one hint still named Shift+Enter after #7204 moved the add-line key to Ctrl+Shift+=.

## 1.21.0 — a failed load is not "none", blanks are not zero, the user's clock, rows that tie, every way out, check-then-write

Port-specific: lessons from Quote-Goat/quote-goat-core for 2026-11-30 to 2026-12-21. Keep them on the next sync. The 2026-11-30 and 2026-12-07 weeks were drafted as 1.19.0 and 1.20.0 and closed unmerged when those versions shipped other work, so they land here with this week's.

- `principle-model-the-domain`: a failed or pending load must not look like "there are none". A failed load showed an empty editor in three bugs in early December, and in two of them the editor saved the whole list, so the first add deleted every stored row. The week of 2026-12-14 had about 30 more (#7240 to #7258, #7118 to #7122, #7073 to #7076), plus a refused load that offered a Retry that can never work (#7116) and an offline Retry that showed an empty list (#7130). New run: make the first load hang, fail, be refused, and retry offline, and try every control each time.
- `principle-model-the-domain`: a record that several others point at has more than one way out. Four bugs in a row left a shared task upload behind (its row and its S3 object), each fix finding the next order of deletes; two more this week (#6929, #6814). New run: remove the references in every order and assert nothing is left.
- `principle-enforce-where-it-is-stored`: the bad-body test also sends a JSON body that is not an object (`null`, a number, a string) and each field as the wrong type in turn (ten 500s in early December, about 100 routes for `null` alone). New test for numbers and dates that arrive as text: blank, spaces, an empty list item, too large, and garbled. Six bugs this week read a blank as 0 (`Number(" ")`), including a paid map lookup of 0,0 (#7059) and a 500 from a number too big for a bigint (#7058).
- `principle-test-against-real-shapes`: page through rows that tie on the sort key (four lists skipped rows written in one statement; new size-1 walk check). Cut and paste is a move (Devin on two Bleat-built PRs). New: run on the user's clock and on every machine the team uses. Four bugs this week took "today" from the UTC day or from module load (#7072, #7086, #7056, #7087), and four were scripts or hashes that broke on Windows (`.cmd` spawned without a shell, `\` paths: #6844, #6879, #6853, #7041).
- `principle-separate-before-serializing-shared-state`: a check and the write it guards are one step. Concurrent uploads pushed an organization past its storage limit, and the same gap sat in five more upload paths.

## 1.20.0 — sync to pstack 0.15.51: /no-prose, /reframe, a stricter Eval playbook, Lean 4 in /statechart

Catches the port up with `cursor/plugins` from `0b46ec3` (0.15.46) to `aa9d1df` (0.15.51), five upstream commits touching `pstack/`. `cursor-team-kit` had no changes.

**New skills.** `no-prose` lists the agent-facing prose in scope, turns every rule a code check can enforce into one, deletes what code or checks already enforce, and prunes what's left by blinded ablation against the Eval playbook. `reframe` teaches the expert words for what you are building, borrows words from neighboring fields, and rewrites your description with them. Both drop upstream's `disable-model-invocation` and gain a `menu-description:`. `bleat-help` lists both and says how `/correct` and `/no-prose` split the work.

**Eval playbook.** Scale the design to the change; preregister variants, checks and the promote threshold; pair against an unmodified control, add a negative control and an ablation for multi-part edits; grade deterministically before any judge; swap pairwise order and check for verbosity bias; pilot the baseline, run `k >= 2` trials, audit transcripts for adherence and contamination, and give the operator blinded pairs when prose quality matters. The port keeps its Claude Code transcript path and its own-family judge rule.

**Statechart.** Also compiles a Lean 4 proof into plain-English lemma graphs, proof trees, gaps, failing steps, native code and custom axioms, and its skill text is shorter.

**Sync tooling.** `tools/substitutions.json` maps the glob `.cursor/rules/**` to `.claude/rules/**` before the generic rules-folder rule, which turned it into the prose "CLAUDE.md imports**".

## 1.19.0 — a repo's own hooks run in multi-repo cloud sessions

Port-specific: Claude Code reads `.claude/settings.json` hooks only from the folder a session starts in. A Projects thread with several repos starts in the parent of its clones, so none of their hooks ran there. In a Quote Goat thread, `git push --no-verify` in quote-goat-core went through although core's `git-guard` hook refuses it.

- New `hooks/repo-hooks` (PreToolUse, PostToolUse, and SessionStart on startup or resume). In a cloud session it finds the clone each tool call touches, from the shell's folder, a `cd X` or `git -C X` in the command, or a file tool's path, and runs that clone's own hooks with `CLAUDE_PROJECT_DIR` set to the clone. It honours each hook's `matcher` and a Bash `if` rule, and passes back a block, deny, ask or added context.
- Only clones already present when the session started count, recorded under `~/.local/state/bleat-repo-hooks/`. A repo cloned later runs no hooks, as Claude Code would not trust it without asking either.
- Local sessions start in the repo, where Claude Code already runs its hooks, so the script exits at once there. It also does nothing for the clone the session started in.

## 1.18.0 — hidden on every path out, text round-trips, batches that name a deleted row, fade-in flakes

Port-specific: lessons from Quote-Goat/quote-goat-core for 2026-11-23 to 2026-11-30. Keep them on the next sync.

- `principle-boundary-discipline`: a record hidden from someone is hidden on every path out, not only list and detail routes. Live events broadcast to the whole organization sent ids of projects, quotes and threads that subsidiary and dimension access hid, and Devin found the same gap on seven PRs that added a visibility rule (rolled-up totals, "used by" lists, paste, imports, attachments, folder listings). New test: when you add or widen a visibility rule, find every place the record is read, summed or published and call each as a caller the rule hides it from.
- `principle-test-against-real-shapes`: round-trip every value that becomes text. A copied tag cell holding `Paint` and `Exterior` pasted back as the one tag `Paint, Exterior`, flagged on four PRs and still present in the fix, and saved filters stored labels and broke on a rename.
- `principle-enforce-where-it-is-stored`: a batch that names a deleted row answers 404 and stores nothing. Three batch routes saved the live rows and dropped the deleted one with a 200, so the screen never reloaded.
- `principle-test-behavior-not-implementation`: run a UI test again with animations held at their first frame. Four story tests failed in the merge queue this week (seven over two weeks) because they checked visibility while a menu or dialog was still fading in.

## 1.17.0 — sync to pstack 0.15.46: shorter skills, worker.md, Opus-first routing

Catches the port up with `cursor/plugins` from `4dd1d05` (0.15.36) to `0b46ec3` (0.15.46), five upstream commits touching `pstack/`. `cursor-team-kit` had no changes. The owner chose to take poteto's cuts whole.

**Shorter skills.** Fourteen principle leaves, `unslop` and `technical-writing` get poteto's shorter bodies. `why` becomes one short file, `how` runs one explore-and-explain subagent, `architect` is a short brief that routes large or contested designs to `arena`, and `reflect` reads the transcript itself with no subagents. Their `references/` files, reflect's reviewers and synthesizer, and the `how explorer`, `why investigators`, `why synthesizer`, `reflect tooling`, `reflect judgment, divergent, synthesizer` and `architect runners` roles are gone from `models.json` and the override sheet. The Opening a PR, Babysit and Multi-phase plan playbooks are cut short.

**Orchestrate is gone.** The playbook and `check-plan.mjs` are deleted. Program-scale work routes to `figure-it-out`. Autopilot-full keeps its decision trail under `~/.claude/autopilot/<slug>/`. Shipping and Autopilot-full no longer use Graphite, as upstream dropped it; Shipping lands bottom-up with `gh pr merge --squash`.

**worker.md.** Every subagent kickoff starts with a pointer to `just-bleat-it/worker.md`, which carries the operator's rules into the subagent. The port adds the shared-tracker pause from 1.16.0 and the `Built with Bleat <version>` line to it.

**Models.** Code, prose and judgment run on Opus 5.5 at `xhigh`; trivial edits, swarm workers, verification and panels at `high`. No role runs above `xhigh`, so `/setup-bleat` offers three budgets and turns an old `unlimited` line into `large`. Fable runs outside a panel only when the user names it or after two Opus 5.5 `xhigh` runs of the same brief fail. Fable moves from 5.1 to 5.2. `bleat-agent` defaults to `model: opus`.

**Statechart** runs on native Windows and reads TLC's `\r\n` line ends, and charts enter a parent state through its border.

**From pstack-claude** (reviewed to `66181d3`, 0.9.153): `just-bleat-it/references/cloud-session-pr-reads.md` lists the REST reads that work in a Claude Code cloud session, where GitHub's proxy refuses GraphQL. Babysit, Shipping and `fix-ci` point at it. Its larger `watch-pr` REST fallback and its other-runtime work did not come across.

**What the merge refused.** Gemini panel seats and `-fast` model slugs, Origin forge commands, Cursor Project workers and cloud agents. The arena judge still comes from another model family, since every Bleat model is Claude.

**Kept.** Every port-specific lesson from 1.6.0 through 1.16.0 sits inside the shorter principle bodies.

## 1.16.0 — ask before changing shared issues

Port-specific: from a review of where Bleat clashed with Quote-Goat/quote-goat-core's own rules. Keep it on the next sync. This release was first prepared as 1.11.0 in #15; 1.12.0 through 1.15.0 merged first.

The `just-bleat-it` Autonomy section no longer lists ticket updates as work that proceeds without asking. Filing, closing, or relabeling issues in a shared tracker joins the Always-pause list, because team bug counts and boards read those fields. Commenting on an issue you are working stays autonomous.

## 1.15.0 — a refused write changes nothing, refusals that don't leak, and phased saves

Port-specific: from bug issues and Devin reviews in Quote-Goat/quote-goat-core between 2026-11-16 and 2026-11-23. Keep all of these on the next sync. Stacked on 1.14.0.

**`principle-enforce-where-it-is-stored`** gains "a refused write changes nothing": run every check before the first write, and keep one request's writes in one transaction. A refused role save kept the levels it had already accepted (#5070); Devin then found the same shape in its fix (#5063), in a rename that committed permissions before refusing the name (#5114), in email filing that stored the file before the access check (#5387), and in a backfill that committed half its work (#5230). The missing-field test also sends an empty body, a body that is not JSON, and a wrong-typed field: seven bugs this week answered 500 or stored a default (#5176, #5072, #5406, #5458, #5460, #5208, #5189). That test has been there since 1.12.0 and was still missed.

**`principle-boundary-discipline`** gains "a refusal is a read" and a test for it. Devin flagged "can't delete, it's used by..." and uniqueness checks that named rows the caller could not open on #5281 (twice, fixed in the PR), #5126, #5296 and #5461.

**`principle-model-the-domain`** gains two runs and one bullet. The refetch question becomes a run through each write path, because totals refreshed only when the autosave indicator went from saving to saved, so a direct write and an undo left them stale (#5440, #5384). Phased saves get a pair-of-edits test and a fail-then-retry test: the Cost grid sent deletes before moves while the server deleted a line's subtree, which lost a moved line (#5383) and moved resources (#5377), and a renumber re-sent every field of each moved line (#5220); Devin found retry duplicates on both fixes (#5378, #5403). "Every path" now names keyboard shortcuts, menus, paste and drag, and asks for a run as a role with only one of create, edit and delete and on a locked or archived record (#5195, #5213, #5214, #5260, #5454, #5224, #5225). That rule has been there since 1.10.0 and was missed for the third week running.

## 1.14.0 — parallel work on a one-at-a-time resource, deploy order, and a race check

Port-specific: from bug issues and Devin reviews in Quote-Goat/quote-goat-core between 2026-11-09 and 2026-11-16. Keep all three on the next sync.

**`principle-separate-before-serializing-shared-state`** gains a step and a test: know which resources run one operation at a time (a transaction, a connection, a schema catalog), and test parallel code through a fake that refuses an overlapping call. Two bugs this week. Sign-up sometimes left a new user with no organization because `holdersOfRole` ran two selects with `Promise.all` on one Data API transaction (#4898, from #3589); the fix found the same shape in two sibling helpers. A backend deploy sometimes failed because two database-role resources granted on the same schema in parallel (#4899, from #4551). The description and the `just-bleat-it` index line name the new trigger.

**`principle-test-against-real-shapes`** gains a bullet and a test: a migration meets the code that is still live, so drop a column only after the code that reads it has shipped, make a copy catch the old code's later writes, and never edit a migration that already ran. Devin flagged this on four merged PRs: a column dropped while `main` still inserted it (#4822), preference writes from the old API lost after a copy (#4974), a table dropped with rows the copy skipped (#4713), and an edited base-schema chunk that replays and fails on existing databases (#4792).

**`principle-model-the-domain`** turns its "which writes can race" question into two runs: change a control twice before the first save answers, and fail the second of two saves. Devin flagged overlapping whole-list saves or a stale restore baseline on #4902, #4903 (twice), #4829 and #4760. The question has been there since 1.5.0 and was still missed.

## 1.13.0 — fixes picked up from pstack-claude

Poteto's pstack in `cursor/plugins` has not changed since 0.15.36 (`4dd1d05`, synced in 1.8.0), so this release takes the Claude Code fixes that `michael-denyer/pstack-claude` made between 0.9.95 and 0.9.134 (`49b6850..a691bd3`). Its other 100-odd commits add runtimes Bleat does not ship (Pi, Codex, Copilot, Muse, MiniMax, Antigravity, Kimi, Grok, OMP, OpenCode) or fix scripts Bleat does not carry (`worktree-audit.mjs`, `resume.mjs`, `claude-project-dir.mjs`, the model-sheet hooks). Numbered past 1.12.0; #15 holds 1.11.0.

**Bug fix playbook** gains a focused-fix exception. When runtime evidence pins a bug to one subsystem, the fix keeps interfaces and state semantics, a cheap regression check exists, and nothing contradicts the cause, one delegate investigates and fixes it without the `how`, `why` and `architect` fan-out. Security, schema, migration, concurrency and routing changes never qualify. The playbook also asks for `architect` before any contract change even inside one function, an independent reviewer for code that enforces a security or data-integrity invariant, and a reply that says what the deployed runtime actually served. `just-bleat-it` names the exception among its triggers. Bleat's blast-radius step still applies.

**`/no-comments`** no longer deletes a correct comment about a dependency's or platform's rule on a guess. `comment-sicko` checks such a rule in that system's docs or source, cites the page when it kills the comment, and keeps it as a `HOLD` when it cannot settle it. A rejected second report fails only that report's findings, so the accepted ones still land.

**`/deslop`** diffs against the branch's base (the PR's base, else the branch it was cut from, else the default branch) instead of `main`, counts uncommitted changes, reruns the checks after editing, and reverts any edit whose check fails.

**`how`**'s explainer traces the code itself when no explorers ran, where it was told explorers had done that work.

**Session pickup** verifies inherited claims before it routes the remaining work. The route step ended the playbook, so the verify step after it never ran.

**Transcript, skill and plugin paths** follow `CLAUDE_CONFIG_DIR`. Every skill that named `~/.claude/projects/`, `~/.claude/skills/`, `~/.claude/plugins/` or `~/.claude/shell-snapshots/` now names `${CLAUDE_CONFIG_DIR:-$HOME/.claude}/...`, and `worktree-audit.sh` reads transcripts there. `recall`, `automate-me` and session pickup describe the transcript folder name correctly: Claude Code turns every character other than a letter or digit into `-`, the leading slash included.

The SessionStart hook shows "Loading bleat routing" while it runs.

## 1.12.0 — access checks that fail closed, and a server that owns identity

Port-specific: from bug issues and Devin reviews in Quote-Goat/quote-goat-core between 2026-11-02 and 2026-11-09. Keep all four on the next sync. Numbered past 1.11.0, which #15 holds.

**`principle-boundary-discipline`** gains a bullet and a test: an access check that finds nothing to check refuses, and a caller's filter only narrows the allowed set. Run four requests per tenant route (another tenant's id, a sibling subsidiary in the filter, an empty id list, an ownerless row). Eight bugs this week had this shape, counting the in-app agent reaching every organization the user belongs to (#4669). `cbsLineIds=,` passed the "ids required" check and listed every subsidiary's unit costs (#4642). `GET /files?subsidiaryId=` returned a subsidiary the caller had no grant on (#4613). Ownerless file rows fell back to "file rights anywhere" (#4614). `deleteUser`, `inviteUsers` and task child routes acted on other organizations (#4610, #4611, #4612). Devin flagged the same leak three times in the new Directory API (#4518). The 1.5.0 bullet on outside references was already there and still missed (#4615). The description and the `just-bleat-it` index line name access checks.

**`principle-enforce-where-it-is-stored`** gains a bullet and a test: the server makes ids, owners, billing ids, storage keys and entitlements, and refuses a body that names one; a create with a required field left out is a 400, never a 500. Bugs #4698 and #4699 (the browser made record ids), #4618 (`setupUser` took another user's `sub`), #4616 (an admin wrote paid add-on rows), #4676 (the Stripe customer id was editable), and #4353 and #4686 (a missing `date` or `id` reached the NOT NULL column as a 500).

**`principle-model-the-domain`** gains two client-state questions: is every cached query keyed by organization, and which copies still hold a temporary id once the server makes the real one. Devin found cross-organization cache leaks in #4696 and #4586, and lost pins, selections and tags from a client id the server replaced in #4586, #4553 and #4627.

**`principle-test-against-real-shapes`** adds more rows than one page to the shapes to seed. Devin found pickers, bells, exports and filters built from the first page in #4696, #4592, #4519 and #4553.

## 1.10.0 — one rule for every path, and tests that own their world

Port-specific: from bug issues opened or closed in Quote-Goat/quote-goat-core between 2026-10-26 and 2026-11-02, traced to the change that caused each one. Keep both on the next sync. This release was first prepared as 1.9.0; main took that number first.

**`principle-model-the-domain`** gains a paragraph and three bullets: when a record has more than one way in, each rule lives in one function every path calls. List the paths before adding a rule, list the rules before adding a path, and run one case through each path. Five bugs this week had this shape. The line resource drawer ignored the grid's rule that a typed value makes a row Independent (#4337), and left editable a field the grid locks (#4340). Signup skipped the Canadian tax seed that creating an organization runs (#4362); #3587 had fixed the same gap for fuel types. The CORS header list was copied by hand into three servers, and the local one fell behind (#4244). `POST /tasks` returned a different shape from `GET /tasks/:id` (#4056). The description and the `just-bleat-it` index line name the new trigger.

**`principle-test-behavior-not-implementation`** gains a paragraph: run a test again alone, in another order, under load, and with a real environment, and make it own whatever changes the result. Six tests failed CI at random or on one machine this week (#4198, #4292, #4297 with three tests, #4332). The causes were an environment variable read but never set, editors and timers left running past teardown, a container stop that outran the hook timeout, a mock that built a new Map on every call, and a click sent before the menu wired its trigger. The description, the README row and the `just-bleat-it` index line say so.

## 1.9.0 — mark PRs built with Bleat

Port-specific: for the opt-in Bleat pilot in Quote-Goat/quote-goat-core. Keep it on the next sync.

The session-start mandate now names the installed version ("You have bleat 1.9.0"); `hooks/session-start` reads it from the plugin manifest. The Opening a PR playbook ends every PR body with `Built with Bleat <version>`, and `make-pr-easy-to-review` keeps that line. A pilot can then compare Devin findings on PRs built with Bleat against PRs built without it in the same weeks, which a plain before and after can't do once the reviewer itself changes.

## 1.8.0 — sync to pstack 0.15.36

Catches the port up with `cursor/plugins` from `d457567` (0.15.28) to `4dd1d05` (0.15.36), 24 upstream commits touching `pstack/`, in two passes: `99b609a` (0.15.32), then the rest. `cursor-team-kit` had no changes. This release was first prepared as 1.7.0; main took that number first.

**New skills.** `statechart` checks a TLA+ model with TLC and draws it as a Mermaid statechart, with the shortest path to each rule that breaks. Upstream rewrote it mid-window from `.mjs` scripts into a TypeScript compiler run by a POSIX launcher (Node 22.18+, Bun 1.1.5+ or Deno 2.0+), and dropped its chart-to-TLA+ and spec-audit modes; the port takes the rewrite. Its 334-test suite passes locally (67 skip without TLC and Java). `ketchup-video` gives the `/ketchup` catch-up as a short subtitled video of slides. Both drop upstream's `disable-model-invocation` and gain a `menu-description:`.

**Orchestrate goes agentic.** Upstream deleted the `orch` CLI and store (`c742dd6`); the coordinator now runs the program with its own tools. The port translates it for Claude Code: workers spawn with the `Agent` tool, writers in their own worktrees; program state lives in `~/.claude/orchestrate/<slug>/notes.md` and the decision trail; PR state comes from event subscriptions or `gh`. Owners still stop at merge-ready, and the operator clicks every merge. CI's script job drops the `orch` tests.

**Autopilot-stack simplifies.** It is now Autopilot-full without the merge, and a PR stacks only on a PR it builds on. The Graphite single-writer stack text goes with it (Justin approved both in the project thread). Autopilot-full blocks a PR only for a problem a run or a wrong doc line shows, pushes each finished unit, and gives wording-only changes no verifier.

**Changed skills.** `just-bleat-it` restates the user's goal in its first message, briefs, PRs and reports, backgrounds steers and resumes, and chains fallbacks when the `Agent` tool rejects a slug. `interrogate` makes adversaries prove each finding with a run and keeps only findings a rerun confirms; its four reference files are gone. `arena` never picks a cross-judge from the parent's model family and skips the judge when none is available. `principle-explain-the-number` applies before measuring. `/sharpen` returns to poteto's original prompt: it rewrites the task deeper, not bigger, and hands back the rewrite. `reflect` never edits a skill in the plugin cache. `watch-pr` and `worktree-audit.sh` pick up upstream fixes.

**What the merge refused.** Grok defaults, cloud VMs (`environment: "cloud"`), `control-ui`/`control-cli`, per-spawn speed, and Cursor Projects as the orchestrate store.

**Sync tooling.** `tools/sync.mjs` now carries upstream's exec bit onto the files it writes. Without it, the statechart launcher and its fake-`java` test helper landed 0644 and 75 statechart tests failed with `EACCES`; `check-plan.mjs` regains its exec bit the same way.

## 1.7.0 — test a new rule under every mode

Port-specific: from bug issues opened or closed in Quote-Goat/quote-goat-core between 2026-10-19 and 2026-10-26, traced to the change that caused each one. Keep it on the next sync.

`principle-test-against-real-shapes` gains one bullet and one test question: list the modes a new rule's inputs can take (each enum value, each override tier, each kind of record, the record missing the part the rule assumes) and test the rule's definition under each. Six bugs this week came from one feature on shared calculation math. Two of them are this shape: a productivity factor that worked under four of six rate types and ran backwards under the other two (#4065), and a rate rule that assumed a crew and erased the labor on a line that had none (#4066). The same shape caused earlier stage bugs: a recompute that ignored plugged lines (#3271), a fuel warning that ignored quote-level prices (#3671), an in-use mark that skipped assemblies (#3666), and a gross profit that counted tax (#3924).

## 1.6.0 — principles and triage notes from Quote Goat's stage bugs

Port-specific: these come from tracing Quote Goat's stage bugs to the changes that caused them, not from upstream. Keep them on the next sync.

**Two principle leaves.** `principle-test-against-real-shapes`: run tests, seeds and migrations on the data shapes production holds (old rows, missing settings, several tenants, rows other clients wrote), because most bugs that reached stage lived in shapes the clean fixture lacked. `principle-enforce-where-it-is-stored`: the store enforces its rules for every writer, because rows written by an agent's tool broke rules the web app had been enforcing on its own. Both carry `user-invocable: false` and are listed in `just-bleat-it`, the README and the principles guide.

**Review-bot triage.** `babysit/references/bugbot-triage.md` now says its rubric covers any review bot, and gains two candidate learnings: test a bot's suggested code before merging it, and give a unique index that answers a duplicate warning a cleanup of existing rows. Two stage bugs came from bot suggestions merged as written.

## 1.5.0 — lessons from a week of Quote Goat core bugs

These come from bug issues opened or closed in Quote-Goat/quote-goat-core between 2026-10-13 and 2026-10-20, traced to the change that caused each one. They are port-specific additions to upstream-owned skill content. Keep them through the next sync.

- `principle-boundary-discipline`: one added bullet. An id, storage key, or webhook object id from outside is input to validate: check it resolves to a row the caller owns, and read derived values such as a storage key from that row. Bugs #4057 (a task attachment deleted whatever S3 key the request sent), #4052 (a webhook reset an org for a subscription that was not the org's), and #4051 (a folder anchored to an id that does not exist).
- `principle-model-the-domain`: a client-state checklist (which copy a write reaches, pending edits on navigation, re-sync on a new history entry, hidden views that still fetch, refetch, partial failure, and races). Bugs #4059 (resources sent to a create call that drops them), #3917 (breadcrumb not re-synced on a new history entry), #3958 (a hidden tab fetching its dataset on every page load), and #3143 (unsaved edits lost on navigation), plus the store findings on #3747, #3775 and #3934 from the PR-review pass behind 1.4.0.
- `babysit/references/bugbot-triage.md`: two candidate learnings. A review-bot finding that ships a repro is run before it is kept as a trade-off (#3917 was flagged by Devin and dismissed). Review bots miss ownership checks on caller-supplied references (#4052, #4057).

## 1.4.0 — Opus 5.5 as the default workhorse, and three review-driven checks

**Models.** `plugins/bleat/models.json` moves the bug-fix, perf-issue, and hillclimb roles from `claude-fable-5-1` to `claude-opus-5-5`. Opus 5.5 is now the default for every single-model role except "strongest judgment", which stays on Fable 5.1 as a second opinion. Fable 5.1 also keeps its seat on the arena, architect, and interrogate panels. The third panel seat moves from `claude-sonnet-5` to `claude-sonnet-5-5`, released on 2026-09-28. This replaces the 1.2.1 note that no newer Sonnet existed. Sonnet 5 stays in the available list so a user can still pin it in `~/.claude/bleat-models.md`.

**Review-driven checks.** These come from reviewer findings on Claude-authored Quote Goat PRs opened since 2026-09-22. They are port-local edits to upstream-owned skill content. Keep them through the next sync.

- `just-bleat-it/playbooks/opening-a-pr.md` and `make-pr-easy-to-review`: read a linked issue and check each acceptance criterion before writing `Closes #N`. If a criterion is unmet, write `Refs #N` and list it.
- `just-bleat-it/playbooks/bug-fix.md` and `feature.md`: run `blast-radius` when a change alters a response shape, an exported signature, or a shared helper. Include callers in other repositories, and fix sibling copies of a bug in the same PR.
- `agents/comment-sicko.md`: read the comments, docstrings, and user-facing strings beside each changed hunk. Kill a comment the diff made false, even if the diff did not write it, and flag a user-facing string that now lies.

## 1.3.0 — sync to pstack 0.15.28

Catches the port up with `cursor/plugins` from `f8abedd` (0.15.0) to `d457567` (0.15.28), 62 upstream commits touching `pstack/`. `cursor-team-kit` had no changes in the window. The sibling Claude Code port `michael-denyer/pstack-claude` (synced to `7b353f7`, 0.15.27) served as a reference for how each new Cursor primitive translates; none of its Pi, Copilot, or worker-tier additions came across.

**New skills.** `bleat-help` (upstream `poteto-help`), `ketchup`, `sharpen`, `in-your-own-words`, `correct`, `benchmark-checklist`, `create-formal-verification-skill`, `maintain-formal-verification-skill`, and the principle leaf `principle-explain-the-number`. Upstream ships each with `disable-model-invocation: true`; per the port convention the user-invocable ones drop it and gain a `menu-description:`, and the principle leaf carries `user-invocable: false`. `bleat-help` is rewritten for bleat's install path, hooks, and override sheet. `ketchup` renders charts from data instead of Cursor's `/visualize`. `/setup-bleat` now asks for a reasoning budget, which sets the starting `effort` on `Agent` calls, and offers to generate both a verification skill and a formal verification skill.

**Mechanical sync.** `sync.mjs` wrote 20 clean updates and 25 clean three-way merges. 44 files carrying 90 overlapping hunks, plus `bun.lock`, were merged editorially under one rule set: take upstream's content (density passes, cut sections, new routes, the `/loop 1h` autopilot tick, subagent effort matching, upstream's model-fallback paragraphs) and keep the port's Claude Code translations (`Agent` and `general-purpose`, no `readonly`, `plugin-dev:skill-development`, `run`/`verify`, `~/.claude/` paths, `~/.claude/bleat-models.md`, role references instead of inline slugs, every Platform note).

**What the editorial merge refused.** Grok and Sol model defaults and the `grok-*`/`composer-*` slug-family fallbacks (models stay single-sourced in `models.json`). Upstream's per-spawn "fast or standard speed" choice, which Claude Code's `Agent` tool does not offer. Origin forge text that re-entered `shipping`, `orchestrate`, `opening-a-pr`, and the guide. Cursor's built-in PR tool, Custom Modes, cloud subagents, Cursor Projects, `/make-bot-ui`, and the benny automations in the guide, which now describe local worktree subagents and bleat's hooks. Shipping and Autopilot-stack keep Graphite merge-when-ready, and both autopilots keep the operator clicking every merge.

**Graphite leaves orchestrate.** Upstream rebuilt `orch` around the PR base chain from `gh` (`ce649c0`). The port's own `gt info` and `gt log` parsing fixes went with the code they patched, along with their two tests.

**Sync tooling.** `tools/substitutions.json` maps `poteto-help` to `bleat-help` and `Poteto help` to `Bleat help`. `tools/upstream.json` excludes upstream's root `plugin.json` (Cursor's Agent Plugins manifest) and `docs/harness/` (upstream's own Claude Code adapter notes, which this port supersedes). [UPSTREAM.md](UPSTREAM.md) records the sync points and the procedure.

## 1.2.1 — move model defaults to Opus 5.5 and Fable 5.1

`plugins/bleat/models.json` now points every default at the current Claude family heads. Each role that named `claude-opus-5` now names `claude-opus-5-5`, and each role that named `claude-fable-5` now names `claude-fable-5-1`. That covers the single-role default, the diverse panel, and every stamped `## Models` section. `claude-sonnet-5` stays as the panel's third seat because no newer Sonnet exists. The available list gains Opus 5.5 and Fable 5.1 ahead of their predecessors, Opus 5 and Fable 5, which stay listed so a user can still pin them in `~/.claude/bleat-models.md`. The 4.x generation (Opus 4.8, Opus 4.6, Sonnet 4.6) leaves the list, since no default has named any of them since 0.9.15. Haiku stays off the list per the 1.0.0 team policy.

## 1.2.0 — sync to pstack 0.15.0

Catches the port up with `cursor/plugins` from `fd87869` (0.14.5) to `f8abedd` (0.15.0): `73f8be4`, `23a56e2`, `efa2a53`, `7314f72`, `e8d856f`, `d7cde2b`, `71ed0d1`, `f8abedd`.

**New skills.** Two principle leaves land: `principle-attack-the-premise` (take a census before writing a second fix that assumes the same failed premise) and `principle-test-behavior-not-implementation` (call code the way its users do; assert observed results, not internals). Both carry upstream's `disable-model-invocation: true`, converted to `user-invocable: false` per the port's own convention for `principle-*` leaves (see 0.9.15-era `CONTRIBUTING.md` rule); the invariant script's frontmatter check passes on both.

**Plugin logo.** `assets/logo.png` is vendored from upstream (`efa2a53`, shrunk under 512 KiB in `7314f72`). Upstream wires it into Cursor's `.cursor-plugin/plugin.json`, which the port excludes as Cursor-runtime-only; `plugins/bleat/.claude-plugin/plugin.json` gets its own `"logo": "assets/logo.png"` for parity.

**Mechanical sync.** `sync.mjs` wrote 33 clean updates (`docs/guide/*`, and reference files across `just-bleat-it`, `interrogate`, `how`, `why`, `typescript-best-practices`, `architect`) plus the two new skills and the logo. 80 files carrying port-specific edits (the rebrand to `bleat`/`just-bleat-it`, the Claude-primitive substitutions, and independent prose changes since the fork) collided with upstream's density pass (`e8d856f`) and punctuation pass (`d7cde2b`). A three-way merge (base = substituted old upstream, ours = local, theirs = substituted new upstream) resolved 30 of those, 15 were no-ops, and 35 files carrying 64 overlapping hunks were merged editorially. The per-hunk decision trail is committed at [`.audit/pstack-0-15-0-merge.tsv`](.audit/pstack-0-15-0-merge.tsv).

**What the editorial merge took, and what it refused.** Upstream shipped two separable things in this window. The density and punctuation pass (mid-sentence semicolons to periods, cut justification clauses, and the `For "do this"` trigger lists dropped from playbook headers now that `just-bleat-it/SKILL.md` carries them) is skill content, which `CONTRIBUTING.md` puts on upstream's side of the sync boundary, so the port takes all of it. Diverging on style would re-conflict the same lines every sync.

The second is a forge-neutrality migration (`23a56e2`) that adds **Origin**, Cursor's internal forge, alongside GitHub: `origin pr ...` commands, a "resolve the forge before the first PR operation" preamble, and base-branch chains replacing Graphite stacks. The port rejects it. bleat targets Claude Code against GitHub with `gh`, so Origin is a Cursor-runtime concern in the same class as `control-cli`, and a bleat user cannot run `origin pr`. `babysit`, `shipping`, `opening-a-pr`, `autopilot-full`, and `autopilot-stack` keep their `gh` and Graphite text. Forge-agnostic improvements that arrived inside that commit were kept: `babysit`'s "no base retarget, rebase, stack-wide submit, or force-push" phrasing, `shipping`'s sharpened `git patch-id` rule, `opening-a-pr`'s briefing-shaped `## Descriptions` rewrite with its 40-line squash-body limit, and the regression-lane and dual-sided perf gate in `autopilot-full` and `multi-phase-plan`.

Port-specific content upstream never had was preserved against its deletions: the operator-gated merge in both autopilots (`the operator clicks every merge`), `babysit`'s note that `/babysit` remains the standalone entry point, `orchestrate`'s `~/.claude/orchestrate/` store and the reasoning for it, and all 14 `**Platform note.**` paragraphs.

**Critique Mode retires.** Upstream deleted `how`'s Critique Mode in `e8d856f`, along with `references/critic-prompt.md` and `references/critique-rubric.md`. A sync only ever adds and updates, so both files survived as orphans here; they are deleted, and the now-unconsumed `how critics` role leaves `models.json`, which unstamps it from `how` and `setup-bleat`.

**Four defects the 1.1.0-era merge shipped, now fixed.** A full-tree denylist scan (not just the files this sync touched) found `control-cli` and `control-ui` in `plugins/bleat/README.md`, Cursor's `generalPurpose` subagent spelling, a "not shipped here" section telling bleat users to install `cursor-team-kit` for skills bleat actually vendors, and `~/CLAUDE.md importsbleat-models.mdc` in the setup guide, where the generic `.cursor/rules/` rule had mangled a filename into prose.

**Sync tooling.** Four changes, each closing a gap this sync exposed. `tools/sync.mjs` now runs the three-way merge itself rather than reporting every port-edited file for hand-merging. Its denylist scan covers merged files, not only written ones, which is how the README defects slipped through last time. It reports files upstream deleted instead of leaving orphans unmentioned. `tools/substitutions.json` gains a specific rule mapping the model override sheet to `.claude/bleat-models.md` ahead of the generic `.cursor/rules/` rule, plus denylist entries for `generalPurpose`, `cursor-team-kit`, and the mangled `CLAUDE.md imports` form so any other path that falls through fails loudly.

## 1.1.0 — sync to pstack 0.14.5

First live run of the renamed pipeline, against `cursor/plugins` `fd87869`. 20 files land: the `docs/guide` walkthrough (path substitution routed `docs/guide/02-poteto-mode.md` to `02-just-bleat-it.md` mechanically), `LICENSE`, and `.gitignore`. The `make-bot-ui` skill (Grok Bot webhooks) joins benny and `.cursor-plugin` in the exclude list. `check-plan.mjs` and the enriched multi-phase playbook were pre-ported from the retired local tree with one deslop it never did: `/goal` becomes the standing-orders idiom. The benny automation pack and Cursor's `.cursor-plugin` manifest are excluded as Cursor-runtime-only. `sync.mjs` gains component excludes and a dirty-tree guard. 80 port-edited files where upstream also moved stay on the manual-merge backlog; the sync report lists them.

## 1.0.0 — bleat: the Quote Goat rebrand

Quote Goat adopts the port as its team tool under the name **bleat**. The marketplace, plugin, and skill namespace are `bleat`; the entry skill `poteto-mode` is now `just-bleat-it`, and `/bleat-off` leaves the mode. The rename is carried by rows in `tools/substitutions.json` — guard rows keep upstream URLs, the upstream component path, and bare `poteto` author attribution intact — so upstream syncs reapply it mechanically to content and paths alike. Ports two Quote Goat additions: a `triage` playbook and a per-session `UserPromptSubmit` nudge (`hooks/prompt-nudge`) that re-asserts the mode after `/just-bleat-it` is invoked. `models.json` drops Haiku 4.5 from the available list per team policy, and the Codex single-role example is now `gpt-5.5`.

## 0.9.15 — retire Opus 4.8 from the model defaults

`plugins/pstack/models.json` no longer names `claude-opus-4-8` as a default. Every single-model role that used it (`feature, refactoring`, `judgment and prose`, `how explorer`, `how explainer`, `why investigators`, `why synthesizer`, `reflect tooling`, `reflect judgment, divergent, synthesizer`, `swarm workers`, and the single-role default) now runs `claude-opus-5`. The three roles that carry the hardest code changes (`bug-fix`, `perf-issue`, `hillclimb`) move to `claude-fable-5`, matching the existing `strongest judgment` row. `claude-haiku-4-5` leaves the four panels (`how critics`, `arena runners`, `architect runners`, `interrogate reviewers`), so each runs the three-model panel `claude-opus-5`, `claude-fable-5`, `claude-sonnet-5`; the `models.json` key is now `panel`, not `panelQuad`. The generator restamped the `## Models` sections, the interrogate reviewer table, and the interrogate menu row; the README substitution table rows for the Cursor `claude-opus-4-X-thinking-xhigh` variant and the panel quad now state the current defaults. Opus 4.8 stays in the available-model list for `/setup-pstack` overrides.

## 0.9.14 — single-source the duplicated facts behind a generator

Four PRs (#36, #37, #40, #39) moved every convention-held duplication behind `tools/generate.mjs`, which stamps each fact from one source and fails CI on any diff after regeneration.

- **Version**: the root `VERSION` file stamps the three manifests. The generator refuses to run without a matching `CHANGES.md` heading, so a bump without release notes (or notes without a bump) fails CI. The invariant script's parity check retired.
- **Codex prompt stubs and the README command table**: generated from each public skill's new `menu-description:` frontmatter one-liner. 7 of 31 stub descriptions had already drifted from their README rows; both now render the same string. Orphan stubs are removed; a skill missing a `menu-description` or a `README_COMMAND_ORDER` entry fails by name. The invariant script's one-way orphan check retired.
- **Model policy**: `plugins/pstack/models.json` holds the role vocabulary, per-role defaults, the panel quad, and the Codex equivalents. The generator stamps each model-consuming skill's `## Models` section, setup-pstack's override sheet, interrogate's reviewer table, and codex-tools' Model names section, and fails with file and line on any `claude-*` slug in skill prose outside a stamped region. Skill prose now names roles, not slugs. The override sheet gains a `strongest judgment` row (`claude-fable-5`), previously an unnamed fact in poteto-mode prose. The invariant script's sampled quad check retired.
- **Upstream sync**: `tools/sync.mjs` syncs a component to a new upstream SHA using pins in `tools/upstream.json` and the substitution table plus Cursor-ism denylist in `tools/substitutions.json`, reporting clean updates, new files, and port-edited files needing manual merge. Five fixture tests run in CI. `README-UPSTREAM.md` deleted; NOTICE.md and the pins answer "which upstream, which SHA".

No skill workflow changes; the skill-body edits replace inline model slugs with role references resolved one section down in the same file. This bump exists to ship those prose changes to installed copies.

## 0.9.13 — drop the Claude Code command trampolines

Claude Code renders a plugin's commands and its user-invocable skills in the same slash menu, so every one of the 31 trampolines showed `/pstack:<name>` twice (#22, reported by @razvangirgiz). The trampolines existed for Codex, which has no skill picker of its own; on Claude Code they only shadowed the skill, which is what 0.9.7 and 0.9.8 spent two releases working around.

`plugins/pstack/commands/` moves to `plugins/pstack/.codex-plugin/prompts/`, next to the Codex manifest that is the only thing reading it. Claude Code now ships no commands at all, and `/pstack:<name>` resolves straight to the skill. Verified on CLI 2.1.245: a plugin with only `skills/foo/SKILL.md` serves the user-typed `/testplug:foo` and runs the skill.

The 0.9.7 collision machinery retires with the collision. `tests/skill-collision-repro.sh` drops the three trampoline-precedence legs and the command-flag invariant, and gains two static checks: `plugins/pstack/commands/` must not exist (an upstream sync reintroducing it fails here rather than silently restoring the duplicates), and every Codex prompt must have a matching skill. The 0.9.8 flag invariant widens from command-paired skills to every skill, since none may carry `disable-model-invocation`. The remaining behavioral leg proves the assumption this all rests on: a command-less plugin still serves `/plugin:name`.

## 0.9.12 — pin the thermo-nuclear report format

The 0.9.11 swarm routing flattened thermo-nuclear reviews into one consolidated report, dropping the summary-plus-per-subsystem-file layout earlier reviews produced. `thermo-nuclear-code-quality-review` now carries a Report Format section that pins the layered deliverable (a ~200-line narrative summary plus one detail file per subsystem reviewer) and overrides swarm's aggregation rules for this review (#28).

## 0.9.11 — sync to upstream v0.14.2

Catches the port up with upstream `cursor/plugins/pstack` from `3fe2823` (v0.11.3) to `4612556` (v0.14.2). Skills 48 → 52, commands 27 → 31, subagents 1 → 2, plus a vendored `scripts/` tree under `poteto-mode/`.

**New skills.**

- `swarm` (upstream `b79f8ca`, `91dd7b7`): fan out N parallel workers over slices or races, drain them, return one report. Upstream spawns Cursor cloud agents; Claude Code has no remote worker environment, so the port spawns local background subagents and takes isolation from a worktree or a per-worker output directory. The worker default follows the port's single-role default (`claude-opus-4-8`) and reads `swarm workers` from `~/.claude/pstack-models.md`.
- `no-comments` plus the `comment-sicko` subagent (#185): a comment-stripping review pass. `Task` → `Agent`, and upstream's agent name `Comment Sicko` becomes `comment-sicko` because a `subagent_type` with a space is not addressable.
- `technical-writing` (#185): the layered Diátaxis / Google developer style / STE / Global English standard. No Cursor primitives, copied as-is.
- `bro` (#187): restate the last message in plain language. Copied as-is.

Per the 0.9.8 invariant, all four drop upstream's skill-side `disable-model-invocation: true` and get command trampolines that carry it instead.

**New playbooks** (#185, #187), under `poteto-mode/playbooks/`: `babysit` (drive a PR or stack to merge-ready), `shipping` (verify each PR independently, then land the contiguous verified run), `orchestrate` (a standing multi-day program under one coordinator), `autopilot-full` and `autopilot-stack` (one owner per PR, swarm-verified), and `worktree-cleanup` (safety-gated disk reclamation). They share the new `references/bugbot-triage.md` rubric, which the poteto-mode review-bot trigger now points at.

Substitutions in the six: Cursor cloud agents become local background subagents isolated by worktree; `control-cli` / `control-ui` become the `run` / `verify` built-ins; `Task` becomes `Agent`; `AskQuestion` becomes `AskUserQuestion`; the Cursor agent store becomes `~/.claude/orchestrate/<slug>/`, which outlives the session the way a multi-day program's store has to; a Cursor restart becomes a session restart; the Cursor dashboard becomes the background task list. Cursor's `/goal` has no Claude Code equivalent, so the autopilots keep the program objective in the standing orders and the todolist, and their audit tick re-reads the playbook from the installed plugin instead of `git show origin/main:pstack/...`. Graphite (`gt`) is not Cursor-specific and stays.

**Babysit, skill versus playbook.** Upstream v0.14.0 stopped routing PR-status requests to Cursor's built-in babysit and gave poteto-mode its own playbook. The port's bundled `babysit` skill (the 0.9.2 analog of that built-in) stays as the standalone `/babysit` entry point; inside poteto-mode the playbook supersedes it, and both files say so.

**Vendored scripts.** `poteto-mode/scripts/` carries upstream's `watch-pr` (the PR watcher the Babysit and Shipping playbooks poll), `orch` (the orchestrate store CLI), `worktree-audit.sh`, and the bun bootstrap. Three edits: `worktree-audit.sh` reads `~/.claude/projects/` — scanning the whole projects tree, since a session run inside a worktree gets its own encoded directory — instead of `~/.cursor/projects/<slug>/agent-transcripts`; it warns when `jq` or `rg` is missing, because their absence silently blanks the PR and LAST_CHAT columns and downgrades an in-use worktree to `safe` in the one playbook that deletes user state; and the private workspace package is renamed `@pstack-claude/poteto-mode-tools` in `package.json` and `bun.lock`. `bun` joins `gh` as a documented system dependency, `gt` only for the stack playbooks and `jq`/`rg` only for the worktree audit. `node_modules/` under the scripts dir is gitignored.

**Content refinements over the port's existing translation.** `architect` gains design-it-twice, the `design-red-flags.md` screen, and the interface-depth comparison (#175), with the matching rationale-template and runner-prompt edits. Nine `principle-*` leaves, `unslop`, `typescript-best-practices` (plus 69 new lines of `references/patterns.md`), and `lead-judgment.md` take upstream's HEAD bodies verbatim; their bodies were byte-identical to upstream `3fe2823` beforehand, so the port keeps only its own frontmatter. `interrogate` moves its reviewer defaults into a labelled A/B/C/D table (#167). `create-verification-skill` points at the new `feature-map-example/` and names the four required H2s (#178). `automate-me` learns that mode skills can live in a personal category directory (#187). `opening-a-pr` takes upstream's title, description, readiness, and babysit rewrite (#185, #238), and `autonomous-run` takes mid-run-discovery ownership (#170).

**Model configuration.** Upstream's slug bumps (#165, #166, #169, #210: fable / sol / grok / Opus 5) are not ported — the port keeps its own Claude quad (`claude-opus-5`, `claude-fable-5`, `claude-opus-4-6`, `claude-sonnet-5`) and its `claude-opus-4-8` single-role default. What is ported is the structure: the `inherit-parent` / `auto` aliases (#163), which on Claude Code mean omitting `model` on the `Agent` call so the role runs on the parent session's model, and the config-source-first phrasing (#167) in `arena`, `interrogate`, and `swarm`. `setup-pstack` gains the aliases, the `swarm workers` row, and the alias-aware validation rules.

**Deliberately not ported.** `docs/guide/` (the ten-chapter tutorial and its six screenshots, 2.3 MB) teaches pstack through Cursor's UI, sticky mode, and cloud agents, and ships no skill content; README links it upstream. `is_background: true` on `poteto-agent` is Cursor agent frontmatter with no Claude Code key. Sticky mode and Benny remain out, unchanged from the earlier reviews.

**Test fix.** The quad invariant in `tests/skill-collision-repro.sh` had been searching the panel skills for `claude-sonnet-4-6`, a slug the 0.9.10 panel swap removed, so the check failed on `main` for every skill. It now derives the anchor slug from the canonical `arena runners` row and reads `interrogate`'s quad from its new reviewer table.

**Verified.** 52 skills / 31 commands / 2 subagents; three manifests parse at 0.9.11. Static invariants pass, including the repaired quad check. The vendored scripts pass `bun install --frozen-lockfile`, `bun test orch watch-pr` (52 tests), and `bun run typecheck` from their ported location. Not yet live-verified in a Claude Code or Codex session.

## 0.9.10 — sync to upstream v0.11.3

Catches the port up with upstream `cursor/plugins/pstack` from `0452e08` (v0.10.0) to `3fe2823` (v0.11.3). Skill count 44 → 48, commands 24 → 27.

**New skills.**

- `teach` (#153): composes the `how` and `why` skills into one plain explanation. Command-paired public skill; platform note for the parallel dispatch and image-gen tool.
- `principle-model-the-domain` (#147): encode the domain in a structure instead of scattered conditionals. Verbatim upstream prose, `user-invocable: false` per the 0.9.9 principle convention, woven into `poteto-mode`'s data-shape trigger and Architecture index, and into the `feature` and `refactoring` playbooks.
- `create-verification-skill` and `maintain-verification-skill` (#150, #151): generate and maintain a persistent, repo-tailored project verification skill plus feature map. A different layer from Claude's built-in `run`/`verify` per-session drivers, which they complement. Translation: `.cursor/skills/` → `.claude/skills/`, drop `disable-model-invocation` (command-paired), add command trampolines and platform notes.

**Content refinements (#155, #156), applied over the port's existing Cursor→Claude translation.** The perf playbook's eight strategy families; `interrogate` "four-model" → "multi-model"; the `hillclimb` ground-the-workload-first rewrite; rationale one-liners across five playbooks; `typescript-best-practices` real-tests and structured-telemetry rows; the `why` databricks source `SHOW TABLES` note.

**Model strategy (#143, #156).** `poteto-mode` now tiers code delegates by difficulty — hardest changes to the strongest judgment model (`claude-fable-5`) or the strongest instruction follower, trivial edits to a fast code model, everything else `claude-opus-4-8`. `setup-pstack` gains the configurable `arena cross-judge pool` row. The upstream `grok`/`gpt` slugs stay substituted with `claude-*`.

**Deliberately not ported.** Sticky mode (#144) is Cursor-only frontmatter (`mode`/`icon`/`color`/`reminder`) with no Claude Code equivalent; the port's 0.9.5 SessionStart hook already auto-fires `poteto-mode` with the same non-trivial/trivial/opt-out logic. Benny (#137) remains out, per the earlier review.

## 0.9.9 — principle leaves hide from the slash menu

0.9.8 kept `disable-model-invocation: true` on the 20 `principle-*` leaves, on the reasoning that they have no command and are read by path from `poteto-mode`. But that flag only blocks *model* invocation. It does not hide a skill from the user `/` menu, so all 20 surfaced as bare `/principle-*` slash commands in every session (confirmed across projects on the desktop app). They are internal references; users should never invoke them.

Fix: swap the flag for `user-invocable: false` on all 20 leaves. Per the [Claude Code skills docs](https://code.claude.com/docs/en/skills.md), `user-invocable: false` hides a skill from the `/` menu and controls menu visibility only, not Skill-tool or file access — so `poteto-mode` reading each leaf by path (`../principle-<name>/SKILL.md`, the mechanism the leaves have always used) is untouched. The two flags are mutually exclusive: setting both leaves a skill neither user- nor model-invocable, so this is a swap, not an addition. The visible consequence is that the leaves become model-auto-invocable on description match — the same standing the 12 command-paired skills took in 0.9.8, and immaterial to the by-path reference the leaves actually rely on. The invariant is now: every command carries `disable-model-invocation: true`, no command-paired skill carries it, and every `principle-*` leaf carries `user-invocable: false`.

## 0.9.8 — command-paired skills drop `disable-model-invocation`

The 0.9.7 fix put `disable-model-invocation: true` on all 24 command trampolines so the Skill tool resolves a colliding name to the skill. But 12 of those skills carried the same flag in their own frontmatter (present since the initial port), and the flag on a **skill** makes the Skill tool refuse the invocation outright. Net effect: the 0.9.5 SessionStart mandate ("invoke `pstack:poteto-mode` with the Skill tool") was refused every session, five of the six direct-entry skills it lists (`poteto-mode`, `tdd`, `architect`, `arena`, `interrogate`; only `how` and `why` were unflagged) were model-unreachable, and every user-typed `/pstack:<name>` for a flagged skill expanded to a trampoline body the model then couldn't follow. 0.9.7 didn't cause the skill-side flags, but it surfaced them: before it, the same calls died in the trampoline loop instead.

Fix: remove the flag from the 12 command-paired skills that carried it (`architect`, `arena`, `automate-me`, `blast-radius`, `figure-it-out`, `interrogate`, `poteto-mode`, `recall`, `reflect`, `show-me-your-work`, `tdd`, `thermo-nuclear-code-quality-review`). The resulting invariant is symmetric: every command carries the flag, no command-paired skill does. The `principle-*` leaves keep it — they have no commands and are deliberately read by path from `poteto-mode`. Model auto-invocation on description match is now possible for the 12; that is the 0.9.5 design intent, and the same standing the other 12 always-unflagged skills (`how`, `why`, `babysit`, `deslop`, …) already had.

`tests/skill-collision-repro.sh` gains the mirrored static invariant (no skill with a same-named command may carry the flag) and a fourth behavioral leg preserving the repro: with the flag on the skill, the Skill tool refuses the invocation even though the command no longer shadows it.

## 0.9.7 — command trampolines no longer shadow their skills

Every user-facing skill ships with a same-named `commands/<name>.md` trampoline whose body is "Invoke the `<name>` skill and follow it." On Claude Code, the Skill tool resolves a colliding name to the **command**, not the skill — so a model-initiated invoke of `pstack:<name>` got the trampoline back, which told it to invoke the skill, which resolved to the trampoline again. Mutual recursion; the real `SKILL.md` never loaded. This hit every model-side entry path, including the 0.9.5 SessionStart mandate (whose whole job is telling the model to invoke `pstack:poteto-mode`), and it made each name appear twice in the model's skill list. Observed in desktop-app sessions (inline `--plugin-dir` loading, same path as the 0.9.3 entry); reproduced on CLI 2.1.195 with a minimal two-artifact plugin.

Fix: all 24 command files now carry `disable-model-invocation: true` — the flag the `principle-*` leaf skills already use. Verified on 2.1.195 with the same minimal plugin: the Skill tool then resolves the colliding name to the skill (its `SKILL.md` is what gets injected), while a user-typed `/plugin:<name>` still runs the command trampoline, whose "invoke the skill" body now lands on the skill instead of looping. Command bodies are unchanged, so the Codex prompts path (which reads `description` frontmatter and the filename, and ignores keys it doesn't know — the established `name`-key precedent) is untouched. Whether a full Codex plugin install still surfaces the stubs in its picker with the flag present is unverified; if it hides them, the skills themselves remain the primary Codex surface and are invocable by name. Incidental finding from the same repro, recorded for future use: `${CLAUDE_PLUGIN_ROOT}` **is** substituted inside command markdown bodies on 2.1.195, not just in hooks and MCP configs.

The repro is preserved as `tests/skill-collision-repro.sh` (manual; needs the `claude` CLI, makes three haiku calls). It checks the static invariant (every command carries the flag) and the three behavioral legs: command wins the collision without the flag, skill wins with it, user-typed `/command` still runs. The first leg is a precedence detector — if it ever fails, upstream changed the undocumented resolution order and the flag should be re-evaluated, not the fix declared broken.

## 0.9.6 — hook hardening and duplication trims (thermo-nuclear review)

A strict maintainability review of the 0.9.3–0.9.5 range drove these:

- `hooks/session-start` collapsed from 43 lines to 3: SessionStart hook stdout reaches context directly (per the hooks docs; verified end-to-end on 2.1.197), so the JSON envelope, the `escape_for_json` pass, and the Cursor/Copilot platform branches — dead code here, since `hooks.json` is the only registration — are gone. This also removes a verified failure-path bug: the old `cat ... 2>&1 || echo` fallback was additive, silently injecting raw `cat` stderr plus the fallback string into session context when the context file was unreadable; now a missing file fails the hook cleanly and injects nothing. The script is no longer adapted from superpowers (NOTICE updated; `run-hook.cmd` remains near-verbatim and attributed).
- Panel-quad enumeration trimmed from the `poteto-mode` meta-files (`SKILL.md`, `references/plan.md`, `references/codex-tools.md`) — the slugs now live only in the four panel skills and the `setup-pstack` sheet, with a grep-identical rule added to Maintenance. This drift class already bit once (0.9.4 fixed a three-reviewers-vs-"four different models" mismatch).
- README's desktop-app `dependency-unsatisfied` narrative deduplicated to a two-sentence summary linking the CHANGES 0.9.3 entry.

## Upstream review through `0452e08` (v0.10.0), 2026-07-01

One upstream pstack commit landed after the `e46364b` sync: `0452e08` adds the dormant `automations/benny/` pack (Slack issue triage plus reproduce-and-fix, built on Cursor's event-triggered automations) and bumps upstream to 0.10.0. Deliberately not ported — rationale and revisit criteria in README → What's deliberately not ported. `cursor-team-kit` has no commits since the sync point (its latest, `679fdaf`, 2026-05-28, predates `e46364b`). The port's skill tree was current with upstream HEAD as of this note; the later 0.9.10 sync carries it forward to v0.11.3 (see above).

## 0.9.5 — poteto-mode auto-fires via SessionStart hook

`plugins/pstack/hooks/` is new. `hooks.json` registers a `SessionStart` hook (matcher `startup|clear|compact`) that injects `hooks/session-start-context.md` (~0.3k tokens) as additional context — the same mechanism superpowers uses to auto-load its skill-use mandate. The injected block routes any non-trivial engineering task into `pstack:poteto-mode` before the first response, lists the direct-entry skills, tells dispatched subagents to ignore it, and defers to explicit user instructions. The full poteto-mode skill still loads only on invoke. `run-hook.cmd` (cross-platform polyglot) and the JSON-emission pattern in `session-start` are adapted from superpowers (MIT; see NOTICE.md and LICENSE-superpowers). Codex is unaffected — it has no plugin hook runtime; invoke poteto-mode by name there.

## 0.9.4 — Sonnet 5 joins the default panels

The multi-model panels (`arena` runners, `architect` runners, `interrogate` reviewers, `how` critics) grow from a triple to a quad: `claude-opus-4-8`, `claude-sonnet-5`, `claude-opus-4-6`, `claude-sonnet-4-6` — both generations in each of two tiers. This also restores upstream's four-way `interrogate` split; the port had been running three reviewers under a "four different models" description. `setup-pstack` adds Sonnet 5 (`claude-sonnet-5`) to the available-family enumeration and to the four panel rows of its default sheet. Single-model delegation defaults stay `claude-opus-4-8`. Touched: `arena`, `architect`, `interrogate`, `how`, `setup-pstack`, `poteto-mode` (`SKILL.md`, `references/plan.md`, `references/codex-tools.md`), and the README substitution-table panel row. The historical Cursor→Claude mapping rows (`composer-2.5-fast`, `gpt-5.x`) are unchanged — they record what the 0.9.2 sync substituted, not current defaults.

## 0.9.3 — dependency declaration removed

`plugin.json` no longer declares `dependencies: [{ "name": "plugin-dev", "marketplace": "claude-plugins-official" }]`, and `marketplace.json` drops the matching `allowCrossMarketplaceDependenciesOn`. The Claude Code desktop app passes every enabled plugin to the CLI as a session-only `--plugin-dir`, which strips marketplace identity (`pstack@inline`); a cross-marketplace dependency can never resolve in that mode, and the loader disables the entire plugin with `dependency-unsatisfied`. Result: pstack loaded in the CLI and the VS Code extension but silently vanished from desktop-app sessions. `optional: true` on a dependency entry passes `claude plugin validate` but is not honored by the loader (tested on 2.1.197). `plugin-dev` is now a documented manual install (README → Dependencies); skill bodies still route skill-authoring to `plugin-dev:skill-development` when it is present.

## Codex port

pstack also ships as a Codex plugin. The skill bodies are not forked or regenerated. The same `skills/` tree serves both runtimes. One mapping file does the Claude-to-Codex translation. That single-mapping-file spine is the same one the official `superpowers` plugin ships for Codex.

pstack diverges from superpowers in one respect, and it is deliberate. superpowers writes its skill prose in tool-neutral language ("dispatch a subagent"), so no skill names a runtime tool and no per-skill note is needed. pstack instead keeps the upstream Claude-native prose intact, to stay in lockstep with upstream sync, and adds a one-line Platform note to each skill that names a Claude primitive. The note points at the mapping. Rewriting 44 upstream skills into neutral language would fork them from upstream and was rejected for that reason.

**Added.**

- `plugins/pstack/.codex-plugin/plugin.json` is the Codex plugin manifest (`skills: ./skills/`), with key-parity to the `superpowers` Codex manifest.
- `.agents/plugins/marketplace.json` is the Codex marketplace manifest at the repo root, sourcing `./plugins/pstack` the way the Claude `.claude-plugin/marketplace.json` does.
- `plugins/pstack/skills/poteto-mode/references/codex-tools.md` is the single Claude to Codex map. It covers tool actions (`Agent` becomes `spawn_agent` / `wait_agent` / `close_agent`, `AskUserQuestion` becomes plain text, the todolist becomes `update_plan`), the `multi_agent` config flag, subagent policy (Codex has no `poteto-agent` type, so dispatch a `spawn_agent` told to read `poteto-mode` first), model slugs (`claude-*` becomes your configured Codex models), the Claude built-ins pstack names (`run`, `verify`, `loop`, `plugin-dev:skill-development`), and the instructions file (`AGENTS.md`).

**Platform notes (pointer-only edits).**

- `skills/poteto-mode/SKILL.md` gained a "Platform Adaptation" section pointing at the mapping.
- `skills/{architect,arena,automate-me,babysit,how,interrogate,reflect,why}/SKILL.md` each gained a one-line Platform note, since each names a Claude tool, a `claude-*` slug, or a Claude built-in. The pure-prose skills (the `principle-*` set, `tdd`, `figure-it-out`, and the cursor-team-kit imports) needed nothing.
- `skills/setup-pstack/SKILL.md` gained a Codex branch. It writes `~/.codex/pstack-models.md` referenced from `~/.codex/AGENTS.md`, using Codex slugs instead of `claude-*`.

**Commands.** The 24 `commands/*.md` files are Codex-compatible as written, no rewrite needed. Codex command discovery reads the `description` frontmatter and the filename and ignores the extra `name` key, and each body (`Invoke the <skill> skill and follow it`) is a valid Codex prompt. They surface as slash commands once the full plugin is installed in Codex. For the symlink-based install, drop the same files into `~/.codex/prompts/` for loose `/name` shortcuts alongside the symlinked skills.

**Deliberately not ported.**

- `agents/poteto-agent.md`. Codex has no `subagent_type`, so ad-hoc subagents are dispatched via `spawn_agent` told to read `poteto-mode` first. The mapping covers this.

**Verified.** Codex discovers the skills and namespaces them under `pstack` (`pstack:poteto-mode` and so on) in a live session. Mapping resolution mid-task and `spawn_agent` fan-out follow the `superpowers` pattern and are worth confirming per session.

**Maintenance.** The plugin version string now lives in three manifests: `plugins/pstack/.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json`, and `plugins/pstack/.codex-plugin/plugin.json`. A version bump must update all three; `tests/skill-collision-repro.sh` checks they match. `.agents/plugins/marketplace.json` carries no version field. The default panel quad is enumerated only in the four panel skills (`arena`, `architect`, `how`, `interrogate`) and the `setup-pstack` sheet — keep those lines grep-identical when models change (`tests/skill-collision-repro.sh` checks they match, deriving the canonical quad from `setup-pstack`'s `arena runners` row and reading `interrogate`'s from its reviewer table); `poteto-mode` and its references deliberately do not enumerate it. After a sync that touches `skills/poteto-mode/scripts/`, run `bun install --frozen-lockfile`, `bun test orch watch-pr`, and `bun run typecheck` from that directory. `hooks/session-start-context.md` restates skill one-liners — re-verify it whenever skill names or descriptions change. `plugins/pstack/commands/` must not exist (see 0.9.13); upstream ships trampolines there and a sync that restores them duplicates every slash-menu row, so move any new ones to `.codex-plugin/prompts/`. No skill may carry `disable-model-invocation` in its frontmatter (see 0.9.8) — on a skill it makes the Skill tool refuse the invocation, breaking the SessionStart mandate. The 21 command-less `principle-*` leaves instead carry `user-invocable: false` (see 0.9.9) to stay out of the `/` menu while `poteto-mode` reads them by path: `grep -L 'user-invocable: false' plugins/pstack/skills/principle-*/SKILL.md` must print nothing, and no leaf may also carry `disable-model-invocation` (the pair cancels to a dead skill). Re-run `tests/skill-collision-repro.sh` after Claude Code upgrades; its behavioral leg depends on undocumented slash resolution. The script checks the static invariants: the absent `commands/` directory, Codex prompts having matching skills, the skill and leaf flags, version parity across the three manifests, and the default model quad's identity across the four panel skills and `setup-pstack`.

## 0.9.2 sync (against upstream `e46364b`)

Upstream pstack jumped from `0.1.0` → `0.9.2` between syncs. 30+ commits, including 11 new files.

**New pstack-native skills/playbooks pulled in (Cursor refs in them re-substituted on the way in):**

- `skills/blast-radius/` — find what a change could break beyond the diff.
- `skills/recall/` — reconstruct recent working context. Cursor transcript path (`~/.cursor/projects/<slug>/agent-transcripts/<uuid>/<uuid>.jsonl`) rewritten to Claude Code path (`~/.claude/projects/<encoded-cwd>/<uuid>.jsonl`).
- `skills/setup-pstack/` — model-per-role configuration. Substantially rewritten: original wrote `~/.cursor/rules/pstack-models.mdc` (Cursor's `.mdc` always-applied-rule feature, no Claude Code analog). Replacement writes `~/.claude/pstack-models.md` and instructs the user to add an `@~/.claude/pstack-models.md` include to `~/.claude/CLAUDE.md` so the override sheet loads each session.
- `skills/principle-build-the-lever/`, `skills/principle-sequence-verifiable-units/` — new principles.
- `skills/poteto-mode/playbooks/{hillclimb,pause-safely,refactoring,session-pickup,trace-forensics}.md` — new playbooks.
- `skills/interrogate/references/code-quality-review.md` — new interrogate reference.

**Re-applied substitutions across changed + new content:**

- Bulk pass through 28 files via Python regex covering all entries in the substitution table above.
- Targeted fixes for variants the bulk pass missed:
  - `recall/SKILL.md` line 15 — Cursor transcript path rewrite.
  - `why/SKILL.md` line 100 — MCP discovery wording variant.
  - `poteto-mode/SKILL.md` lines 22–25 — `cursor-team-kit` qualifiers removed; Bugbot triage refs to `babysit`.
  - `reflect/SKILL.md` lines 37, 45, 49 — readonly/agent-mode language; `Task` → `Agent`.
  - `poteto-mode/playbooks/session-pickup.md` line 7 — `agent-transcripts/` path.
  - `poteto-agent.md` description — `generalPurpose` → `general-purpose`.
- Bumped Opus references from `claude-opus-4-7` to `claude-opus-4-8` (current Claude family head).
- Multi-model panels (`arena`, `architect`, `interrogate`, `how` critics, and the `setup-pstack` defaults) had a duplicate `claude-sonnet-4-6` in the third slot. Replaced one with `claude-opus-4-6` so the panel runs three distinct models (`claude-opus-4-8`, `claude-opus-4-6`, `claude-sonnet-4-6`) instead of two — cross-generation diversity inside the opus tier where cross-vendor diversity isn't available.
- All single-subagent delegation defaults bumped from `claude-sonnet-4-6` to `claude-opus-4-8`: `bug-fix`, `feature`, `perf-issue`, `refactoring`, `hillclimb` (the five poteto-mode code-writing playbooks); `how-explorer`, `why-investigators`, `reflect-tooling` (the three multi-subagent dispatches that run the same model in parallel rather than a diverse panel). Setup-pstack override sheet updated to match. Meta-defaults in `poteto-mode/SKILL.md` and `plan.md` rephrased: "default `claude-opus-4-8` for code-writing delegations" replaces the old "claude-sonnet-4-6 for code" wording. Sonnet now appears only in the diverse 3-model panels.

**Command stubs added:** `commands/blast-radius.md`, `commands/recall.md`, `commands/setup-pstack.md`.

**Manifest changes:**

- `plugins/pstack/.claude-plugin/plugin.json` — version `0.1.0` → `0.9.2`; added `displayName: "pstack (Claude Code port)"`.
- `.claude-plugin/marketplace.json` — plugin entry version bumped to `0.9.2`.

**Team-kit imports:** unchanged. The upstream diff showed only `verify-this` (which we didn't import) changed in `cursor-team-kit/skills/`.

**`babysit` skill:** unchanged. Locally authored; not affected by upstream sync.

---

## Substitution table

| Cursor primitive | Replaced with | Notes |
| --- | --- | --- |
| `Task` tool | `Agent` tool | Claude Code's `Agent` tool is the equivalent. |
| `subagent_type: generalPurpose` | `subagent_type: "general-purpose"` | Kebab-case in Claude Code. |
| `subagent_type: "poteto-agent"` | `subagent_type: "poteto-agent"` | Unchanged — this plugin ships that agent. |
| `readonly: true` / `readonly: false` | (dropped; rewritten as "pick a subagent_type that retains MCP access") | Claude Code controls tool/MCP access via subagent_type, not a per-call readonly flag. |
| `AskQuestion` | `AskUserQuestion` | Tool rename; semantics match. |
| Cursor `/loop` (built-in) | Claude Code `loop` skill | 1:1 replacement; available as a built-in skill. |
| Cursor `/babysit` (built-in) | This plugin's `babysit` skill | New Claude Code analog at `skills/babysit/` wrapping `gh` + `loop`. |
| Cursor `/create-skill` (built-in) | `plugin-dev:skill-development` skill | Claude Code's authoring guidance for SKILL.md. |
| `cursor-team-kit` `/deslop` | This plugin's `deslop` skill | Ported in (only team-kit skill imported). |
| `cursor-team-kit` `control-cli` | `run` skill (Claude Code built-in) | Drives CLIs/TUIs. |
| `cursor-team-kit` `control-ui` | `verify` skill (Claude Code built-in, VS Code extension) | Drives UIs (browser/Electron). |
| `~/.cursor/projects/*/` transcripts | `~/.claude/projects/<encoded-cwd>/*.jsonl` | `<encoded-cwd>` is the workspace's working directory with `/` → `-`. |
| Cursor `agent-transcripts/` dir | `~/.claude/projects/<encoded-cwd>/` | Same as above. |
| `.cursor/skills/`, `~/.cursor/skills/`, `~/.cursor/plugins/` | `.claude/skills/`, `~/.claude/skills/`, `~/.claude/plugins/` | Path-only translation. |
| Cursor `mcps/` directory | Tool list at top of system prompt (`mcp__<server>__<name>` prefixed entries), or `.mcp.json`, or `claude mcp list` | Discovery surface differs. |
| Model: `composer-2.5-fast` | `claude-sonnet-4-6` | Fast workhorse Claude. |
| Model: `claude-opus-4-X-thinking-xhigh` | `claude-opus-4-8` (with note "extended thinking" where it appeared in a table) | Claude Code uses model IDs without the Cursor UI suffix; extended thinking is a separate knob. Originally substituted to `4-7`, then bumped to `4-8` to match the current Claude family. |
| Model: `gpt-5.3-codex-high-fast`, `gpt-5.5-high-fast` | `claude-sonnet-4-6`, `claude-haiku-4-5` | Within Claude Code, cross-vendor diversity isn't native. Skills that need a harsher pass now route to the bundled `thermo-nuclear-code-quality-review` skill (imported from cursor-team-kit) as the escape hatch. Different style of pressure (strict maintainability rubric), not vendor diversity. |

## New / imported files

- `skills/babysit/SKILL.md` — Claude Code analog of Cursor's `/babysit`. Wraps `gh pr view` / `gh pr checks` / `gh run view --log-failed` plus the `loop` skill for pacing. Provenance: independently authored; workflow informed by Cursor's public `/babysit` behavior. Not a copy of Cursor's closed-source implementation.
- `commands/babysit.md` — slash command routing to the babysit skill.
- `skills/thermo-nuclear-code-quality-review/SKILL.md` — imported verbatim from `cursor-team-kit`. Used as the harsher-critique escape hatch in `arena`, `interrogate`, `architect`, and `how` (replaces the Cursor-original cross-vendor bridge).
- `commands/thermo-nuclear-code-quality-review.md` — slash command stub.
- `skills/make-pr-easy-to-review/`, `skills/fix-ci/`, `skills/fix-merge-conflicts/`, `skills/get-pr-comments/`, `skills/what-did-i-get-done/` — five more skills imported verbatim from `cursor-team-kit`. Audited for Cursor-specific refs; none found, so no rewiring needed. They use only `gh` and `git` primitives.
- `commands/make-pr-easy-to-review.md`, `commands/fix-ci.md`, `commands/fix-merge-conflicts.md`, `commands/get-pr-comments.md`, `commands/what-did-i-get-done.md` — slash command stubs.
- `.claude-plugin/marketplace.json` — marketplace manifest so the repo is installable via `/plugin marketplace add michael-denyer/pstack-claude`. Declares `allowCrossMarketplaceDependenciesOn: ["claude-plugins-official"]` so the cross-marketplace dependency on `plugin-dev` resolves at install time.
- `plugin.json` `dependencies` — declares `plugin-dev` (from `claude-plugins-official` marketplace) as a required dependency, since the rewiring routes skill-authoring tasks to `plugin-dev:skill-development`.

## Per-skill changes applied

### `skills/poteto-mode/SKILL.md`

- Triggers section: `create-skill` → `plugin-dev:skill-development`; `deslop` "from `cursor-team-kit`" qualifier dropped; `control-cli`/`control-ui` line replaced with `run`/`verify` driver guidance; `Cursor's built-in **babysit**` → this plugin's `babysit`.
- Subagents section: `Task` → `Agent`; `composer-2.5-fast` → `claude-sonnet-4-6`; `claude-opus-4-8-thinking-xhigh` → `claude-opus-4-8`; "agent mode (readonly strips MCP)" → "full tool access (do not pick a subagent_type that strips MCP)".

### `skills/poteto-mode/references/plan.md`

- `AskQuestion` → `AskUserQuestion`.
- `generalPurpose` → `"general-purpose"`; built-in `plan` subagent_type → Claude Code's built-in `Plan` agent; both model slugs updated.
- `create-skill` → `plugin-dev:skill-development`.
- `control-ui` / `control-cli` lines replaced with `verify` / `run` driver skills.
- "Cursor's built-in **babysit** skill" → "the **babysit** skill".

### `skills/poteto-mode/playbooks/`

- `authoring-a-skill.md`: `create-skill` → `plugin-dev:skill-development`.
- `autonomous-run.md`: "Cursor's `/loop` command (a built-in, not a pstack skill)" → "Claude Code's `loop` skill (built-in)".
- `bug-fix.md`, `feature.md`, `perf-issue.md`: `composer-2.5-fast` → `claude-sonnet-4-6`; "control skill" → "driver skill (`run` for CLIs/TUIs, `verify` for UIs)".
- `eval.md`: `agent-transcripts/` + `~/.cursor/projects/*/` → `~/.claude/projects/<encoded-cwd>/*.jsonl`.
- `opening-a-pr.md`: `Task` → `Agent`; "Cursor's built-in **babysit** skill" → "the **babysit** skill".
- `prototype.md`, `runtime-forensics.md`, `visual-parity.md`: "control skill" → "driver skill" with `run`/`verify` explicit.

### `skills/automate-me/SKILL.md`

- Description and body: `create-skill` (6 places) → `plugin-dev:skill-development`.
- `AskQuestion` (2 places) → `AskUserQuestion`.
- `.cursor/skills/` / `~/.cursor/skills/` → `.claude/skills/` / `~/.claude/skills/`.
- `agent-transcripts/` + `~/.cursor/projects/*/` → `~/.claude/projects/<encoded-cwd>/*.jsonl`.

### `skills/reflect/SKILL.md` + `references/*.md`

- Transcript paths → `~/.claude/projects/<encoded-cwd>/*.jsonl`.
- `Task` → `Agent` (in SKILL.md and all three reviewer references).
- `generalPurpose` → `"general-purpose"`; `readonly: false` + "agent mode" → "pick a subagent_type that retains MCP access".
- Model slugs updated (`composer-2.5-fast` → `claude-sonnet-4-6`; `claude-opus-4-8-thinking-xhigh` → `claude-opus-4-8`).
- `create-skill` (3 routing rules) → `plugin-dev:skill-development`.
- Reference files: `.cursor/skills/`, `~/.cursor/skills/`, `~/.cursor/plugins/` → `.claude/...`, `~/.claude/...`.

### `skills/why/SKILL.md`

- MCP discovery: Cursor environment / `mcps/` directory → Claude Code tool list / `.mcp.json` / `claude mcp list`.
- `generalPurpose` → `"general-purpose"`; readonly/agent-mode language → "pick a subagent_type that retains MCP access".
- Model slugs updated.

### `skills/how/SKILL.md`

- `generalPurpose` → `"general-purpose"` (all 4 occurrences).
- `composer-2.5-fast` → `claude-sonnet-4-6` (replace_all).
- `claude-opus-4-8-thinking-xhigh` → `claude-opus-4-8` (replace_all for inline; table cell updated separately).
- Critic model table: GPT slugs → Claude family; added note about bridging to `/gsd-review` for cross-vendor critique.
- `readonly: true` lines dropped from subagent config blocks.

### `skills/interrogate/SKILL.md`

- `Task tool` → `Agent` tool.
- Reviewer model table: `claude-opus-4-8-thinking-xhigh` / `gpt-5.3-codex-high-fast` / `gpt-5.5-high-fast` / `composer-2.5-fast` → Claude family variants.
- `generalPurpose` → `"general-purpose"`; `readonly: true` dropped.
- Added cross-vendor-bridge note (`/gsd-review`).

### `skills/arena/SKILL.md`

- Default 3 runners: GPT/composer slugs → Claude family. Added cross-vendor-bridge note.

### `skills/architect/SKILL.md`

- Phase B runner slugs: GPT/composer → Claude family. Added cross-vendor-bridge note.

### `skills/show-me-your-work/SKILL.md`

- Transcript audit path: `agent-transcripts/` + `~/.cursor/projects/*/` → `~/.claude/projects/<encoded-cwd>/*.jsonl`.

## Deliberately not changed

- **`claude-opus-4-8` model ID.** Already a valid Claude model; no edit needed beyond stripping the Cursor `-thinking-xhigh` UI suffix. Extended thinking is configured separately, not as a model variant.
- **`/loop`, `/deslop`, `/babysit` slash references.** These all resolve in Claude Code now (`loop` is a built-in skill; `deslop` and `babysit` ship in this plugin).
- **`run_in_background: true`.** Claude Code's `Agent` tool supports this — kept as-is.
- **"currently open files, recent edits, the cursor location"** in `why/SKILL.md` (line 59). "Cursor location" here means editor cursor (caret position), not the IDE; generic phrasing, no edit.
- **`poteto-agent` subagent ID.** Plugin ships this agent; references stay.
- **Cursor's `/create-skill` writing style guidance referenced indirectly.** Pointed at `plugin-dev:skill-development` which covers the same ground in Claude Code. If you want stricter parity, also install Anthropic's `superpowers:writing-skills` skill.

## Forking note

This port now diverges from upstream pstack content. To track upstream:

```bash
# diff against the pinned commit
diff -ru /tmp/pstack-src/pstack/skills/ skills/  # caveats: ignores the babysit/ and deslop/ dirs
```

If you want a clean re-port (e.g. when upstream releases v0.2.0), the rebuild recipe is:

1. Copy upstream skills verbatim.
2. Re-apply the substitution table above (most of it is mechanical find/replace).
3. Re-add `skills/babysit/`, `commands/babysit.md`, and the cursor-team-kit `deslop` import.

## Provenance

- Upstream pstack: [cursor/plugins/pstack @ e46364b](https://github.com/cursor/plugins/tree/e46364b8be46000b7df0f260550cd712afbb8d36/pstack) — MIT, (c) 2026 Lauren Tan.
- Upstream deslop: [cursor/plugins/cursor-team-kit/skills/deslop @ e46364b](https://github.com/cursor/plugins/tree/e46364b8be46000b7df0f260550cd712afbb8d36/cursor-team-kit/skills/deslop) — MIT, (c) 2026 Cursor.
- babysit: independently authored; workflow informed by Cursor's public `/babysit` behavior — no code or prose copied.
- Inspected for prior-art decisions: [v1truv1us/ai-eng-system](https://github.com/v1truv1us/ai-eng-system) (namespaces pstack under `pstack/` but keeps Cursor refs intact); [Evan-Kim2028/agent-fleet](https://github.com/Evan-Kim2028/agent-fleet) (vendors pstack under `base-kit/pstack/`, same posture).
