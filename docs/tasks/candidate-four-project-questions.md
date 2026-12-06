# Candidate four project questions (P13)

Created: 2026-11-25
Status: Specification, reviewed with Jakub on 2026-11-25 (decisions Q1–Q25). Not implemented. Target date: 2026-12-10.

Domain terms follow [GLOSSARY.md](../../GLOSSARY.md): **Aplikacja**, **Opis projektu**, **Tekst aplikacji**, **Edytowany tekst aplikacji**, **Szkic aplikacji** and **Zapisany opis projektu**.

## Source decision

Supersprint week 2 (DoRoboty.ai, repeat-purchase goal), decision D2 of 2026-11-25. The path is G1 → O03 → I27 → P13. Jakub's decision text: "tak, idziemy w ekran po stronie kandydata w którym będzie mógł odpowiedzieć na 4 kluczowe pytania. Potem te odpowiedzi powinny pokazać się rekruterowi i pomóc mu w wyborze."

The decision record and the clickable reference live outside this repository, in Jakub's working notes:

- `super-brain/3-Projects/doroboty-ai/supersprint/tydzien-2-ponowny-zakup/05-experiments-I27.md` contains the decision, hypotheses and thresholds.
- `super-brain/3-Projects/doroboty-ai/prototypes/2026-11-25-P13-cztery-pytania.html` is the standalone reference prototype.

These files are the product reference only. They are not participant package content. They must not be copied into this repository, and their synthetic candidates and offer pub-003947 must not be imported. The decision file `06-decyzja-prototyp.md` (P9 under O15) is superseded and does not apply.

## Problem

Recruiters say that many applications sound the same. Today the application form has one free-text answer ("Dlaczego pasujesz do tej roli?"). Text like this rarely shows what the candidate personally did, who else worked on it, or what changed as a result. The scenario Match Score does not separate candidates. The supersprint data puts its AUC at 0.49 since June 2026.

P13 replaces the single free-text answer with an **Opis projektu**: four short, mandatory questions about one thing the candidate actually worked on. A **Tekst aplikacji** is composed only from the candidate's own words, and the candidate can correct and approve it. The recruiter then reads the Opis projektu next to the existing Match Score.

## Target users

- **Candidate persona** (Anna, Marek): applies to a published offer at `/#/aplikuj/:slug` and manages Zapisane opisy projektów on `/#/app/profil`.
- **Employer persona** (Karolina, Tomasz): reviews applications at `/#/app/kandydaci` and `/#/app/kandydaci/:id`.
- **Session lead**: runs the usability sessions with real people (synthetic data only) and records completion outside the app.

## Decisions

| #   | Decision                                                                                                                                                                                  |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Q1  | Three distinct terms: Opis projektu (four answers), Tekst aplikacji (prose), Aplikacja (everything sent). The record tab that shows them is named "Projekt".                              |
| Q2  | The Opis projektu belongs to the Aplikacja as a snapshot. The candidate can also keep Zapisane opisy projektów on their account and reuse them in different applications.                 |
| Q3  | Exactly one Opis projektu per Aplikacja.                                                                                                                                                  |
| Q4  | Any project or initiative counts (work, studies, course, own, volunteer). The goal is to show what the candidate did and took part in.                                                    |
| Q5  | No detection of differences between the Opis projektu and an edited Tekst aplikacji. The recruiter sees both.                                                                             |
| Q6  | An edited text shows only a marker with the date of the last change. No diff, no threshold.                                                                                               |
| Q7  | One page with numbered sections, not a step-by-step flow.                                                                                                                                 |
| Q8  | Neutral wording in the composed text.                                                                                                                                                     |
| Q9  | Target date 2026-12-10.                                                                                                                                                                   |
| Q10 | The account-level item is called Zapisany opis projektu. "Szkic" stays reserved for Szkic aplikacji.                                                                                      |
| Q11 | A candidate may keep several Zapisane opisy projektów, at most 10.                                                                                                                        |
| Q12 | Saving to the account is an explicit button in the application form, never automatic.                                                                                                     |
| Q13 | Using a saved description copies it into the form. Form changes do not change the saved description until the candidate saves again; saving again asks whether to replace or save as new. |
| Q14 | A Zapisany opis projektu holds only the four answers, never a Tekst aplikacji.                                                                                                            |
| Q15 | The profile page lists saved descriptions with a preview and deletion. Editing happens through the application form.                                                                      |
| Q16 | Question 1 covers "projekt lub inicjatywa", has a hint listing kinds of initiatives, and company size gains "nie dotyczy".                                                                |
| Q17 | Only a complete Opis projektu can be saved to the account. Unfinished work for one offer lives in the Szkic aplikacji.                                                                    |
| Q18 | Deleting a saved description requires confirmation. Sent applications keep their own copy.                                                                                                |
| Q19 | With 10 saved descriptions, "save as new" is unavailable with an explanation; replacing still works.                                                                                      |
| Q20 | Loading a saved description into a non-empty form asks for confirmation; into an empty form it loads at once.                                                                             |
| Q21 | The employer never sees that a description was reused.                                                                                                                                    |
| Q22 | A saved description is named automatically from the start of the question 1 answer (max 80 characters). No renaming.                                                                      |
| Q23 | Saved descriptions are part of the scenario: exported, imported, validated and removed by reset.                                                                                          |
| Q24 | No change to seed data. The seeded example application stays without an Opis projektu; personas start with no saved descriptions.                                                         |
| Q25 | All copy authored by the product uses gender-neutral wording (table in "The four questions").                                                                                             |

Earlier clarifications (also 2026-11-25): build in this repository with its Poster People design system; show the answers to the candidate and the employer; the candidate approves the text before sending; all four questions are mandatory; no comparison screen or shortlist; the Match Score stays visible as a small fact; do not measure completion time, only how many people complete the questions.

## Goals

- [ ] A candidate answers four mandatory questions about one project or initiative, sees a Tekst aplikacji composed from those answers, can edit it, and approves it before sending.
- [ ] An Edytowany tekst aplikacji is marked visibly, with the date of the last change, for both the candidate and the employer.
- [ ] The submitted Opis projektu and Tekst aplikacji are immutable snapshots, like the CV today.
- [ ] The candidate sees the Opis projektu in their submitted application (`/#/app/aplikacje/:id`).
- [ ] The employer sees the Opis projektu in the candidate view (`/#/app/kandydaci/:id`). The Match Score stays a small supporting fact in the header.
- [ ] A candidate can keep up to 10 Zapisane opisy projektów on their account, reuse them in applications and delete them on the profile.
- [ ] Existing version-1 saves, imports and the seeded example application keep working without migration.

## Non-goals

