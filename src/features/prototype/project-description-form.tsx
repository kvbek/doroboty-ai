import type { MutableRefObject, ReactNode } from "react";
import { ChoiceGroup } from "@/components/choice-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field } from "./field";
import {
  companySizeLabels,
  companySizes,
  durationLabels,
  durations,
  effectTypeLabels,
  effectTypes,
  findVagueWord,
  MIN_CONTEXT_LENGTH,
  MIN_OWN_WORK_LENGTH,
  MIN_OWNERSHIP_LENGTH,
  MIN_USAGE_LENGTH,
  PROJECT_TEXT_MAX,
  effectIssues,
  projectDescriptionFieldsSchema,
  projectRoles,
  roleLabels,
  teamSizeLabels,
  teamSizes,
  type ProjectDescription,
  type ProjectDescriptionDraft,
} from "./project-description";

export const projectFields = [
  "context",
  "companySize",
  "duration",
  "teamSize",
  "ownWork",
  "role",
  "ownership",
  "effectType",
  "effect",
  "usage",
] as const;
export type ProjectField = (typeof projectFields)[number];
export type ProjectErrors = Partial<Record<ProjectField, string>>;
export type ProjectFieldRefs = MutableRefObject<
  Partial<Record<ProjectField, HTMLInputElement | HTMLTextAreaElement | null>>
>;

const messages: Record<ProjectField, string> = {
  context: `Odpowiedz na pytanie 1: opisz, czego dotyczył projekt lub inicjatywa (co najmniej ${MIN_CONTEXT_LENGTH} znaków).`,
  companySize: "Pytanie 1: wybierz wielkość firmy.",
  duration: "Pytanie 1: wybierz, jak długo trwał projekt.",
  teamSize: "Pytanie 1: wybierz, ile osób było w zespole.",
  ownWork: `Odpowiedz na pytanie 2: co było Twoją własną pracą (co najmniej ${MIN_OWN_WORK_LENGTH} znaków).`,
  role: "Pytanie 3: wybierz swoją rolę.",
  ownership: `Odpowiedz na pytanie 3: co było Twoją decyzją, a co decyzją innych (co najmniej ${MIN_OWNERSHIP_LENGTH} znaków).`,
  effectType: "Pytanie 4: wybierz rodzaj efektu.",
  effect: "Odpowiedz na pytanie 4: wpisz wartość przed albo po.",
  usage: `Odpowiedz na pytanie 4: kto tego używał i jak długo (co najmniej ${MIN_USAGE_LENGTH} znaki).`,
};
/** Maps a schema issue path to the form field that shows its message. */
const fieldForPath: Record<string, ProjectField> = {
  context: "context",
  companySize: "companySize",
  duration: "duration",
  teamSize: "teamSize",
  ownWork: "ownWork",
  role: "role",
  ownership: "ownership",
  effectType: "effectType",
  effectBefore: "effect",
  effectAfter: "effect",
  usage: "usage",
};

/**
 * Errors in question order, derived from the shared Opis projektu schema; an empty object means
 * the description is complete. Effect rules are checked as soon as an effect type is chosen.
 */
export function validateProjectDescription(value: ProjectDescriptionDraft): ProjectErrors {
  const cleaned = cleanProjectDescription(value);
  const found = new Set<ProjectField>();
  const result = projectDescriptionFieldsSchema.safeParse(cleaned);
  for (const issue of result.success ? [] : result.error.issues) {
    const field = fieldForPath[String(issue.path[0])];
    if (field) found.add(field);
  }
  if (cleaned.effectType)
    for (const issue of effectIssues({ ...cleaned, effectType: cleaned.effectType }))
      found.add(fieldForPath[issue.path]);
  const errors: ProjectErrors = {};
  for (const field of projectFields) if (found.has(field)) errors[field] = messages[field];
  return errors;
}

/** Keeps only the effect fields that belong to the selected effect type. */
export function cleanProjectDescription(value: ProjectDescriptionDraft): ProjectDescriptionDraft {
  const { effectBefore, effectAfter, usage, ...rest } = value;
  const confidentialClient = value.confidentialClient ?? false;
  if (value.effectType === "not_measured") return { ...rest, confidentialClient, usage };
  if (value.effectType) return { ...rest, confidentialClient, effectBefore, effectAfter };
  return { ...rest, confidentialClient, effectBefore, effectAfter, usage };
}

export function isProjectDescriptionEmpty(value: ProjectDescriptionDraft) {
  return !Object.entries(value).some(([key, item]) =>
    key === "confidentialClient" ? item === true : typeof item === "string" && item.trim() !== "",
  );
}

const options = <T extends string>(values: readonly T[], labels: Record<T, string>) =>
  values.map((value) => ({ value, label: labels[value] }));

