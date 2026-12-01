// PreToolUse hook (Bash | PowerShell): blocks recursive force deletes and force pushes.
// Reads the hook payload from stdin; exit 2 blocks the call and sends stderr back to Claude.
// See https://code.claude.com/docs/en/hooks-guide

const RULES = [
  {
    name: "rm -rf",
    // rm with both a recursive and a force flag, in any order: -rf, -fr, -Rf, -r -f, --recursive --force
    test: (cmd) =>
      segments(cmd).some((s) => {
        const m = s.match(/^(?:sudo\s+)?rm\s+(.*)$/);
        if (!m) return false;
        const flags = m[1].split(/\s+/).filter((a) => a.startsWith("-"));
        const short = flags.filter((f) => !f.startsWith("--")).join("");
        const recursive = /[rR]/.test(short) || flags.includes("--recursive");
        const force = /f/.test(short) || flags.includes("--force");
        return recursive && force;
      }),
  },
  {
    name: "Remove-Item -Recurse -Force",
    test: (cmd) =>
      segments(cmd).some(
        (s) => /^(?:Remove-Item|ri|rm|rmdir|del|erase|rd)\b/i.test(s) && /\s-r(?:ecurse)?\b/i.test(s) && /\s-fo(?:rce)?\b/i.test(s),
      ),
  },
  {
    name: "git push --force",
    // --force, --force-with-lease, --force-if-includes, -f (alone or combined, e.g. -uf), or a +refspec
    test: (cmd) =>
      segments(cmd).some((s) => {
        // allow global options before "push", including -C <path> / -c <key=value>
        const m = s.match(/^git\s+(?:-[Cc]\s+\S+\s+|-\S+\s+)*push\b(.*)$/);
        if (!m) return false;
        const args = m[1].trim().split(/\s+/).filter(Boolean);
        return args.some((a) => /^--force/.test(a) || /^-[a-zA-Z]*f[a-zA-Z]*$/.test(a) || /^\+\S/.test(a));
      }),
  },
];

// Split a command line on ; && || | and newlines so chained commands are checked one by one.
function segments(cmd) {
  return cmd
    .split(/;|&&|\|\||\||\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);
}

let raw = "";
for await (const chunk of process.stdin) raw += chunk;

let command = "";
try {
  command = JSON.parse(raw)?.tool_input?.command ?? "";
} catch {
  process.exit(0);
}

const hit = RULES.find((r) => r.test(command));
if (hit) {
  console.error(`Blocked by .claude/hooks/block-dangerous-commands.mjs: "${hit.name}" is not allowed in this project. Ask the user to run it themselves if it is really needed.`);
  process.exit(2);
}
process.exit(0);