- No AI model and no LLM call. The Tekst aplikacji uses a fixed deterministic template. P12, the assistant with a real model, is later work.
- No timing, step tracking, analytics or telemetry inside the app.
- No shortlist, comparison view, ranking, "today vs four questions" view or new "Zaproś" button. Invitations use the existing stage action from EMP-09.
- No new persona or fixture data, and no seeded saved descriptions.
- No detection of role inflation or of differences between the answers and an edited text.
- No renaming or direct editing of saved descriptions on the profile.
- No change to the employer job editor, Match Score values or the candidates list (`/#/app/kandydaci`).
- No change to the immutable `docs/design-system/agent-kit`.

## User stories

1. As a candidate, I answer four short questions about one project or initiative, so that the employer sees what I personally did.
2. As a candidate, I see the text that will be sent before I approve it, and I can correct it, so that it describes my role truthfully.
3. As a candidate, I save a Szkic aplikacji for one offer and come back later without losing my answers.
4. As a candidate, I save a finished Opis projektu on my account and reuse it in another application, so that I do not write it again.
5. As a candidate, I see and delete my Zapisane opisy projektów on my profile.
6. As a candidate, I see my Opis projektu and the sent text in my submitted application.
7. As an employer, I read each candidate's Opis projektu in the candidate view, with the Match Score still visible, so that I can decide whom to invite.
8. As an employer, I see when a candidate edited the Tekst aplikacji and when.

## The four questions (Polish UI copy)

Every field below is required unless it is marked optional. Copy authored by the product is gender-neutral (Q25). The candidate's own answers stay in their wording.

### Pytanie 1 z 4: Czego dotyczył projekt lub inicjatywa?

- Hint: "Jedno zdanie: w jakiej firmie lub branży, jaki był problem i dla kogo. Może to być projekt w pracy, na studiach, na kursie, inicjatywa własna albo wolontariat. Rekruter musi zrozumieć sytuację, zanim przeczyta, co było Twoją pracą."
- `context`: textarea, at least 10 trimmed characters.
- `confidentialClient`: checkbox labelled "Klient jest poufny – podaję branżę zamiast nazwy". Optional, default false.
- `companySize`: single choice "Wielkość firmy", with options `do 20 osób`, `21–200`, `201–1000`, `ponad 1000`, `nie dotyczy`.
- `duration`: single choice "Jak długo trwał projekt", with options `do miesiąca`, `1–3 mies.`, `3–6 mies.`, `ponad 6 mies.`.
- `teamSize`: single choice "Ile osób w zespole", with options `tylko ja`, `2–5`, `6–15`, `ponad 15`.

### Pytanie 2 z 4: Co było Twoją własną pracą?

- Hint: "Opisz konkretne czynności, np. „zbudowanie modelu”, „napisanie testów”, „wdrożenie u klienta”. Wystarczą 1–2 zdania."
- `ownWork`: textarea, at least 5 trimmed characters.
- A vague-word nudge is shown but does not block sending. When the text contains a word from the P13 list (for example `uczestniczyłem`, `pomagałem`, `wspierałem`, `brałem udział`, `koordynowałem`, `różne zadania`, plus feminine forms), show this polite hint: "To brzmi ogólnie („{słowo}”). Co konkretnie było Twoją pracą? Rekruter zobaczy dokładnie te słowa."

### Pytanie 3 z 4: Kto jeszcze w tym pracował i jaki był Twój zakres odpowiedzialności?

- Hint: "Rekruterzy cenią uczciwy podział pracy. „API pisała inna osoba” to dobra informacja, nie słabość."
- `role`: single choice with these options:
  - `solo`: "Samodzielnie"
  - `lead`: "Prowadzenie, z pomocą innych"
  - `member`: "Jedna z kilku osób w zespole"
  - `advisor`: "Doradztwo lub wsparcie"
- `ownership`: textarea labelled "Co było Twoją decyzją, a co decyzją innych?", at least 5 trimmed characters.

### Pytanie 4 z 4: Co się zmieniło dzięki temu projektowi?

- Hint: "Najlepiej liczba „przed → po”. Jeśli dane są poufne, wystarczy procent albo rząd wielkości."
- `effectType`: single choice "Rodzaj efektu", with options `time` (oszczędność czasu), `money` (pieniądze), `users` (ilu ludzi używa), `quality` (jakość), `other` (inne), `not_measured` (nie mierzyliśmy).
- When `effectType` is not `not_measured`, show `effectBefore` ("Przed") and `effectAfter` ("Po"). At least one of them must be non-empty after trimming. Add this note: "Wpisz tylko to, co wiesz. Nie dodamy żadnej liczby od siebie."
- When `effectType` is `not_measured`, show `usage`, labelled "Kto tego używał i jak długo?", with at least 3 trimmed characters. Hide and ignore before/after.

## Tekst aplikacji

The text is composed by a pure function, `composeApplicationText(description): string`, in this order:

1. `context`, ending with a sentence-final period.
2. `ownWork`, ending with a period.
3. A fixed, neutral role sentence:
   - `solo`: "Rola: praca samodzielna."
   - `lead`: "Rola: prowadzenie projektu z pomocą innych."
   - `member`: "Rola: jedna z kilku osób w zespole."
   - `advisor`: "Rola: doradztwo i wsparcie zespołu."
4. `ownership`, ending with a period.
5. The effect sentence:
   - For a measured effect: "{Rodzaj efektu}: {przed} → {po}." If only one side is filled, that value alone.
   - For `not_measured`: "Nie mierzyliśmy. {usage}."

The function never adds generic sentences, numbers or a stronger role than the one selected. It does not use the question 1 choices, because those are shown separately to the recruiter.

Behavior:

- The section "Tekst aplikacji" sits after question 4. It contains the composed text in an editable textarea, with this explanation: "Ten tekst złożyliśmy wyłącznie z Twoich odpowiedzi. Nie dopisaliśmy ogólnych zdań, nie zmieniliśmy Twojej roli i nie dodaliśmy liczb. Możesz go poprawić."
- While the candidate has not edited the text, it updates as the answers change.
- When the candidate changes the text, the form records `textEditedAt` as the moment of the last manual change. From then on, answer changes no longer overwrite the text. Show an inline marker "Tekst edytowany · {data}". Any change counts, however small (Q6).
- If answers change after a manual edit, show a non-blocking notice: "Twoje odpowiedzi zmieniły się po edycji tekstu." The notice has a secondary action, "Złóż tekst od nowa". That action asks for confirmation, replaces the text with a fresh composition and clears `textEditedAt`.
- If the candidate edits the text back to exactly the composed output, `textEditedAt` is cleared.
- Loading a Zapisany opis projektu recomposes the text and clears `textEditedAt` (Q14).
- The existing rule that the text has at least 20 trimmed characters stays (`MIN_APPLICATION_ANSWER_LENGTH`).
- Any change to the answers or the text resets the approval checkbox, as the current answer field does.
- No comparison between the answers and the edited text is made (Q5).

