# K1 — React host component catalog

This is the receiving application's component map, checked against the implemented code on December 8, 2026 after the K1 adoption. Use it with the K1 reference in [`.claude/skills/design-system-retro-desk/`](../../.claude/skills/design-system-retro-desk/SKILL.md), [integration rules](IMPLEMENTATION.md), [record APIs](RECORDS.md) and [acceptance checklist](VERIFICATION.md). [STATUS.md](STATUS.md) separates implementation evidence from unresolved audit findings.

## Choose an existing owner

| Need                                  | Reuse                                                                            | Contract / documentation                                                                                                                                                                           |
| ------------------------------------- | -------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Base interaction control              | [Button and other primitives](../../src/components/ui/)                          | K1 keys and typewriter fields with Base UI behavior and `render` composition; keep one shared control family.                                                                                      |
| Task window and date                  | [Window, DateStamp](../../src/components/window.tsx)                             | `title`, optional `number`/`action`/`footer`, `panel = true \| false \| "flush"`, `as`; `DateStamp` takes an ISO `date` and optional `prefix`.                                                     |
| Role listing/card                     | [JobCard](../../src/features/jobs/job-card.tsx)                                  | Actual job/company, shared conditions, noninteractive facts; supply candidate-specific `saved` state to expose the existing save action. Company-page omission is still open NH-04.                |
| Amount and agreement basis            | [SalaryFact](../../src/features/jobs/salary-fact.tsx)                            | `job: Job`; amount/currency and supporting contract/kind/period, or explicit absence.                                                                                                              |
| Contextual return                     | [BackLink](../../src/components/back-link.tsx)                                   | `to: LinkProps["to"]`, `children: ReactNode`; destination-specific label, shared arrow and feedback. See below.                                                                                    |
| Candidate/employer application detail | [ApplicationRecord](../../src/features/prototype/application-record.tsx)         | Shared snapshot/header/history composition; controllers authorize and project history, [contract](RECORDS.md#shared-application-composition).                                                      |
| Submitted materials with tabs         | [RecordSheet](../../src/components/record-sheet.tsx)                             | `label`, nonempty `sections`, optional `attachment`/`children`/`footer`; [full API](RECORDS.md#recordsheet).                                                                                       |
| Saved local CV                        | [CvAttachment](../../src/features/prototype/cv-attachment.tsx)                   | Snapshot-safe stack/row, context label and optional native PDF preview; [full API](RECORDS.md#cvattachment).                                                                                       |
| Recorded event history                | [ProcessTimeline](../../src/components/process-timeline.tsx)                     | Ordered actual events, dates and optional role-filtered notes; [full API](RECORDS.md#processtimeline).                                                                                             |
| Scenario percentage                   | [MatchScore](../../src/features/prototype/match-score.tsx)                       | `score: number` validated by the domain; noninteractive shared color scale, [thresholds](RECORDS.md#matchscore).                                                                                   |
| Job context during application        | [ApplicationOfferPreview](../../src/features/jobs/application-offer-preview.tsx) | `job: JobWithCompany`; real company/title/facts/pay/summary plus in-place full description.                                                                                                        |
| Mobile filter surface                 | [ResponsivePanel](../../src/components/responsive-panel.tsx)                     | `title`, `description`, `children`, `resultCount`; inline above 850px, named Base UI dialog at <=850px. Search remains outside.                                                                    |
| Single-choice answer                  | [ChoiceGroup](../../src/components/choice-group.tsx)                             | `legend`, `name`, `options`, `value`, `onChange`, optional `disabled`/`error`/`errorId`/`inputRef`; named radiogroup of native radios. See below.                                                  |
| Multiple-choice answer                | [MultiChoiceGroup](../../src/components/choice-group.tsx)                        | `legend`, `name`, `options`, `value: T[]`, `onChange`, optional `exclusive`/`hint`/`disabled`/`error`/`errorId`/`inputRef`; named fieldset of native checkboxes with the ChoiceGroup chip styling. |
| Successful submission decoration      | [ConfettiBurst](../../src/components/confetti-burst.tsx)                         | `origin: { x: number; y: number } \| null` in viewport CSS pixels; one decorative burst per mount. See below.                                                                                      |

Do not create another job card, score badge, return link or file-row family for a new route. Reuse the composition and document genuinely missing semantics before adding a variant.

## BackLink

```tsx
<BackLink to={`/oferty/${job.slug}`}>Wróć do oferty</BackLink>
<BackLink to="/oferty">Wróć do ofert</BackLink>
```

K1 treatment: 12px mono muted text with the arrow; ink and underline on hover; dashed focus. The shared `.back-link` recipe lives in [k1.css](../../src/app/k1.css). Native React Router links preserve copied URLs and Enter activation. Page CSS owns surrounding layout, not independent arrow/link styling.

## Score facts and ordinary facts

MatchScore is a mono pill with a line contour, a muted K1 tint per band and a decorative shape symbol: 0–39 red ○, 40–59 orange ◔, 60–79 yellow ◐, 80–100 green ●. The exact tokens and contrast are in [RECORDS.md](RECORDS.md#matchscore). Score tints do not redefine error/success colours. Always keep the numerical percentage readable.

## Pointer, hover and focus

[interactions.css](../../src/app/interactions.css) owns feedback for enabled anchors, native buttons, button-role controls and submit/button/reset inputs, including portal consumers. Every enabled action gets a pointer and a visible background/text color change. Disabled/native/Base UI unavailable states are excluded and use an unavailable cursor.

Button variants set `--control-hover-bg`; `--control-hover-text` can preserve selected-state contrast. The black key hovers to pure #000; light keys use `--k1-hover`; the destructive key keeps its error ink. Pressed keys collapse the thick bottom edge. Noninteractive scores, salary and labels receive no action hover.

## Application offer preview and form

Owners: [ApplyPage](../../src/features/prototype/workspace.tsx), [ApplicationOfferPreview](../../src/features/jobs/application-offer-preview.tsx), [application.css](../../src/app/application.css). The preview composes CompanyLogo, SalaryFact and JobDescription from the actual published job, without fetching external content. A native disclosure reveals the complete description without navigating, changing consent or resetting the answer.

Wide screens place offer context beside one outlined form sheet. At <=850px context precedes the form. Expanded description disables sticky positioning. The form contains the existing CV row, the "Twoja szansa, żeby się wyróżnić" introduction, the four numbered Opis projektu questions ([ProjectDescriptionFields](../../src/features/prototype/project-description-form.tsx), with ChoiceGroup), the "Tak zobaczy to rekruter" preview ([RecruiterPreview](../../src/features/prototype/recruiter-preview.tsx), reusing the employer's ProjectDescriptionView on a paper surface), explicit consent and shared actions; CV is not another nested card. All sections are on one page; there is no stepper. Its context label is “CV z Twojego profilu”. Employer submitted materials instead use the snapshot label and CV-only tab/preview. Preserve explicit draft saving, hidden legacy fields, consent reset after answer edits, validation focus in question order, role gates and immutable submission data.

Offer detail stacks the Apply/Save keys full width in the "Warunki" window with a 12px gap; only Apply is the black key.

## ChoiceGroup

Host recipe for one choice from a short list, used by the Opis projektu questions (`docs/tasks/candidate-four-project-questions.md`). The anatomy is a `fieldset` with `role="radiogroup"` named by its `legend` via `aria-labelledby`, followed by a wrapping row of `label.choice-option` items. Each item holds a native radio, stretched invisibly over the option, plus a visible text span. Native radios provide Tab entry, arrow-key movement and selection. The group carries `aria-invalid` and describes its inline `role="alert"` error when invalid. `inputRef` receives the selected radio, or the first one, as the validation focus target.

The K1 treatment makes each option a small key:

- 1px ink contour with a 2px bottom edge, 5px radius, white panel surface, 36px minimum height, 13px mono text that wraps;
- `--k1-hover` on hover while unselected;
- mustard fill, outer ring and a decorative "✓" (outside the accessible name) when selected;
- the 2px dashed focus outline on the visible option while the radio has keyboard focus; the invisible radio sits above the label so clicks always reach it;
- window surface, muted text and an unavailable cursor when disabled.

Styles live in [choice-group.css](../../src/app/choice-group.css). Use it for a single required choice inside forms. Do not use it for filters, navigation, multi-select or as a tab list.

## ConfettiBurst

The portal renders 30 deterministic particles in mustard, match-green and ink for 850ms, flying flat without rotation. Supply the successful button's `getBoundingClientRect()` center in viewport coordinates. `null` renders nothing. The viewport-clipped, aria-hidden overlay never intercepts input or creates scrollbars; the owner removes it on unmount. Reset to null before starting a later, independently authorized burst; simply moving an existing non-null origin is not a replay API.

The application owns success semantics: run the existing submit operation first, guard against repeats, show “Wysłano!” and disable editing/actions briefly, then redirect after 900ms. One live status region carries draft/success messages; animation is never the only confirmation. Errors, draft saves and existing-record visits do not celebrate. The owner skips decoration and delay with reduced motion; CSS also hides an active burst if that preference changes. Clear the redirect timer when leaving the page. Do not attach this behavior to generic Button clicks, infer persistence success beyond the local operation, or add a remote asset/dependency.

## Style ownership

| Owner                                              | Scope                                                                         |
| -------------------------------------------------- | ----------------------------------------------------------------------------- |
| [tokens.css](../../tokens.css)                     | `--k1-*` roles plus legacy `--gui-*`/shadcn aliases and Match Score tints.    |
| [k1.css](../../src/app/k1.css)                     | Desk, shell, window, type roles, BackLink, MatchScore and shared K1 recipes.  |
| [host-shared.css](../../src/app/host-shared.css)   | Shared form grid and decorative confetti.                                     |
| [records.css](../../src/app/records.css)           | Record-sheet/timeline/file-row recipes and recruiting geometry.               |
| [application.css](../../src/app/application.css)   | Candidate application layout, disclosure, form spacing and successful button. |
| [choice-group.css](../../src/app/choice-group.css) | Single-choice ChoiceGroup recipe.                                             |
| [interactions.css](../../src/app/interactions.css) | Shared enabled/disabled cursor and hover contract.                            |
| [marketplace.css](../../src/app/marketplace.css)   | Listing, offer, company, list rows and offer key stacking.                    |

Keep common recipe styling separate from route geometry. Existing code remains subject to review; a component's presence in this catalog does not verify every caller or resolve the open company-page audit.
