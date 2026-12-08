# Production-readiness fixes before first publication

## Intent

User request (2026-12-08): apply the local repair package from the production-readiness audit (`docs/production-readiness.html`, preparation stage). No deployment, no new services.

1. **Prototype notice** (custom item `prototype-notice`, also supports `data-lifecycle`). Someone who receives the link sees a realistic job portal and nowhere learns that it is a prototype with fictional offers. Add a notice visible on every route: prototype for exercises, companies/offers/people are fictional, do not enter real data, link to the privacy page.
2. **Cross-tab overwrite** (`concurrent-writes`). Each tab keeps its own in-memory state and writes the whole state on every change, so the last tab to write silently discards the other tab's changes (reproduced: saved offer in tab A disappeared after tab B saved another offer). Listen for `storage` events on the scenario key and adopt the other tab's valid state before the next local change.
3. **Unexpected error screen** (`observability-preparation`). A render error currently leaves a blank page. Add a top-level error boundary with a K1 window: what happened, reload key, download of the raw local save, link to the home page. No remote error reporting (would be a new service; separate decision).
4. **Development tool advisories** (`dependencies`). `npm audit` reports 11 advisories in dev-only tools (eslint, shadcn, typescript-eslint). Apply `npm audit fix` without `--force`; runtime dependencies already have none.

## Design

- Notice: new shell strip `.k1-proto-strip` between the menubar and `main`, cream window surface, dashed bottom rule, mono 12 px ink text, wraps on narrow screens. Running-text link to `/#/polityka-prywatnosci`. Not mustard (current place), not red (dates/errors), no key (it is information, not an action). **New K1 pattern proposal**: "prototype strip".
- Cross-tab: `store.tsx` subscribes to `window` `storage` events for `STORAGE_KEY` from `localStorage`. A valid new value replaces the in-memory scenario, but this tab keeps its own selected person (when that person still exists), so a candidate tab and an employer tab can be open side by side. Invalid or removed values are ignored; a blocked (unreadable) save is unblocked when another tab writes a valid one. Unsaved form text in the current page is not reset, because the route content is not remounted unless the person changes.
- Error screen: `AppErrorBoundary` wraps the provider and router. Fallback is a `Window` "Błąd" in the K1 desk with one black key "Odśwież stronę", outline key "Pobierz zapisane dane" (raw `localStorage` text, only when present) and a home link. No error text is logged or shown, since it may contain user text.

## Acceptance criteria

- Notice visible at `/#/`, `/#/oferty`, an offer and a workspace route; no horizontal overflow at 320/390/1280 px; axe passes.
- Two tabs: changes from both tabs survive; a candidate tab and an employer tab keep their own persons.
- A forced render error shows the fallback; the saved scenario can be downloaded unchanged; reload restores the app.
- `npm audit` shows no advisories or explains what remains; `./scripts/verify` passes.
- FEATURES.md updated (shell notice, SYS-09/SYS-10 cross-tab behavior, error screen).

## Result (2026-12-08)

- Implemented: `PrototypeStrip` in `shell.tsx` with `.k1-proto-strip` in `k1.css` (new K1 pattern proposal "prototype strip": dashed cream strip, mono ink text, no key or selection colour); `storage` event adoption in `store.tsx`; `AppErrorBoundary` in `error-boundary.tsx`; `npm audit fix` changed only development packages in `package-lock.json` (typescript-eslint 8.75.0, shadcn 4.24.1 and transitive tools; no runtime package changed). `npm audit` reports 0.
- Review pass found that adopting another tab's save would drop changes that exist only in memory when this tab cannot save. Fixed with an `unsaved` guard that keeps the tab's state and shows an export notice; covered by a test.
- New browser tests: prototype strip on public routes at 1280/390/320 px plus axe on the privacy page; two tabs (candidate + employer) keep both changes and their own persons (this test fails with the listener disabled); unsaved-tab guard; forced render error shows the recovery screen, the download equals the stored save and reload restores the app.
- `./scripts/verify`: exit 0, 58 unit tests and 46 browser tests passed.
- Rendered the home page at 1280 and 375 px and the error screen at 1280 px against the running dev server: strip wraps without overflow, no rotated elements, keys follow K1. Not checked: screen reader, Safari/Firefox.
- Still open (human decisions): hosting and audience, incident owner, how testers report problems, remote error collection.

## Vercel release preparation (2026-12-09)

User decision: publish on Vercel. Added `vercel.json` (npm ci, `npm run build` with `node -v`, `dist/`, `X-Robots-Tag: noindex, nofollow`, no rewrites because routes are hash-based) and `docs/release.md` (release, smoke check, Hobby rollback, outage steps), based on Vercel documentation read on 2026-12-09. Nothing deployed. FEATURES.md reviewed: no product behavior changed, so it needs no update; the hosting header is configuration only. Open: Node version chosen by Vercel from `engines` (may be 26.x), audience of the public `*.vercel.app` link, incident owner, how testers report problems.
