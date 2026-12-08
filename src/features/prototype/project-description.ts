import { z } from "zod";

/** Opis projektu: the candidate's four answers about one project or initiative (see GLOSSARY.md). */

export const companySizes = [
  "up_to_20",
  "21_200",
  "201_1000",
  "over_1000",
  "not_applicable",
] as const;
export const durations = ["up_to_1m", "1_3m", "3_6m", "over_6m"] as const;
export const teamSizes = ["solo", "2_5", "6_15", "over_15"] as const;
export const projectRoles = ["solo", "lead", "member", "advisor"] as const;
export const effectTypes = ["time", "money", "users", "quality", "other", "not_measured"] as const;

export type CompanySize = (typeof companySizes)[number];
export type Duration = (typeof durations)[number];
export type TeamSize = (typeof teamSizes)[number];
export type ProjectRole = (typeof projectRoles)[number];
export type EffectType = (typeof effectTypes)[number];

export const companySizeLabels: Record<CompanySize, string> = {
  up_to_20: "do 20 osób",
  "21_200": "21–200",
  "201_1000": "201–1000",
  over_1000: "ponad 1000",
  not_applicable: "nie dotyczy",
};
export const durationLabels: Record<Duration, string> = {
  up_to_1m: "do miesiąca",
  "1_3m": "1–3 mies.",
  "3_6m": "3–6 mies.",
  over_6m: "ponad 6 mies.",
};
export const teamSizeLabels: Record<TeamSize, string> = {
  solo: "tylko ja",
  "2_5": "2–5",
  "6_15": "6–15",
  over_15: "ponad 15",
};
export const roleLabels: Record<ProjectRole, string> = {
  solo: "Samodzielnie",
  lead: "Prowadzenie, z pomocą innych",
  member: "Jedna z kilku osób w zespole",
  advisor: "Doradztwo lub wsparcie",
};
const roleSentences: Record<ProjectRole, string> = {
  solo: "Rola: praca samodzielna.",
  lead: "Rola: prowadzenie projektu z pomocą innych.",
  member: "Rola: jedna z kilku osób w zespole.",
  advisor: "Rola: doradztwo i wsparcie zespołu.",
};
export const effectTypeLabels: Record<EffectType, string> = {
  time: "oszczędność czasu",
  money: "oszczędność pieniędzy",
  users: "liczba użytkowników",
  quality: "jakość",
  other: "inne",
  not_measured: "nie mierzyliśmy",
};

export const PROJECT_TEXT_MAX = 2000;
export const MIN_CONTEXT_LENGTH = 10;
export const MIN_OWN_WORK_LENGTH = 5;
export const MIN_OWNERSHIP_LENGTH = 5;
export const MIN_EFFECT_LENGTH = 3;

const optionalText = z.string().trim().max(PROJECT_TEXT_MAX).optional();

/**
 * Earlier local saves kept one `effectType` and the effect as before/after or usage fields with a
 * confidential-client flag; turn the type into `effectTypes` and fold the effect into the single
 * `effect` answer. Unknown keys are stripped by the schema.
 */
function migrateEffect(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return value;
  let item = value as Record<string, unknown>;
  if (item.effectTypes === undefined && typeof item.effectType === "string")
    item = { ...item, effectTypes: [item.effectType] };
  if (typeof item.effect === "string") return item;
  const text = (key: string) => (typeof item[key] === "string" ? (item[key] as string).trim() : "");
  const before = text("effectBefore");
  const after = text("effectAfter");
  const effect =
    Array.isArray(item.effectTypes) && item.effectTypes.includes("not_measured")
      ? text("usage")
      : before && after
        ? `${before} → ${after}`
        : before || after;
  return effect ? { ...item, effect } : item;
}

/** True when the candidate says the effect was not measured, so there is nothing to describe. */
export function isEffectNotMeasured(types: readonly EffectType[] | undefined) {
  return types?.length === 1 && types[0] === "not_measured";
}

const effectTypeList = z
  .array(z.enum(effectTypes))
  .refine((types) => new Set(types).size === types.length)
  .refine((types) => !types.includes("not_measured") || types.length === 1);