## Zapisane opisy projektów

### In the application form

- A "Zapisane opisy projektów" control sits above question 1. It is shown only when the candidate has at least one saved description.
  - "Użyj zapisanego opisu" opens a named Base UI Dialog that lists saved descriptions by name, each with a "Użyj" action.
  - If the form already has any answer, choosing one asks for confirmation: "Zastąpić obecne odpowiedzi?". On an empty form it loads at once.
  - Loading copies the four answers into the form. The saved description is not linked to the form afterwards (Q13).
- "Zapisz opis na koncie" is a secondary action below question 4.
  - It is enabled only when all four questions are valid (Q17). Otherwise it shows inline errors in the same way as sending does.
  - If the form was loaded from a saved description that still exists, the candidate chooses "Zastąp zapisany opis" or "Zapisz jako nowy" in a named dialog. Otherwise it saves as new.
  - With 10 saved descriptions, "Zapisz jako nowy" is unavailable, with this explanation: "Masz już 10 zapisanych opisów. Zastąp jeden albo usuń go na profilu." Replacing still works (Q19). Replacing requires choosing which description to replace.
  - Success is announced through the existing status region: "Zapisano opis projektu na koncie."
- Saving to the account never sends the application and never changes the Szkic aplikacji.

### On the profile `/#/app/profil`

- A new section "Zapisane opisy projektów" below the CV section, in the existing `prototype-panel` recipe.
- Each item shows its name and a disclosure with the four answers, in the same definition-list layout as the record view.
- "Usuń" asks for confirmation through the existing `ConfirmDialog`: "Usunąć zapisany opis? Wysłane aplikacje się nie zmienią." After deletion, focus moves to the next item, or the previous one, or the section heading.
- Empty state: "Nie masz zapisanych opisów. Możesz zapisać opis podczas aplikowania na ofertę."
- No editing or renaming on the profile (Q15, Q22).

### Naming

The name is the trimmed `context` answer, cut at 80 characters on a word boundary with "…" (Q22). Duplicate names are allowed. Items are listed newest first by `savedAt`.

## Screens and composition

All UI follows `docs/design-system/README.md`, `IMPLEMENTATION.md`, `HOST-COMPONENTS.md`, `RECORDS.md` and `VERIFICATION.md`. Product code lives in `src/features/prototype`. Shared primitives stay in `src/components/ui` and use the Base UI `render` API.

### Application page `/#/aplikuj/:slug` (CAN-09, CAN-10, CAN-13)

- Keep the current composition. That covers the BackLink, the header and `ApplicationOfferPreview` beside or above a single `record-sheet application-form`, as well as the CV row, approval, send, save draft, confetti, redirect and the one-application-per-job guard.
- Replace the single "Dlaczego pasujesz do tej roli?" field with this order inside the same form sheet:
  1. Intro.
  2. CV.
  3. A short explanation "Dlaczego te pytania?" (copy from P13, in neutral wording).
  4. Zapisane opisy projektów control (when any exist).
  5. Questions 1–4 as numbered sections ("Pytanie 1 z 4" …), followed by "Zapisz opis na koncie".
  6. "Tekst aplikacji".
  7. Approval and actions.
- **One page, not a stepper (Q7).** The kit defines process blocks as static information, "not an accordion/stepper" (API.md, C22), and it has no stepper family. One page also keeps the existing draft, validation, focus and reload behavior. P13's step-by-step flow is a reference for content order, not for the navigation pattern.
- Question headings use H3 within the form's H2, at the existing application heading scale. Do not add a new type size.
- Text fields use the existing `Field`, `Textarea` and `Checkbox` from the application form.
- Single-choice groups (question 1 choices, question 3 role, question 4 effect type) are `fieldset > legend` with native radio inputs. This follows kit C04 grouping and gives native arrow-key behavior. They are styled with the existing selected-control treatment: an ink fill with white text, as in C05/C01 selection, with a thin ink contour and the existing focus outline. This is a new host recipe ("choice group"). Implement it once, document it in `docs/design-system/HOST-COMPONENTS.md` with its anatomy, states and keyboard behavior, and do not create a per-question variant. Do not reuse `.category-tab`, which is a filter-button pattern.
- **Validation on submit.** Keep `noValidate` with inline errors. On submit, focus the first invalid field in question order, then the text, then approval. Each error sits under its field with `role="alert"` and `aria-invalid`. Error copy names the question, for example: "Odpowiedz na pytanie 2: co było Twoją własną pracą (co najmniej 5 znaków)."
- **Szkic aplikacji.** "Zapisz szkic" stores the partial Opis projektu, the text and `textEditedAt` for this offer. Drafts may be incomplete, but sending may not. Reload and return resume the answers, the text and the edited marker.
- Dialogs reuse the existing Base UI Dialog/AlertDialog, with a name, contained focus and restoration to the trigger.
- At ≤850px the offer context stays above the form, as today. Choice groups wrap, and nothing overflows at 320px.

### Candidate submitted application `/#/app/aplikacje/:id` (CAN-15)

- In `ApplicationRecord`, the first tab is renamed from "Odpowiedź" to "Projekt" (Q1). It shows:
  1. "Opis projektu", as a definition list in question order. It contains question 1 with the context and a choice summary ("firma 21–200 osób · 1–3 mies. · zespół: 2–5", omitting company size when it is "nie dotyczy", plus "klient poufny" when set), question 2, question 3 with the role label and ownership text, and question 4 with the effect type and before → after or usage.
  2. "Tekst aplikacji": the sent text, preceded by the "Tekst edytowany · {data}" marker when `textEditedAt` is set.
- The CV tab is unchanged.
- Legacy applications without an Opis projektu, including the seeded `application-example`, show only the sent text under the heading "Tekst aplikacji", with the caption "Aplikacja wysłana przed wprowadzeniem 4 pytań." (Q24).

### Employer candidate view `/#/app/kandydaci/:id` (EMP-08)

- The same "Projekt" tab content as the candidate view, rendered through `ApplicationRecord`. Do not create a separate employer layout.
- The Match Score stays where it is now: `MatchScore` in the header metadata row, below the candidate name. It is a noninteractive supporting fact and is not moved into the answers.
- The note editor, stage actions (including "Zaproszenie na rozmowę"), history and summary are unchanged.
- The answers are candidate-provided content. Show them as given, with no assessment, highlighting or score derived from them, and no indication of reuse (Q21).

### Candidates list `/#/app/kandydaci` (EMP-07)

No change in this iteration.

## Data model

