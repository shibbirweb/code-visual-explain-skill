# Installing code-visual-explain

These instructions are written so that any AI coding agent (Claude Code, Codex, Cursor, GitHub Copilot, Gemini CLI, OpenCode, Aider, or similar) can carry them out when a person says "install this skill" and pastes this repository's link. A person can follow them too.

The skill is the repository itself, in the open Agent Skills format: `SKILL.md` at the root with `name` and `description` frontmatter, and `assets/`, `scripts/` and `references/` beside it. Installing means placing a copy of this folder, named `code-visual-explain`, in a folder your agent loads skills from.

## 0. Work out your environment

Before anything else, work out which agent you are and which folders you load skills from. Use the table in step 2. If your agent is not in it, or you are not sure, read your own documentation or ask the person. Do not guess: a skill placed in a folder your agent never reads installs without errors and never loads.

Also check whether the person uses more than one agent in this project (for example `.claude/`, `.cursor/`, `.gemini/` or `.github/copilot-instructions.md` at the repo root). Step 2 covers that case.

## 1. Ask where it goes

Before copying anything, ask the person one question and wait for the answer:

> Install code-visual-explain for this project only (committed with the repo, so teammates get it too), or for your user account (available in every project on this machine)?

Name the real folders for your agent from the table in step 2 when you ask. Skip the question only when the request already names the scope ("install it globally", "add it to this repo"), or when your agent has a single scope (the Claude desktop app and claude.ai). If you cannot ask, for example in a non-interactive run, use the project scope inside a repository and the user scope otherwise, and say which one you chose in your report.

## 2. Pick the folder

The folder depends on the agent. Use the first folder listed for yours.

| Agent | Project scope | User scope |
|---|---|---|
| Claude Code | `.claude/skills/code-visual-explain/` | `~/.claude/skills/code-visual-explain/` |
| Codex | `.agents/skills/code-visual-explain/` | `~/.agents/skills/code-visual-explain/` |
| Gemini CLI | `.agents/skills/code-visual-explain/` (or `.gemini/skills/`) | `~/.agents/skills/code-visual-explain/` (or `~/.gemini/skills/`) |
| Cursor | `.agents/skills/code-visual-explain/` (or `.cursor/skills/`) | `~/.agents/skills/code-visual-explain/` (or `~/.cursor/skills/`) |
| GitHub Copilot | `.agents/skills/code-visual-explain/` (or `.github/skills/`) | `~/.agents/skills/code-visual-explain/` (or `~/.copilot/skills/`) |
| OpenCode | `.agents/skills/code-visual-explain/` (or `.opencode/skills/`) | `~/.agents/skills/code-visual-explain/` (or `~/.config/opencode/skills/`) |
| Claude desktop app or claude.ai | not applicable | upload the `.skill` file from the latest GitHub release under Settings, Capabilities, Skills |
| Another agent that supports Agent Skills | its documented project skills folder; many read `.agents/skills/` | its documented user skills folder; many read `~/.agents/skills/` |
| An agent with no skills support | clone anywhere, for example `tools/code-visual-explain/`, then add the rule from step 5 to its instructions file (`AGENTS.md`, `.cursor/rules`, `.github/copilot-instructions.md`, `GEMINI.md`, or equivalent) | same, in the user-level instructions file |

`.agents/skills/` is the shared folder most agents read. Claude Code reads only `.claude/skills/`.

**More than one agent in the project.** When the agents include Claude Code and one that does not read `.claude/skills/` (Codex or Gemini CLI), install once in `.agents/skills/code-visual-explain/` and link the Claude Code folder to it, so there is one copy to update:

```bash
mkdir -p .claude/skills
ln -s ../../.agents/skills/code-visual-explain .claude/skills/code-visual-explain
```

Agents that read both folders (Cursor, GitHub Copilot, OpenCode) may then list the skill twice. That is harmless; tell the person if you see it. When every agent in the project reads `.claude/skills/`, a single copy there is enough.

The installed folder must be named `code-visual-explain` (the `name` in the frontmatter). Do not nest it as `code-visual-explain/code-visual-explain-skill/`.

## 3. Copy the files

With git available:

```bash
git clone --depth 1 https://github.com/shibbirweb/code-visual-explain-skill <target>/code-visual-explain
rm -rf <target>/code-visual-explain/.git
```

Without git:

```bash
curl -L https://github.com/shibbirweb/code-visual-explain-skill/archive/refs/heads/main.zip -o code-visual-explain.zip
unzip -q code-visual-explain.zip
mv code-visual-explain-skill-main <target>/code-visual-explain
rm code-visual-explain.zip
```

Replace `<target>` with the skills folder from step 2, for example `.agents/skills` or `.claude/skills`. If the person wants to keep the skill updatable, keep the `.git` folder and skip the `rm -rf` line.

If the target folder already exists, stop and ask whether to replace it; do not merge two versions.

## 4. Verify

Run these from the repository root (or wherever `<target>` lives) and report the results:

```bash
test -f <target>/code-visual-explain/SKILL.md && head -2 <target>/code-visual-explain/SKILL.md
node <target>/code-visual-explain/scripts/validate_stepper.js <target>/code-visual-explain/assets/stepper-template.html
```

Expected: the first command prints `---` and `name: code-visual-explain`; the validator prints a line starting with `OK`. Node 18 or newer is required for the validator; the pages the skill makes need nothing installed.

If you cannot run shell commands, give the person these commands and ask them to run them and share the output.

Most agents load skills when a session starts. After installing, tell the person to start a new session and confirm `code-visual-explain` appears in the agent's skills list (for example `/skills` in Claude Code). Do not try to hot-load it.

## 5. Hook it up where there is no skills support

Add this rule to the agent's instructions file, with the real path:

```
When asked to explain a ticket or bug with a visual, to visualize an issue, or to connect code to a picture or make it interactive, read tools/code-visual-explain/SKILL.md and follow it exactly; the stepper template is tools/code-visual-explain/assets/stepper-template.html and the validator is tools/code-visual-explain/scripts/validate_stepper.js.
```

## 6. Tell the person how to use it

Once installed, plain requests trigger it:

- "explain PROJ-123"
- "visualize this issue in an easy way"
- "connect the code with the visualization and make it interactive"

The skill answers in text first, then adds a simple picture, a worked example, and an interactive code stepper, one level at a time as the person asks. Visuals render inline when the agent can show them in chat; otherwise each one is saved as a self-contained HTML file.

## Updating

With the `.git` folder kept: `git -C <target>/code-visual-explain pull`. Otherwise repeat step 3 after removing the old folder.

## Uninstalling

Delete `<target>/code-visual-explain`, any link made to it in step 2, and any rule added in step 5.
