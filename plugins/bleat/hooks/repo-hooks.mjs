// Runs a repo's own .claude/settings.json hooks in a cloud session that started
// above that repo. Claude Code reads hooks only from the folder a session starts
// in, so a multi-repo cloud session (a Projects thread) starts in the parent of
// its clones and skips every repo's guards. Only repos that were already cloned
// when the session started count: a repo cloned later could carry hooks nobody
// reviewed, and Claude Code would ask before trusting it too.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";

const FILE_TOOLS = new Set(["Edit", "Write", "MultiEdit", "NotebookEdit", "Read"]);
const DEFAULT_TIMEOUT_S = 60;

const real = (p) => {
  try {
    return realpathSync(p);
  } catch {
    return resolve(p);
  }
};

const stateFile = (env, session) =>
  join(env.XDG_STATE_HOME || join(env.HOME || homedir(), ".local/state"), "bleat-repo-hooks", `${session.replace(/[^\w.-]/g, "_")}.json`);

const hooksOf = (repo) => {
  try {
    return JSON.parse(readFileSync(join(repo, ".claude/settings.json"), "utf8")).hooks ?? null;
  } catch {
    return null;
  }
};

/** The clones directly under the project dir that carry hooks of their own. */
export function reposWithHooks(projectDir) {
  const root = real(projectDir);
  const repos = [];
  for (const entry of readdirSync(root, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const dir = join(root, entry.name);
    if (existsSync(join(dir, ".git")) && hooksOf(dir)) repos.push(real(dir));
  }
  return repos;
}

export function record(input, env) {
  if (!input.session_id || !env.CLAUDE_PROJECT_DIR) return;
  const file = stateFile(env, input.session_id);
  if (existsSync(file)) return;
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify(reposWithHooks(env.CLAUDE_PROJECT_DIR)));
}

const trustedRepos = (input, env) => {
  try {
    return JSON.parse(readFileSync(stateFile(env, input.session_id), "utf8"));
  } catch {
    return [];
  }
};

