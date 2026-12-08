# K1 retro desk replaces Poster People as the required visual direction

Date: 2026-12-08
Status: Accepted

## Context

Poster People v1.0.0 (rounded illustrated cards, Geist Serif headings, pink actions) was the required visual direction. The participant ran a visual-direction study (`docs/tasks/visual-direction-research/`) and chose K1 "okno na beżowym biurku": a calm 1980s–90s computer on a beige desk, where every task is one cream window, humans write in typewriter type and AI proposals stay dimmed until a human accepts them. K1 was packaged as the project skill `.claude/skills/design-system-retro-desk/` with eight reference screens (A1–A8) and implemented across the React application on 2026-12-08 (`docs/tasks/k1-portal-implementation.md`).

## Decision

K1 is the required visual direction for new and changed screens. Its source of truth is the project skill `.claude/skills/design-system-retro-desk/` (grammar in `SKILL.md`, values in `references/visual-system.md`, compositions in `references/screen-recipes.md`, markup in `examples/screens.html`, user decisions in `references/provenance.md`). The host mapping into React lives in `docs/design-system/`.

The Poster People kit in `docs/design-system/agent-kit/` stays byte-identical as a superseded reference and as the source of the local people illustration. `npm run design-system:check` keeps verifying it.

## Consequences

- Product screens use the K1 host layer: `--k1-*` tokens in `tokens.css`, `src/app/k1.css`, the `Window` and `DateStamp` components, key-style Base UI buttons and the menubar/person menu/dock shell.
- Poster People values (Geist Serif, pink, 10/18/24px radii, responsive type scale) are no longer acceptance targets. E2E assertions pin K1 roles instead.
- K1 values beyond the user decisions recorded in `provenance.md` remain tuneable proposals. Open: local font files, illustration style, Match Score scale and desk texture.
- The skill folder must be versioned with the code: docs and agents point into it.

## Alternatives Considered

- Keep Poster People required and treat K1 as a study: rejected by the participant after seeing K1 running in the portal.
- Copy the K1 reference into `docs/design-system/`: rejected to keep one source of truth; the skill already carries the references and is loaded by agents.
