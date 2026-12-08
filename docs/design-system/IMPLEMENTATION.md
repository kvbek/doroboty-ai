# K1 — host implementation rules

Read with the [project guide](README.md), [host catalog](HOST-COMPONENTS.md), [current status](STATUS.md) and the K1 reference in [`.claude/skills/design-system-retro-desk/`](../../.claude/skills/design-system-retro-desk/SKILL.md). Use the [acceptance checklist](VERIFICATION.md) before claiming completion.

## Start from the recipe, then adapt

For each affected route, name the K1 recipe ([screen-recipes.md](../../.claude/skills/design-system-retro-desk/references/screen-recipes.md)), the reference screen, host data and state, shared consumers and any missing design decision in the task record. Pick the recipe by task type, not by the nearest screenshot. Matching colors and fonts alone does not constitute adoption: compare the window structure, keys, states and reading order.

| Screen (recipe)            | Implemented structure                                                                                                                                   | Prevent this regression                                                                                    |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Home (A1)                  | "Witaj" window (hero, black key, illustration, counts footer) → "Trzy sposoby pracy z AI" cards → "Aktualne role" window with list rows                 | A second black key in one window; the illustration standing in for job facts.                              |
| Listing (A2/A8)            | "Szukaj" window with visible query/location search and category tabs → "Filtry" side window (dialog at ≤850 px) beside the "Oferty pracy" window        | Search moved into filters; category filter shown as mustard instead of the black filled tab.               |
| Offer (A3)                 | Role window (identity, kicker, red stamp, H1, facts) and "Warunki" side window (pay first, stacked keys) → "Opis roli" with section tabs → related rows | Mobile order other than role → Warunki → description; salary separated from its contract and period.       |
| Application (A4)           | "Oferta" side window (sticky while collapsed) beside the "Aplikacja" window; context precedes the form at ≤850 px                                       | Nested panels inside the form; AI text outside a white panel.                                              |
| Lists (A5/A6)              | One window with a mono search field and `k1-list` rows: initial, kicker, title link, stage badge, MatchScore, date stamp                                | Cards per route; navigation rows as plain text without a title link.                                       |
| Candidate record (A7)      | Breadcrumb → record window (header, RecordSheet) and "Historia" side window; materials precede history at ≤950 px                                       | Invented stages; decision keys not derived from `nextStages`.                                              |
| Person picker, methodology | Orient recipe: one narrow or reading window with panels                                                                                                 | Pages without a window.                                                                                    |
| New host screens           | Derive missing patterns (dialog, toast, stepper, table) from the grammar: window or panel, keys, mustard selection, dashed focus                        | Another font, colour or card family; unnamed new patterns. Name each one as a proposal in the task record. |

Do not fabricate structured skills, requirements, benefits or recruiting stages to fill reference anatomy. Existing domain/state/role rules take precedence over the gallery's fixtures.

## Reuse and ownership

| Responsibility                                  | Current host owner                                                                                                                                                                                             |
| ----------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| K1 tokens and legacy aliases                    | [tokens.css](../../tokens.css)                                                                                                                                                                                 |
| Desk, shell, window, type roles, shared recipes | [k1.css](../../src/app/k1.css) (imported last)                                                                                                                                                                 |
| Window and date stamp                           | [window.tsx](../../src/components/window.tsx)                                                                                                                                                                  |
| Listing, offer, company and list rows           | [marketplace.css](../../src/app/marketplace.css)                                                                                                                                                               |
| Shared form grid and confetti                   | [host-shared.css](../../src/app/host-shared.css)                                                                                                                                                               |
| Interactive primitives                          | [src/components/ui](../../src/components/ui/): retain Base UI and `render` composition                                                                                                                         |
| Repeated job and salary anatomy                 | [JobCard](../../src/features/jobs/job-card.tsx), [SalaryFact](../../src/features/jobs/salary-fact.tsx)                                                                                                         |
| Responsive filter modal                         | [ResponsivePanel](../../src/components/responsive-panel.tsx) and `useCompactLayout()` (≤850 px)                                                                                                                |
| Shell: menubar, person menu, dock, footer       | [shell.tsx](../../src/features/prototype/shell.tsx)                                                                                                                                                            |
| Reusable host recipes                           | `prototype-panel`, `prototype-form`, Field, PageTitle, Notice, Empty, `k1-list`, `k1-suggest`; see [shell](../../src/features/prototype/shell.tsx) and [workspace](../../src/features/prototype/workspace.tsx) |

Additional current owners: [RecordSheet/ProcessTimeline/CvAttachment/MatchScore](RECORDS.md), [BackLink and ConfettiBurst](HOST-COMPONENTS.md), [application geometry](../../src/app/application.css), [record geometry](../../src/app/records.css), [choice chips](../../src/app/choice-group.css) and [shared hover](../../src/app/interactions.css). Consult these before creating another implementation.

- Prefer an existing primitive/variant or recipe before a new component. One black key (`Button` default variant) per window; secondary actions use `outline` or `secondary`.
- Keep one definition per visual role. Remove superseded overrides and unused variants rather than layering repairs.
- Measure the final primitive plus caller classes and portal context. Keys keep the 1 px contour, thicker bottom edge, mono uppercase label and pressed state.
- Decorative generated content (✓ on chips and checkboxes, Match Score symbols) uses `content: "…" / ""` so it stays out of accessible names.
- Review every affected shared consumer after changing tokens or primitives.

