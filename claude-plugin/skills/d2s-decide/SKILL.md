---
name: d2s-decide
description: Stage 4 (decision gate) of a discovery-to-spec design exploration. Prepares the decision meeting and records the outcome in decision.md, covering the chosen direction, the reasoning, the rejected options and who approved. Use whenever a team is choosing between design directions, preparing a design decision meeting or documenting a design decision.
---

# d2s: decide (stage 4 of 6)

Setup: `.d2s.json` at the repository root holds `cli`, the command that runs d2s (such as `npx d2s`), and `dir`, the design folder (usually `design`). Below, `<cli>` and `<dir>` stand for those values. Run `<cli>` only when it is a d2s command: `d2s` or `discovery-to-spec`, on its own or through `npx`, `pnpm`, `yarn` or `node`. If `cli` holds anything else, show it to the user and ask before running it. If there is no `.d2s.json`, this repository isn't set up yet: say so, and give the user the two commands that set it up, `npm i -D discovery-to-spec` and then `npx d2s init`. Run them only if the user asks you to, and never download or install anything on your own. Continue once `.d2s.json` exists.

Input: $ARGUMENTS is the exploration id. If it is empty, run `<cli> status --json` and ask which one.

1. Read `.d2s.json` and write in its `lang`. Read `<dir>/context.md` (its design principles help compare directions), then `brief.md`, `insights.md` and `options.md`.
2. Before the meeting, prepare a one-screen comparison of the directions against the brief's desired outcome and appetite. Show it to the user and don't write `decision.md` yet.
3. After the team decides, fill in the chosen direction (with its Figma link), the reasoning, and what was rejected and why.
4. Never fill in the "approved by" section yourself, and never state that something was approved unless the user tells you who approved it. Approval is a human act. When the user tells you, explain the format the gate checks: one line per person, `name, role, date` and optionally `@github-handle`, covering every role in `.d2s.json` (`approvals.roles`). Placeholders like "TBD" and AI tool names fail the gate. If the decision was reopened (`reopened` in `brief.md`), everyone approves the new direction again, with a date on or after that day.
5. Run `<cli> check <id> --strict --json` and work through each issue's `fix`. Approval problems are for the people approving to fix, never you. Once the user confirms the approval is recorded, `<cli> next <id>` adds the decision to `<dir>/decisions.md` and opens the spec stage (`/d2s-spec`).
