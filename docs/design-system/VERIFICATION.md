# K1 — application acceptance checklist

Use with [implementation rules](IMPLEMENTATION.md), the [project guide](README.md) and the K1 reference screens in [`.claude/skills/design-system-retro-desk/references/screenshots/`](../../.claude/skills/design-system-retro-desk/references/screenshots/). Read the [host catalog](HOST-COMPONENTS.md), [record APIs](RECORDS.md) and [status/open findings](STATUS.md) for current owners. This checklist defines checks to execute; it does not claim that any later task ran them.

## Evidence required before completion

1. Record affected routes, families, shared consumers and acceptance criteria in docs/tasks/. Identify reference requirements versus host adaptations before implementation.
2. Run the app on port 3001 and open the matching reference screen (`*-desktop.png`, `*-mobile.png`, `c-desktop.png` for component states) and its block in `examples/screens.html`. Compare the same viewport width using complete pages and relevant states.
3. Compare the window structure, folder-tab titles, keys, type roles, colour roles and states. Record computed values where a difference is unclear. Different fixture text/counts do not require identical heights or total page length.
4. Check desktop 1280–1440 px and phone 360–390 px, then 320 px and the host boundaries 950/850/760/640 px. After changing viewport width, wait for layout/media styles to settle (for example, two animation frames) before sampling computed values. Inspect clipped/overlapping children, not only document scrollWidth, and confirm folder-tab titles are not cut off and menubar keys wrap instead of clipping.
5. Exercise the state/keyboard matrix below. Include long Polish content, company initials, missing salary, empty results, disabled actions, errors and recovery. Check affected workspace consumers and portals as well as marketplace pages.
6. Run `./scripts/verify`. Add focused regressions for discovered failures and important reference anatomy; tests that only check overflow or take screenshots are insufficient for visual acceptance.
7. Perform a separate comparison/review pass. For each audit finding record **closed / partial / open**, evidence and remaining scope. Write the final outcome from that evidence, not from the intended implementation or a green test count.

## K1 values to compare

The authoritative values are in [visual-system.md](../../.claude/skills/design-system-retro-desk/references/visual-system.md); the host values below are what the React layer implements and what the browser journeys pin. Type does not scale with the viewport: long Polish titles wrap at every width.

| Role                     | Host value                                                                                  |
| ------------------------ | ------------------------------------------------------------------------------------------- |
| Desk background          | `--k1-desk` #ded2ba, `rgb(222, 210, 186)` on `body`                                         |
| Window / panel           | cream `--k1-window` #f7f1e4 with 1 px #000 contour; white `--k1-panel` #fffdf8, 4 px radius |
| H1 / H2 / H3             | sans 700, 28 / 21 / 17 px; listing entry H1 and offer H1 28 px                              |
| List row title           | 17 px sans 700                                                                              |
| Salary                   | row 14 px mono; offer "Warunki" 20 px with 27 px line height                                |
| Key (Button)             | mono 13 px / 20 px, weight 700, uppercase, 1 px contour, 4 px bottom edge, no drop shadow   |
| Focus                    | 2 px dashed ink outline with offset                                                         |
| Current place / selected | mustard `--k1-select` #f6e7a8 plus `aria-current`, `aria-pressed` or `:checked`             |
| Current filter or view   | black filled tab with key-ink text                                                          |
| Date                     | `DateStamp`, red `--k1-stamp` #a8321f, horizontal                                           |
| AI text                  | `--k1-ai` #7a7262 on the white panel only, with the "AI · sugestia" tag                     |
| Search form at 1280 px   | spans the "Szukaj" window: viewport width − 30 px                                           |

- No element has a rotation transform; the only transforms are pressed-key translations and positioning.
- No pink or turquoise; red ink appears only on dates, `--k1-error` only on errors and destructive keys.
- Contrast: use only the token pairs listed in visual-system.md. `--k1-ai` fails on cream; muted text on mustard must stay at or above 4.5:1.
- The menubar carries no date or clock. On phones (≤760 px) the dock shows the role destinations with the current one in mustard and never scrolls.