export const projectDescriptionSchema = z.preprocess(
  migrateEffect,
  z
    .object({
      context: z.string().trim().min(MIN_CONTEXT_LENGTH).max(PROJECT_TEXT_MAX),
      companySize: z.enum(companySizes),
      duration: z.enum(durations),
      teamSize: z.enum(teamSizes),
      ownWork: z.string().trim().min(MIN_OWN_WORK_LENGTH).max(PROJECT_TEXT_MAX),
      role: z.enum(projectRoles),
      ownership: z.string().trim().min(MIN_OWNERSHIP_LENGTH).max(PROJECT_TEXT_MAX),
      effectTypes: effectTypeList.min(1),
      // Required unless the effect was not measured; legacy "nie mierzyliśmy" answers keep text.
      effect: optionalText,
    })
    .refine(
      (value) =>
        isEffectNotMeasured(value.effectTypes) ||
        (typeof value.effect === "string" && value.effect.trim().length >= MIN_EFFECT_LENGTH),
      // Run even when other answers are invalid so every missing answer is reported at once.
      { path: ["effect"], when: () => true },
    ),
);
export type ProjectDescription = z.infer<typeof projectDescriptionSchema>;

/** Unfinished answers kept in a Szkic aplikacji; no completeness rules. */
export const projectDescriptionDraftSchema = z.preprocess(
  migrateEffect,
  z.object({
    context: optionalText,
    companySize: z.enum(companySizes).optional(),
    duration: z.enum(durations).optional(),
    teamSize: z.enum(teamSizes).optional(),
    ownWork: optionalText,
    role: z.enum(projectRoles).optional(),
    ownership: optionalText,
    effectTypes: effectTypeList.optional(),
    effect: optionalText,
  }),
);
export type ProjectDescriptionDraft = z.infer<typeof projectDescriptionDraftSchema>;

function sentence(value: string | undefined) {
  const text = (value ?? "").trim();
  return text && !/[.!?…]$/.test(text) ? `${text}.` : text;
}
function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

/** The chosen effect types as one reader-facing label, e.g. "oszczędność czasu, jakość". */
export function effectTypesLabel(types: readonly EffectType[] | undefined) {
  return (types ?? []).map((type) => effectTypeLabels[type]).join(", ");
}

/** The effect answer as shown to readers. */
export function effectSummary(description: ProjectDescriptionDraft) {
  return sentence(description.effect);
}

/**
 * Plain-text form of the Opis projektu, stored as the application's text for search and
 * compatibility. It never adds generic sentences, numbers or a stronger role.
 */
export function composeApplicationText(description: ProjectDescriptionDraft) {
  const types = capitalize(effectTypesLabel(description.effectTypes));
  const text = effectSummary(description);
  const effect =
    types && text
      ? `${types}: ${text}`
      : types && isEffectNotMeasured(description.effectTypes)
        ? `${types}.`
        : "";
  return [
    sentence(description.context),
    sentence(description.ownWork),
    description.role ? roleSentences[description.role] : "",
    sentence(description.ownership),
    effect,
  ]
    .filter(Boolean)
    .join(" ");
}

/** One-line summary of the question 1 choices, as shown to readers. */
export function contextSummary(description: ProjectDescriptionDraft) {
  return [
    description.companySize && description.companySize !== "not_applicable"
      ? `firma ${companySizeLabels[description.companySize]}${description.companySize === "up_to_20" ? "" : " osób"}`
      : "",
    description.duration ? durationLabels[description.duration] : "",
    description.teamSize ? `zespół: ${teamSizeLabels[description.teamSize]}` : "",
  ]
    .filter(Boolean)
    .join(" · ");
}

/** Vague phrases from the P13 reference that hide what the candidate personally did. */
export const vagueWords = [
  "współtworzyłem",
  "współtworzyłam",
  "uczestniczyłem",
  "uczestniczyłam",
  "braliśmy udział",
  "brałem udział",
  "brałam udział",
  "pomagałem",
  "pomagałam",
  "wspierałem",
  "wspierałam",
  "koordynowałem",
  "koordynowałam",
  "byłem zaangażowany",
  "byłam zaangażowana",
  "odpowiadałem za wiele",
  "odpowiadałam za wiele",
  "różne zadania",
] as const;

/** The first vague phrase found in the answer, matched case-insensitively, or undefined. */
export function findVagueWord(text: string | undefined) {
  const value = (text ?? "").toLocaleLowerCase("pl-PL");
  return vagueWords.find((word) => value.includes(word));
}

/** Automatic name of a Zapisany opis projektu: the context answer cut at a word boundary. */
export function savedDescriptionName(description: Pick<ProjectDescription, "context">, max = 80) {
  const text = description.context.trim().replace(/\s+/g, " ");
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  const boundary = cut.lastIndexOf(" ");
  return `${(boundary > max / 2 ? cut.slice(0, boundary) : cut).replace(/[\s,.;:–-]+$/, "")}…`;
}