All changes are additive and optional. `version: 1` and the `doroboty.prototype.v1` storage key stay unchanged, so existing saves and imports remain valid.

- `projectDescriptionSchema` is a plain Zod object, exported from `model.ts` and shared by the form and `transition`. It has the fields listed in "The four questions", with `max(2000)` on each text and enums for every choice (company size includes `not_applicable`). A `superRefine` enforces the effect rules:
  - When `effectType` is not `not_measured`, `effectBefore` or `effectAfter` must be non-empty, and `usage` must be absent.
  - When `effectType` is `not_measured`, `usage` is required, and `effectBefore` and `effectAfter` must be absent.
- `projectDescriptionDraftSchema` is the partial version without completeness refinements. It is used only for the Szkic aplikacji.
- `applicationSchema` gains two optional fields: `projectDescription?: ProjectDescription` and `textEditedAt?: ISO datetime`. The existing `answer` field keeps holding the Tekst aplikacji; the field is not renamed, to keep saves compatible.
- `draftSchema` gains two optional fields: `projectDescription?: ProjectDescriptionDraft` and `textEditedAt?: ISO datetime`.
- `stateSchema` gains an optional `savedDescriptions` array (defaulting to empty when absent) of `{ id, candidateId, savedAt, description: ProjectDescription }`. State validation enforces unique IDs, a known candidate, a complete description and at most 10 per candidate.
- New actions in `transition`, all requiring the candidate role:
  - `save_description` with a complete description and an optional `replaceId`. It creates or replaces an item owned by the current candidate, sets `savedAt` to `now`, and rejects an 11th item ("Masz już 10 zapisanych opisów.") or a foreign/unknown `replaceId`.
  - `delete_description` with an `id`. It removes the current candidate's item and leaves applications untouched.
- The `draft` and `submit` actions carry `projectDescription` and `textEditedAt`. In `transition`, `submit`:
  - parses `projectDescription` with the complete schema. Failure throws a Polish error: "Odpowiedz na wszystkie 4 pytania."
  - requires `textEditedAt` to be absent when `answer` equals `composeApplicationText(projectDescription)` after trimming.
  - when the texts differ, requires `textEditedAt` to be present and not later than `now`.
  - stores `projectDescription`, `answer` and `textEditedAt` as an immutable snapshot, alongside the existing CV, score and summary snapshot. No reference to a saved description is stored (Q21).
- Legacy `sourceNotes` and `generatedAnswer` forwarding stays as specified in CAN-10 and CAN-13.
- Export, import and reset carry the new fields. Reset returns to the seed state, which has no saved descriptions (Q23, Q24). The 2 MB import limit is unchanged.

## Measurement

The only test measure is **how many candidates complete the four questions**: the share of session participants who start the application and send it with all four questions answered.

- The threshold is ≥ 80% (P10). I27 is abandoned below 60% (from `05-experiments-I27.md`).
- The session lead counts this outside the app, as started versus sent per participant, in their session sheet.
- The app adds no timer, step tracking, telemetry or counter. Completion time is explicitly not measured. The P13 reference's timing and "Kopiuj wyniki sesji" features are not ported.
- The post-session question about whether the text inflates or understates the candidate's role remains part of the session protocol, not the app.

## Acceptance criteria

Application form:

- [ ] The page shows CV, the explanation, the saved-descriptions control (when any exist), questions 1–4, "Zapisz opis na koncie", the Tekst aplikacji and approval in one form sheet, with the copy above.
- [ ] All copy authored by the product is gender-neutral as listed in "The four questions".
- [ ] Sending is impossible until every mandatory field is valid, the text has at least 20 characters and approval is checked. Each failure focuses the first invalid field and shows its inline error.
- [ ] The Tekst aplikacji matches `composeApplicationText` and updates live until it is edited.
- [ ] Editing the text shows "Tekst edytowany · {data}" and stops automatic updates. "Złóż tekst od nowa" recomposes after confirmation and clears the marker.
- [ ] The vague-word nudge appears for listed words and does not block sending.
- [ ] Any answer or text change clears approval.
- [ ] "Zapisz szkic" followed by reload restores the partial answers, the text and the edited marker. Sending removes the draft.

Zapisane opisy projektów:

- [ ] "Zapisz opis na koncie" saves only a complete description, offers replace or save-as-new when the form came from a saved description, and blocks a new 11th item with the explanation while still allowing replacement.
- [ ] "Użyj zapisanego opisu" copies the answers, asks before replacing a non-empty form, recomposes the text and clears the edited marker. Later form changes do not alter the saved item.
- [ ] The profile lists saved descriptions newest first with their name and four answers, supports confirmed deletion with correct focus, and shows the empty state.
- [ ] Deleting or replacing a saved description does not change any sent application.
- [ ] `transition` rejects saving for a non-candidate, saving an incomplete description, an 11th item, and replacing or deleting another candidate's item.

Records:

- [ ] The submitted record stores `projectDescription`, `answer` and `textEditedAt`. Later profile edits and saved-description changes do not change it.
- [ ] The candidate detail and the employer detail both show the "Projekt" tab with the Opis projektu and the Tekst aplikacji, and the edited marker when applicable. The CV tab is unchanged.
- [ ] The employer header still shows `MatchScore` with unchanged values and colors, and existing stage actions and notes work. Nothing reveals reuse of a saved description.
- [ ] The seeded `application-example` and any imported legacy application render with the legacy caption and no errors.

Data, quality and documentation:

- [ ] A version-1 export from before this change imports successfully. An export after the change, including saved descriptions, re-imports identically. Reset removes saved descriptions.
- [ ] `transition` rejects incomplete answers, an inconsistent `textEditedAt`, and a second application to the same job.
- [ ] Choice groups are operable with Tab and arrow keys, with visible focus and a named legend. Dialogs are named, contain focus and restore it. Screen readers announce errors and status messages.
- [ ] Layout is checked at 1280, 850, 390 and 320px, with long Polish answers and 10 saved descriptions, with no clipped content and no horizontal overflow.
- [ ] FEATURES.md updates CAN-03, CAN-09, CAN-10, CAN-13, CAN-15, EMP-08 and SYS-10 (and OPS-06 if wording changes) to describe actual behavior, keeping their IDs, and adds a new candidate entry for Zapisane opisy projektów.
- [ ] `docs/design-system/HOST-COMPONENTS.md` documents the choice-group recipe. The agent kit stays byte-identical.
- [ ] `./scripts/verify` passes, and a separate review pass is recorded in this file.

## Tests

- **Unit** (`model.test.ts`):
  - `composeApplicationText` for every role, measured and not-measured effects, one-sided before/after, and trailing punctuation.
  - Schema refinements, including company size "nie dotyczy".
  - `transition` submit with complete, incomplete and edited-text cases.
  - `save_description` and `delete_description`: create, replace, limit of 10, ownership, incomplete input.
  - Draft partial save, legacy application parse, legacy state without `savedDescriptions`.
