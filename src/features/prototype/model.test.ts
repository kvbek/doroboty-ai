import { describe, expect, it } from "vitest";
import { initialState, transition, stateSchema, type State } from "./model";
import { composeApplicationText, type ProjectDescription } from "./project-description";
const time = "2026-11-03T10:00:00.000Z";
const description: ProjectDescription = {
  context: "Sklep internetowy z częściami rowerowymi, klienci nie znajdowali produktów",
  confidentialClient: false,
  companySize: "21_200",
  duration: "3_6m",
  teamSize: "2_5",
  ownWork: "Napisanie kodu indeksowania i zestawu testów",
  role: "member",
  ownership: "Sposób indeksowania był moją decyzją, zakres ustalał lider",
  effectType: "quality",
  effectBefore: "18% wyszukiwań bez wyniku",
  effectAfter: "7%",
};
const answer = composeApplicationText(description);
function as(state: State, id: string) {
  return transition(state, { type: "select_person", id });
}
function submitted() {
  const s = as(initialState(), "candidate-anna");
  return transition(
    s,
    {
      type: "submit",
      jobId: s.jobs[0].id,
      notes: "Original notes",
      generated: "Generated copy",
      answer,
      projectDescription: description,
      consent: true,
    },
    time,
    "application-anna",
  );
}
describe("coherent browser scenario", () => {
  it("requires approval and prevents duplicate applications", () => {
    const s = as(initialState(), "candidate-anna");
    const input = {
      type: "submit" as const,
      jobId: s.jobs[0].id,
      notes: "",
      generated: "",
      answer,
      projectDescription: description,
      consent: false,
    };
    expect(() => transition(s, input, time)).toThrow("Zatwierdź");
    expect(() => transition(submitted(), { ...input, consent: true }, time)).toThrow("już wysłana");
    expect(s.applications).toHaveLength(1);
  });
  it("requires a complete Opis projektu whose text matches the composition", () => {
    const s = as(initialState(), "candidate-anna");
    const input = {
      type: "submit" as const,
      jobId: s.jobs[0].id,
      notes: "",
      generated: "",
      answer,
      projectDescription: description,
      consent: true,
    };
    expect(() =>
      transition(s, { ...input, projectDescription: { ...description, ownWork: "" } }, time),
    ).toThrow("Odpowiedz na wszystkie 4 pytania.");
    expect(() =>
      transition(
        s,
        {
          ...input,
          projectDescription: { ...description, effectBefore: undefined, effectAfter: undefined },
        },
        time,
      ),
    ).toThrow("Odpowiedz na wszystkie 4 pytania.");
    expect(() =>
      transition(s, { ...input, answer: "Inny tekst niż złożony z odpowiedzi." }, time),
    ).toThrow("daty edycji");
    const sent = transition(s, input, time, "application-new").applications.at(-1)!;
    expect(sent.projectDescription).toEqual(description);
    expect(sent.answer).toBe(answer);
  });
  it("keeps the edited timestamp consistent with the Tekst aplikacji", () => {
    const s = as(initialState(), "candidate-anna");
    const input = {
      type: "submit" as const,
      jobId: s.jobs[0].id,
      notes: "",
      generated: "",
      answer,
      projectDescription: description,
      consent: true,
    };
    const editedText = `${answer} Chętnie opowiem o testach A/B.`;
    expect(() => transition(s, { ...input, answer: editedText }, time)).toThrow("daty edycji");
    expect(() =>
      transition(
        s,
        { ...input, answer: editedText, textEditedAt: "2026-11-03T10:00:01.000Z" },
        time,
      ),
    ).toThrow("daty edycji");
    expect(() =>
      transition(s, { ...input, textEditedAt: "2026-11-03T09:59:00.000Z" }, time),
    ).toThrow("nie był edytowany");
    const unedited = transition(s, { ...input, answer: `  ${answer} ` }, time, "a1");
    expect(unedited.applications.at(-1)?.textEditedAt).toBeUndefined();
    const sent = transition(
      s,
      { ...input, answer: editedText, textEditedAt: "2026-11-03T09:59:00.000Z" },
      time,
      "a2",
    ).applications.at(-1)!;
    expect(sent.answer).toBe(editedText);
    expect(sent.textEditedAt).toBe("2026-11-03T09:59:00.000Z");
    const later = transition(
      as(
        transition(
          s,
          { ...input, answer: editedText, textEditedAt: "2026-11-03T09:59:00.000Z" },
          time,
          "a3",
        ),
        "candidate-anna",
      ),
      {
        type: "profile",
        value: { name: "Inna", headline: "Inny nagłówek", bio: "", location: "Gdańsk" },
      },
    );
    expect(later.applications.at(-1)?.textEditedAt).toBe("2026-11-03T09:59:00.000Z");
  });
  it("compares edit times as instants, not strings", () => {
    const s = as(initialState(), "candidate-anna");
    const sent = transition(
      s,
      {
        type: "submit",
        jobId: s.jobs[0].id,
        notes: "",
        generated: "",
        answer: `${answer} Dopisek.`,
        projectDescription: description,
        textEditedAt: "2026-11-03T10:00:00Z",
        consent: true,
      },
      "2026-11-03T10:00:00.500Z",
      "same-second",
    );
    expect(sent.applications.at(-1)?.textEditedAt).toBe("2026-11-03T10:00:00Z");
  });
  it("keeps applications sent before the four questions valid", () => {
    const legacy = initialState();
    expect(legacy.applications[0].projectDescription).toBeUndefined();
    expect(stateSchema.safeParse(JSON.parse(JSON.stringify(legacy))).success).toBe(true);
  });
  it("stores a partial Opis projektu in the Szkic aplikacji", () => {
    const s = transition(as(initialState(), "candidate-anna"), {
      type: "draft",
      jobId: initialState().jobs[1].id,
      notes: "",
      generated: "",
      answer: "",
      projectDescription: { context: "Tylko początek", role: "solo" },
    });
    expect(s.drafts[0].projectDescription).toEqual({ context: "Tylko początek", role: "solo" });
    const edited = transition(s, {
      type: "draft",
      jobId: initialState().jobs[1].id,
      notes: "",
      generated: "",
      answer: "Własny tekst kandydata",
      projectDescription: { context: "Tylko początek", role: "solo" },
      textEditedAt: time,
    });
    expect(edited.drafts[0]).toMatchObject({
      answer: "Własny tekst kandydata",
      textEditedAt: time,
    });
  });
  it("keeps legacy drafts valid and removes the Szkic aplikacji after sending", () => {
    const legacy = as(initialState(), "candidate-anna");
    legacy.drafts.push({
      candidateId: "candidate-anna",
      jobId: legacy.jobs[0].id,
      notes: "Dawne notatki",
      generated: "Dawna propozycja",
      answer: "Odpowiedź sprzed czterech pytań",
    });
    const parsed = stateSchema.parse(JSON.parse(JSON.stringify(legacy)));
    expect(parsed.drafts[0]).toEqual(legacy.drafts[0]);
    const sent = transition(
      parsed,
      {
        type: "submit",
        jobId: parsed.jobs[0].id,
        notes: "Dawne notatki",
        generated: "Dawna propozycja",
        answer,
        projectDescription: description,
        consent: true,
      },
      time,
      "from-draft",
    );
    expect(sent.drafts).toHaveLength(0);
    expect(sent.applications.at(-1)).toMatchObject({
      sourceNotes: "Dawne notatki",
      generatedAnswer: "Dawna propozycja",
    });
  });
  it("rejects a Szkic aplikacji with unknown choices or a malformed edit time", () => {
    const s = as(initialState(), "candidate-anna");
    const draft = {
      type: "draft" as const,
      jobId: s.jobs[1].id,
      notes: "",
      generated: "",
      answer: "",
    };
    expect(() =>
      transition(s, { ...draft, projectDescription: { role: "boss" as never } }),
    ).toThrow();
    expect(() => transition(s, { ...draft, textEditedAt: "wczoraj" })).toThrow();
  });
  it("saves, replaces and limits Zapisane opisy projektów per candidate", () => {
    let s = as(initialState(), "candidate-anna");
    s = transition(s, { type: "save_description", description }, time, "saved-1");
    expect(s.savedDescriptions).toEqual([
      { id: "saved-1", candidateId: "candidate-anna", savedAt: time, description },
    ]);
    const changed = { ...description, ownWork: "Napisanie testów i dokumentacji" };
    s = transition(
      s,
      { type: "save_description", description: changed, replaceId: "saved-1" },
      "2026-11-04T10:00:00.000Z",
    );
    expect(s.savedDescriptions).toHaveLength(1);
    expect(s.savedDescriptions[0]).toMatchObject({
      savedAt: "2026-11-04T10:00:00.000Z",
      description: changed,
    });
    for (let i = 2; i <= 10; i++)
      s = transition(s, { type: "save_description", description }, time, `saved-${i}`);
    expect(() =>
      transition(s, { type: "save_description", description }, time, "saved-11"),
    ).toThrow("Masz już 10 zapisanych opisów.");
    expect(
      transition(s, { type: "save_description", description, replaceId: "saved-10" }, time)
        .savedDescriptions,
    ).toHaveLength(10);
    const marek = as(s, "candidate-marek");
    expect(() =>
      transition(marek, { type: "save_description", description, replaceId: "saved-1" }, time),
    ).toThrow("Nie znaleziono zapisanego opisu.");
    expect(
      transition(marek, { type: "save_description", description }, time, "marek-1")
        .savedDescriptions,
    ).toHaveLength(11);
    expect(() =>
      transition(as(s, "employer-brightlabs"), { type: "save_description", description }, time),
    ).toThrow("Wybierz profil kandydata.");
    expect(() =>
      transition(
        s,
        { type: "save_description", description: { ...description, ownWork: "" } },
        time,
      ),
    ).toThrow("Odpowiedz na wszystkie 4 pytania");
  });
  it("deletes only the candidate's own Zapisany opis projektu and leaves applications untouched", () => {
    let s = submitted();
    s = transition(s, { type: "save_description", description }, time, "anna-1");
    s = transition(
      as(s, "candidate-marek"),
      { type: "save_description", description },
      time,
      "marek-1",
    );
    const applications = structuredClone(s.applications);
    expect(() => transition(s, { type: "delete_description", id: "anna-1" })).toThrow(
      "Nie znaleziono zapisanego opisu.",
    );
    expect(() =>
      transition(as(s, "employer-brightlabs"), { type: "delete_description", id: "anna-1" }),
    ).toThrow("Wybierz profil kandydata.");
    const after = transition(as(s, "candidate-anna"), { type: "delete_description", id: "anna-1" });
    expect(after.savedDescriptions.map((x) => x.id)).toEqual(["marek-1"]);
    expect(after.applications).toEqual(applications);
  });
  it("validates Zapisane opisy projektów on import and defaults a missing list", () => {
    const legacy = JSON.parse(JSON.stringify(initialState()));
    delete legacy.savedDescriptions;
    expect(stateSchema.parse(legacy).savedDescriptions).toEqual([]);
    const item = { id: "x", candidateId: "candidate-anna", savedAt: time, description };
    expect(stateSchema.safeParse({ ...legacy, savedDescriptions: [item, item] }).success).toBe(
      false,
    );
    expect(
      stateSchema.safeParse({
        ...legacy,
        savedDescriptions: [{ ...item, candidateId: "employer-brightlabs" }],
      }).success,
    ).toBe(false);
    expect(
      stateSchema.safeParse({
        ...legacy,
        savedDescriptions: Array.from({ length: 11 }, (_, i) => ({ ...item, id: `x${i}` })),
      }).success,
    ).toBe(false);
  });
  it("preserves approved sources while profile and notes evolve", () => {
    const s = submitted();
    const app = s.applications.at(-1)!;
    const changed = transition(s, {
      type: "profile",
      value: {
        name: "Updated Name",
        headline: "Updated Headline",
        bio: "Changed",
        location: "Wrocław",
      },
    });
    expect(changed.applications.at(-1)).toEqual(app);
    expect(app.candidateName).toBe("Anna Kowalska");
    expect(app.sourceNotes).toBe("Original notes");
    expect(app.generatedAnswer).toBe("Generated copy");
  });
  it("supports employer review through conversation and continuation without skipping stages", () => {
    let s = as(submitted(), "employer-brightlabs");
    expect(() =>
      transition(
        s,
        { type: "stage", applicationId: "application-anna", stage: "continued", note: "" },
        time,
      ),
    ).toThrow();
    for (const stage of [
      "reviewed",
      "interview_invited",
      "first_conversation_held",
      "continued",
      "hired",
    ] as const)
      s = transition(
        s,
        { type: "stage", applicationId: "application-anna", stage, note: "Employer note" },
        time,
      );
    expect(s.applications.at(-1)?.stage).toBe("hired");
    expect(s.applications.at(-1)?.events).toHaveLength(6);
  });
  it("rejects another employer’s stage writes and another candidate’s withdrawal", () => {
    expect(() =>
      transition(
        as(submitted(), "employer-northstar"),
        { type: "stage", applicationId: "application-anna", stage: "reviewed", note: "" },
        time,
      ),
    ).toThrow();
    expect(() =>
      transition(
        as(submitted(), "candidate-marek"),
        { type: "withdraw", applicationId: "application-anna" },
        time,
      ),
    ).toThrow();
  });
  it("makes withdrawal terminal and keeps drafts and saved jobs person-specific", () => {
    let s = submitted();
    s = transition(s, { type: "withdraw", applicationId: "application-anna" }, time);
    expect(() =>
      transition(
        as(s, "employer-brightlabs"),
        { type: "stage", applicationId: "application-anna", stage: "reviewed", note: "" },
        time,
      ),
    ).toThrow();
    s = transition(s, {
      type: "draft",
      jobId: s.jobs[1].id,
      notes: "Notes",
      generated: "Output",
      answer: "Edited",
    });
    s = transition(s, { type: "toggle_saved", jobId: s.jobs[1].id });
    expect(s.drafts[0].candidateId).toBe("candidate-anna");
    expect(s.saved[0].candidateId).toBe("candidate-anna");
  });
  it("validates broken references, duplicate submissions and invalid histories on import", () => {
    const s = submitted();
    s.applications.push({ ...s.applications.at(-1)!, id: "another-id" });
    expect(stateSchema.safeParse(s).success).toBe(false);
    const broken = submitted();
    broken.applications.at(-1)!.events.push({ stage: "hired", at: time, note: "" });
    broken.applications.at(-1)!.stage = "hired";
    expect(stateSchema.safeParse(broken).success).toBe(false);
    const unknown = initialState();
    unknown.jobs[0].companyId = "missing";
    expect(stateSchema.safeParse(unknown).success).toBe(false);
  });
  it("only publishes own-company jobs and keeps submitted job snapshots unchanged", () => {
    const state = as(submitted(), "employer-brightlabs");
    const updated = { ...state.jobs[0], title: "Updated public role" };
    const result = transition(state, { type: "publish", job: updated });
    expect(result.jobs[0].title).toBe("Updated public role");
    expect(result.applications.at(-1)?.jobTitle).toBe("AI Product Manager");
    expect(() =>
      transition(as(state, "employer-northstar"), { type: "publish", job: updated }),
    ).toThrow();
    expect(() =>
      transition(state, { type: "publish", job: { ...updated, salaryMin: 500, salaryMax: 1 } }),
    ).toThrow();
  });
});
