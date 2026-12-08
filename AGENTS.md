# Working on DoRoboty.ai Case

This is an AIPH3 teaching prototype, separate from the public production portal.
Read BRIEF.md, docs/case/CASE_PROTOCOL.md, TODO.md and relevant FEATURES.md entries before product work.

## Start and boundaries

- Participant setup: Node.js 24, npm ci, npm run dev (http://127.0.0.1:3001).
- Role selection is a simulation, not security.
- Share plain Zod schemas between forms and domain operations.
- Preserve human editing and approval. Use synthetic data only.
- Keep historical case evidence separate from prototype state. Include only baseline in participant packages; source history and instructor materials must not be distributed.

## Workflow

1. Record intent and acceptance criteria in docs/tasks/ for changes larger than one line.
2. Do not let multiple agents write in one worktree.
3. Implement and run ./scripts/verify before claiming completion; explain actual failures.
4. Perform a separate review pass before merging. Record durable lessons when useful.

## Product behavior register

FEATURES.md describes current behavior, not a roadmap. Update it in the same change/commit for added, changed, removed or simulated flows. Preserve stable IDs, route/role/data boundaries and source/test references. Do not equate source coverage with an executed test or deployment. For changes without behavioral impact, record that the register was reviewed and did not need updating.

## Required design system

For every new or changed screen, use K1 "okno na beżowym biurku" ([decision 0002](docs/decisions/0002-k1-retro-desk-visual-direction.md)). [GUI.md](GUI.md) is the short entry point. Before choosing styles or layout, read the [project integration guide](docs/design-system/README.md) and the K1 reference in `.claude/skills/design-system-retro-desk/`: [SKILL.md](.claude/skills/design-system-retro-desk/SKILL.md) for the grammar, [visual-system.md](.claude/skills/design-system-retro-desk/references/visual-system.md) for values and states, [screen-recipes.md](.claude/skills/design-system-retro-desk/references/screen-recipes.md) for compositions and the A1–A8 screenshots. Read the [host implementation rules](docs/design-system/IMPLEMENTATION.md) and [acceptance checklist](docs/design-system/VERIFICATION.md) as required companions.

Implement product changes in src/ with the K1 host layer: `--k1-*` tokens in tokens.css, src/app/k1.css, `Window`/`DateStamp` in src/components/window.tsx and the existing Base UI primitives with their `render` API. Keep hash routes, domain data and persistent local flows. Treat the gallery markup in `examples/screens.html` as anatomy to translate, not product code to paste. Use local assets only; no remote runtime dependencies.

docs/design-system/agent-kit holds the superseded Poster People kit, kept byte-identical as the source of the local people illustration; `npm run design-system:check` verifies it. Follow the guide's desktop/mobile, long-content, keyboard/state and integration checks.

## Standards

- Code, comments and authored engineering documentation are English; end-user UI and canonical AIPH source wording are Polish.
- Use npm, Node.js 24 and package-lock.json. No second package manager.
- Features belong in src/features; src/components/ui contains shared Base UI primitives.
- For UI changes follow GUI.md and docs/design-system/README.md; use the K1 retro desk direction with the existing Base UI components and render composition API. Its reference is the project skill `.claude/skills/design-system-retro-desk/`; no global design skills are required.
- Use React Router hash routes.
- Never log private free text or introduce secrets into the frontend.

## Validation

- npm run check verifies formatting, lint, types, unit tests, static build and browser journeys. ./scripts/verify runs the same gate.
- npm run dev never installs browser binaries or system tools. Browser tests require a provisioned Playwright Chromium; if missing, report it. Do not install OS dependencies automatically.
- Check mobile/desktop, keyboard access, error states and data recovery.
- Report what actually ran. Local checks do not prove CI, publishing or human approval.