- **Browser** (`tests/e2e/prototype.spec.ts`):
  - A candidate completes all four questions, saves the description to the account, edits the text (marker shown), approves and sends.
  - The same candidate starts another application, loads the saved description (confirmation on a non-empty form), and sends.
  - The profile shows saved descriptions; deleting one keeps the sent applications unchanged.
  - An employer opens an application and sees the "Projekt" tab, the marker and the MatchScore, then invites through the existing stage action.
  - A validation focus walk, draft save/reload/resume, legacy application rendering, keyboard choice groups and dialogs, and a 390px layout.

## Technical notes

- Expected files:
  - `src/features/prototype/model.ts` (schemas, `composeApplicationText`, actions, transition).
  - `src/features/prototype/workspace.tsx` (`ApplyPage`, `ProfilePage`). Extract the questions into a `project-description-form.tsx` feature component and the profile list into `saved-descriptions.tsx`.
  - `src/features/prototype/application-record.tsx` (shared "Projekt" tab).
  - `src/app/application.css` and `src/app/records.css` (scoped styles), and possibly `src/app/poster-people.css` (the choice-group recipe).
  - Tests, `FEATURES.md`, `docs/design-system/HOST-COMPONENTS.md` and `GLOSSARY.md` if terms change.
- Keep `composeApplicationText` and the vague-word list as plain functions next to the model, so that the form, transition and tests share them.
- Dates use the existing `pl-PL` medium date/short time format.
- Candidate and employer rendering of the Opis projektu comes from one component inside `ApplicationRecord`, reused for the profile list preview. Role controllers still authorize the record before rendering.

## Risks

- Four mandatory questions may increase abandonment. That is the hypothesis under test, and the 60% abandonment criterion covers it.
- Saved descriptions make the second application faster. Session completion counts may then reflect reuse rather than first-time effort; the session lead should record whether a saved description was used.
- Candidates may lack numbers. The `not_measured` path and the percent or order-of-magnitude hint cover this.
- The legacy seeded application shows no Opis projektu, so an employer demo needs a fresh application sent in the scenario first.
- Session results with a handful of people show usability, not hiring impact. The link to the repeat-purchase goal is indirect (O03, PRES S=2).

## Open questions

None. All design-tree branches were settled in the review of 2026-11-25 (Q1–Q25).

## Behavior register

FEATURES.md reviewed. This specification itself changes no behavior. The entries listed in the acceptance criteria must be updated in the implementing change.

## Implementation log

### Ticket 01: extract the answer sections (2026-11-25)

- The application form's answer area is now its own feature component. The page still owns the answer state, approval reset, validation focus target, draft and submission.
- The first tab's content in the shared application record is now its own component, used by both the candidate and the employer views.
- The shared `Field` label recipe moved out of the workspace module into its own module, so the new components do not import the workspace. The employer job editor imports it from there.
- No copy, markup order, styling, route or stored data changed. FEATURES.md reviewed: no behavior change, no update needed.

Verification that actually ran:

- `./scripts/verify`: formatting, the design-system kit check (67 files, 6 kit tests), lint, types, 27 unit tests, the baseline packet and the production build all passed. All 34 browser journeys failed to start because Playwright Chromium is not provisioned on this machine (`chrome-headless-shell` missing). Per AGENTS.md it was not installed automatically. The browser journeys did not run.
- A manual check in the dev server at 127.0.0.1:3001 covered the following:
  - The application page rendered the answer section with identical markup (label, attributes, help text id).
  - Submitting empty focused the answer field and showed the alert text with `aria-invalid`.
  - Typing cleared the error. Editing the answer cleared approval.
  - "Zapisz szkic" followed by a reload restored the answer.
  - The candidate record and the employer record for the seeded example showed the "Odpowiedź" tab with the 26px "Przesłana aplikacja" heading. The employer note editor and the Match Score were intact, including at 375px.
  - The employer job editor rendered its 12 fields.
  - The console showed no errors. The test data was cleared from the browser afterwards.
- Review: the diff only moves code. The rendered strings and attributes are unchanged.
- Rerun after Playwright Chromium was provisioned with the user's approval (`npx playwright install chromium`, Chrome Headless Shell 153, project Playwright 1.63.0): `./scripts/verify` exited 0. All steps passed, including 27 unit tests and all 34 Chromium browser journeys.

### Ticket 02: four questions through to the sent Aplikacja (2026-11-25)

- **Domain.** A new module holds the shared Zod schemas: the complete Opis projektu, with effect rules and trimmed answers, and a partial draft variant. The same module holds the choice labels, the neutral composition `composeApplicationText`, and the summary helpers. Submit requires a complete Opis projektu and a text equal to its composition, and freezes both. The state version is unchanged and legacy applications parse.
- **Form.** The application page replaces the free-text answer with "Dlaczego te pytania?", the four numbered questions on one page and a read-only "Tekst aplikacji" that updates live. Validation focuses the first missing answer in question order, then approval. Errors name the question. Any change clears approval.
- **Choice groups.** The new host recipe `ChoiceGroup` is a named `radiogroup` fieldset of native radios with the ink selected state, documented in HOST-COMPONENTS.md.
- **Records.** The first tab is now "Projekt" for both roles and shows the Opis projektu (definition list with a one-line choice summary) and the Tekst aplikacji. Legacy applications show their text with "Aplikacja wysłana przed wprowadzeniem 4 pytań." The Match Score stays in the employer header.
- **Scope pulled forward from ticket 04.** "Zapisz szkic" stores the partial Opis projektu, so drafts are not lost between tickets. A version-1 draft without answers shows its earlier text as a notice, which is never sent and is kept until new answers are saved. Ticket 04 still adds the edited marker to drafts and its own regression.
- **Ticket 01 component removed.** The single-answer component extracted in ticket 01 was deleted. The record's first-tab component now renders the Projekt tab.
- **Behavior register.** FEATURES.md updates CAN-09, CAN-10, CAN-13, CAN-15 and EMP-08, plus the sources list.

Verification that actually ran:

- `./scripts/verify` exited 0.
  - It covered formatting, the kit check, lint and types.
  - 43 unit tests passed, 16 of them new: composition, schema, submit rules, legacy parsing and partial draft.
  - The packet and build checks passed.
  - All 34 Chromium journeys passed. They were rewritten for the four questions, including a validation focus walk with arrow-key radio selection, a legacy-draft import, and an employer "Projekt" tab assertion with the Match Score.