function ErrorText({ id, error }: { id: string; error?: string }) {
  return error ? (
    <p id={id} className="error-message" role="alert">
      {error}
    </p>
  ) : null;
}

/** The four questions of the Opis projektu. The page owns state, validation timing and submission. */
export function ProjectDescriptionFields({
  value,
  onChange,
  errors,
  disabled,
  fieldRefs,
  beforeQuestions,
}: {
  value: ProjectDescriptionDraft;
  onChange: (value: ProjectDescriptionDraft) => void;
  errors: ProjectErrors;
  disabled: boolean;
  fieldRefs: ProjectFieldRefs;
  /** Rendered between the explanation and question 1, e.g. the saved-description picker. */
  beforeQuestions?: ReactNode;
}) {
  const vagueWord = findVagueWord(value.ownWork);
  const set = <K extends keyof ProjectDescription>(key: K, item: ProjectDescriptionDraft[K]) =>
    onChange({ ...value, [key]: item });
  const register =
    (key: ProjectField) => (element: HTMLInputElement | HTMLTextAreaElement | null) => {
      fieldRefs.current[key] = element;
    };
  const described = (...ids: (string | false | undefined)[]) =>
    ids.filter(Boolean).join(" ") || undefined;
  return (
    <>
      <section className="application-form-section project-intro" aria-labelledby="project-why">
        <h3 id="project-why">Dlaczego te pytania?</h3>
        <p className="application-help">
          Rekruterzy mówią, że wiele zgłoszeń brzmi tak samo. Cztery krótkie odpowiedzi o jednym
          projekcie lub inicjatywie pokazują, co było Twoją pracą, i to one trafiają do firmy.
        </p>
      </section>
      {beforeQuestions}

      <section className="application-form-section project-question" aria-labelledby="q1-title">
        <p className="project-step">Pytanie 1 z 4</p>
        <h3 id="q1-title">Czego dotyczył projekt lub inicjatywa?</h3>
        <p className="application-help" id="q1-hint">
          Jedno zdanie: w jakiej firmie lub branży, jaki był problem i dla kogo. Może to być projekt
          w pracy, na studiach, na kursie, inicjatywa własna albo wolontariat. Rekruter musi
          zrozumieć sytuację, zanim przeczyta, co było Twoją pracą.
        </p>
        <Textarea
          id="project-context"
          ref={register("context")}
          aria-labelledby="q1-title"
          aria-describedby={described("q1-hint", errors.context && "project-context-error")}
          aria-invalid={errors.context ? true : undefined}
          maxLength={PROJECT_TEXT_MAX}
          rows={3}
          disabled={disabled}
          value={value.context ?? ""}
          onChange={(event) => set("context", event.target.value)}
        />
        <ErrorText id="project-context-error" error={errors.context} />
        <label className="application-consent project-confidential">
          <Checkbox
            disabled={disabled}
            checked={value.confidentialClient ?? false}
            onCheckedChange={(checked) => set("confidentialClient", checked)}
          />
          <span>Klient jest poufny – podaję branżę zamiast nazwy</span>
        </label>
        <div className="project-choices">
          <ChoiceGroup
            legend="Wielkość firmy"
            name="project-company-size"
            options={options(companySizes, companySizeLabels)}
            value={value.companySize}
            onChange={(item) => set("companySize", item)}
            disabled={disabled}
            error={errors.companySize}
            errorId="project-company-size-error"
            inputRef={register("companySize")}
          />
          <ChoiceGroup
            legend="Jak długo trwał projekt"
            name="project-duration"
            options={options(durations, durationLabels)}
            value={value.duration}
            onChange={(item) => set("duration", item)}
            disabled={disabled}
            error={errors.duration}
            errorId="project-duration-error"
            inputRef={register("duration")}
          />
          <ChoiceGroup
            legend="Ile osób w zespole"
            name="project-team-size"
            options={options(teamSizes, teamSizeLabels)}
            value={value.teamSize}
            onChange={(item) => set("teamSize", item)}
            disabled={disabled}
            error={errors.teamSize}
            errorId="project-team-size-error"
            inputRef={register("teamSize")}
          />
        </div>
      </section>

      <section className="application-form-section project-question" aria-labelledby="q2-title">
        <p className="project-step">Pytanie 2 z 4</p>
        <h3 id="q2-title">Co było Twoją własną pracą?</h3>
        <p className="application-help" id="q2-hint">
          Opisz konkretne czynności, np. „zbudowanie modelu”, „napisanie testów”, „wdrożenie u
          klienta”. Wystarczą 1–2 zdania.
        </p>
        <Textarea
          id="project-own-work"
          ref={register("ownWork")}
          aria-labelledby="q2-title"
          aria-describedby={described(
            "q2-hint",
            vagueWord && "project-own-work-nudge",
            errors.ownWork && "project-own-work-error",
          )}
          aria-invalid={errors.ownWork ? true : undefined}
          maxLength={PROJECT_TEXT_MAX}
          rows={3}
          disabled={disabled}
          value={value.ownWork ?? ""}
          onChange={(event) => set("ownWork", event.target.value)}
        />
        <div aria-live="polite" className="project-nudge-region">
          {vagueWord && (
            <p id="project-own-work-nudge" className="project-nudge">
              To brzmi ogólnie („{vagueWord}”). Co konkretnie było Twoją pracą? Rekruter zobaczy
              dokładnie te słowa.
            </p>
          )}
        </div>
        <ErrorText id="project-own-work-error" error={errors.ownWork} />
      </section>

      <section className="application-form-section project-question" aria-labelledby="q3-title">
        <p className="project-step">Pytanie 3 z 4</p>
        <h3 id="q3-title">Kto jeszcze w tym pracował i jaki był Twój zakres odpowiedzialności?</h3>
        <p className="application-help">
          Rekruterzy cenią uczciwy podział pracy. „API pisała inna osoba” to dobra informacja, nie
          słabość.
        </p>
        <ChoiceGroup
          legend="Twoja rola"
          name="project-role"
          options={options(projectRoles, roleLabels)}
          value={value.role}
          onChange={(item) => set("role", item)}
          disabled={disabled}
          error={errors.role}
          errorId="project-role-error"
          inputRef={register("role")}
        />
        <div className="project-field">
          <Field label="Co było Twoją decyzją, a co decyzją innych?">
            <Textarea
              id="project-ownership"
              ref={register("ownership")}
              aria-describedby={errors.ownership ? "project-ownership-error" : undefined}
              aria-invalid={errors.ownership ? true : undefined}
              maxLength={PROJECT_TEXT_MAX}
              rows={3}
              disabled={disabled}
              value={value.ownership ?? ""}
              onChange={(event) => set("ownership", event.target.value)}
            />
          </Field>
          <ErrorText id="project-ownership-error" error={errors.ownership} />
        </div>
      </section>

      <section className="application-form-section project-question" aria-labelledby="q4-title">
        <p className="project-step">Pytanie 4 z 4</p>
        <h3 id="q4-title">Co się zmieniło dzięki temu projektowi?</h3>
        <p className="application-help">
          Najlepiej liczba „przed → po”. Jeśli dane są poufne, wystarczy procent albo rząd
          wielkości.
        </p>
        <ChoiceGroup
          legend="Rodzaj efektu"
          name="project-effect-type"
          options={options(effectTypes, effectTypeLabels)}
          value={value.effectType}
          onChange={(item) => set("effectType", item)}
          disabled={disabled}
          error={errors.effectType}
          errorId="project-effect-type-error"
          inputRef={register("effectType")}
        />
        {value.effectType === "not_measured" ? (
          <div className="project-field">
            <Field label="Kto tego używał i jak długo?">
              <Textarea
                id="project-usage"
                ref={register("usage")}
                aria-describedby={errors.usage ? "project-usage-error" : undefined}
                aria-invalid={errors.usage ? true : undefined}
                maxLength={PROJECT_TEXT_MAX}
                rows={2}
                disabled={disabled}
                value={value.usage ?? ""}
                onChange={(event) => set("usage", event.target.value)}
              />
            </Field>
            <ErrorText id="project-usage-error" error={errors.usage} />
          </div>
        ) : value.effectType ? (
          <div className="project-field">
            <div className="project-effect">
              <Field label="Przed">
                <Input
                  id="project-effect-before"
                  ref={register("effect")}
                  aria-describedby={described(
                    "project-effect-note",
                    errors.effect && "project-effect-error",
                  )}
                  aria-invalid={errors.effect ? true : undefined}
                  maxLength={PROJECT_TEXT_MAX}
                  disabled={disabled}
                  value={value.effectBefore ?? ""}
                  onChange={(event) => set("effectBefore", event.target.value)}
                />
              </Field>
              <Field label="Po">
                <Input
                  id="project-effect-after"
                  aria-describedby={described(
                    "project-effect-note",
                    errors.effect && "project-effect-error",
                  )}
                  aria-invalid={errors.effect ? true : undefined}
                  maxLength={PROJECT_TEXT_MAX}
                  disabled={disabled}
                  value={value.effectAfter ?? ""}
                  onChange={(event) => set("effectAfter", event.target.value)}
                />
              </Field>
            </div>
            <p className="application-help" id="project-effect-note">
              Wpisz tylko to, co wiesz. Nie dodamy żadnej liczby od siebie.
            </p>
            <ErrorText id="project-effect-error" error={errors.effect} />
          </div>
        ) : null}
      </section>
    </>
  );
}
