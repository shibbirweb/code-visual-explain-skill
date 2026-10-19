# code-visual-explain

An Agent Skill for any AI coding agent (Claude Code, Codex, Cursor, GitHub Copilot, Gemini CLI, OpenCode and others) that turns "explain this ticket" or "I don't get this bug" into an explanation tied to the real code: a short text summary, a simple picture, a worked example, and an interactive code stepper that runs the real lines one at a time next to the data they walk.

It is built for the moment someone reads a ticket and a function and still cannot see why the bug happens, who it affects, or what the fix changes.

## What you get

The skill goes one level at a time and only as far as you ask:

1. **Text first.** What the ticket asks, split into parts (cosmetic, real bug today, follow-up), which part matters most, what later comments overruled, and what could not be verified.
2. **Simple picture.** Today vs after the fix, one row per part.
3. **Worked example.** One made-up record walking through the bug, the fix, and what the user actually sees.
4. **Interactive code stepper.** Real code panels with the running line highlighted and the guilty expression marked, an expression box with the evaluated value (`"EU-042"[0]  →  "E"`), the data table filled row by row with true or false, a Current code / Fixed code toggle, record and variant selectors, Back, Next and arrow keys, and cards for the user-visible effect.

Pictures render inline when your agent can show visuals in chat, and as standalone HTML files otherwise. The stepper is one self-contained file with no dependencies; it follows the viewer's light or dark theme.

Before drawing anything the skill reads the code, checks the real types of the values involved, and follows the buggy value to every place that uses it, so the explanation says what is affected and what is not.

## Install

The skill follows the open [Agent Skills](https://agentskills.io/) format, so it installs the same way in every agent that supports it. The repo root is the skill; the installed folder must be named `code-visual-explain`.

### Let your AI agent install it

Paste this into your agent:

```
Install the skill from https://github.com/shibbirweb/code-visual-explain-skill by following its INSTALL.md, then verify it.
```

The agent works out which skills folder it reads, asks whether you want the skill for this project only or for every project, installs it there and runs the checks. [INSTALL.md](INSTALL.md) has the full steps and the folder for each agent.

### Install by hand

Codex, Gemini CLI, Cursor, GitHub Copilot, OpenCode and most other agents read `.agents/skills/`:

```bash
git clone https://github.com/shibbirweb/code-visual-explain-skill .agents/skills/code-visual-explain      # this project
git clone https://github.com/shibbirweb/code-visual-explain-skill ~/.agents/skills/code-visual-explain    # every project
```

Claude Code reads `.claude/skills/`:

```bash
git clone https://github.com/shibbirweb/code-visual-explain-skill .claude/skills/code-visual-explain      # this project
git clone https://github.com/shibbirweb/code-visual-explain-skill ~/.claude/skills/code-visual-explain    # every project
```

For the Claude desktop app or claude.ai, upload the `.skill` file from the latest release. Most agents pick the skill up on the next session.

### Use it

Ask in plain words: "explain PROJ-123", "visualize this issue", "make an easy visual", "connect the code with the visualization and make it interactive". Or invoke it by name where your agent supports that (for example `/code-visual-explain`).

## How the stepper is built

1. The agent copies `assets/stepper-template.html` and fills only its `SCENARIO` block: the real code lines with their line numbers, the collection the code walks, two or three made-up records, the row each record should match, and a `buildSteps` function that computes every step.
2. `scripts/validate_stepper.js` runs every record, variant and mode through `buildSteps` and checks the steps against the code panels: highlighted lines exist, the marked expression is in its line, the fixed code lands on the right row, at least one record shows the bug. With `--root` it also checks each quoted line is verbatim at its line number.
3. The page is shown inline or saved as a file.

## Validate a page by hand

```bash
node scripts/validate_stepper.js path/to/stepper.html --root /path/to/repo
```

## Files

```
code-visual-explain/
├── SKILL.md                         instructions the agent follows
├── assets/stepper-template.html     the stepper; only the SCENARIO block is filled per page
├── scripts/validate_stepper.js      checks a stepper page before it is shown
├── references/visual-levels.md      layouts for the simple picture and the worked example
├── tests/run-tests.js               validator tests against the template and broken copies
└── evals/evals.json                 example prompts and expectations for testing the skill
```

Rules for changing this repository, for people and agents alike, are in [AGENTS.md](AGENTS.md).

## License

MIT. See `LICENSE`.
