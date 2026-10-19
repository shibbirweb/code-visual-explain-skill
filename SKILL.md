---
name: code-visual-explain
description: Explain a ticket, bug, or confusing piece of code with visuals tied to the real code, so a person understands why it happens and what the fix changes. Starts with a short text explanation, then a simple today vs after picture, then a worked example with one record, then an interactive code stepper that highlights each real line as it runs next to the data it walks, going one level further only when asked. Use this when the user pastes a ticket link or key and asks to explain it, says "visualize the issue", "make an easy visual", "I don't understand this bug", "connect the code with the visualization", or "make it interactive", or asks why a bug happens. Reach for it even when the user does not say "visual" but is struggling to understand a code-level problem.
license: MIT
compatibility: Works with any agent that supports Agent Skills. Node 18 or newer to validate a stepper page.
---

# Code visual explain

Help one person understand one problem. The pictures are only worth anything when they are
tied to the real code and honest about impact: a stepper that shows a paraphrased line, or a
picture that calls a cosmetic issue critical, teaches the wrong thing. So the work is read the
code first, explain in words, then add pictures one level at a time.

The whole skill is read-only. Do not edit the project's files while explaining; a fix is a
separate request.

## Fit this skill to your environment

This skill names capabilities, never one agent's tools. Check once what you have and follow
the matching column. Mention a missing capability only when it changes what the person gets.

| The skill needs | When you have it | When you do not |
|---|---|---|
| Reading the ticket (an issue tracker connector or API) | Read the description and every comment. | Ask the person to paste the ticket text and comments. |
| Reading files in the repository | Read the code directly and search it. | Ask the person to share the files. Never write code or line numbers from memory. |
| An inline visual or widget renderer in the chat | Render levels 1 to 3 inline. Follow the host's own design rules for widgets over the styling here. | Write a standalone HTML file per level (use `assets/stepper-template.html` for level 3) and give its path. Last resort: a Mermaid or text diagram for levels 1 and 2. |
| Shell commands and Node 18 or newer | Run `node <skill dir>/scripts/validate_stepper.js` on a stepper file. | Check the stepper by hand against section 4 and say in the reply that it was not validated. |
| Asking a question and waiting | Ask one short question when two readings of the ticket would produce different explanations. | Take the most likely reading and state the assumption first. |

`<skill dir>` is the folder holding this `SKILL.md` (for example `.agents/skills/code-visual-explain`
or `.claude/skills/code-visual-explain`). Resolve it once and use the full path.

## 1. Gather facts

- **Ticket.** Read the description and every comment, oldest to newest. Later comments often
  overrule the description (a decision changes, a rule narrows). List what was superseded so
  the person is not working from stale text.
- **Code.** Open every file and line the ticket names, on the branch the person is on. Quote
  real lines and say when line numbers have drifted.
- **Types.** Before explaining an expression, check the real type and shape of each value in
  it (string or array, field names, what happens with null) in the model, schema, or
  validation rules. `value[0]` means one character on a string and one element on an array;
  the whole explanation hangs on that.
- **Impact.** Follow the value to every place that reads it (search for the property name).
  Severity comes from the consumer, not from the buggy line. A wrong value that only feeds an
  estimate is a different bug from one that changes what gets sent or saved. Say what is
  affected and what is not.
- **Unknowns.** List anything you could not verify instead of guessing.

## 2. Explain in text first

Keep it short:
- what the ticket asks, split into parts in a table: part, what is wrong, kind (cosmetic,
  real bug today, follow-up)
- which part matters most and why
- open questions for the ticket author

Link code as `path/to/file.ext:line` (or the clickable form your host supports).

## 3. Visual ladder

Go one level at a time and only as far as the person asks ("make it simpler" means go back a
level, not add detail). Never repeat a visual's content in the reply text. Layouts for levels
1 and 2 are in `references/visual-levels.md`.

1. **Simple picture.** Today vs after the fix, one row per part, at most four rows. One color
   for today, another for after. Short title plus a short example per box.
2. **Worked example.** One concrete record walking through the bug: input, what the code does
   to it, wrong result. A second row with the fix, a bottom row with what the user sees, and a
   line saying what is not affected.
3. **Interactive code stepper.** When the person asks why it happens or wants the code
   connected to the picture. See section 4.

## 4. Interactive code stepper

Copy `assets/stepper-template.html` and replace only the `SCENARIO` block; the renderer below
it stays as it is. The template's sample (orders matched to the wrong warehouse) shows every
field in use.

What the reader gets: a record selector, an optional variant selector, a Current code / Fixed
code toggle, code panels grouped by file with the running lines highlighted and the guilty
sub-expression marked, Back, Next and arrow keys, an expression box with the evaluated value,
a caption, the data table filled row by row with true or false, and effect cards for what the
user sees.

Fill the scenario:
- `files`: real lines copied verbatim with their real line numbers. Give a `key` to each line
  a step highlights and a `fixed` text to each line the fix changes. Mark the fixed line as a
  proposal in the reply unless it already exists in the code.
- `table`: the collection the code walks, in the order the code sees it.
- `records` and optional `variants`: two or three made-up records. Pick them so one shows a
  clearly wrong result, one looks right only by coincidence, and, when relevant, one hits a
  second bug.
- `expected(record, variant)`: the row the code should have matched.
- `buildSteps(record, variant, mode)`: compute every value in code, never hardcode it. Steps,
  in order: the input arrives (with the correct key, such as an id); the faulty transform or,
  in fixed mode, the correct key; one step per row the loop or `find()` checks, stopping
  exactly where the real code stops; the result is assigned (`final: true`, saying who else
  hits the same mistake); the downstream lines run; the user-visible effect (`effects`).

Then validate:

```bash
node <skill dir>/scripts/validate_stepper.js <page.html> --root <repo>
```

It runs every record, variant and mode through `buildSteps` and checks highlighted keys,
marked text, row indexes, that the fixed code lands on the expected row, that at least one
record shows the bug, and no em-dash characters. With `--root` it also checks every quoted
line is verbatim at its line number. Lines changed by the fix are only checked in their
current form. Fix the page until it prints `OK`. When rendering inline, copy the template's
`<style>` and the contents of `<body>`.

## 5. Reply after each visual

Two to four short paragraphs: why it happens in one sentence, what to try in the visual,
which parts are real (files and lines) and which are made up, and anything still unverified.
If an earlier answer overstated or understated the impact, correct it plainly.
