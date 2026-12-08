# K1 visual system

All values are implemented in [../assets/k1.css](../assets/k1.css). Status: **proposal**, except where [provenance.md](provenance.md) records a user decision.

## Tokens

| Token | Value | Role | Source |
| --- | --- | --- | --- |
| `--k1-desk` | `#DED2BA` | Page / desk, optional 4 px dot texture `#CBBD9F` | Beige Mac case, Infinite Mac, measured rgb(222,210,186) |
| `--k1-window` | `#F7F1E4` | Window, menubar, dock, read-only field | Poolsuite window cream, shifted from pink to yellow |
| `--k1-panel` | `#FFFDF8` | Content panel, input, light key | Warmed white |
| `--k1-tab-off` | `#E9E2D3` | Inactive filter tab | Proposal |
| `--k1-hover` | `#EFE6D2` | Hover on light controls | Proposal |
| `--k1-select` | `#F6E7A8` | Mustard: current place, selected choice, selected row | Poolsuite events window, darkened |
| `--k1-rule` | `#D8CFBD` | Row dividers inside panels | Proposal |
| `--k1-ink` | `#1A1814` | Text, control contours | iA Writer ink |
| `--k1-line` | `#000` | Window contour (always pure black) | Poolsuite |
| `--k1-muted` | `#5F5848` | Secondary text, metadata | Proposal |
| `--k1-ai` | `#7A7262` | AI-proposed text, **panel only** | iA authorship mechanism |
| `--k1-key` / `--k1-key-ink` | `#2A2620` / `#FFFDF8` | Primary key | Typewriter black keys |
| `--k1-stamp` | `#A8321F` | Date stamp ink, nothing else | Freewrite red keys + office date stamp |
| `--k1-error` | `#9E3523` | Error text, destructive key | Proposal |
| `--k1-success` | `#2E6537` | Success text | Proposal |
| `--k1-ms-high/mid/low/poor` | `#D3E6C8` / `#F3DE8A` / `#F2C49B` / `#EDB3A6` | Match Score ≥80 / 60–79 / 40–59 / <40 | App bands, tinted for beige |

### Computed contrast (WCAG 2.x)

| Pair | Ratio |
| --- | --- |
| Ink on desk / window / panel | 11.85 / 15.75 / 17.44 |
| Muted on desk / window / panel | 4.72 / 6.27 / 6.94 |
| AI on panel | 4.68 |
| AI on window | 4.23, **fails: never use** |
| Key ink on primary key | 14.79 |
| Stamp on panel / window / select | 6.58 / 5.94 / 5.39 |
| Ink on select | 14.28 |
| Error on panel | 6.92 |
| Success on panel | 6.81 |

Any new pair must be computed before use. Body text needs at least 4.5:1.

## Type roles

| Role | Class | Spec |
| --- | --- | --- |
| Entry headline | `.dr-hero` | sans 700, 28/1.12 |
| Object title (offer, person) | `.dr-hero2` | sans 700, 21/1.2 |
| Row / card title | `.dr-h`, `.dr-h.s` | sans 700, 17 or 15 |
| Body | inherited | sans 14/1.45 |
| Metadata | `.dr-m` | sans 13, muted |
| Folder tab title | `.dr-tab` | mono 600, 13 |
| Kicker, category | `.dr-kick`, `.dr-cat` | mono 11, uppercase, +0.06–0.08 em, muted |
| Question number, field group | `.dr-qn`, `.dr-flab` | mono 700, 11, uppercase |
| Keys | `.dr-btn` | mono 700, 13 (11 small), uppercase, +0.06 em, 1–3 words |
| Menubar items | `.dr-mi` | mono 600, 12 |
| Salary | `.dr-sal` | mono 700, 14 (20 `.big`), nowrap |
| Date stamp | `.dr-stamp` | mono 700, 11, uppercase |
| Writing field | `.dr-field` | mono 15/1.75 (16 on touch) |

Fonts are system stand-ins (`ui-sans-serif`, `ui-monospace`). Choosing local font files is an **open decision**; swap `--k1-sans` / `--k1-mono` when it is made. Do not load remote fonts. Bitmap fonts are not allowed for content (Polish diacritics are untested).

## Geometry

| Element | Value |
| --- | --- |
| Window | Radius 6 px; top-left corner 0 where the tab attaches; 1 px black contour; shadow `0 50px 80px -50px rgba(0,0,0,.3), 0 2px 0 rgba(0,0,0,.08)`; `margin-top: 40px` (25 px tab + 15 px air) |
| Folder tab | 25 px tall, radius 8 8 0 0, sits at `top:-25px`, joins the window without a line |
| Panel | Radius 4, margin 6 inside the window |
| Keys | Radius 8, bottom border 4 px (3 small); pressed: 1 px and `translateY(3px)` |
| Menubar items and chips | Radius 5, bottom border 2 px |
| Filter tabs | Radius 2, flat |
| Fields | Radius 2 |
| Person button and badges | Pill |
| Gutter | 14 px on the desk |

