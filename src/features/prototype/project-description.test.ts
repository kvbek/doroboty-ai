import { describe, expect, it } from "vitest";
import { validateProjectDescription } from "./project-description-form";
import {
  composeApplicationText,
  contextSummary,
  findVagueWord,
  projectDescriptionSchema,
  savedDescriptionName,
  type ProjectDescription,
} from "./project-description";

const base: ProjectDescription = {
  context: "  W banku zespół zgodności przeglądał umowy  ",
  confidentialClient: true,
  companySize: "over_1000",
  duration: "3_6m",
  teamSize: "6_15",
  ownWork: "Przygotowanie promptów i prezentacji dla zarządu",
  role: "advisor",
  ownership: "Implementację wykonał drugi zespół.",
  effectType: "not_measured",
  usage: "Nie wiem, czy usługa trafiła do codziennej pracy",
};

describe("Tekst aplikacji composition", () => {
  it("joins the answers in question order with neutral role sentences and punctuation", () => {
    expect(composeApplicationText(base)).toBe(
      "W banku zespół zgodności przeglądał umowy. Przygotowanie promptów i prezentacji dla zarządu. Rola: doradztwo i wsparcie zespołu. Implementację wykonał drugi zespół. Nie mierzyliśmy. Nie wiem, czy usługa trafiła do codziennej pracy.",
    );
  });
  it.each([
    ["solo", "Rola: praca samodzielna."],
    ["lead", "Rola: prowadzenie projektu z pomocą innych."],
    ["member", "Rola: jedna z kilku osób w zespole."],
    ["advisor", "Rola: doradztwo i wsparcie zespołu."],
  ] as const)("uses the %s role sentence", (role, sentence) => {
    expect(composeApplicationText({ ...base, role })).toContain(sentence);
  });
  it("writes a measured effect as before → after, or one side only", () => {
    const measured = {
      ...base,
      effectType: "time" as const,
      usage: undefined,
      effectBefore: "10 min",
      effectAfter: "3 min",
    };
    expect(composeApplicationText(measured)).toMatch(/Oszczędność czasu: 10 min → 3 min\.$/);
    expect(composeApplicationText({ ...measured, effectBefore: "" })).toMatch(
      /Oszczędność czasu: 3 min\.$/,
    );
  });
  it("never includes the question 1 choices or adds numbers", () => {
    const text = composeApplicationText(base);
    expect(text).not.toContain("1000");
    expect(text).not.toContain("poufny");
    expect(text.match(/\d/g)).toBeNull();
  });
  it("keeps existing sentence punctuation", () => {
    expect(composeApplicationText({ ...base, context: "Czy to działało?" })).toMatch(
      /^Czy to działało\? /,
    );
  });
});

describe("Opis projektu schema", () => {
  it("accepts a complete description and trims answers", () => {
    const parsed = projectDescriptionSchema.parse(base);
    expect(parsed.context).toBe("W banku zespół zgodności przeglądał umowy");
  });
  it("requires usage when unmeasured and forbids numbers there", () => {
    expect(projectDescriptionSchema.safeParse({ ...base, usage: "" }).success).toBe(false);
    expect(projectDescriptionSchema.safeParse({ ...base, effectBefore: "5" }).success).toBe(false);
  });
  it("requires before or after for a measured effect and forbids usage", () => {
    const measured = { ...base, effectType: "money" as const, usage: undefined };
    expect(projectDescriptionSchema.safeParse(measured).success).toBe(false);
    expect(projectDescriptionSchema.safeParse({ ...measured, effectAfter: "-20%" }).success).toBe(
      true,
    );
    expect(
      projectDescriptionSchema.safeParse({ ...measured, effectAfter: "-20%", usage: "x" }).success,
    ).toBe(false);
  });
  it("enforces minimum lengths and known choices", () => {
    expect(projectDescriptionSchema.safeParse({ ...base, context: "krótko" }).success).toBe(false);
    expect(projectDescriptionSchema.safeParse({ ...base, ownWork: "abc" }).success).toBe(false);
    expect(
      projectDescriptionSchema.safeParse({ ...base, companySize: "huge" as never }).success,
    ).toBe(false);
  });
  it("accepts 'nie dotyczy' company size and omits it from the summary", () => {
    const own = { ...base, companySize: "not_applicable" as const, confidentialClient: false };
    expect(projectDescriptionSchema.safeParse(own).success).toBe(true);
    expect(contextSummary(own)).toBe("3–6 mies. · zespół: 6–15");
    expect(contextSummary({ ...base, companySize: "21_200" })).toBe(
      "firma 21–200 osób · 3–6 mies. · zespół: 6–15 · klient poufny",
    );
  });
});

describe("vague-word hint", () => {
  it("finds listed phrases case-insensitively, in masculine and feminine forms", () => {
    expect(findVagueWord("Uczestniczyłem w projekcie wdrożenia")).toBe("uczestniczyłem");
    expect(findVagueWord("Na co dzień POMAGAŁAM zespołowi")).toBe("pomagałam");
    expect(findVagueWord("Robiłam różne zadania przy modelu")).toBe("różne zadania");
    expect(findVagueWord("Braliśmy udział w hackathonie")).toBe("braliśmy udział");
  });
  it("returns nothing for concrete answers or empty input", () => {
    expect(findVagueWord("Napisanie kodu indeksowania i testów")).toBeUndefined();
    expect(findVagueWord("")).toBeUndefined();
    expect(findVagueWord(undefined)).toBeUndefined();
  });
});

describe("Zapisany opis projektu name", () => {
  it("keeps short context answers and cuts long ones at a word boundary", () => {
    expect(savedDescriptionName({ context: "  Krótki   opis projektu " })).toBe(
      "Krótki opis projektu",
    );
    const name = savedDescriptionName({
      context:
        "W hurtowni elektrycznej handlowcy dobierali zamienniki z katalogu trzydziestu tysięcy produktów dziennie",
    });
    expect(name.length).toBeLessThanOrEqual(80);
    expect(name).toBe(
      "W hurtowni elektrycznej handlowcy dobierali zamienniki z katalogu trzydziestu…",
    );
  });
});

describe("form validation derived from the shared schema", () => {
  it("agrees with the schema for complete and incomplete descriptions", () => {
    const complete = {
      ...base,
      effectType: "time" as const,
      usage: undefined,
      effectAfter: "3 min",
    };
    expect(validateProjectDescription(complete)).toEqual({});
    expect(projectDescriptionSchema.safeParse(complete).success).toBe(true);
    expect(Object.keys(validateProjectDescription({}))).toEqual([
      "context",
      "companySize",
      "duration",
      "teamSize",
      "ownWork",
      "role",
      "ownership",
      "effectType",
    ]);
  });
  it("reports effect problems while other answers are still missing", () => {
    expect(
      Object.keys(validateProjectDescription({ context: "krótko", effectType: "money" })),
    ).toContain("effect");
    expect(
      Object.keys(validateProjectDescription({ effectType: "not_measured", usage: "ab" })),
    ).toContain("usage");
    const errors = validateProjectDescription({ ...base, ownWork: "abc" });
    expect(Object.keys(errors)).toEqual(["ownWork"]);
    expect(projectDescriptionSchema.safeParse({ ...base, ownWork: "abc" }).success).toBe(false);
  });
});
