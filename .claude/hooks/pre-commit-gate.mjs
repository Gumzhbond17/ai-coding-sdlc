// PreToolUse hook (Bash|PowerShell): before any `git commit`, run `npm run lint` and `npm test`.
// The commit is blocked (exit 2, reason on stderr) unless both exit 0. Other commands pass through.
import { spawnSync } from "node:child_process";
import { realpathSync } from "node:fs";

let raw = "";
for await (const chunk of process.stdin) raw += chunk;

let command = "";
try {
  command = JSON.parse(raw)?.tool_input?.command ?? "";
} catch {
  process.exit(0); // not our payload; let the other hooks decide
}

if (!/\bgit\b[^\n;|&]*\bcommit\b/.test(command)) process.exit(0);

// Canonical casing: CLAUDE_PROJECT_DIR can arrive as "d:\…", and on Windows a lowercase drive letter
// makes Vitest load itself twice ("Vitest failed to find the current suite").
const cwd = realpathSync.native(process.env.CLAUDE_PROJECT_DIR || process.cwd());
for (const script of [["run", "lint"], ["test"]]) {
  const label = `npm ${script.join(" ")}`;
  const r = spawnSync("npm", script, { cwd, shell: true, encoding: "utf8" });
  if (r.status !== 0) {
    const tail = `${r.stdout ?? ""}${r.stderr ?? ""}`.trim().split("\n").slice(-30).join("\n");
    process.stderr.write(
      `Commit blocked: \`${label}\` exited ${r.status ?? "with an error"}. Fix it, then commit again.\n\n${tail}\n`,
    );
    process.exit(2);
  }
}
process.exit(0);
