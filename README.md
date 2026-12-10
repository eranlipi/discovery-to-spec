# discovery-to-spec

[![npm version](https://img.shields.io/npm/v/discovery-to-spec)](https://www.npmjs.com/package/discovery-to-spec)
[![npm downloads](https://img.shields.io/npm/dm/discovery-to-spec)](https://www.npmjs.com/package/discovery-to-spec)
[![license](https://img.shields.io/npm/l/discovery-to-spec)](https://www.npmjs.com/package/discovery-to-spec)

**The approved design decision your coding agent reads.**

[![Demo of the Designer view in the discovery-to-spec sandbox: at the Decide stage, "TBD" as an approver fails the decision gate with an error next to the field; naming the product, design and engineering approvers passes the gate and records the decision in design/decisions.md.](docs/media/demo.gif)](https://discoverytospec.com/#sandbox)

A free, repo-native workflow for design and product teams. Every feature moves through six short Markdown documents, from the problem to a spec developers (and coding agents) can build from, with a human decision gate in the middle.

```
frame → research → options → decide → spec → handoff
```

**Website and in-browser sandbox:** [discoverytospec.com](https://discoverytospec.com)

> Status: v0.10.1, early. It works end to end and has tests, but expect changes. Feedback and issues are very welcome.

## Why

AI coding tools made building fast. What's slow now is everything before it: framing the problem, understanding users, choosing a direction and getting everyone to agree. Spec-driven tools like [OpenSpec](https://github.com/Fission-AI/OpenSpec) start once you already know the change you want. discovery-to-spec covers the part before that, and hands off a spec at the end.

## What you get

- **A `design/` folder in your repository**, with one folder per feature ("exploration") and one short document per stage.
- **A decision gate.** `d2s next` won't move an exploration forward until the current document is complete. The decision passes only with one line per approver (name, role and date) covering product, design and engineering. Placeholders like "TBD" and AI tool names are rejected, and CI can check each approval against a GitHub review.
- **A decision log** (`design/decisions.md`) that fills itself, so nobody re-argues a decision six months later.
- **A generated handoff** with the chosen direction, its Figma links and the acceptance criteria in one place. Rejected directions stay out. If your repo uses OpenSpec, it also drafts an OpenSpec change proposal.
- **A handoff that stays true to what was approved.** `d2s check` says when the spec changed after the handoff was generated, and fails when the chosen direction was edited after people approved it (see [after the approval](#after-the-approval)).
- **A one-page summary for design and product** (`summary.md`), generated with the handoff: the problem, what you learned, what you decided and why, what you didn't choose, who approved, and what's being built.
- **Agent skills** for Claude Code (also as a plugin) and Cursor (`/d2s-explore` to think an idea through, then `/d2s-frame` … `/d2s-handoff`), plus an `AGENTS.md` section for other agents. Agents help write and summarize; they're told never to invent research and never to approve decisions.
- **An optional CI check** for pull requests.

See [`examples/checkout`](examples/checkout) for a complete, fictional feature that went through all six stages, or try the whole flow in the [sandbox on the website](https://discoverytospec.com/#sandbox). It runs the real CLI in your browser.

## Free and safe to adopt

- MIT license, no paid tier.
- **Zero dependencies** and no telemetry. The CLI makes no network calls, except an opt-in CI check that asks GitHub who approved a pull request. The CLI is about 1,300 lines of plain Node.js you can review in an afternoon.
- No new accounts or licenses: it works with the GitHub repo and the Figma files you already have. The Figma MCP server and AI agents are optional.

## Install

Requires Node.js 18 or later. The package is on npm as [`discovery-to-spec`](https://www.npmjs.com/package/discovery-to-spec).

Recommended: add it to your project, so everyone runs the same version.

```bash
# npm
npm i -D discovery-to-spec
npx d2s init

# pnpm
pnpm add -D discovery-to-spec
pnpm d2s init

# yarn
yarn add -D discovery-to-spec
yarn d2s init
```

Or run it once without adding it to the project:

```bash
npx discovery-to-spec init
pnpm dlx discovery-to-spec init
yarn dlx discovery-to-spec init    # yarn 2+
```

No network access? Download or clone this repository, then run `node path/to/discovery-to-spec/bin/d2s.js init`.

To pin a version, add it to the name: `npm i -D discovery-to-spec@0.10.1`. Installing straight from GitHub still works too: `npm i -D github:eranlipi/discovery-to-spec#v0.10.1`.

### Or let your AI assistant do it

Open the repository in Claude Code, Cursor or another coding assistant, and paste this:

```text
Set up discovery-to-spec in this repository.

1. Ask me whether we write our design documents in English or Hebrew. Then run `npx discovery-to-spec init`, adding `--lang he` for Hebrew. Show me each command before you run it, and change nothing else.
2. Show me the files it created.
3. Fill design/context.md with me. Ask one question at a time about the product, its users, our design principles and our design system (links to the Figma library, Storybook and tokens). Write only what I tell you.
4. Run `npx discovery-to-spec status` and tell me how to start a feature: /d2s-explore to think an idea through, or /d2s-frame to write the brief.
```

The assistant installs d2s, shows you what it created, and fills in the product context with you, one question at a time.

## Quick start

```bash
npx d2s init                                    # once per repository: config, README, context and skills
npx d2s new "Checkout drop-off on mobile"       # starts 001-checkout-drop-off-on-mobile
# fill design/explorations/001-checkout-drop-off-on-mobile/brief.md
npx d2s next 1                                  # passes the gate and opens insights.md
npx d2s status                                  # where every exploration stands
```

## The six stages

| Stage | Document | What it holds | Led by |
| --- | --- | --- | --- |
| 1. Frame | `brief.md` | The problem, who it matters to, where it lives in the product today, desired outcome, appetite, no-gos | Product |
| 2. Research | `insights.md` | Insights with evidence and a confidence level | Design and product |
| 3. Options | `options.md` | 2 to 4 directions with Figma links, pros and cons, and what each changes in the product | Design |
| 4. Decide | `decision.md` | The chosen direction, what was rejected and why, who approved | Product, design, engineering |
| 5. Spec | `spec.md` | Screens, states, edge cases, acceptance criteria, accessibility, and the existing components it uses | Design |
| 6. Handoff | `handoff.md`, `summary.md` | Generated: a handoff for development, and a one-page summary for design and product | Engineering, design and product |

The structure borrows from Shape Up (appetite, no-gos), continuous discovery (evidence-based insights) and architecture decision records.

## Commands

| Command | What it does |
| --- | --- |
| `d2s init` | Creates the config, `design/README.md`, `design/context.md` and the agent skills for the AI tools it finds (see [AI agents](#ai-agents)). Options: `--lang en\|he`, `--dir`, `--agents claude,cursor,agents-md\|none`, `--cli`, `--ci`, `--force` (refreshes an initialized repo, see [refreshing templates](#refreshing-templates)) |
| `d2s templates [name...]` | Copies the built-in templates into `design/templates/` so you can adapt them: all of them, or the ones you name (`brief spec`). Copies you already have are kept |
| `d2s new "<title>"` | Starts an exploration. Options: `--slug`, `--owner` |
| `d2s status [id]` | Lists explorations, or shows one stage by stage, including a handoff that is out of date. `--all` includes archived ones. `--json` prints one JSON document for agents and scripts: each exploration's next step and its problems, each with a `fix` |
| `d2s check [id]` | Validates documents and exits with 1 on errors. Stages already passed must be complete, and an approved direction must be unchanged; the current stage may be in progress (`--strict` requires it too, and an up-to-date handoff). `--verify-approvals` checks approvals against GitHub reviews (see below). `--json` prints one JSON document: `ok`, a summary, and every problem with a `fix` |
| `d2s next <id>` | Validates the current stage and opens the next one. Passing the decision adds a row to the decision log and records what was approved; passing the spec generates the handoff and the summary |
| `d2s handoff <id>` | Regenerates the handoff and the summary (and the OpenSpec draft) after the spec or another source document changed. `--openspec` forces the draft |
| `d2s reopen <id>` | Takes a decision back to the gate, to change the chosen direction after it was approved. Everyone approves again (see [after the approval](#after-the-approval)) |
| `d2s archive <id>` | Moves a built exploration to `explorations/archive/` |

An id can be the folder name (`003-checkout`), its number (`3`) or its slug (`checkout`).

## The decision gate

"Approved by" in `decision.md` takes one line per person: name, role, date, and optionally a GitHub handle.

```markdown
## Approved by
- Dana Levi, design, 2026-11-20, @danalevi
- Omer Cohen, product, 2026-11-20, @omerc
- Yael Bar, engineering, 2026-11-21, @yaelbar
```

`d2s next` refuses to pass the decision when:

| Rule | Fails when | Message |
| --- | --- | --- |
| Format | A line isn't name, role, date | "Approved by" needs one line per person: name, role, date |
| No placeholders | A line is TBD, TODO, N/A, ?, pending, or a Hebrew equivalent | "TBD" is not an approval. Add the people who approved |
| Required roles | A role from the config has no line | Missing approval from: engineering |
| People only | A name is an AI tool or an agent (Claude, Copilot, Cursor, ChatGPT, Gemini…) | Only people approve. Remove "Claude" |
| Different people | One person fills two roles, unless the config allows it | Dana Levi is listed for two roles |

Roles can be written in English or Hebrew (`product`/`מוצר`, `design`/`עיצוב`, `engineering`/`פיתוח`), with common variants like "PM", "UX" or "engineering lead". Hebrew repos get the messages in Hebrew.

The rules live in `.d2s.json`. Teams of two or three set `allowSamePerson` to `true`.

```json
{
  "approvals": {
    "roles": ["product", "design", "engineering"],
    "allowSamePerson": false,
    "verify": "none"
  }
}
```

**Verifying approvals on GitHub.** Set `verify` to `"github-pr"` and every line needs a GitHub handle. In CI, `d2s check --verify-approvals` then asks the GitHub API whether each listed handle approved the pull request, and fails on any line without a matching approval. It only looks at explorations whose `decision.md` the pull request changes. This is the only time d2s uses the network. With `verify` at `"none"`, the flag does nothing.

### After the approval

An approval belongs to the direction people approved, and the handoff is what developers and coding agents build from. d2s keeps both tied to the documents:

- **The chosen direction.** Passing the gate records a fingerprint of "Chosen direction" in `brief.md` (`approved-direction`). If that section is edited afterwards, `d2s check` fails: `"Chosen direction" changed after it was approved on 2026-11-21`. Reflowing the same words doesn't count. There are two ways out: put the approved text back, or reopen the decision.
- **Reopening.** `d2s reopen <id>` moves the exploration back to the decide stage and removes the generated handoff and summary, so nobody builds from the earlier decision. Approvals from before that day don't carry over: every approver approves the new direction and updates their date. `d2s next` then records the new decision as a new row in the decision log. The spec is kept; update it and pass it again to get the new handoff.
- **The handoff.** `handoff.md` records a fingerprint of what it was generated from (`sources`). When the spec, the decision or the brief changes afterwards, `d2s check` warns that the handoff is out of date, and `d2s status` shows it. `d2s handoff <id>` regenerates it. With `--strict` it's an error, which is what the `/d2s-handoff` skill runs before building. A direction that was edited after its approval never reaches the handoff: `d2s handoff` refuses until it is restored or approved again.

Decisions and handoffs from before 0.10 carry no fingerprint, so there is nothing to compare them with. Run `d2s handoff <id>` once to give an existing handoff one.

**Upgrading from 0.1.** Passing the gate now records a `decided` date in `brief.md`. Decisions that passed before the upgrade have no date, so `d2s check` shows their free-text approvals as warnings, not errors, and CI keeps passing.

## Designers don't need a terminal

Every document is plain Markdown. Designers and product managers can edit files on github.com (the pencil icon), or write in Figma or a doc and have someone paste it in. The `<!-- -->` notes in the templates are guidance and don't count as content. The one rule: keep the `##` headings, because the check looks for them.

The [sandbox on the website](https://discoverytospec.com/#sandbox) opens on a **Designer view**: each stage is a form with one field per `##` heading, the template's note as helper text, and a **Next stage** button that runs the real gate and shows each gap next to its field. It writes the same Markdown the CLI does; **Show the file** reveals it. The [Figma plugin](figma-plugin/README.md) brings the same form into Figma: attach selected frames, pass the gate and save to GitHub without leaving the canvas.

## The d2s assistant in Claude, ChatGPT or Gemini (no terminal)

Designers and product managers who work in a chat assistant, not in a terminal, can add the **d2s assistant** to the one they already use. The [website](https://discoverytospec.com/#assistant) has the steps and a copy button for each:

- **Claude:** upload the `d2s-discovery` skill once (Customize → Skills), or paste the instructions into a Project.
- **ChatGPT:** paste the instructions into a Project. On Business and Enterprise plans, a Skill works too.
- **Gemini:** create a skill (Skills → Create → Create manually) and paste the description and the instructions.

In an ordinary chat, the assistant then helps them:
- frame the problem, pushing back when the request is a solution, and asking where it lives in the product today;
- turn raw interview notes into insights with evidence and confidence;
- lay out genuinely different directions, each with what it changes in the product;
- prepare the decision;
- write the spec.

**A discovery session.** When someone brings a new request, the assistant offers to take it through Frame, Research and Options in one conversation, instead of three chats and three pastes:
1. It frames the problem, pushing back if the request is a solution, and asks where the feature lives in the product today, with links to the current screens.
2. It asks for whatever evidence exists (interview notes, tickets, data) and writes insights with evidence and confidence. With no evidence, it says so plainly and leaves Research short, so the gate stops there.
3. It drafts 2 to 4 genuinely different directions in words, each with what changes in the product. Their Figma links are left to design.
4. It ends with one document for the three stages.

It never invents quotes, numbers or Figma links, and it stops before Decide: approvals stay with people. Paste your `design/context.md` into the chat and it works from your product, users, design principles and design system. The single-stage flow works as before.

Setup is in [integrations/claude-app/README.md](integrations/claude-app/README.md). The skill and the plain instructions are attached to each release.

### Paste from AI

Each stage ends with a document that has the team's headings. **Paste from AI** in the Figma plugin or the website sandbox fills the stage's fields from it, and the gate checks it as usual.

A discovery session's document has a top-level heading per stage, `# Frame`, `# Research` and `# Options` (in Hebrew `# מסגור`, `# חקר`, `# כיוונים`), each followed by that stage's `##` headings. Paste it on the exploration's current stage, and d2s:
- fills that stage and runs the real gate. If the gate passes, it moves on and fills the next stage;
- stops at Options: it fills it but never passes it, so design can add the frames and review it. It never fills or passes Decide;
- stops where a gate fails (for example, when Research has no evidence) and shows the gaps next to their fields. The parts it couldn't use yet are kept as a local draft, so nothing pasted is lost, and offered again once that stage passes: "Options is waiting until Research passes."

In the Figma plugin, the whole paste is saved as one commit, such as "001-checkout: Frame, Research and Options drafted by Dana via d2s plugin". A document for a single stage pastes exactly as before.

## AI agents

`init` installs one skill per stage, plus `/d2s-explore`, only for the AI tools your team uses:

| Command | Helps with |
| --- | --- |
| `/d2s-explore` | Thinking an idea through before committing to it: checks the decision log and past explorations for earlier work, asks one question at a time, and writes nothing without a yes. Not sure what the problem is? Explore. Know the problem? Frame |
| `/d2s-frame` | Interviewing the requester and writing the brief, pushing back on solution-first requests and asking where it lives in the product today |
| `/d2s-research` | Turning raw notes into insights with evidence, anonymizing personal data |
| `/d2s-options` | Laying out genuinely different directions, each with what it changes in the product |
| `/d2s-decide` | Preparing the decision meeting and recording the outcome (never the approval) |
| `/d2s-spec` | Going through every state and edge case, writing testable criteria and naming the components it reuses |
| `/d2s-handoff` | Implementing from the spec, asking instead of guessing. It checks first that the handoff is up to date and the direction is the approved one |

- **Claude Code** (a `.claude/` folder or `CLAUDE.md` in the repo, or `~/.claude` on your computer): the skills go in `.claude/skills/`.
- **Cursor only** (`.cursor/`, `.cursorrules` or `~/.cursor`): they go in `.cursor/skills/`.
- **Both, or neither found:** `.claude/skills/`. Cursor reads that folder too, so one copy works in both tools and nothing shows up twice.
- **`AGENTS.md`** (Codex, Copilot and others): if the repo has one, `init` adds the shared rules to it. It doesn't create one unless you pass `--agents agents-md`.

**Or install the skills as a Claude Code plugin.** This repository is also a plugin marketplace. Inside Claude Code, run:

```
/plugin install discovery-to-spec --marketplace eranlipi/discovery-to-spec
```

On Claude Code versions before 2.1.275, add the marketplace first with `/plugin marketplace add eranlipi/discovery-to-spec`, then run `/plugin install discovery-to-spec@discovery-to-spec`. The plugin's skills are named `/discovery-to-spec:d2s-frame` and so on, and `/plugin update` keeps them current without `init --force`. Each repository still needs `npx discovery-to-spec init` once for its config and `design/` folder (the skills say when it is missing, and run it only if you ask). To avoid a second copy of the skills in the repository, run it with `--agents none`.

`--agents` overrides what `init` finds. After upgrading, `init --force` puts the skills in the right place and removes the `.cursor/commands/d2s-*` copies that earlier versions wrote.

The skills and agents read `design/context.md` for every feature. If the Figma MCP server is connected, the skills read the linked frames, the current screens and the design-system library, and prefer existing components.

Only use AI tools your organization has approved, and don't paste internal information into free public AI tools.

## OpenSpec

If your repo has an `openspec/` folder, passing the spec stage also writes `openspec/changes/<slug>/proposal.md` with the problem, the chosen direction and links to the design docs. Continue from there with your OpenSpec workflow to add spec deltas and tasks.

## CI

`d2s init --ci` adds `.github/workflows/d2s-check.yml`, which runs `d2s check --verify-approvals` on pull requests that touch the design folder, and again when a review is submitted. Approvals are only checked against GitHub if `.d2s.json` sets `approvals.verify` to `"github-pr"`.

## Languages

Templates ship in English (default) and Hebrew (`--lang he`, right to left). The CLI's own messages are in English. To add a language, see [CONTRIBUTING.md](CONTRIBUTING.md).

## Customizing

- **Templates:** d2s uses its built-in templates until you run `d2s templates` (or `d2s templates brief spec`), which copies them into `design/templates/`. Edit the copies there: d2s uses them instead, and every `##` heading is required unless it ends with `(optional)`.
- **Product context:** fill in `design/context.md` once: the product, its users, design principles and design system, with links to the Figma library, Storybook and tokens. The assistant and agents read it for every feature.
- **Config:** `.d2s.json` holds `lang`, `dir`, `cli` (the command the generated docs and skills use) and `approvals` (see [the decision gate](#the-decision-gate)).
- The handoff reads a few headings by name: the problem, open questions, chosen direction, approved by and acceptance criteria. Keep those if you rename others.

### Refreshing templates

Without copies of your own, the templates come with d2s and update when you upgrade it. Copies in `design/templates/` (made with `d2s templates`, or by `init` before 0.7) don't change until you run `d2s init --force`. It refreshes every copy, plus `design/README.md` and `design/context.md`, that you haven't changed, and keeps the ones you have. For a template you've made your own, it lists the sections the new version adds, to copy in by hand. Your settings and the decision log are kept.

**Upgrading to 0.10.** Run `d2s init --force` to get the `/d2s-handoff` skill that checks before it builds. `d2s check` now warns when a handoff is out of date and fails when the chosen direction was edited after its approval (see [after the approval](#after-the-approval)). Run `d2s handoff <id>` once on an existing handoff so it can be checked.

**Upgrading to 0.9.** Run `d2s init --force` to get the skills that read `cli` and `dir` from `.d2s.json`. If you use the Claude Code plugin instead, you don't need the copies in your repository: see [AI agents](#ai-agents).

**Upgrading to 0.8.** Run `d2s init --force` to add `/d2s-explore` and the skills that read `d2s check --json`.

**Upgrading to 0.7.** Run `d2s init --force`. It puts the agent skills where your AI tools read them (see [AI agents](#ai-agents)), removes the `.cursor/commands/d2s-*` files that earlier versions wrote, and keeps your template copies: the ones you haven't changed are refreshed, as above. New repositories no longer get template copies, so their templates follow the d2s version until they run `d2s templates`. Nothing changes for designers: the Figma plugin and the AI assistant work as before.

**Upgrading to 0.6.** The new templates add "Where it lives today" to the brief and make "Existing components" required in the spec. Explorations that passed Frame or Spec before the upgrade don't have them, so `d2s check` shows those as warnings, not errors, and CI keeps passing. The stage an exploration is at, and every new exploration, need them to pass the gate.

## Roadmap

- A GitHub Action, so explorations can be started and advanced from the Actions tab with no terminal at all.
- The Figma plugin's next steps: sign-in with a GitHub App, a pull request per exploration, and approvals as verified reviews.
- GitHub issue forms for opening a brief without touching files.
- More languages.

## Website

The site lives in [`site/`](site). It's a single static page built with zero dependencies, and its sandbox runs this repository's CLI in the browser, with a Designer view (forms) and a Developer view (a terminal). `npm run site` builds it into `site/dist`. See [site/README.md](site/README.md) for deploying to Cloudflare Pages.

## Contributing

Issues and pull requests are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE)