## Components (class → use)

- **Menubar `.dr-menubar`**
  - Logo `.dr-logo` and the name on the left.
  - `ul.dr-mb-m` of `a.dr-mi` keys with an icon `<i aria-hidden>` and a label; the current item has `aria-current="page"`.
  - On the right, `.dr-person` (button or link) with avatar initial `.dr-av` and ▾. Use `.ghost` (mustard) when no person is chosen yet ("Wybierz osobę").
  - The menubar wraps, never clips. No date or clock.
- **Window `.dr-win`**
  - `.dr-tab` is the title. It can be a heading element; `№` goes in `.dr-tabno`, optionally with a number ("№ 01").
  - `.dr-hd` is the right-side slot for one real window action: `.dr-close` "zamknij ✕" / "wróć do ofert ✕" returning to the parent route, or "wyczyść". Leave it empty rather than adding a fake close.
  - `.dr-panel` holds the content; `.nopad` is for lists.
  - `.dr-foot` is a mono status line: counts, "szkic zapisany…", current stage.
- **Keys `.dr-btn`**
  - Variants: `.dr-primary` (one per window), `.dr-danger`, `.sm`, `.block`.
  - States: `:disabled` / `aria-disabled`.
  - `.dr-row` / `.dr-row.end` group them. Final actions sit bottom-right in the order secondary, then primary.
- **Filter or view tabs `.dr-tabs > button`**
  - `aria-pressed` for filters, `role=tab` + `aria-selected` for sections.
  - Counts go in `.dr-cnt`. The current tab is filled black.
- **List `.dr-list > .dr-li`**
  - `.dr-lead` holds the company initial `.dr-co`, the kicker `.dr-cat` "Firma / Kategoria", a title link and `.dr-m` metadata.
  - `.rt` on the right holds the stamp and salary, or the score.
  - `.sel` / `aria-current="true"` marks the selected row (mustard).
  - Under 420 px container width, `.rt` drops below the content.
- **Date `.dr-stamp`:** red outlined, horizontal.
- **Status `.dr-badge`:** a pill with a symbol (● Aplikacja wysłana, ✎ Szkic, ✓ Zaproszony).
- **Match Score `.dr-ms.ms-*`:** fill, black contour, symbol (● ◐ ◔ ○) and "Match 72%". Color is never the only signal.
- **Fields**
  - `textarea.dr-field` / `.dr-field.ro`, with `aria-invalid` + `.dr-err` for errors.
  - `.dr-inp` is a single-line input; `.dr-search` is a search row.
  - `.dr-check` is a real checkbox; `fieldset.dr-chips` + `button.dr-chip[aria-pressed]` is a single choice from a short set.
- **AI:** `.dr-suggest` holds `.dr-ai` text + `.dr-aitag` "AI · sugestia" + keys "Przepisz po swojemu" / "✓ Zatwierdź". Once accepted, the text moves into the human field at full contrast.
- **Smaller patterns**
  - `.dr-file` attached file row
  - `.dr-preview` "Tak zobaczy to rekruter"
  - `.dr-dl` facts list
  - `.dr-tl` process timeline (`.next` = undecided step)
  - `.dr-empty` empty state (illustration, sentence, next-step key)
  - `.dr-ill` illustration slot
  - `.dr-crumb` breadcrumb
- **Dock `nav.dr-dock > a`:** 44 px minimum targets, icon above the label, `aria-current="page"`.
- **Layouts**
  - `.dr-grid` (1:1), `.l` (side + main), `.r` (main + side), `.three`.
  - All collapse to one column under 560 px of desk width (container queries; `.dr-desk` is the container).

## States every interactive element needs

| State | How it looks |
| --- | --- |
| Default | Contour plus bottom edge |
| Hover | `--k1-hover` |
| Focus | `outline: 2px dashed ink; offset 2px` |
| Pressed | Bottom edge collapses and the element moves down |
| Current / selected | Mustard + 1 px outer ring (keys, chips, dock, rows) or black fill (filter tabs) |
| Disabled | Cream face, muted text and contour, flat bottom |
| Error | Red contour + ring + `.dr-err` message linked with `aria-describedby` |

## Illustration

- One illustration of people per entry point or empty state, never inside repeated rows.
- Style: black organic contour on beige and cream fills, flat, no gradients.
- The existing local people illustration from the app can be redrawn in this palette.
- The final illustration style is an **open decision**.
- Use only local assets: no Poolsuite, iA, Apple or other third-party art.
