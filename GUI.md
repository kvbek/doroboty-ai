# GUI — DoRoboty.ai K1 retro desk

The required visual direction for new and changed screens is **K1 "okno na beżowym biurku"** ([decision 0002](docs/decisions/0002-k1-retro-desk-visual-direction.md)). Start with the [project integration guide](docs/design-system/README.md); it maps the K1 reference onto this React/TypeScript/Vite application.

## Read

1. [Project integration guide](docs/design-system/README.md): authority, reading order, host owners and completion criteria.
2. [K1 skill](.claude/skills/design-system-retro-desk/SKILL.md): the grammar every screen follows, then its [visual system](.claude/skills/design-system-retro-desk/references/visual-system.md) and [screen recipes](.claude/skills/design-system-retro-desk/references/screen-recipes.md).
3. Reference screens A1–A8: [examples/screens.html](.claude/skills/design-system-retro-desk/examples/screens.html) and `references/screenshots/*.png`.
4. [Host implementation rules](docs/design-system/IMPLEMENTATION.md), [host component catalog](docs/design-system/HOST-COMPONENTS.md), [record APIs](docs/design-system/RECORDS.md) and [acceptance checklist](docs/design-system/VERIFICATION.md).

## Implement

- Compose screens as desk → `Window` → panel, with the recipe matching the task type (orient, compare, evaluate, write, decide, account).
- Reuse the K1 host layer: `--k1-*` tokens in [tokens.css](tokens.css), [k1.css](src/app/k1.css), [Window/DateStamp](src/components/window.tsx) and the Base UI primitives in [src/components/ui](src/components/ui/) with their `render` composition.
- Preserve hash routes, Zod schemas, persona data, localStorage and the application/employer workflows.
- Validate at 1280–1440 and 320–390 px with keyboard and state checks, run `./scripts/verify` and report what actually ran.
