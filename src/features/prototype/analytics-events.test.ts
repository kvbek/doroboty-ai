import { describe, expect, it } from "vitest";
import { initialState, transition, type Action } from "./model";
import { analyticsEventFor } from "./analytics-events";

const secret = "Tajny tekst wpisany przez testera 12345";

describe("analytics events", () => {
  it("never contains text typed by users", () => {
    let state = transition(initialState(), { type: "select_person", id: "candidate-anna" });
    const job = state.jobs.find((x) => x.publicationStatus === "published")!;
    const actions: Action[] = [
      { type: "profile", value: { name: secret, headline: secret, bio: secret, location: secret } },
      { type: "toggle_saved", jobId: job.id },
      {
        type: "draft",
        jobId: job.id,
        notes: secret,
        generated: secret,
        answer: secret,
        projectDescription: { context: secret, ownWork: secret, ownership: secret },
      },
      {
        type: "submit",
        jobId: job.id,
        notes: secret,
        generated: secret,
        projectDescription: { context: secret, ownWork: secret },
        consent: true,
      },
    ];
    for (const action of actions) {
      const event = analyticsEventFor(action, state);
      expect(event).not.toBeNull();
      expect(JSON.stringify(event)).not.toContain("Tajny");
      state = transition(state, action);
    }
    const employer = transition(state, { type: "select_person", id: "employer-brightlabs" });
    const companyId = employer.people.find((x) => x.id === "employer-brightlabs")!.companyId;
    const application = employer.applications.find((x) => x.companyId === companyId)!;
    const event = analyticsEventFor(
      { type: "stage", applicationId: application.id, stage: "reviewed", note: secret },
      employer,
    );
    expect(event).toMatchObject({
      name: "application_stage_changed",
      properties: { from_stage: "submitted", to_stage: "reviewed", has_note: true },
    });
    expect(JSON.stringify(event)).not.toContain("Tajny");
    const company = analyticsEventFor(
      { type: "company", name: secret, description: secret },
      employer,
    );
    expect(JSON.stringify(company)).not.toContain("Tajny");
  });

  it("describes a submission with counts, not answers", () => {
    const state = transition(initialState(), { type: "select_person", id: "candidate-anna" });
    const job = state.jobs.find((x) => x.publicationStatus === "published")!;
    const event = analyticsEventFor(
      {
        type: "submit",
        jobId: job.id,
        notes: "",
        generated: "",
        projectDescription: { context: secret },
        consent: true,
      },
      state,
    );
    expect(event).toEqual({
      name: "application_submitted",
      properties: {
        job_id: job.id,
        category: job.category,
        seniority: job.seniority,
        answered_fields: 1,
        project_description_complete: false,
      },
    });
  });
});
