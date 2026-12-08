---
name: design-system-retro-desk
description: DoRoboty.ai's required visual direction, K1 "okno na beżowym biurku" retro desk: beige desk, cream windows with folder tabs, typewriter keys, horizontal red date stamps, a key-style menubar, the phone dock and dimmed AI text. Use for any new or changed product screen in src/, and for K1 studies, sketches or prototypes ("K1", "retro desk", "w tym samym stylu").
---

# DoRoboty retro desk UI (K1)

Design one more screen of the same family as the eight reference screens A1–A8 in [examples/screens.html](examples/screens.html). The family is a calm 1980s–90s computer on a beige desk. Every task (offer, application, decision) is one cream window with a black contour. Everything a human writes is set in typewriter type. Anything AI proposes stays dimmed until a human accepts or rewrites it.

Write user-facing UI copy in Polish and engineering notes in English, as the repo requires.

## Status and boundaries: read first

- **K1 is the repo's required visual direction** for new and changed screens since 2026-12-08 ([decision 0002](../../../docs/decisions/0002-k1-retro-desk-visual-direction.md)). This skill is its source of truth; [docs/design-system/README.md](../../../docs/design-system/README.md) maps it onto the React host.
- The product already runs on K1. Extend the host layer (`--k1-*` tokens in `tokens.css`, `src/app/k1.css`, `Window`/`DateStamp` in `src/components/window.tsx`, Base UI primitives) rather than restyling from scratch.
- Keep `docs/design-system/agent-kit` byte-identical: it is the superseded Poster People kit and the illustration source.
- The user's decisions are recorded in [references/provenance.md](references/provenance.md). Other values (exact hex, sizes, fonts, Match Score tints) are tuneable proposals; say so when you change or rely on one.

## Read before designing

1. [references/visual-system.md](references/visual-system.md): tokens, contrast, type roles, geometry, components and their states, and the hard rules.
2. [references/screen-recipes.md](references/screen-recipes.md): which composition to use for which kind of screen, with the A1–A8 recipes and review gates.
3. Open the rendered references in `references/screenshots/` (`*-desktop.png` and `*-mobile.png`), including `c-desktop.png` for components and states. Look at the images; do not rely on file names alone.
4. Read the matching block of [examples/screens.html](examples/screens.html) for markup. It uses semantic elements (`nav`, `a`, `button`, `label`, `textarea`, `aria-current`, `aria-pressed`) on purpose. Copy that pattern, not the gallery wrapper.
5. Read the current product screen before you redesign it:
   - Route and feature code in `src/features/**`.
   - The behavior entry in `FEATURES.md`.
   - Real copy and data in `src/features/prototype/data/*.json`.
   - If the dev server is running, a screenshot of the current UI.

## Non-negotiable grammar

1. **Desk → window → panel.**
   - The desk (`--k1-desk` beige) is the page.
   - Each task is a `.dr-win`: cream, 1 px pure black contour, long soft shadow, and a folder tab top-left with `№` and a short title.
   - Content sits on white `.dr-panel`s inside the window.
   - Show at most two windows side by side on desktop (list + detail, or side window + main). On a phone, show one full-width window.
2. **Nothing is tilted.** No `rotate`, no skew, no rotated stamps or stickers. Every element is horizontal; this was the user's explicit correction.
3. **Clickable things look like keys.**
   - Menubar items, chips, buttons and dock items have a contour and a thicker bottom edge, plus hover, `:focus-visible` (2 px dashed ink) and pressed states.
   - Never leave a navigation item as plain text; this was the user's explicit correction.
   - Plain text links appear only inside running text, breadcrumbs and row titles.
4. **One color hierarchy.**
   - Primary action: black key (`.dr-primary`), one per window.
   - Secondary action: light key.
   - Mustard `--k1-select` marks the current place, the selected choice and the selected row.
   - Black filled tab marks the current filter or view.
   - Red ink `--k1-stamp` is used only for date stamps.
   - `--k1-error` marks errors and destructive keys.
   - No pink and no turquoise; this was the user's decision.
