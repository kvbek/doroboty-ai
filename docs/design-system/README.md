# DoRoboty.ai design system — project instructions

**K1 "okno na beżowym biurku" is the required visual direction for new and changed screens** ([decision 0002](../decisions/0002-k1-retro-desk-visual-direction.md)). The family is a calm 1980s–90s computer on a beige desk: every task is one cream window with a black contour, humans write in typewriter type, and anything AI proposes stays dimmed until a human accepts or rewrites it.

The K1 reference lives in the project skill [`.claude/skills/design-system-retro-desk/`](../../.claude/skills/design-system-retro-desk/SKILL.md). This directory holds the receiving application's integration guidance: how K1 maps onto React, which host owners to reuse and how to accept a screen. Current code is implementation to verify against the reference screens, not a second visual authority.

**Required companions:** [host implementation rules](IMPLEMENTATION.md), [React host component catalog](HOST-COMPONENTS.md), [record/CV APIs](RECORDS.md), [application acceptance checklist](VERIFICATION.md) and [integration status/open findings](STATUS.md).

## Read in this order

1. Root [AGENTS.md](../../AGENTS.md), [BRIEF.md](../../BRIEF.md) and the relevant [FEATURES.md](../../FEATURES.md) entries: preserve the frontend-only product contract.
2. [SKILL.md](../../.claude/skills/design-system-retro-desk/SKILL.md): the non-negotiable grammar.
3. [visual-system.md](../../.claude/skills/design-system-retro-desk/references/visual-system.md): tokens, contrast pairs, type roles, geometry, components and states.
4. [screen-recipes.md](../../.claude/skills/design-system-retro-desk/references/screen-recipes.md): which composition fits which task type, the A1–A8 recipes and review gates.
5. The reference screens: `references/screenshots/*-desktop.png` and `*-mobile.png` (including `c-desktop.png` for components and states) and the matching block of [examples/screens.html](../../.claude/skills/design-system-retro-desk/examples/screens.html). Look at the images.
6. [provenance.md](../../.claude/skills/design-system-retro-desk/references/provenance.md): user decisions versus tuneable proposals and open decisions.
7. This guide, [IMPLEMENTATION.md](IMPLEMENTATION.md), [HOST-COMPONENTS.md](HOST-COMPONENTS.md), relevant [RECORDS.md](RECORDS.md) sections and [VERIFICATION.md](VERIFICATION.md). Check [STATUS.md](STATUS.md) before claiming closure.

## Host mapping

| K1 role                         | Host owner                                                                                                                                     |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Tokens (desk, window, panel, …) | `--k1-*` at the top of [tokens.css](../../tokens.css); legacy `--gui-*` and shadcn variables are aliased onto them                             |
| Desk, window, panel, type roles | [k1.css](../../src/app/k1.css), imported last in [globals.css](../../src/app/globals.css)                                                      |
| Window with folder tab `№`      | `Window` in [window.tsx](../../src/components/window.tsx) (`title`, `action`, `footer`, `panel = true \| false \| "flush"`, `as`)              |
| Red date stamp                  | `DateStamp` in [window.tsx](../../src/components/window.tsx); full date in `title` and screen-reader text                                      |
| Keys and typewriter fields      | [Button, Badge, Input, Textarea, Checkbox](../../src/components/ui/) with their Base UI `render` composition                                   |
| Menubar, person menu, dock      | [shell.tsx](../../src/features/prototype/shell.tsx)                                                                                            |
| Listing, offer, company         | [marketplace.css](../../src/app/marketplace.css) with [JobCard](../../src/features/jobs/job-card.tsx)                                          |
| Records, application, choices   | [records.css](../../src/app/records.css), [application.css](../../src/app/application.css), [choice-group.css](../../src/app/choice-group.css) |

The skill's gallery classes (`.dr-win`, `.dr-btn`, …) and `assets/k1.css` are the reference anatomy. Translate them into these owners; the gallery wrapper and its markup are not product code.

## Assets and fonts

- Fonts are system sans and mono stand-ins (`--k1-sans`, `--k1-mono`). Choosing local font files is an open decision.
- The people illustration comes from the Poster People kit and is rendered through a grayscale/sepia filter (`.k1-ill`). Redrawing it is an open decision.
- [agent-kit/](agent-kit/) is the superseded Poster People v1.0.0 kit. Keep it byte-identical: it is the illustration source, and `npm run design-system:check` verifies its 67 files. Its typography, colors, radii and responsive type scale are no longer acceptance targets.

## Completion checklist for a UI task

Record intent and acceptance criteria in docs/tasks/. Name the K1 recipe you used per screen and any new pattern you derived from the grammar; label it a proposal. Inspect all shared consumers when tokens or primitives change. Update FEATURES.md for actual behavior changes.

Use the [acceptance checklist](VERIFICATION.md), run `./scripts/verify` and compare the running screen with the reference screenshots at 1280–1440 px and 360–390 px, plus 320 px overflow. Include the longest real job title, long candidate text, missing salary or logo, an empty state and a validation error with recovery. Report actual commands and browser checks, with remaining gaps and any open decision you touched (fonts, illustration, Match Score scale).
