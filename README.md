# bleat

Quote Goat's agent-workflow toolkit for Claude Code. bleat turns a capable agent into a disciplined one: every nontrivial task starts with a todolist and a matched playbook, the work is grounded in twenty-six engineering principles, delegation is deliberate, prose carries no AI tells, and nothing counts as done until it is proven against the real artifact.

> if you want to go fast, go deep first. bleat helps you write less, but higher quality code. rigorous agent workflows you can parallelize with confidence.

## Install

In Claude Code:

```shell
/plugin marketplace add quotegoat-ux/bleat
/plugin install bleat@bleat
```

The plugin routes on its own once installed. A `SessionStart` hook (on startup, `/clear`, and after `/compact`) injects a short mandate that routes any non-trivial engineering task into `just-bleat-it` before the first response, and a `UserPromptSubmit` hook keeps the mode on for the rest of a session once you invoke it. Explicit user instructions take precedence, and dispatched subagents ignore the mandate. In a cloud session that starts above several clones, such as a Projects thread, a `PreToolUse`/`PostToolUse` hook runs each clone's own `.claude/settings.json` hooks, which Claude Code skips there, for clones present when the session started. To opt out, delete `hooks/hooks.json` from the installed copy (`~/.claude/plugins/cache/bleat/bleat/<version>/hooks/hooks.json`); a plugin update restores it.

The skill-authoring routes work best with the `plugin-dev` plugin installed (`/plugin install plugin-dev@claude-plugins-official`); everything else runs without it.

## Start

- `/just-bleat-it` turns the mode on for the current session.
- `/bleat-off` turns it off.
- `/setup-bleat` maps each role (code, judgment, the review panels) to the models you actually have.
- `/bleat-help` answers how to set up bleat or which skill, playbook, or principle fits a task.

For a guided tour, read [the guide](plugins/bleat/docs/guide/README.md).

## Slash commands

Every skill is also a slash command. The mode routes to these on its own; call one directly when you want just that behavior.

| command | use it when |
| --- | --- |
| `/just-bleat-it` | default entry point for any non-trivial task |
| `/how` | walk through how a subsystem works |
| `/why` | investigate why something was built this way, from the commit and PR record |
| `/architect` | settle types and module shape before writing code that crosses a function boundary |
| `/arena` | run N parallel attempts at the same task and pick the best parts |
| `/interrogate` | have different models try to break a diff, keeping only proven findings |
| `/automate-me` | draft your own personal -mode skill from recent transcripts |
| `/reflect` | capture a long task's lessons as a skill edit |
| `/tdd` | fix a bug by writing the failing test first, then the fix |
| `/typescript-best-practices` | ground type-system discipline in TypeScript syntax |
| `/teach` | explain a subsystem plainly by composing how + why |
| `/swarm` | fan out N parallel workers across slices or races, then return one aggregated report |
| `/technical-writing` | write docs, RFCs, readmes, PR descriptions, and commit messages to one layered standard |
| `/bro` | restate the last message in plain human language, no jargon |
| `/figure-it-out` | design a rigorous, auditable playbook for a task no bundled playbook fits |
| `/show-me-your-work` | log decisions to a reviewable tsv decision trail |
| `/blast-radius` | find what a change could break beyond the diff and prove safety by running code |
| `/recall` | catch up on recent working context from chat history, live state, and the shared record |
| `/setup-bleat` | configure bleat per-role model choices and reasoning budget |
| `/unslop` | clean up writing by removing AI tells |
| `/no-comments` | strip comments before review, fix the accepted findings, encode claimed constraints |
| `/create-verification-skill` | generate a project-local verification skill and feature map |
| `/maintain-verification-skill` | re-sync a drifted verification skill and its feature map |
| `/deslop` | deslop a diff before commit |
| `/babysit` | monitor an open PR, fix CI/comments, keep it merge-ready |
| `/thermo-nuclear-code-quality-review` | extremely strict maintainability audit |
| `/make-pr-easy-to-review` | clean noisy history and improve PR description before review |
| `/fix-ci` | find failing PR checks, inspect logs, apply focused fixes |
| `/fix-merge-conflicts` | non-interactively resolve merge conflicts, validate, finalize |
| `/get-pr-comments` | fetch and summarize review comments from the active PR |
| `/what-did-i-get-done` | summarize authored commits over a user-chosen period |
| `/bleat-help` | ask how to set up bleat or which skill, playbook, or principle fits a task |
| `/ketchup` | catch up on what changed since your last message, with visuals |
| `/sharpen` | make a task deeper, not bigger, then rewrite the prompt |
| `/reframe` | learn the expert words for what you are building |
| `/in-your-own-words` | play back the goal and the problem before work starts |
| `/correct` | make the mistakes agents keep repeating in this repo impossible |
| `/no-prose` | turn agent rules into checks and prune the rest by ablation |
| `/benchmark-checklist` | vet a perf measurement before you report or act on it |
| `/create-formal-verification-skill` | generate a project-local formal verification skill for the riskiest code |
| `/maintain-formal-verification-skill` | bring formal verification back in line with changed code |
| `/ketchup-video` | catch up like /ketchup, as a short subtitled video of slides |
| `/statechart` | check a TLA+ model or a Lean 4 proof and draw it as Mermaid charts |

## Subagents

`bleat-agent` is the routing subagent for delegated work inside the mode; spawn it with `subagent_type: "bleat-agent"`. `comment-sicko` is the read-only comment reviewer the `no-comments` skill spawns; invoke it through `/no-comments`, not directly.

## Running on Codex

The same skills ship as a Codex plugin (`plugins/bleat/.codex-plugin`). Link them into your cross-runtime skills directory:

```shell
git clone https://github.com/quotegoat-ux/bleat
cd bleat
for s in plugins/bleat/skills/*/; do ln -s "$PWD/$s" ~/.agents/skills/"$(basename "$s")"; done
```

Codex namespaces them under `bleat`, so they list as `bleat:just-bleat-it`, `bleat:tdd`, and so on. For slash shortcuts (`/just-bleat-it`, `/tdd`), link the prompt stubs:

```shell
mkdir -p ~/.codex/prompts
for c in plugins/bleat/.codex-plugin/prompts/*.md; do ln -s "$PWD/$c" ~/.codex/prompts/"$(basename "$c")"; done
```

The multi-model and parallel-subagent skills (`interrogate`, `arena`, `how`, `why`, `reflect`, `architect`) need subagents turned on in `~/.codex/config.toml`:

```toml
[features]
multi_agent = true
```

When a skill names a Claude Code tool, model slug, or built-in skill, [`codex-tools.md`](plugins/bleat/skills/just-bleat-it/references/codex-tools.md) gives the Codex equivalent. On Codex, `/setup-bleat` writes `~/.codex/bleat-models.md` with your Codex model slugs. Codex has no plugin-hook runtime, so the session auto-routing above is Claude Code only; invoke `bleat:just-bleat-it` by name, or add a standing instruction to `~/.codex/AGENTS.md`.

## Contributing

Layout, CI, the local checks, and the release rules live in [CONTRIBUTING.md](CONTRIBUTING.md).

## License

MIT. Third-party notices live in [NOTICE.md](NOTICE.md).