5. **Typewriter means "a human writes here".**
   - Mono type is used for fields and notes, plus small mechanical labels: tab titles, keys, stamps, category kickers, counts, salary.
   - Reading text and titles use the sans.
   - Field line height is about 1.75.
   - Read-only human text from another person uses `.dr-field.ro` (dashed contour, cream).
6. **AI is visibly secondary.**
   - AI-proposed text uses `--k1-ai` and appears only on the white panel (4.68:1; it fails on cream).
   - It always carries the `AI · sugestia` tag and the keys `PRZEPISZ PO SWOJEMU` / `✓ ZATWIERDŹ`.
   - Employer decisions are always explicit human keys whose labels come from the domain's allowed next stages (`nextStages` / `stageLabels` in `src/features/prototype/model.ts`). Never invent automated decisions.
7. **Dates are horizontal red stamps.**
   - Examples: `.dr-stamp` "28.09", "wpłynęło 02.11", "02.11.2026 10:00".
   - Keep them short; give the full date in text or `title` when the short form is ambiguous.
   - The menubar has no date or clock.
8. **The phone has a dock.**
   - `.dr-dock` sits at the bottom with 4–5 items, icon above a 12 px label, never scrolling, mustard for the current item. The user liked this pattern most.
   - On desktop, the same destinations appear as menubar keys. Secondary destinations (Przegląd, Ustawienia, Zmień osobę) go into the person menu (`.dr-person` with ▾).
9. **Real content, full titles.**
   - Use DoRoboty's real labels, routes and synthetic fixtures.
   - Let long Polish titles wrap; never shrink type to fit.
   - Salary keeps its contract and period next to it.
   - Missing data says so in words.

## Build the screen

- **For a study or sketch:**
  - Write a standalone HTML file next to the work, for example `docs/tasks/<task>/…html`.
  - Link or inline [assets/k1.css](assets/k1.css) and keep paths relative.
  - Show the current screen (screenshot) beside the K1 version when you are restyling an existing route, as the moodboard did.
  - Label it as a proposal.
- **For product implementation (any UI change in `src/`):**
  - Reuse the host owners listed in [docs/design-system/IMPLEMENTATION.md](../../../docs/design-system/IMPLEMENTATION.md); add `--k1-*` roles to `tokens.css` and recipes to `k1.css` only when no owner fits. Keep Base UI primitives with the `render` API.
  - Keep hash routes, Zod schemas, persona data and localStorage flows.
  - Do not paste the gallery markup or create a parallel button library.
  - Record intent in `docs/tasks/`, update `FEATURES.md` only for behavior changes, accept the screen with [docs/design-system/VERIFICATION.md](../../../docs/design-system/VERIFICATION.md) and run `./scripts/verify`.
- Pick the composition from [references/screen-recipes.md](references/screen-recipes.md) by task type (orient, compare, evaluate, write, decide, account), not by copying the nearest screenshot.
- If a needed pattern is missing (dialog, toast, pagination, stepper, table), derive it from the grammar: window or panel, keys, mustard selection and dashed focus. Name it as a new proposal in your report.

## Review before you report

- Render the screen at desktop (1280–1440) and at 360–390 px. Check:
  - no horizontal overflow
  - menubar items wrap instead of clipping
  - folder-tab titles are not cut off
  - no element has a rotation transform
- Keyboard: Tab reaches every key in a logical order, and the focus ring is the dashed outline. Checked, pressed and current states use ARIA attributes and are not only colored.
- Content stress:
  - the longest real job title
  - a candidate with long free text
  - an empty state with a next step
  - a validation error with recovery
  - a missing salary or logo
- Contrast: only the token pairs listed in visual-system.md. No `--k1-ai` text on cream, and no muted text on mustard below 4.5:1.
- Report:
  - which recipe you used
  - any new patterns you proposed
  - what you actually rendered and checked
  - any open decisions you touched (fonts, illustration style, Match Score scale)

A static sketch does not prove the product works. Say what is a sketch and what is implemented.
