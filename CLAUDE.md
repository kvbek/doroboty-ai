@AGENTS.md

Start with npm ci and npm run dev. Do not infer work from historical course material. Keep durable task notes in docs/tasks and review the actual diff before claiming completion.

## UI work is based on the local design system

K1 "okno na beżowym biurku" is the required visual direction for new and changed screens ([decision 0002](docs/decisions/0002-k1-retro-desk-visual-direction.md)). Invoke the `design-system-retro-desk` skill for any UI work, then read the [project integration guide](docs/design-system/README.md), [host implementation rules](docs/design-system/IMPLEMENTATION.md) and [acceptance checklist](docs/design-system/VERIFICATION.md).

Build from the K1 host layer (`--k1-*` tokens, `src/app/k1.css`, `Window`/`DateStamp`, Base UI `render` components) and the matching A1–A8 recipe; preserve hash routing, Zod, persona data, localStorage and application/employer workflows. Scope visual changes to the requested task and compare the running screen with the reference screenshots; updating guidance alone does not verify the running UI.

The main app runs with npm run dev at port 3001. Keep docs/design-system/agent-kit (superseded Poster People reference, still the illustration source) byte-identical; `npm run design-system:check` verifies it. Validate new UI at desktop/mobile widths and with keyboard/state checks, run ./scripts/verify, update FEATURES.md for actual behavior changes and report actual evidence.

## Agent skills

### Issue tracker

Local markdown files in `.scratch/`, excluded from Git and never pushed. See `docs/agents/issue-tracker.md`.

### Triage labels

Default five roles (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`) as `Status:` lines. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `GLOSSARY.md` and `docs/decisions/`. See `docs/agents/domain.md`.
