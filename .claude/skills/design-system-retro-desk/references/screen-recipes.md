# Screen recipes

Choose by **what the person does on the screen**. Each recipe names a reference block in [../examples/screens.html](../examples/screens.html) and screenshots in `screenshots/`.

## Recipes by task

| Task | Desktop composition | Phone composition | Reference |
| --- | --- | --- | --- |
| **Orient / invite** (home, landing for employers, methodology intro) | One wide window: kicker, `.dr-hero`, short paragraph, one black key + one light key, illustration slot on the right (`.dr-grid.r`). Below it, up to three small numbered windows (`№ 01…`) for the main choices. | Same window full width; illustration below the text or smaller; choices stacked. | A1 |
| **Compare many** (job list, company list, saved jobs, candidates) | A "Szukaj" window with a search row and black filter tabs with counts; under it a side filter window + list window (`.dr-grid.l`). Rows: initial · kicker · title link · metadata, with stamp + salary/score on the right. Count and view in `.dr-foot`. | One window; search, tabs and a `⚙ Filtry` tab opening a dialog; rows wrap with stamp/salary below; dock. | A2, A6, A8 |
| **Evaluate one** (offer, company, candidate profile) | Main window (heading `.dr-hero2`, facts, section tabs, reading panel) + side "Warunki" / facts window with the primary key (`.dr-grid.r`). Header slot "wróć do … ✕". | Main window first, conditions window second; primary key also reachable at the end of the content. | A3 |
| **Write / apply / edit** (application, profile, project descriptions, new job offer) | Narrow context window (what you are applying to / editing) + wide form window (`.dr-grid.l`). Numbered questions (`Pytanie 1 z 4`), typewriter fields, choice chips, preview "Tak zobaczy to rekruter", explicit consent checkbox, bottom-right "ZAPISZ SZKIC" + black final key; draft status in `.dr-foot`. | Context collapses to a short summary above the form; one column. | A4 |
| **Decide** (employer stage change) | Side window with the process timeline and summary + main window: candidate text read-only (`.dr-field.ro`), typewriter note, keys for the allowed next stages only (destructive one `.dr-danger` on the left). Breadcrumb above. | Main window first, history below; keys full width at the end. | A7 |
| **Account / my things** (my applications, settings, organization) | One window with search and list or settings panels; current section in the menubar. Rich empty state with a next-step key. | One window + dock. | A5 |

## The eight references

| ID | Screen | Route / feature | What to reuse |
| --- | --- | --- | --- |
| A1 | Strona główna | `/#/` PUB-01 | Hero window, `ghost` person button, numbered choice windows |
| A2 | Lista ofert | `/#/oferty` PUB-02 | Search window, filter tabs + counts, filter window with checkboxes, list rows with stamp and salary |
| A3 | Oferta | `/#/oferty/:slug` PUB-06 | Main + conditions windows, section tabs, publication stamp, block primary key |
| A4 | Aplikowanie | `/#/aplikuj/:slug` CAN-09 | Context window + form window, numbered questions, chips, preview, consent, draft footer |
| A5 | Moje aplikacje | `/#/app/aplikacje` CAN-14 | Candidate menubar (Oferty, Zapisane, Aplikacje, Profil), empty state |
| A6 | Kandydaci | `/#/app/kandydaci` EMP-07 | Employer menubar (Przegląd, Moje oferty, Kandydaci, Organizacja), row with badge, score and stamp |
| A7 | Kandydat | `/#/app/kandydaci/:id` EMP-08/09 | Timeline, read-only vs typewriter note, stage keys from `nextStages` |
| A8 | Telefon | `/#/oferty` at 390 px | Single window, wrapping tabs, wrapped rows, dock |

## Navigation sets

| Area | Menubar keys (desktop) | Person menu (▾) | Dock (phone) |
| --- | --- | --- | --- |
| Gość | Oferty · Metodologia · Dla firm | "Wybierz osobę" (`ghost`) | Oferty · Metodologia · Dla firm · Osoba |
| Kandydat | Oferty · Zapisane · Aplikacje · Profil | Przegląd, Ustawienia, Zmień osobę | Oferty · Zapisane · Aplikacje · Profil |
| Pracodawca | Przegląd · Moje oferty · Kandydaci · Organizacja | Ustawienia, Wszystkie oferty, Zmień osobę | Oferty · Kandydaci · Firma · Profil (≤5) |

Use the routes that exist in the app; verify against `src/` before naming a destination.

## Screens not yet drawn: starting points

| Screen | Recipe | Hints |
| --- | --- | --- |
| Profil kandydata `/#/app/profil` | Write / edit | Window per section: CV, saved project descriptions as list rows with stamp + "Podgląd"/"Usuń" keys (delete confirms in a dialog window) |
| Zapisane `/#/app/zapisane` | Compare | A2 rows with a "☆ Usuń z zapisanych" small key; empty state |
| Nowa oferta `/#/app/oferty/nowa` | Write | Form window + live preview window of the list row |
| Firma `/#/firmy/:slug` | Evaluate | Identity + facts window, then reused A2 rows for the company's jobs |
| Metodologia `/#/metodologia` | Orient (long read) | One reading window, max ~70ch, mono kickers per section, no extra keys |
| Wybór osoby `/#/auth/sign-in` | Orient | Window with person cards as keys (avatar initial, name, role); state "to symulacja, nie logowanie" in `.dr-foot` |
| Dialog (confirm, filters on phone) | — | A `.dr-win` centred over a dimmed desk (`rgba(26,24,20,.35)`), tab = question, keys bottom-right, focus trapped, Esc closes |

## Review gates per screen

1. The desk → window → panel structure is intact; at most two windows side by side.
2. Every clickable element is a key or a link in text; current place shown with mustard or `aria-current`.
3. No rotation anywhere; dates are horizontal stamps.
4. Exactly one black key per window.
5. Human text is in typewriter type; AI text is dimmed and tagged, on the panel only.
6. Real copy and data; long Polish titles wrap.
7. 1280–1440 and 360–390 renders with no overflow, no clipped tab titles or menubar items.
8. Keyboard order and dashed focus checked; states use ARIA, not colour alone.
