# AGENTS.md

This repository is an Agent Skill called `code-visual-explain`, in the open Agent Skills format that Claude Code, Codex, Cursor, GitHub Copilot, Gemini CLI, OpenCode and many other agents load. It explains a ticket, bug or confusing piece of code with visuals tied to the real code: a short text explanation, a simple today vs after picture, a worked example, and an interactive code stepper that highlights each real line as it runs.

- Asked to **install this skill** into a project or a machine: follow `INSTALL.md` step by step. It starts by working out which agent you are and asking whether to install for this project or for every project. Report the verification output.
- Asked to **use** the skill (explain a ticket, visualize a bug, connect code to a picture): read `SKILL.md` and follow it. Its "Fit this skill to your environment" section says what to do when you lack a capability such as rendering inline visuals or running commands.
- Asked to **change** this repository: follow the rules below.

Nothing in this repository needs to be built or installed to work; the validator and tests run on Node 18 or newer with no dependencies.

## What this is

The repo root is the skill itself: `SKILL.md` at the top, with `assets/`, `scripts/`, `references/` and `evals/` beside it, so cloning it into an agent's skills folder (for example `.agents/skills/` or `.claude/skills/`) installs it. Everything here is published under the MIT license and read by people outside any one company, using many different agents.

## Rules

- Keep the skill generic. No company names, product names, internal hostnames, ticket ids, database names, customer data, or code quoted from private repositories anywhere in this repo. Examples use made-up domains (the template's warehouse sample).
- Keep the skill agent agnostic. `SKILL.md` names capabilities (read a ticket, render a visual inline, run a shell command, ask a question), never one agent's tool names, and every capability has a fallback in its "Fit this skill to your environment" table. A specific agent or tool may appear only as an example.
- Never use the em-dash character in any file. Use a comma, colon or period.
- `assets/stepper-template.html` is the page every stepper is built from. Only the `SCENARIO` block is meant to be replaced; everything below the `renderer` comment is runtime and must stay scenario independent. After editing the template, run the tests and open the template in a browser to check light and dark themes and a phone width.
- `scripts/validate_stepper.js` must keep passing on the template and failing on every broken copy in `tests/run-tests.js`. Add a check there, with a test, whenever a real stepper shipped with a defect the script could have caught.
- Keep `SKILL.md` under 500 lines and its frontmatter valid for the Agent Skills specification (`name` matching the folder name, `description` under 1024 characters). Explain the why behind each instruction rather than adding capitalized MUSTs.
- JavaScript: semicolons, trailing commas in multi-line literals, `if` blocks always with braces, no external dependencies.
- `INSTALL.md` is written for an AI agent to execute from a pasted link. When the layout, folder name, verification commands or the skills folders an agent reads change, update it, `README.md` and `llms.txt` in the same change.
- `CLAUDE.md` only imports this file, so Claude Code reads the same rules. Put rules here, not there.

## Commands

```bash
node tests/run-tests.js                                          # validator on the template and on broken copies
node scripts/validate_stepper.js assets/stepper-template.html    # must print OK
node scripts/validate_stepper.js <page.html> --root <repo>       # also checks quoted lines against a repo
```

## Releasing

Tag versions as `vX.Y.Z`. A release is the repo at that tag; a `.skill` file (a zip of the folder) can be attached to the GitHub release for people who install through the Claude desktop app or claude.ai.