- Manual browser checks:
  - The application form at the pane width, and the employer "Projekt" tab at 375px and desktop, with no horizontal overflow.
  - Test data was cleared afterwards.
  - The full-page mobile test screenshot shows the fixed skip link mid-page. In the running app, focus after reload is on `body` and the skip link stays hidden (`top: -100px`), so this is a full-page capture artifact, not a product change.
- Review findings fixed during the work:
  - `aria-invalid` is invalid on a plain group, so choice groups use `role="radiogroup"`.
  - The confidential-client checkbox had a duplicated accessible name. Its redundant `aria-label` was removed.

### Ticket 03: Edytowany tekst aplikacji with marker (2026-12-05)

- **Domain.** The Aplikacja and the Szkic aplikacji gain an optional `textEditedAt`.
  - Submit requires the timestamp, not later than now, when the trimmed text differs from the composition.
  - It rejects a timestamp when the text equals the composition, and freezes the timestamp in the snapshot.
- **Form.** The Tekst aplikacji is an editable textarea named by its heading.
  - **Edit.** A manual change stores the text and the time of the last change. It shows "Tekst edytowany · {data}" and stops automatic updates. Any change, however small, counts.
  - **Back to the composition.** Editing back to the composition, compared after trimming, hides the marker. The next answer change resumes live updates.
  - **Answers changed after an edit.** The page shows a notice with "Złóż tekst od nowa". That action asks for confirmation in the existing ConfirmDialog, recomposes the text, clears the marker and focuses the text.
  - **Validation.** A text under 20 characters is an inline error, focused after the questions and before approval. Text changes clear approval.
- **Records.** Both "Projekt" tabs show the marker, with a machine-readable `time`, above the Tekst aplikacji. A shared pl-PL date-time format now serves the record header and the marker.
- **Pulled forward from ticket 04.** Drafts store `textEditedAt` and the edited text, and resume them, so edits are not lost before ticket 04 lands. Ticket 04 still owns the dedicated regression.
- **Behavior register.** FEATURES.md updates CAN-09, CAN-10, CAN-13, CAN-15 and EMP-08.

Verification that actually ran: `./scripts/verify` exited 0, with 44 unit tests and 35 Chromium journeys. The new journey covers the following:

- editing the text, which shows the marker and clears approval;
- editing back, which hides the marker;
- an answer change, which shows the notice;
- cancelling and then confirming the recompose dialog, with focus returning to the text;
- an edited send, with the marker and the same `datetime` in the candidate's and the employer's "Projekt" tab, and the Match Score in the header.

Existing journeys were updated for the new Tab stop and the additional text error.

### Ticket 04: Szkic aplikacji with the Opis projektu (2026-12-05)

- **No product code changed.** Tickets 02 and 03 already delivered draft storage of the partial Opis projektu, the text and `textEditedAt`, and the resume on return. This ticket adds the regressions. CAN-10 in FEATURES.md already describes the behavior, so the register was reviewed and needs no change.
- **New unit tests (46 total):**
  - a version-1 draft without the new fields parses unchanged;
  - sending from it keeps the legacy notes and generated text and removes the draft;
  - drafts reject unknown choices and a malformed edit time.
- **New browser journey (36 total)** covers the following steps:
  1. partial answers ("nie dotyczy", "Samodzielnie") with an edited text and approval, then "Zapisz szkic";
  2. checking the stored draft;
  3. a reload, which restores the answers, the choices, the text and the marker's exact `datetime`, with approval unchecked;
  4. completing an unmeasured effect, where the edited text stays and the answers-changed notice appears;
  5. sending, after which the draft list is empty and the snapshot keeps the edit time;
  6. the "Projekt" tab, where the summary omits "nie dotyczy" and shows the usage sentence.
- **Verification:** `./scripts/verify` exited 0, with 46 unit tests and 36 Chromium journeys.

### Ticket 05: vague-word hint in question 2 (2026-12-05)

- **Domain.** The domain module now holds the shared `vagueWords` list from the P13 reference, in masculine and feminine forms, and `findVagueWord`, which matches case-insensitively in pl-PL.
- **Hint.** Question 2 shows "To brzmi ogólnie („{słowo}”). Co konkretnie było Twoją pracą? Rekruter zobaczy dokładnie te słowa." under the field.
  - The hint is announced through an always-present `aria-live="polite"` region, without a `status` role, so existing status queries stay unambiguous. It is also added to the field's `aria-describedby`.
  - Focus stays in the field, and the hint never blocks sending.
- **Behavior register.** FEATURES.md updates CAN-09.
- **Verification.** `./scripts/verify` exited 0, with 48 unit tests and 37 Chromium journeys.
  - The unit tests cover matching, case and gender forms, and empty input.
  - The new journey covers: hint shown, focus kept, the describedby link and live region, hint cleared, and sending with the hint visible.
  - A visual check of the hint at 1280px and 390px is saved in `artifacts/p13-screens/06-podpowiedz-ogolniki-*.png`.

### Ticket 06: save a Zapisany opis projektu to the account (2026-12-05)

- **Domain.**
  - The state gains `savedDescriptions`, with a default of `[]` when missing, so older saves import. Import validation checks for unique IDs, a known candidate, complete content and at most 10 per candidate.
  - A candidate-only `save_description` action creates a new item or replaces one of the candidate's own items, setting `savedAt`. It rejects incomplete content, an 11th item and foreign or unknown IDs.
  - `savedDescriptionName` cuts the context answer at a word boundary, at most 80 characters with "…".
- **Form.** "Zapisz opis na koncie" sits below question 4.
  - With incomplete answers it shows the question errors and focuses the first one, without the approval error.
  - The first save stores at once. With saved items, a named Base UI dialog shows a stacked ChoiceGroup, newest first: "Zapisz jako nowy", or "Zastąp: {name}".
  - At 10 items, "Zapisz jako nowy" is disabled with the limit text and the newest item is preselected.
  - Success is announced in the existing status region. Saving never sends the application or changes the draft.
- **ChoiceGroup.** It gains per-option `disabled` and a `stacked` layout for long labels.
- **Profile.** A "Zapisane opisy projektów" section lists items with their name and save date. It renders only when items exist. Ticket 08 adds the preview, deletion and empty state.
- **Behavior register.** FEATURES.md updates CAN-03 and CAN-09 and adds CAN-19.
- **Verification.** `./scripts/verify` exited 0, with 51 unit tests and 38 Chromium journeys.
  - The unit tests cover save, replace, the limit, ownership, the employer role, incomplete content, import validation and the missing-list default.
  - The new journey covers: an incomplete save, the first save, Escape closing the dialog and restoring focus, save as new, replacing an item, the draft and application lists unchanged, the 10-item limit and the profile list.
  - The legacy keyboard journey now includes the new Tab stop.
  - Visual checks of the dialog and the profile section at 1280px and 390px are saved in `artifacts/p13-screens/07-*` and `08-*`.

