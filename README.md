# DoRoboty.ai — AIPH3 prototype

A frontend-only job marketplace for participants to extend and test. Built with React, TypeScript and Vite, using Base UI components. The required visual direction for new and changed screens is K1 "okno na beżowym biurku", a retro desk ([decision 0002](docs/decisions/0002-k1-retro-desk-visual-direction.md)).

## Design system — start here for UI work

Read the [project integration guide](docs/design-system/README.md), then the K1 reference in the project skill [design-system-retro-desk](.claude/skills/design-system-retro-desk/SKILL.md): grammar, [visual system](.claude/skills/design-system-retro-desk/references/visual-system.md), [screen recipes](.claude/skills/design-system-retro-desk/references/screen-recipes.md) and the eight reference screens in `examples/screens.html` and `references/screenshots/`. Then read the [host implementation rules](docs/design-system/IMPLEMENTATION.md) and [acceptance checklist](docs/design-system/VERIFICATION.md).

Build UI from the K1 host layer (`--k1-*` tokens, `src/app/k1.css`, `Window`/`DateStamp`, Base UI components with `render`). Preserve application behavior and hash routing. For every UI task, compare the affected anatomy, type roles, state and keyboard behavior with the reference screenshots; a green gate alone does not establish visual acceptance. AGENTS.md and CLAUDE.md enforce the same direction.

```sh
npm run design-system:check
```

This verifies the superseded Poster People kit in docs/design-system/agent-kit, which is kept byte-identical as the source of the local people illustration.

## Run

Requirements: **Node.js 24 and npm**.

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:3001. No environment file, account, database or additional service is required. Package installation requires access to the npm registry.

Select Anna or Marek as a candidate, Karolina or Tomasz as an employer, or the instructor. Publish a job, apply, switch person and record the employer decision. Changes survive reload in this browser; settings provide export, import and reset. AI and scores simulate prepared scenarios. Use example CVs only.

## Build and verify

```sh
npm run build
npm run preview
./scripts/verify
```

The static output is dist/. Publishing on Vercel, the post-release check and rollback are described in [docs/release.md](docs/release.md). Browser checks require an already provisioned Playwright Chromium; starting the app never installs it. See [participant guide](docs/PARTICIPANT_GUIDE.md), [architecture](docs/architecture.md), [current features](FEATURES.md) and [case protocol](docs/case/CASE_PROTOCOL.md).

To distribute a baseline participant package, run npm run package:participant -- /absolute/output/directory. This excludes Git history and instructor source material. Never distribute this repository’s history as a stage-safe packet.