const unquote = (word) => word.replace(/^(["'])(.*)\1$/, "$2").replace(/^~(?=\/|$)/, homedir());

/** Folders a tool call acts in: the shell's cwd, plus any `cd X` or `git -C X` in a command, or a file tool's folder. */
export function targetDirs(input) {
  const cwd = input.cwd || process.cwd();
  const tool = input.tool_input ?? {};
  const file = tool.file_path ?? tool.notebook_path;
  if (FILE_TOOLS.has(input.tool_name) && typeof file === "string") return [dirname(resolve(cwd, file))];
  const dirs = [cwd];
  if (input.tool_name === "Bash" && typeof tool.command === "string") {
    const word = String.raw`("[^"]+"|'[^']+'|[^\s;&|]+)`;
    for (const m of tool.command.matchAll(new RegExp(String.raw`(?:^|[;&|(]\s*)cd\s+${word}`, "g"))) dirs.push(resolve(cwd, unquote(m[1])));
    for (const m of tool.command.matchAll(new RegExp(String.raw`\bgit\s+-C\s*${word}`, "g"))) dirs.push(resolve(cwd, unquote(m[1])));
  }
  return dirs;
}

const nearestExisting = (dir) => {
  let at = dir;
  while (!existsSync(at) && dirname(at) !== at) at = dirname(at);
  return at;
};

const repoOf = (dir, trusted) => {
  const at = real(nearestExisting(dir));
  return trusted.find((repo) => at === repo || at.startsWith(`${repo}/`)) ?? null;
};

/** Claude Code's matcher: empty or `*` is every tool, plain names joined by `|` are exact, anything else is a regex. */
export function matcherMatches(matcher, toolName) {
  if (!matcher || matcher === "*") return true;
  if (/^[\w|]+$/.test(matcher)) return matcher.split("|").includes(toolName);
  try {
    return new RegExp(`^(?:${matcher})$`).test(toolName);
  } catch {
    return false;
  }
}

const globToRegex = (glob) => new RegExp(`^${glob.split("*").map((s) => s.replace(/[.+?^${}()|[\]\\]/g, "\\$&")).join(".*")}$`, "s");

/** A hook's `if` rule, like `Bash(gh pr create *)`. A Bash rule is tested against each command in a chain; any other rule runs the hook and lets it decide. */
export function ifMatches(rule, input) {
  if (!rule) return true;
  const m = /^(\w+)\((.*)\)$/s.exec(rule.trim());
  if (!m) return true;
  if (m[1] !== input.tool_name) return false;
  const command = input.tool_input?.command;
  if (m[1] !== "Bash" || typeof command !== "string") return true;
  const re = globToRegex(m[2]);
  return [command, ...command.split(/&&|\|\||[;|\n]/)].some((part) => re.test(part.trim()));
}

function runHook(hook, repo, input, env) {
  const options = {
    cwd: repo,
    input: JSON.stringify(input),
    encoding: "utf8",
    env: { ...env, CLAUDE_PROJECT_DIR: repo },
    timeout: (hook.timeout ?? DEFAULT_TIMEOUT_S) * 1000,
    maxBuffer: 16 * 1024 * 1024,
  };
  const r = Array.isArray(hook.args)
    ? spawnSync(hook.command, hook.args.map((a) => a.replaceAll("${CLAUDE_PROJECT_DIR}", repo)), options)
    : spawnSync("bash", ["-c", hook.command], options);
  return { status: r.status ?? 1, stdout: r.stdout ?? "", stderr: r.stderr || (r.error ? String(r.error) : "") };
}

const parse = (text) => {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};

/** Folds every hook's result into the one answer Claude Code reads: a block wins, then deny, then ask, then context. */
export function combine(results, event) {
  const blocked = results.find((r) => r.status === 2);
  if (blocked) return { status: 2, stdout: "", stderr: blocked.stderr };
  const outputs = results.map((r) => parse(r.stdout)).filter(Boolean);
  const decision = (d) => outputs.find((o) => o.hookSpecificOutput?.permissionDecision === d);
  const decided = decision("deny") ?? outputs.find((o) => o.decision === "block") ?? decision("ask");
  if (decided) return { status: 0, stdout: JSON.stringify(decided), stderr: "" };
  const context = outputs.map((o) => o.hookSpecificOutput?.additionalContext).filter(Boolean);
  const failed = results.find((r) => r.status !== 0);
  if (context.length) return { status: 0, stdout: JSON.stringify({ hookSpecificOutput: { hookEventName: event, additionalContext: context.join("\n\n") } }), stderr: "" };
  if (failed) return { status: failed.status, stdout: "", stderr: failed.stderr };
  return { status: 0, stdout: "", stderr: "" };
}

export function bridge(event, input, env) {
  const trusted = trustedRepos(input, env);
  if (!trusted.length) return combine([], event);
  const projectDir = env.CLAUDE_PROJECT_DIR ? real(env.CLAUDE_PROJECT_DIR) : null;
  const seen = new Map();
  for (const dir of targetDirs(input)) {
    const repo = repoOf(dir, trusted);
    if (repo && repo !== projectDir && !seen.has(repo)) seen.set(repo, dir);
  }
  const results = [];
  for (const [repo, dir] of seen) {
    const inRepo = input.cwd && repoOf(input.cwd, [repo]);
    const repoInput = inRepo ? input : { ...input, cwd: real(nearestExisting(dir)) };
    for (const group of hooksOf(repo)?.[event] ?? []) {
      if (!matcherMatches(group.matcher, input.tool_name)) continue;
      for (const hook of group.hooks ?? []) {
        if (hook.type !== "command" || !ifMatches(hook.if, input)) continue;
        results.push(runHook(hook, repo, repoInput, env));
      }
    }
  }
  return combine(results, event);
}

if (import.meta.main ?? process.argv[1] === new URL(import.meta.url).pathname) {
  const [mode] = process.argv.slice(2);
  const input = parse(readFileSync(0, "utf8")) ?? {};
  if (mode === "record") {
    record(input, process.env);
  } else {
    const out = bridge(mode, input, process.env);
    if (out.stdout) process.stdout.write(out.stdout);
    if (out.stderr) process.stderr.write(out.stderr);
    process.exitCode = out.status;
  }
}