## Interaction matrix

| Trigger                                      | Required result                                                                                         | Regression to catch                                                        |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| Query/location submit, facet/category change | URL and applied results agree; current draft/apply model is explicit                                    | Search moved into filters, invented filter semantics, stale field defaults |
| Reset → back → forward                       | Query, location, categories and facets return to the matching visible state                             | URL clears while Product remains in the textbox                            |
| Keyboard remove middle/last chip             | Surviving chip / results heading receives focus after render                                            | Active element becomes BODY                                                |
| Save/unsave                                  | Stable name, correct aria-pressed, visible state, logical retained/restored focus                       | Changing toggle names or destroying the focus target                       |
| Mobile filters open → scroll → close/Escape  | Named modal, contained focus, independent scroll body, stationary header/footer, trigger focus restored | Centered-dialog animation offsets full-height filters; footer hides fields |
| Section link primary click / Enter           | Correct route and focused/scrolled section                                                              | Mouse-only scroll interception                                             |
| Copy section URL → fresh page; back/forward  | Same offer and section resolve without a server or route error                                          | Bare #employer navigates to NotFound                                       |
| Missing salary / long title / missing logo   | Explicit absence, complete wrapping, initials; no invented values/content                               | Tiny pay, clipped title, illustration used as employer identity            |
| Shared primitive/token change                | Recheck public and role screens, form/error states and portals                                          | Fixing a single page breaks other consumers                                |

## Host screen and component checks

| Area / trigger             | Required check                                                                                                                                                                                                 | Regression to catch                                                                                                                                        |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Employer Answer/CV tabs    | Named tabs/panels; arrows/Home/End and focus-following selection; note survives switching; scope assertions to the named panel.                                                                                | Fake/static tabs, lost note, unlabelled panel queries colliding with an inert exiting panel.                                                               |
| Submitted CV               | Answer has no CV controls; CV has matching local open/download and framed native PDF. Visually inspect the actual PDF in a capable browser, not just iframe src.                                               | File row leaking into Answer, unrelated prepared CV, a blank frame claimed to be a verified preview.                                                       |
| Custom CV / snapshot       | Complete saved text, no mismatched prepared file; same submitted CV after profile edits. Editable form says “CV z Twojego profilu”.                                                                            | Hidden/truncated custom data or current-profile data substituted for an immutable snapshot.                                                                |
| Record headings            | Hidden sheet H2; answer, CV and recruiter note H3 at the K1 17px/700 sans role. Preserve label association and spacing at 1280/390/320px.                                                                      | Changing a tag without changing the actual size, synthetic serif bold, skipped outline or detached field label.                                            |
| Timeline/stage action      | Only actual events and allowed nextStages; success appends/clears note, focuses updated status; terminal state has no editor/actions. Candidate has no employer notes.                                         | Invented completed steps, lost note on failure, BODY focus after removal, role leakage.                                                                    |
| MatchScore                 | Test 0/39/40/59/60/79/80/100; compare every caller, ink/fill contrast and visible percentage. Current 72% is yellow.                                                                                           | Always-pink header tag, divergent thresholds, facts styled as controls or real assessment claims.                                                          |
| BackLink                   | Same 12px mono muted text and arrow everywhere; ink plus underline on hover, dashed focus and a valid copied/Enter hash destination.                                                                           | Per-route arrow/colour/spacing or a visual back link pointing to an invalid route.                                                                         |
| Enabled/disabled actions   | Compare computed resting and painted hover colors and cursor in public/role/portal contexts. Selected states retain contrast; facts remain inert.                                                              | Underline-only feedback, missing pointer, selected text disappearing, disabled actions appearing active.                                                   |
| Offer action keys          | Apply/Save keys stack full width in the "Warunki" window with a 12px gap at desktop and mobile; one black key per window.                                                                                      | Two black keys in one window or keys touching without separation.                                                                                          |
| Application preview/form   | Full real job facts and in-place description; keyboard disclosure does not lose answer/consent. At <=850px context precedes form. Preserve draft/reload, consent reset, validation focus and local submission. | Navigating away to read context, nested CV panels, restored legacy source notes exposed as approved answer.                                                |
| Successful submit/confetti | Only successful local submit; one record/burst, disabled success controls, 850ms decoration then 900ms redirect; no effect for invalid input, draft save or existing records.                                  | Celebration on click/failure, duplicate records, timer redirect after the owner leaves, effect replay on refresh.                                          |
| Reduced motion / portal    | No confetti portal or celebration delay with reduced motion; decorative content aria-hidden/pointer-free and clipped at 320px; textual confirmation remains.                                                   | Flashing hidden motion, animation as the sole feedback, blocked inputs or page overflow.                                                                   |
| Company profile audit      | Scan the actual company route with Axe; validate dl/dt/dd grouping and keep website action outside dl. Check identity/surface contours, candidate save controls and empty state.                               | General accessibility tests passing while the company route remains untested. NH-01–NH-05 stay open until implementation and targeted evidence close them. |

