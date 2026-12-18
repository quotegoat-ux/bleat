# Upstream

bleat is its own skill library, built on two upstreams. This file records where each sync was taken from, so the next sync diffs from there.

| upstream | role | last synced | version |
| --- | --- | --- | --- |
| [`cursor/plugins`](https://github.com/cursor/plugins/tree/main/pstack), `pstack/` | skill content (poteto's pstack) | `aa9d1dfec8a1e0a24e6cd71fb4f85d8ce66e75cb` (2026-12-03) | 0.15.51 |
| [`cursor/plugins`](https://github.com/cursor/plugins/tree/main/cursor-team-kit), `cursor-team-kit/skills/` | vendored team-kit skills | `e46364b8be46000b7df0f260550cd712afbb8d36` | — |
| [`michael-denyer/pstack-claude`](https://github.com/michael-denyer/pstack-claude) | the Claude Code port bleat forked from at `c2ade4b`; a reference for translating new Cursor primitives | `66181d3c70fb605a670578a1b46c23ff0f3caebb` (2026-11-23, 0.9.153); 1.13.0 took its Claude Code fixes up to `a691bd3`, and 1.17.0 took its cloud-session PR reads | — |

The machine-readable pins live in [`tools/upstream.json`](tools/upstream.json), and `tools/sync.mjs` advances them. Keep this table in step with that file.

## Sync history

| bleat | pstack | upstream range |
| --- | --- | --- |
| 1.20.0 | 0.15.51 | `0b46ec3..aa9d1df` |
| 1.17.0 | 0.15.46 | `4dd1d05..0b46ec3` |
| 1.8.0 | 0.15.36 | `d457567..4dd1d05` |
| 1.3.0 | 0.15.28 | `f8abedd..d457567` |
| 1.2.0 | 0.15.0 | `fd87869..f8abedd` |
| 1.1.0 | 0.14.5 | `fd87869` |

## Running the next sync

1. Check for new work: `git log --oneline <pinned-sha>..main -- pstack` in a clone of `cursor/plugins`. Do the same for `cursor-team-kit/skills`.
2. Run `bun tools/sync.mjs bleat <new-sha>` on a clean tree. It writes clean updates, three-way merges the port's edits, and lists the files that still conflict.
3. If the run fails on the denylist, add a substitution rule for a rename (a new `poteto-*` skill, say) or rewrite the sentence, then rerun.
4. Resolve the remaining conflicts by the rule in [CONTRIBUTING.md](CONTRIBUTING.md#the-sync-boundary): upstream owns skill content, and bleat owns the Claude Code translation and its Quote Goat customizations. Look at how `pstack-claude` translated the same hunk before inventing a new translation.
5. Give each new user-invocable skill a `menu-description:` and a `README_COMMAND_ORDER` entry in `tools/generate.mjs`. Never add `disable-model-invocation`.
6. Bump `VERSION`, write the `CHANGES.md` entry, add a row above, run `bun tools/generate.mjs`, `bun test tests/`, and the script tests under `plugins/bleat/skills/just-bleat-it/scripts`.