## URL, state and keyboard contracts

### Query and facets

The URL owns applied criteria. Query/location may have an unsubmitted form draft; facet/category changes apply immediately. Existing facets are **single-value per group** in this prototype. The source example's multivalue behavior and salary/sort features are not silently imported into the domain. Explain this host adaptation where users need it.

Reset, chip removal and browser back/forward must synchronize visible controls, URL, results and selected states. Retain the responsive modal/trigger while replacing only form state when necessary. Removing a component key without replacing its state synchronization can leave stale `defaultValue` controls; remounting the entire modal can lose focus.

### Focus after changes

- Save toggles keep a stable accessible name and `aria-pressed`; retain focus when the control survives.
- Removing a chip focuses the next surviving chip, otherwise the previous one, otherwise the results heading. Resolve the target after the URL-driven render; do not leave focus on body.
- Dialogs need a name, focus containment, keyboard close and restoration to the trigger or a logical surviving successor. Scrolling filter content must not move the header/footer over focused controls.
- Focus is the K1 2px dashed ink outline from k1.css. It applies to interactive elements and `[tabindex]` except `tabindex="-1"`, so route containers that receive programmatic focus stay undecorated.

### Section navigation in HashRouter

Use React Router Link with the current pathname and section hash, e.g. `/#/oferty/ai-product-manager#employer`. A bare `href="#employer"` resolves to an unknown app route when copied or opened elsewhere. A click handler that intercepts it and scrolls does not fix its destination.

On section navigation, focus and scroll the known target after the shell's route focus handling. Whitelist available section IDs, cancel scheduled work on unmount and support direct loading, keyboard activation and back/forward. Do not infer success from a mouse click in the existing page alone.

## Grammar boundaries

The K1 grammar in [SKILL.md](../../.claude/skills/design-system-retro-desk/SKILL.md) governs every screen: nothing rotated; keys for everything clickable; mustard only for current/selected; black fill for the current filter or view; red stamp ink only for dates; mono type for fields, keys and mechanical labels; AI text dimmed, tagged "AI · sugestia" and placed only on white panels; employer decisions only as explicit keys from `nextStages`.

The DR brand mark, persona navigation, hash routes, local persistence, immutable CV/application snapshots and actual local submissions remain host behavior. Gallery fixtures and counts do not replace them. Values outside the user decisions in [provenance.md](../../.claude/skills/design-system-retro-desk/references/provenance.md) are tuneable proposals; keep missing design decisions explicit.

## Record and process composition

[RecordSheet](../../src/components/record-sheet.tsx), [ProcessTimeline](../../src/components/process-timeline.tsx) and [CvAttachment](../../src/features/prototype/cv-attachment.tsx) are documented in [RECORDS.md](RECORDS.md). In K1 the sheet is a white panel inside the record window, record tabs are flat with a black filled active tab, read-only submitted answers use the dashed cream field, and timeline dates are red stamps with the current step in mustard. Styles live in [records.css](../../src/app/records.css).

## Pointer and hover feedback

[interactions.css](../../src/app/interactions.css) owns the application-wide enabled link/button cursor and hover feedback, including portal controls and Base UI `render` links. Each enabled action gets a pointer and a visible background change through `--control-hover-bg` (K1 hover `--k1-hover` on light keys, pure black #000 on the black key); `--control-hover-text` preserves contrast on selected items. Disabled controls use the window surface with muted text and an unavailable cursor. Facts, tags and reading content receive no interaction treatment. Verify resting, hovered and pressed computed values after changes to variants or caller CSS.

## Candidate application composition

The application page (`/#/aplikuj/:slug`) is A4: the "Oferta" side window wraps [ApplicationOfferPreview](../../src/features/jobs/application-offer-preview.tsx), which composes CompanyLogo, SalaryFact and JobDescription from actual published job data. Its native named disclosure expands the full description in place, preserving form state; the preview is sticky only while collapsed on wide screens. The "Aplikacja" window holds the CV row, the four Opis projektu questions and the actions. Keyboard order is "Wyślij aplikację" then "Zapisz szkic"; on phones the keys stack full width in that order. Preserve the existing answer/draft/consent/role/snapshot flows and H2/H3 hierarchy.

On the offer page the Apply and Save keys stack full width in the "Warunki" window with a 12 px gap.

## Context return links

[BackLink](../../src/components/back-link.tsx) owns contextual return anatomy on offer detail, application and recruiting detail. Use its `to` and text children rather than recreating an arrow plus Link. K1 treatment: 12 px mono muted text with the arrow, ink and underline on hover, dashed focus. Keep actual hash routes and destination-specific text ("Wróć do oferty", "Wróć do ofert"). Breadcrumbs (`k1-crumb`) are the other place plain text links are allowed.

## Success confetti

[ConfettiBurst](../../src/components/confetti-burst.tsx) is a decorative portal using mustard, match-green and ink particles that fly flat (no rotation). It is aria-hidden, noninteractive, clipped to the viewport and removed when its owner unmounts. Only a successful local submission shows the disabled success key and a single 850 ms burst, then redirects after 900 ms. Validation failures, draft saves and an existing record never celebrate. Reduced motion skips the portal and the delay. Do not move confetti into generic Button clicks or use it as the sole confirmation.
