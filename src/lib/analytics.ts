/**
 * Optional PostHog product analytics.
 *
 * Enabled only when VITE_POSTHOG_PROJECT_TOKEN is set at build time (the Vercel deployment).
 * Without it, nothing is loaded or sent: local development, tests and participant packages
 * stay free of external requests. The "full, no-external" bundle includes session replay and
 * exception capture, so PostHog never loads scripts from its CDN; only events leave the browser.
 *
 * Privacy contract (see docs/SECURITY.md): cookieless mode, no identify(), autocapture without
 * element text, session replay with all text and inputs masked, and URLs stripped of query
 * strings before sending. Never pass text typed by a user as an event property.
 */
import type { PostHog, PostHogConfig } from "posthog-js/dist/module.full.no-external";

type Properties = Record<string, string | number | boolean | null>;
type Call = (client: PostHog) => void;

const TOKEN_VAR = "VITE_POSTHOG_PROJECT_TOKEN";
let client: PostHog | null = null;

/** True in builds that send analytics (a token was configured at build time). */
export const analyticsEnabled = Boolean(import.meta.env.VITE_POSTHOG_PROJECT_TOKEN);
let pending: Call[] | null = null;

/** Removes the query string, including one inside a hash route (`/#/oferty?q=...`). */
export function stripQuery(url: string) {
  const hash = url.indexOf("#");
  const base = hash < 0 ? url : url.slice(0, hash);
  const fragment = hash < 0 ? "" : url.slice(hash);
  const clean = (part: string) => part.split("?")[0];
  return clean(base) + clean(fragment);
}

const URL_PROPERTIES = ["$current_url", "$referrer", "$initial_referrer", "$pathname"] as const;

export const analyticsConfig: Partial<PostHogConfig> = {
  defaults: "2026-05-30",
  cookieless_mode: "always",
  person_profiles: "identified_only",
  disable_external_dependency_loading: true,
  mask_all_text: true,
  capture_exceptions: true,
  // No feature flags are used; the flags request would send the initial URL unfiltered.
  advanced_disable_feature_flags: true,
  // The SDK refuses to record sessions in cookieless_mode "always", so replay stays off for now;
  // the masking below applies if the cookie mode ever changes.
  session_recording: { maskAllInputs: true, maskTextSelector: "*" },
  disable_surveys: true,
  disable_product_tours: true,
  disable_conversations: true,
  disable_web_experiments: true,
  before_send: (event) => {
    if (!event) return event;
    for (const key of URL_PROPERTIES) {
      const value = event.properties?.[key];
      if (typeof value === "string") event.properties[key] = stripQuery(value);
    }
    const set = event.$set_once as Record<string, unknown> | undefined;
    for (const key of ["$initial_current_url", "$initial_referrer"]) {
      if (set && typeof set[key] === "string") set[key] = stripQuery(set[key] as string);
    }
    return event;
  },
};

function run(call: Call) {
  if (client) call(client);
  else if (pending && pending.length < 100) pending.push(call);
}

export function initAnalytics() {
  const token = import.meta.env.VITE_POSTHOG_PROJECT_TOKEN as string | undefined;
  if (!token) {
    // Loud in development, silent no-op in production builds and tests.
    if (import.meta.env.DEV)
      console.warn(
        `${TOKEN_VAR} variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once ${TOKEN_VAR} is configured`,
      );
    return;
  }
  pending = [];
  void import("posthog-js/dist/module.full.no-external").then(({ posthog }) => {
    posthog.init(token, {
      ...analyticsConfig,
      api_host:
        (import.meta.env.VITE_POSTHOG_HOST as string | undefined) || "https://eu.i.posthog.com",
    });
    client = posthog;
    for (const call of pending ?? []) call(client);
    pending = null;
  });
}

export function track(event: string, properties: Properties = {}) {
  run((posthog) => posthog.capture(event, properties));
}

/** Properties attached to every later event of this browser tab (e.g. the simulated role). */
export function setContext(properties: Properties) {
  run((posthog) => posthog.register(properties));
}

export function captureError(error: unknown, properties: Properties = {}) {
  run((posthog) => posthog.captureException(error, properties));
}
