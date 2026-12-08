import type { Action, State } from "./model";
import { projectDescriptionSchema } from "./project-description";

export type AnalyticsEvent = {
  name: string;
  properties: Record<string, string | number | boolean | null>;
};

/**
 * Maps a successful scenario action to a product analytics event.
 * Only identifiers, categories and counts: never names, answers, notes or other typed text.
 */
export function analyticsEventFor(action: Action, before: State): AnalyticsEvent | null {
  const job = (id: string) => before.jobs.find((x) => x.id === id);
  const jobProps = (id: string) => {
    const found = job(id);
    return {
      job_id: id,
      category: found?.category ?? null,
      seniority: found?.seniority ?? null,
    };
  };
  const application = (id: string) => before.applications.find((x) => x.id === id);
  const personId = before.activePersonId;
  switch (action.type) {
    case "select_person": {
      if (action.id === null) return { name: "persona_cleared", properties: {} };
      const person = before.people.find((x) => x.id === action.id);
      return {
        name: "persona_selected",
        properties: { persona_id: action.id, role: person?.role ?? null },
      };
    }
    case "profile":
      return { name: "profile_saved", properties: {} };
    case "toggle_saved": {
      const saved = before.saved.some(
        (x) => x.candidateId === personId && x.jobId === action.jobId,
      );
      return { name: saved ? "job_unsaved" : "job_saved", properties: jobProps(action.jobId) };
    }
    case "draft":
      return { name: "application_draft_saved", properties: jobProps(action.jobId) };
    case "submit": {
      const answered = Object.values(action.projectDescription ?? {}).filter((value) =>
        Array.isArray(value) ? value.length > 0 : typeof value === "string" && value.trim() !== "",
      ).length;
      return {
        name: "application_submitted",
        properties: {
          ...jobProps(action.jobId),
          answered_fields: answered,
          project_description_complete: projectDescriptionSchema.safeParse(
            action.projectDescription,
          ).success,
        },
      };
    }
    case "save_description":
      return {
        name: "project_description_saved",
        properties: { replaced: Boolean(action.replaceId) },
      };
    case "delete_description":
      return { name: "project_description_deleted", properties: {} };
    case "stage":
      return {
        name: "application_stage_changed",
        properties: {
          from_stage: application(action.applicationId)?.stage ?? null,
          to_stage: action.stage,
          has_note: action.note.trim() !== "",
        },
      };
    case "withdraw":
      return {
        name: "application_withdrawn",
        properties: { from_stage: application(action.applicationId)?.stage ?? null },
      };
    case "publish":
      return {
        name: "job_published",
        properties: {
          job_id: action.job.id,
          category: action.job.category,
          is_new: !job(action.job.id),
        },
      };
    case "company":
      return { name: "company_profile_saved", properties: {} };
  }
}