The employer history/summary margin moves after the reading sheet at <=950px; the candidate application's context/form stack changes at <=850px. Check those boundaries independently rather than treating every host screen as one breakpoint system.

When freezing an animation frame or mocking timers, distinguish that inspection from a real-time completion/reduced-motion test. Store evidence in a new task-specific directory and report which state was actually exercised.

For candidate submitted records, verify the same Answer/CV snapshot composition with a role-title header and the correct applications-list BackLink. Candidate history is projected to stage/date before rendering; employer notes and legacy source/generated text must be absent in both tabs. Check withdrawal open → confirm focus, cancel → trigger focus, success → surviving status focus, reload persistence, terminal actions and wrong-candidate deep links. Recheck employer notes/stage actions whenever shared ApplicationRecord changes.

## What each check proves

| Evidence                                         | Supports                                                                                         | Does not establish                                                                 |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------- |
| `npm run design-system:check`                    | Integrity of the superseded Poster People kit kept as the illustration source                    | K1 adoption or visual acceptance of any React screen                               |
| `./scripts/verify`                               | Checks actually run: formatting, kit checks, lint, types, units, packet, build, browser journeys | Unasserted visual details, complete accessibility, CI/deployment or human approval |
| Route screenshot matrix and no external requests | Captured routes/viewports and runtime independence during that run                               | Source conformity unless compared; complete keyboard/state coverage                |
| Paired reference/app captures + computed styles  | Observed anatomy and measured visual roles at those states/widths                                | All data combinations or untested breakpoints                                      |
| A focused regression test                        | Its executed trigger and assertions                                                              | Every behavior of the component or a complete design audit                         |

## Completion wording and extensions

Keep historical audit reports. Add closure evidence rather than deleting a finding. Store current captures in a new task-specific evidence directory; do not overwrite earlier audit artifacts. Link task results from the engineering record, and distinguish source coverage from executed tests. Do not report all findings closed while any criterion is partial.

Do not propose a system update to legitimize an implementation defect. First restore already documented families, then describe genuinely missing host recipes with anatomy, states, keyboard behavior, responsive rules and evidence. The user can authorize documentation updates without that constituting a new versioned kit release, publishing or general design approval.

Current regression examples are in [browser journeys](../../tests/e2e/prototype.spec.ts), including K1 marketplace type roles/search geometry, K1 panel and key roles, the desk colour, reset/history, filter focus, route-aware section links, chip successors, shared surfaces/actions, record tabs/notes/CV, application preview/draft retention and normal/reduced-motion submit celebration. Ad-hoc visual/boundary audits in the task records cover additional states; they are not automatically permanent CI regressions. Re-read current tests before relying on them; this file does not assert that they ran in a later task.
