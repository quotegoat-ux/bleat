// Drives hooks/repo-hooks the way Claude Code does in a multi-repo cloud
// session: CLAUDE_PROJECT_DIR is the parent of the clones, so only the bridge
// can run a clone's own hooks.
import { describe, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const hook = join(import.meta.dir, "../plugins/bleat/hooks/run-hook.cmd");

const DENY_FORCE = `node -e 'const i=JSON.parse(require("fs").readFileSync(0,"utf8"));if(/--force/.test(i.tool_input.command))process.stdout.write(JSON.stringify({hookSpecificOutput:{hookEventName:"PreToolUse",permissionDecision:"deny",permissionDecisionReason:"no force in "+process.env.CLAUDE_PROJECT_DIR.split("/").pop()+" from "+i.cwd.split("/").pop()}}))'`;

function repo(parent, name, hooks) {
  const dir = join(parent, name);
  mkdirSync(join(dir, ".git"), { recursive: true });
  mkdirSync(join(dir, "src"), { recursive: true });
  if (hooks) {
    mkdirSync(join(dir, ".claude"));
    writeFileSync(join(dir, ".claude/settings.json"), JSON.stringify({ hooks }));
  }
  return dir;
}

function session(hooks = { PreToolUse: [{ matcher: "Bash", hooks: [{ type: "command", command: DENY_FORCE }] }] }) {
  const parent = mkdtempSync(join(tmpdir(), "repo-hooks-"));
  repo(parent, "core", hooks);
  repo(parent, "plain");
  const env = { ...process.env, CLAUDE_CODE_REMOTE: "true", CLAUDE_PROJECT_DIR: parent, XDG_STATE_HOME: join(parent, ".state") };
  const run = (args, input, extra = {}) =>
    spawnSync("bash", [hook, "repo-hooks", ...args], { input: JSON.stringify({ session_id: "s", ...input }), encoding: "utf8", env: { ...env, ...extra } });
  return { parent, run };
}

const bash = (cwd, command) => ({ tool_name: "Bash", cwd, tool_input: { command } });
const decision = (r) => (r.stdout ? JSON.parse(r.stdout).hookSpecificOutput.permissionDecisionReason : null);

describe("repo-hooks", () => {
  test("runs a clone's hook when the session started above it", () => {
    const { parent, run } = session();
    run(["record"], {});
    expect(decision(run(["PreToolUse"], bash(join(parent, "core"), "git push --force")))).toBe("no force in core from core");
    expect(run(["PreToolUse"], bash(join(parent, "core"), "git push")).stdout).toBe("");
  });

  test("follows `cd` and `git -C` into a clone, and hands the hook that folder", () => {
    const { parent, run } = session();
    run(["record"], {});
    expect(decision(run(["PreToolUse"], bash(parent, "cd core/src && git push --force")))).toBe("no force in core from src");
    expect(decision(run(["PreToolUse"], bash(parent, `git -C "${join(parent, "core")}" push --force`)))).toBe("no force in core from core");
  });

  test("ignores clones without hooks, clones added after start, and unknown sessions", () => {
    const { parent, run } = session();
    run(["record"], {});
    repo(parent, "late", { PreToolUse: [{ matcher: "Bash", hooks: [{ type: "command", command: DENY_FORCE }] }] });
    expect(run(["PreToolUse"], bash(join(parent, "plain"), "git push --force")).stdout).toBe("");
    expect(run(["PreToolUse"], bash(join(parent, "late"), "git push --force")).stdout).toBe("");
    expect(run(["PreToolUse"], { ...bash(join(parent, "core"), "git push --force"), session_id: "other" }).stdout).toBe("");
  });

  test("does nothing outside a cloud session, or when the session started in the clone", () => {
    const { parent, run } = session();
    run(["record"], {});
    expect(run(["PreToolUse"], bash(join(parent, "core"), "git push --force"), { CLAUDE_CODE_REMOTE: "" }).stdout).toBe("");
    expect(run(["PreToolUse"], bash(join(parent, "core"), "git push --force"), { CLAUDE_PROJECT_DIR: join(parent, "core") }).stdout).toBe("");
  });

  test("passes exit 2 through, and honours matcher and `if`", () => {
    const { parent, run } = session({
      PreToolUse: [
        { matcher: "Bash", hooks: [{ type: "command", if: "Bash(gh pr create *)", command: "echo 'prove it first' >&2; exit 2" }] },
        { matcher: "Edit|Write", hooks: [{ type: "command", command: "echo 'no edits' >&2; exit 2" }] },
      ],
    });
    run(["record"], {});
    const core = join(parent, "core");
    const blocked = run(["PreToolUse"], bash(core, "git add . && gh pr create --fill"));
    expect([blocked.status, blocked.stderr.trim()]).toEqual([2, "prove it first"]);
    expect(run(["PreToolUse"], bash(core, "gh pr list")).status).toBe(0);
    const edit = run(["PreToolUse"], { tool_name: "Write", cwd: parent, tool_input: { file_path: join(core, "src/new/a.ts"), content: "" } });
    expect([edit.status, edit.stderr.trim()]).toEqual([2, "no edits"]);
    expect(run(["PreToolUse"], { tool_name: "Write", cwd: parent, tool_input: { file_path: join(parent, "plain/a.ts"), content: "" } }).status).toBe(0);
  });
});
