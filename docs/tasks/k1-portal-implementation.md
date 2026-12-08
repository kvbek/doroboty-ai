# K1 "okno na beżowym biurku" in the product UI

## Intent

The user explicitly asked (2026-12-08) to implement the K1 retro desk direction from `.claude/skills/design-system-retro-desk/` in the DoRoboty portal, starting from the latest `fork/main` (`kvbek/doroboty-ai`), and to keep the work local (no push).

At implementation time this departed from the repo requirement (Poster People). After reviewing the result the user asked (2026-12-08) to make K1 the required direction; see [decision 0002](../decisions/0002-k1-retro-desk-visual-direction.md) and the governance update below.

K1 values (hex, sizes, fonts, Match Score tints, `№` prefix) are proposals recorded in the skill's `references/provenance.md`, not approved tokens.

## Scope

- Host token layer (`tokens.css`) translated to K1 roles; the immutable Poster People kit in `docs/design-system/agent-kit` is untouched and still imported only as a reference/illustration source.
- Shared Base UI primitives (`Button`, `Badge`, `Input`, `Textarea`) restyled as K1 keys and typewriter fields, keeping the `render` API and variant names.
- New host CSS layer `src/app/k1.css` and a small `Window` component (folder tab, header slot, panel, status footer).
- Shell: key-style menubar (`Główna nawigacja`), person menu (▾) for secondary destinations, phone dock, slim footer.
- Screens: home (A1), listing (A2/A8), offer (A3), company, application (A4), candidate lists (A5), employer candidates (A6), candidate record (A7), workspace pages, methodology, person picker.
- Behavior, routes, Zod schemas, persona data and localStorage flows unchanged.

## Acceptance criteria

- Desk → window → panel structure; at most two windows side by side; one black key per window.
- Every navigation item is a key with hover, dashed `:focus-visible` and pressed states; current place uses `aria-current` + mustard.
- No rotation; dates as horizontal red stamps; no pink or turquoise.
- Mono type for fields, keys and mechanical labels; sans for reading text and titles.
- Phone (≤ 760 px): dock with 4 items, no horizontal overflow at 320–390 px; desktop 1280–1440 renders cleanly.
- `./scripts/verify` passes; e2e assertions that pinned Poster People geometry are replaced by K1 equivalents, not deleted.
- `FEATURES.md` updated for the changed navigation (person menu, dock) and visual system entries.

## Status

Implemented locally on branch `k1-retro-desk`; not committed, not pushed (per the user's request).

## Validation (2026-12-08)

- `npm run design-system:check`, `lint`, `typecheck`, `npm test` (54 unit tests), `verify:packet`, `build` and `test:e2e` (42 Playwright tests) pass.
- `npm run format:check` (and therefore `./scripts/verify` as a whole) fails only on untracked research/skill artifacts that predate this change: `.claude/skills/design-system-retro-desk/**`, `docs/tasks/design-system-retro-desk/**` (one HTML file has a truncated `<span…` and cannot be parsed), `docs/tasks/k1-home/**` and `docs/tasks/visual-direction-research/**`. All files changed by this task pass `prettier --check`. These artifacts were not reformatted because they are evidence/reference copies.
- E2E changes: assertions that pinned Poster People values were replaced by K1 equivalents (desk background `rgb(222, 210, 186)`, fixed 28/17/14/20 px type roles, 4 px panel radius, key anatomy with a 4 px bottom edge, offer section landing just below the sticky menubar, "Dla firm" reached through the person menu). No assertion was deleted.
- Browser (dev server, 1280 and 320 px): home, listing, offer, company, person picker, workspace overview, profile, saved, applications, apply, employer offers, job editor, candidates, candidate record, organization, settings, methodology, privacy and 404. No horizontal overflow at 320 px, no rotation transforms, dock shows the 4 role destinations with `aria-current`, person menu opens/closes with Escape and returns focus.
- Fixed during validation: choice chips' decorative `✓` leaked into radio accessible names (now `content: "✓" / ""`), the pressed chip transform let the label intercept clicks, Apply keyboard order restored to "Wyślij aplikację" → "Zapisz szkic", CV keys wrap at 320 px, page heading stays left-aligned on phones.

## Not verified

- Real fonts: system sans/mono stand-ins are used; no K1 font has been chosen.
- Contrast was checked only for the token pairs listed in the skill's visual-system reference, not with an automated tool on every screen (axe runs on the routes covered by e2e).

## Governance update (2026-12-08)

The user chose "switch docs". Updated to name K1 as the required direction and point at the skill as its source of truth: CLAUDE.md, AGENTS.md, GUI.md, README.md, BRIEF.md, docs/architecture.md, docs/design-system/README.md, IMPLEMENTATION.md, VERIFICATION.md, HOST-COMPONENTS.md, RECORDS.md, STATUS.md and PROPOSED-1.1.md; new decision record docs/decisions/0002; the skill's status section, description and provenance (decision 8). The Poster People agent-kit stays byte-identical and checked. `.claude/skills/design-system-retro-desk/` is untracked and must be committed with this change because the docs point into it.

## Gate after governance update (2026-12-08)

At the user's request `.prettierignore` now excludes the K1 skill (`.claude/skills/design-system-retro-desk/`) and the research evidence folders (`docs/tasks/design-system-retro-desk/`, `docs/tasks/k1-home/`, `docs/tasks/visual-direction-research/`), which are kept as authored. `./scripts/verify` then exited 0: format check, design-system check (67 files), lint, typecheck, 54 unit tests, packet (120 journeys), build and 42 Playwright journeys.
