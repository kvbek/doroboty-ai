# Opis projektu question 4: several effect types

## Intent

User request (2026-12-08), after testing the K1 portal:

- In "Co się zmieniło dzięki temu projektowi?" the candidate can pick several effect types at once.
- "pieniądze" becomes "oszczędność pieniędzy"; "ilu ludzi używa" becomes "liczba użytkowników".
- When "nie mierzyliśmy" is chosen there is nothing to describe, so "Opisz, co się zmieniło" is not required and is hidden.

## Design

- Shared Zod schema: `effectType` (one value) becomes `effectTypes` (non-empty list, no duplicates). "nie mierzyliśmy" is exclusive: it cannot be combined with other types. `effect` is required (at least 3 characters) unless the only type is "nie mierzyliśmy".
- Stored data from earlier versions (`effectType: "x"`) migrates to `effectTypes: ["x"]` in the same preprocess step as the older effect migration, so submitted snapshots, drafts and saved descriptions keep their answers. Legacy "nie mierzyliśmy" answers keep their text.
- UI: a new `MultiChoiceGroup` (named fieldset of native checkboxes) reuses the K1 choice-chip styles. Choosing "nie mierzyliśmy" clears the other types; choosing another type clears "nie mierzyliśmy". With only "nie mierzyliśmy" the description field is hidden and its text is not submitted.
- Readers (Projekt tab, recruiter preview, saved descriptions) list all chosen types; the plain-text composition joins them ("Oszczędność czasu, jakość: …", or "Nie mierzyliśmy." without text).

## Acceptance criteria

- Several types can be checked and are kept after draft reload and submission.
- "nie mierzyliśmy" alone submits without a description; any other selection still requires it.
- Old local data with a single `effectType` still loads and shows the same type.
- Unit tests cover the schema, migration and composition; e2e covers multi-select, the hidden field and draft reload. `./scripts/verify` passes.

## Result (2026-12-08)

- Implemented as designed. `MultiChoiceGroup` lives in `src/components/choice-group.tsx`; the effect rule uses a Zod refinement with `when: () => true` so an empty form still reports every missing answer, including the description.
- Found while testing at 390 px: the fixed phone dock could cover a field scrolled into view at the bottom of the screen. `html { scroll-padding-bottom: 96px }` at ≤760 px keeps focused and scrolled-to fields above the dock.
- Browser check (dev server, 1280 px): new labels shown, several chips checked at once, "nie mierzyliśmy" clears the others and replaces the description with a short note.
- `./scripts/verify` passed: format, design-system check, lint, types, 58 unit tests, packet, build and 42 Playwright journeys.
