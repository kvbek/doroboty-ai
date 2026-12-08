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
  companySize: "over_1000",
  duration: "3_6m",
  teamSize: "6_15",
  ownWork: "Przygotowanie promptów i prezentacji dla zarządu",
  role: "advisor",
  ownership: "Implementację wykonał drugi zespół.",
  effectType: "not_measured",
  effect: "Nie wiem, czy usługa trafiła do codziennej pracy",
};

describe("plain-text composition of the Opis projektu", () => {
  it("joins the answers in question order with neutral role sentences and punctuation", () => {
    expect(composeApplicationText(base)).toBe(
      "W banku zespół zgodności przeglądał umowy. Przygotowanie promptów i prezentacji dla zarządu. Rola: doradztwo i wsparcie zespołu. Implementację wykonał drugi zespół. Nie mierzyliśmy: Nie wiem, czy usługa trafiła do codziennej pracy.",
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
  it("prefixes the free-text effect with its type", () => {
    expect(
      composeApplicationText({ ...base, effectType: "time", effect: "10 min → 3 min" }),
    ).toMatch(/Oszczędność czasu: 10 min → 3 min\.$/);
  });
  it("never includes the question 1 choices", () => {
    const text = composeApplicationText(base);
    expect(text).not.toContain("1000");
    expect(text).not.toContain("6–15");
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
  it("requires a free-text effect of at least 3 characters for every effect type", () => {
    expect(projectDescriptionSchema.safeParse({ ...base, effect: "ab" }).success).toBe(false);
    expect(
      projectDescriptionSchema.safeParse({ ...base, effectType: "money", effect: "-20%" }).success,
    ).toBe(true);
  });
  it("enforces minimum lengths and known choices", () => {
    expect(projectDescriptionSchema.safeParse({ ...base, context: "krótko" }).success).toBe(false);
    expect(projectDescriptionSchema.safeParse({ ...base, ownWork: "abc" }).success).toBe(false);
    expect(
      projectDescriptionSchema.safeParse({ ...base, companySize: "huge" as never }).success,
    ).toBe(false);
  });
  it("accepts 'nie dotyczy' company size and omits it from the summary", () => {
    const own = { ...base, companySize: "not_applicable" as const };
    expect(projectDescriptionSchema.safeParse(own).success).toBe(true);
    expect(contextSummary(own)).toBe("3–6 mies. · zespół: 6–15");
    expect(contextSummary({ ...base, companySize: "21_200" })).toBe(
      "firma 21–200 osób · 3–6 mies. · zespół: 6–15",
    );
  });
  it("folds earlier before/after and usage answers into the effect and drops the flag", () => {
    const rest: Partial<ProjectDescription> = { ...base };
    delete rest.effect;
    expect(
      projectDescriptionSchema.parse({
        ...rest,
        effectType: "time",
        effectBefore: "10 min",
        effectAfter: "3 min",
        confidentialClient: true,
      }),
    ).toEqual({
      ...base,
      context: base.context.trim(),
      effectType: "time",
      effect: "10 min → 3 min",
    });
    expect(projectDescriptionSchema.parse({ ...rest, usage: "Około 25 osób" }).effect).toBe(
      "Około 25 osób",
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
    expect(validateProjectDescription(base)).toEqual({});
    expect(projectDescriptionSchema.safeParse(base).success).toBe(true);
    expect(Object.keys(validateProjectDescription({}))).toEqual([
      "context",
      "companySize",
      "duration",
      "teamSize",
      "ownWork",
      "role",
      "ownership",
      "effectType",
      "effect",
    ]);
  });
  it("reports only the invalid answers", () => {
    expect(Object.keys(validateProjectDescription({ ...base, ownWork: "abc" }))).toEqual([
      "ownWork",
    ]);
    expect(Object.keys(validateProjectDescription({ ...base, effect: "x" }))).toEqual(["effect"]);
  });
});
