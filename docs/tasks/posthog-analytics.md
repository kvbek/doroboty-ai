# PostHog product analytics

## Intent

User request (2026-12-09): "Połącz repozytorium z PostHog". PostHog is the product-analytics tool for the Vercel release seen by AIPH3 reviewers and up to 50 testers.

Owner decisions (2026-12-09): EU Cloud; cookieless (no consent banner); session replay with masking; send app errors to PostHog.

## Design

- `posthog-js` only, the `module.full.no-external` bundle: replay and exception extensions are bundled, nothing is loaded from PostHog's CDN. Dynamically imported, so builds without the token contain no PostHog code (participant packages, local dev, e2e stay request-free).
- `src/lib/analytics.ts`: guarded init from `VITE_POSTHOG_PROJECT_TOKEN` / `VITE_POSTHOG_HOST` (default EU); dev warning when missing; `track`, `setContext`, `captureError` queue calls until init. Config: `cookieless_mode: "always"`, `mask_all_text`, `advanced_disable_feature_flags` (the flags request sent the initial URL with its query string unfiltered), surveys/tours/conversations/experiments off, `before_send` strips query strings from URL properties.
- `src/features/prototype/analytics-events.ts`: one pure mapping from successful `Action`s to events; called in `store.tsx` after a successful transition. Import, export and reset tracked at their call sites. `AppErrorBoundary.componentDidCatch` sends the exception.
- Privacy page states what is sent when analytics is on, and that nothing is sent otherwise.

## Decision change found during implementation

posthog-js throws `[SessionRecording] cannot be used with cookieless_mode="always"`: cookieless and replay are mutually exclusive. Kept cookieless (the owner's privacy choice that avoids a banner); replay masking stays configured but does not record. Enabling replay would need `cookieless_mode: "on_reject"` plus a consent banner.

## Acceptance criteria

- No token: build contains no PostHog chunk; e2e "no external requests" tests still pass.
- With a token: events and `$exception` reach `*.posthog.com` only; no cookies or PostHog storage; no typed text or query strings in any payload.
- Unit tests prove events exclude typed text and the privacy config stays as agreed.
- `./scripts/verify` passes; FEATURES.md SYS-03, SECURITY, architecture, release docs updated.

## Result

Verified with a local build using a dummy token and a Playwright script that intercepted every PostHog request (nothing reached PostHog): requests were `/array/<token>/config` and `/e/` only; events `$pageview`, `$set`, `$autocapture`, `persona_selected`, `job_saved`, `profile_saved`, `$exception`; a marker typed into the profile name and into the URL query was absent from all payloads; no cookies; storage held only the scenario key. Real ingestion is not verified until the token is set in Vercel and cookieless mode is enabled in the PostHog project.