### Ticket 07: use a Zapisany opis projektu in an application (2026-12-05)

- **Picker.** With saved descriptions, a "Zapisane opisy projektów" section between the explanation and question 1 offers "Użyj zapisanego opisu". It opens a named Base UI dialog listing the items newest first, each with an "Użyj" button whose accessible name includes the item name.
- **Confirmation.** If the form has any answer, the existing ConfirmDialog asks "Zastąpić obecne odpowiedzi?". Cancel keeps the answers.
- **Loading** copies the four answers, recomposes the Tekst aplikacji, clears the edited marker and approval, announces "Wczytano zapisany opis projektu." and focuses question 1.
- **Copy semantics.** The form remembers the source, so "Zapisz opis na koncie" preselects replacing it. Form changes never alter the saved item. Sent applications store no reference, so employers cannot see reuse.
- **No domain change.** No unit test was added because the copy and save semantics are covered by the ticket 06 domain tests and the new journey.
- **Design fix.** The dialog title got right padding so it no longer touches the close button at 390px.
- **Behavior register.** FEATURES.md updates CAN-09 and CAN-19.
- **Verification.** `./scripts/verify` exited 0, with 51 unit tests and 39 Chromium journeys. The new journey covers:
  - the picker hidden without saved items;
  - a non-empty form, then cancelling and confirming the replacement;
  - loaded values, focus, a recomposed text without the marker, and approval cleared;
  - the save dialog preselecting the source, and the saved items unchanged after adjusting and sending;
  - no reuse reference in the sent application.

  Visual checks are saved in `artifacts/p13-screens/09-*` and `10-*`.

### Ticket 08: manage Zapisane opisy projektów on the profile (2026-12-05)

- **Domain.** A candidate-only `delete_description` action removes one of the candidate's own items and never touches applications.
- **Profile section.** The profile section is always shown. Each item, newest first, has:
  - its name and save date;
  - a native "Pokaż odpowiedzi" disclosure with a rotating chevron, showing the shared Opis projektu definition list (the same component as the "Projekt" tab);
  - "Usuń", whose accessible name includes the item name.
- **Deletion.**
  - Deleting asks "Usunąć zapisany opis? Wysłane aplikacje się nie zmienią." through the existing ConfirmDialog. Cancel keeps the item.
  - After deletion, focus moves to the next item's disclosure, else the previous one, else the section heading (`tabIndex=-1`). The section's own status region announces the change.
  - With no items, the section shows: "Nie masz zapisanych opisów. Możesz zapisać opis podczas aplikowania na ofertę."
  - No editing or renaming.
- **Behavior register.** FEATURES.md updates CAN-03 and CAN-19.
- **Verification.** `./scripts/verify` exited 0, with 52 unit tests and 40 Chromium journeys.
  - The unit test covers ownership, the employer role and untouched applications.
  - The new journey covers: the keyboard disclosure; cancelling and confirming deletion; focus on the next item, the previous item and the heading; the announcement; the empty state after reload; applications unchanged; and no overflow at 390px.
  - Visual checks are saved in `artifacts/p13-screens/11-*` and `12-*`.

### Ticket 09: acceptance audit, data round trip and review (2026-12-05)

#### Changes in this ticket

- **Fix.** A very long unbroken word in an answer widened the whole application form at 1280px, because the form grid's implicit column sized to min-content. The form now uses `grid-template-columns: minmax(0, 1fr)`. The new reflow journey found this.
- **New journey: data round trip.** It imports a pre-P13 version-1 export (no saved-description list), imports a P13 scenario (an edited Opis projektu application, saved descriptions and an edited draft), exports, compares, re-imports, checks the edited marker after import, and resets.
- **New journey: reflow and accessibility.** It loads a long-content scenario: 144-character words, 600+ character contexts, 10 saved descriptions and an edited draft. It then checks four views at 1280, 851, 850, 390 and 320px for clipped elements and horizontal overflow: the application form with validation shown, the candidate record, the profile with all 10 previews open, and the employer record with the Match Score. It runs Axe on each view, and on the picker and save dialogs after their open animation settles. The 10-item limit state is checked.
- **Behavior register.** FEATURES.md updates SYS-10.

#### Acceptance matrix (task acceptance criteria → evidence)

| Criterion                                                                            | Result | Evidence                                                                                                                                                                                                                                                                                                  |
| ------------------------------------------------------------------------------------ | ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Form order, copy, one sheet                                                          | closed | journeys: four-question send, validation walk; screenshots 01–03                                                                                                                                                                                                                                          |
| Gender-neutral copy                                                                  | closed | grep of `src` for masculine product copy found none; Q25 table in the form source                                                                                                                                                                                                                         |
| Sending blocked until complete; focus order                                          | closed | validation walk journey (10 alerts, focus per question, text, approval)                                                                                                                                                                                                                                   |
| Composition and live update                                                          | closed | unit composition tests; journeys assert textbox value                                                                                                                                                                                                                                                     |
| Edited marker, recompose, edit-back                                                  | closed | ticket 03 journey; unit timestamp tests                                                                                                                                                                                                                                                                   |
| Vague-word hint, non-blocking                                                        | closed | ticket 05 unit and journey                                                                                                                                                                                                                                                                                |
| Approval cleared on change                                                           | closed | validation walk and edited-text journeys                                                                                                                                                                                                                                                                  |
| Draft save, reload, resume, removal on send                                          | closed | ticket 04 journey and unit tests                                                                                                                                                                                                                                                                          |
| Save to account: complete only, replace or new, limit                                | closed | ticket 06 unit and journey                                                                                                                                                                                                                                                                                |
| Use saved description: copy, confirm, recompose                                      | closed | ticket 07 journey                                                                                                                                                                                                                                                                                         |
| Profile preview, delete, focus, empty state                                          | closed | ticket 08 journey and unit                                                                                                                                                                                                                                                                                |
| Deleting or replacing never changes sent applications                                | closed | ticket 08 unit `applications` equality; ticket 07 journey                                                                                                                                                                                                                                                 |
| `transition` rejections (role, completeness, limit, ownership, edit time, duplicate) | closed | model unit tests (52 total)                                                                                                                                                                                                                                                                               |
| Snapshot immutability                                                                | closed | unit profile-change test with edit time; journeys                                                                                                                                                                                                                                                         |
| "Projekt" tab for both roles, marker, Match Score unchanged                          | closed | edited-text journey; reflow journey (employer view, 84%)                                                                                                                                                                                                                                                  |
| No reuse reference visible                                                           | closed | ticket 07 journey checks the sent JSON                                                                                                                                                                                                                                                                    |
| Legacy application and draft rendering                                               | closed | process-sheet journey (legacy caption); legacy draft journey                                                                                                                                                                                                                                              |
| Pre-P13 import, P13 round trip, reset                                                | closed | data round-trip journey; unit default-list test                                                                                                                                                                                                                                                           |
| Keyboard: choice groups, dialogs, focus restoration                                  | closed | arrow-key selection, Escape on the save dialog, confirm/cancel focus, delete successor                                                                                                                                                                                                                    |
| Screen reader: names, errors, status                                                 | closed | Axe on all four views and both dialogs; live region and status assertions                                                                                                                                                                                                                                 |
| 1280/850/390/320, long content, 10 items                                             | closed | reflow journey (plus 851px boundary)                                                                                                                                                                                                                                                                      |
| Poster People comparison                                                             | closed | computed styles at 1280px: ink `#181818` 1px contours; radii 10px (options), 18px (fields, buttons), 24px (sheet); Geist Serif 400 headings (26px H3); Arial controls, 600 actions; action pink `#ff90e8`; no box shadows; 3px focus outline at 4px offset. `design-system:check`: 67 kit files unchanged |
| FEATURES.md and HOST-COMPONENTS.md                                                   | closed | CAN-03, CAN-09, CAN-10, CAN-13, CAN-15, CAN-19 (new), EMP-08, SYS-10; ChoiceGroup recipe                                                                                                                                                                                                                  |
| `./scripts/verify` and separate review                                               | closed | see below                                                                                                                                                                                                                                                                                                 |

