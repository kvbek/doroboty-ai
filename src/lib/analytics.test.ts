import { describe, expect, it } from "vitest";
import { analyticsConfig, stripQuery } from "./analytics";

describe("analytics privacy", () => {
  it("strips query strings, including inside hash routes", () => {
    expect(stripQuery("https://app.example/#/oferty?q=moje%20dane&page=2")).toBe(
      "https://app.example/#/oferty",
    );
    expect(stripQuery("https://app.example/?utm=x#/app/kandydaci/abc")).toBe(
      "https://app.example/#/app/kandydaci/abc",
    );
    expect(stripQuery("https://app.example/")).toBe("https://app.example/");
  });

  it("cleans URLs in events before sending", () => {
    const send = analyticsConfig.before_send as (event: unknown) => {
      properties: Record<string, string>;
      $set_once: Record<string, string>;
    };
    const event = send({
      event: "$pageview",
      properties: { $current_url: "https://a/#/oferty?q=Jan", $referrer: "https://b/?x=1" },
      $set_once: { $initial_current_url: "https://a/#/oferty?q=Jan" },
    });
    expect(event.properties.$current_url).toBe("https://a/#/oferty");
    expect(event.properties.$referrer).toBe("https://b/");
    expect(event.$set_once.$initial_current_url).toBe("https://a/#/oferty");
  });

  it("keeps the agreed privacy settings", () => {
    expect(analyticsConfig).toMatchObject({
      cookieless_mode: "always",
      disable_external_dependency_loading: true,
      mask_all_text: true,
      capture_exceptions: true,
      advanced_disable_feature_flags: true,
      session_recording: { maskAllInputs: true, maskTextSelector: "*" },
    });
  });
});
