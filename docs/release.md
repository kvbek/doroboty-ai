# Releasing the prototype on Vercel

The prototype is a static site. Vercel builds it from the GitHub fork (`kvbek/doroboty-ai`, branch `main`) and serves `dist/`. There is no server, database or secret. Two build-time environment variables enable PostHog product analytics (below). Every visitor's data stays in their own browser.

Provider facts below come from Vercel's documentation, read on 2026-12-09 (Vite, project configuration, Node.js versions, Instant Rollback, Deployment Protection, Git, Hobby plan, runtime logs). Recheck them if Vercel's interface differs.

## Configuration

[vercel.json](../vercel.json) fixes the build, so it does not depend on Vercel's framework detection:

- install `npm ci` (exact versions from `package-lock.json`), build `npm run build` (type check + Vite), output `dist/`;
- the build log prints `node -v`. Vercel takes the Node version from `package.json` `engines` (`>=24 <27`), which overrides the dashboard setting, so it may build with Node 26 while local checks use Node 24 (`.nvmrc`). Both are inside the supported range; confirm the printed version in the first build log;
- `X-Robots-Tag: noindex, nofollow` on every response, in addition to the meta tag in `index.html`;
- no rewrites: hash routes (`/#/...`) never reach the server.

## Product analytics (PostHog)

Set in Vercel → project → Settings → Environment Variables, for Production (and Preview if wanted), then redeploy:

- `VITE_POSTHOG_PROJECT_TOKEN`: the project token (`phc_…`) from PostHog → Project settings. It is a public write key, not a secret, but keep it out of Git.
- `VITE_POSTHOG_HOST`: `https://eu.i.posthog.com` (the project is on EU Cloud; this is also the default).

In PostHog → Project settings, turn on cookieless mode (search the settings for "cookieless"); without it PostHog discards every event from this app. Exception autocapture is enabled in code. Session replay does not record in cookieless mode.

Without the token, the build contains no PostHog code and the privacy page says no analytics is sent. Local copies (`.env.local`, see [.env.example](../.env.example)) are only for checking analytics deliberately; `npm run dev` without them shows one console warning.

## Who can open it

On the free Hobby plan the production address (`*.vercel.app`) is public: anyone with the link can open it. Password Protection is a paid feature; the free Vercel Authentication option admits only Vercel users with access to the project. This is acceptable because all data is fictional and the strip on every page says so. Share the link only with testers.

## Release a version

1. Run `./scripts/verify` locally; it must pass.
2. Commit and push to `main` of the fork. Never push to `origin` (the course repository).
3. Vercel builds the pushed commit and makes it the production deployment.
4. In Vercel → project → Deployments, confirm that the production deployment shows the pushed commit and is "Ready".
5. Run the smoke check below.

First time only: in the Vercel dashboard click "New Project", choose the `doroboty-ai` repository and click "Deploy". `vercel.json` supplies the build settings; add the two PostHog variables above.

## Smoke check after each release

Use a private browser window (fresh local data), on the production address:

1. The home page loads over `https://` and shows the strip "Prototyp do ćwiczeń".
2. "Oferty" lists 6 offers; open "AI Product Manager".
3. Choose Anna Kowalska, answer the project questions on one offer, approve and send it, and see the application in "Aplikacje".
4. Choose Karolina Wiśniewska and see Anna's application under "Kandydaci".
5. Reload the page: the application is still there.
6. Settings → "Eksportuj dane" downloads a file.
7. Within a few minutes PostHog → Activity shows `$pageview` and `persona_selected` events from your check.

If any step fails, roll back (below) and tell the testers. The person who releases runs the check.

## Roll back

On the Hobby plan Vercel can return only to the immediately previous production deployment:

1. Vercel → project overview → Production Deployment tile → "Instant Rollback".
2. Select the previous deployment → "Continue" → "Confirm Rollback".
3. After a rollback Vercel stops promoting new pushes automatically. When the fix is pushed, promote it: the "Manage" button on the production tile → select the new deployment → "Confirm".

Data: testers' scenarios live in their browsers and are not rolled back. An older version that does not know fields added by a newer one drops them on its next save, so ask testers to export their data ("Ustawienia" → "Eksportuj dane") before a rollback across data changes.

## When the site does not work

1. Open the production address in a private window. If it does not load, check the latest deployment's status and build log in Vercel → Deployments.
2. If the newest release broke it, roll back as above.
3. If only one tester is affected, ask them for what they did and the file from "Pobierz zapisane dane" on the error screen or "Eksportuj dane" in settings. Reproduce locally with `npm run dev` and import the file.
4. Tell testers what happened and whether to export or reset their data.

Vercel keeps runtime logs for 1 hour on Hobby and does not log every static request; unexpected render errors and unhandled exceptions go to PostHog Error Tracking. Problems are also found through the smoke check and tester reports.
