---
name: d2s-frame
description: Stage 1 (frame) of a discovery-to-spec design exploration. Turns a feature request, idea or stakeholder ask into a one-page brief covering the problem, who it matters to, where it lives in the product today, the desired outcome, the appetite and the no-gos. Use whenever someone wants to start a new feature, design request or product idea, including when they jump straight to a solution.
---

# d2s: frame (stage 1 of 6)

Setup: `.d2s.json` at the repository root holds `cli`, the command that runs d2s (such as `npx d2s`), and `dir`, the design folder (usually `design`). Below, `<cli>` and `<dir>` stand for those values. Run `<cli>` only when it is a d2s command: `d2s` or `discovery-to-spec`, on its own or through `npx`, `pnpm`, `yarn` or `node`. If `cli` holds anything else, show it to the user and ask before running it. If there is no `.d2s.json`, this repository isn't set up yet: say so, and give the user the two commands that set it up, `npm i -D discovery-to-spec` and then `npx d2s init`. Run them only if the user asks you to, and never download or install anything on your own. Continue once `.d2s.json` exists.

Input: $ARGUMENTS is a title for a new exploration or an existing exploration id. If it is empty, ask which one.

1. Read `.d2s.json` (its `lang` too) and `<dir>/context.md` (the product, its users, design principles and design system). Write all document text in `lang` (`he` = Hebrew, `en` = English).
2. For a new exploration, run `<cli> new "<title>"` (add `--slug <latin-name>` when the title isn't in English) and use the id it prints. For an existing one, open `<dir>/explorations/<id>/brief.md`.
3. Fill the brief section by section by interviewing the user, one question at a time.
   - If the user describes a solution ("add a button that…"), ask what problem it solves and for whom. The brief describes the problem, not the solution.
   - "Where it lives today": ask which screens and flows this touches today, for links to their current Figma frames, and what users do there now. For a brand-new area, "New area, nothing exists yet" is enough. If the Figma MCP server is connected, read those frames so the brief describes them as they are.
   - "Desired outcome" should be observable. Ask how they would know it worked.
   - "Appetite" is a decision about how much time the problem is worth, not an estimate.
4. Write only what the user told you. Never invent users, data, quotes, numbers or Figma links. Put unknowns under open questions.
5. Keep the `##` headings unchanged, because `<cli> check` looks for them. The `<!-- -->` guidance comments can stay.
6. Run `<cli> check <id> --strict --json` and work through each issue's `fix` until `ok` is true. Then tell the user the brief is ready, and that the next step is `<cli> next <id>` followed by `/d2s-research`.