#### Separate review of the full diff (10a99aa..HEAD)

- **Scope reviewed.** I read the ApplyPage state model in full, along with `save-description`, `saved-descriptions`, the domain module and `transition`. Edge cases checked:
  - an edit equal to the composition only after trimming (no edit time sent; the stored text is trimmed);
  - an edit equal to the old composition when the answers change (live updates resume);
  - loading a saved description over an edited text;
  - a preselected source that has since been deleted (falls back);
  - choices that become stale between dialog openings (reset on open).

  No defect was found beyond the overflow fixed above.

- **Logging and dependencies.** No `console` logging of free text was added, and there are no new dependencies or external requests.
- **Participant package.** `npm run package:participant` succeeded into a scratch directory, which was deleted afterwards.
- **Finding A, closed as not applicable (2026-12-06).** The P13 feature would ship in `npm run package:participant`. Jakub clarified that this repository is his own fork of the course repository, and that he is a course participant building his own prototype. He does not distribute participant packages, so shipping P13 in a package is not a risk here. CASE_PROTOCOL's baseline-only rule applies to the instructor's course repository.
- **Finding B, closed as not applicable (2026-12-06).** The packaged `CLAUDE.md` would point to files outside the package allowlist (`GLOSSARY.md`, `docs/agents/`, `.scratch/`). The same clarification applies: no package is produced from this fork, and the references are correct in the repository itself.

#### Verification that actually ran

`./scripts/verify` exited 0. It covered formatting, the kit check (67 files), lint, types, 52 unit tests, the baseline packet, the build and 42 Chromium journeys. This is local evidence only. Nothing was pushed, and no CI, deployment or human usability session is claimed.

### Code review fixes (2026-12-06)

A `/code-review` of the branch reported six findings. All were fixed:

1. **Legacy draft notice.** Saving a Szkic aplikacji with no answers no longer stores an empty Opis projektu, so a pre-four-questions draft keeps its notice and earlier text. A draft is legacy only without a description and without an edit time. An edited text restores from a draft even with empty answers.
2. **Loading over a typed text.** "Użyj zapisanego opisu" now also asks "Zastąpić obecne odpowiedzi?" when the candidate has a hand-edited text, and the dialog text mentions the text.
3. **Edit-time comparison.** Submit compares `Date.parse` instants, not strings, so timestamps without milliseconds are no longer treated as being in the future within the same second.
4. **Per-offer form state (pre-existing).** The apply route renders `ApplyPage` keyed by slug, so changing offers remounts the form from that offer's own draft.
5. **Shared schema.** Form validation is derived from `projectDescriptionFieldsSchema` and the shared `effectIssues` rules, which the full schema also uses, instead of duplicated checks (AGENTS.md: "Share plain Zod schemas between forms and domain operations"). Effect errors still show while other answers are missing.
6. **Live count.** "Minimum 20 znaków. Obecnie: N." is restored under the Tekst aplikacji and replaced by the error when invalid.

FEATURES.md updates CAN-09 and CAN-19. Verification: `./scripts/verify` exited 0, with 55 unit tests (new: instant comparison, and validator–schema agreement) and 43 Chromium journeys. The new journey covers the legacy notice after an empty save, the live count, the confirmation over typed text, and form reset on offer change.

## Design revision after the first hands-on review (2026-12-07)

Jakub's feedback after testing the prototype, and what changed:

1. **Introduction.** "Dlaczego te pytania?" is now "Twoja szansa, żeby się wyróżnić". The copy frames the questions as a chance to stand out ("Cztery krótkie odpowiedzi … pokażą firmie Twój konkretny wkład …") and no longer says that applications sound the same.
2. **No confidential-client checkbox.** Question 1's hint already allows naming the company or only the industry. The flag and "klient poufny" in summaries are gone.
3. **One free-text effect answer.** Question 4 keeps the effect-type choice and replaces "Przed/Po" and "Kto tego używał i jak długo?" with one required textarea, "Opisz, co się zmieniło" (at least 3 characters). Its hint covers numbers, percentages, orders of magnitude and usage. Earlier local data is migrated on parse: before/after become "before → after", usage becomes the effect text, and the confidential flag is dropped.
4. **No editable Tekst aplikacji.** Repeating the answers as an editable paragraph confused candidates, and recruiters already read the structured answers. It is replaced by a read-only "Tak zobaczy to rekruter" preview: the employer's ProjectDescriptionView, live, with "Jeszcze bez odpowiedzi" for unanswered parts.
   - Removed: editing, the "Tekst edytowany" marker, "Złóż tekst od nowa" and the text count.
   - Records show only the Opis projektu.
   - A plain-text composition is still stored as the application's `answer` for compatibility, but it is not shown.
   - Legacy applications keep their text.
   - `textEditedAt` stays optional in the schema only so that older saves parse. It is no longer produced or shown.

This supersedes decisions Q6 and ticket 03, and the edited-text parts of tickets 04 and 07, plus the review fixes for the text count and for confirming over typed text. Every other decision stands.

**Updated:** FEATURES.md (CAN-09, CAN-10, CAN-13, CAN-15, EMP-08, SYS-10), GLOSSARY.md (Tekst aplikacji is now legacy only, and "Edytowany tekst aplikacji" was removed) and HOST-COMPONENTS.md.
