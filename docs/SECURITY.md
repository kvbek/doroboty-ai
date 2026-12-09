# Prototype data boundary

This static frontend has no trusted server or real authentication. Role-specific UI and local transition checks organize the scenario; anyone using the browser can inspect all stored data. Use synthetic data only.

No API keys, credentials, real CVs or private material belong in frontend source, JSON, localStorage or exports. Exports include private-in-the-UI source/recruiter notes.

Product analytics (PostHog EU) is on only in builds with `VITE_POSTHOG_PROJECT_TOKEN` (the Vercel deployment); see [src/lib/analytics.ts](../src/lib/analytics.ts). The project token is a public write-only key, set in Vercel and never committed. Privacy contract: cookieless mode (no cookies or browser storage, no `identify`), no feature-flag request, autocapture without element text, query strings removed from URLs before sending, scenario events carry only IDs, categories, stages and counts (`src/features/prototype/analytics-events.ts`, tested to exclude typed text), and render errors are sent as exceptions. Session replay is configured with all text and inputs masked, but the SDK does not record in cookieless mode. Builds without the token load no PostHog code and make no external requests.

Render imported text through React text nodes, validate imports with shared Zod schemas, reject unsupported versions, duplicate IDs, broken references and oversized files. Never overwrite an unreadable save automatically.
