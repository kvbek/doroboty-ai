import type { MutableRefObject, ReactNode } from "react";
import { ChoiceGroup, MultiChoiceGroup } from "@/components/choice-group";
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
  isEffectNotMeasured,
  MIN_CONTEXT_LENGTH,
  MIN_OWN_WORK_LENGTH,
  MIN_OWNERSHIP_LENGTH,
  MIN_EFFECT_LENGTH,
  PROJECT_TEXT_MAX,
  projectDescriptionSchema,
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
  "effectTypes",
  "effect",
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
  effectTypes: "Pytanie 4: wybierz co najmniej jeden rodzaj efektu.",
  effect: `Odpowiedz na pytanie 4: opisz, co się zmieniło (co najmniej ${MIN_EFFECT_LENGTH} znaki).`,
};
const isProjectField = (key: unknown): key is ProjectField =>
  (projectFields as readonly unknown[]).includes(key);

/**
 * Errors in question order, derived from the shared Opis projektu schema; an empty object means
 * the description is complete.
 */
export function validateProjectDescription(value: ProjectDescriptionDraft): ProjectErrors {
  const result = projectDescriptionSchema.safeParse(value);
  const found = new Set(
    (result.success ? [] : result.error.issues)
      .map((issue) => issue.path[0])
      .filter(isProjectField),
  );
  const errors: ProjectErrors = {};
  for (const field of projectFields) if (found.has(field)) errors[field] = messages[field];
  return errors;
}

/**
 * A copy of the answers without empty optional keys. With "nie mierzyliśmy" there is nothing to
 * describe, so the hidden effect text is left out.
 */
export function cleanProjectDescription(value: ProjectDescriptionDraft): ProjectDescriptionDraft {
  return Object.fromEntries(
    Object.entries(value).filter(
      ([key, item]) =>
        item !== undefined &&
        !(Array.isArray(item) && item.length === 0) &&
        !(key === "effect" && isEffectNotMeasured(value.effectTypes)),
    ),
  ) as ProjectDescriptionDraft;
}

export function isProjectDescriptionEmpty(value: ProjectDescriptionDraft) {
  return !Object.values(value).some((item) =>
    Array.isArray(item) ? item.length > 0 : typeof item === "string" && item.trim() !== "",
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
        <h3 id="project-why">Twoja szansa, żeby się wyróżnić</h3>
        <p className="application-help">
          Cztery krótkie odpowiedzi o jednym projekcie lub inicjatywie pokażą firmie Twój konkretny
          wkład: co było Twoją pracą, kto jeszcze w niej uczestniczył i co dzięki niej się zmieniło.
          To właśnie te odpowiedzi zobaczy rekruter. Nie są obowiązkowe: możesz wysłać aplikację bez
          nich.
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
        <MultiChoiceGroup
          legend="Rodzaj efektu"
          name="project-effect-type"
          hint="Możesz wybrać kilka. „nie mierzyliśmy” wyklucza pozostałe."
          options={options(effectTypes, effectTypeLabels)}
          value={value.effectTypes}
          onChange={(items) => set("effectTypes", items)}
          exclusive="not_measured"
          disabled={disabled}
          error={errors.effectTypes}
          errorId="project-effect-type-error"
          inputRef={register("effectTypes")}
        />
        {isEffectNotMeasured(value.effectTypes) ? (
          <p className="application-help" role="status">
            Efekt nie był mierzony, więc nie musisz go opisywać.
          </p>
        ) : (
          <div className="project-field">
            <Field label="Opisz, co się zmieniło">
              <Textarea
                id="project-effect"
                ref={register("effect")}
                aria-describedby={described(
                  "project-effect-hint",
                  errors.effect && "project-effect-error",
                )}
                aria-invalid={errors.effect ? true : undefined}
                maxLength={PROJECT_TEXT_MAX}
                rows={3}
                disabled={disabled}
                value={value.effect ?? ""}
                onChange={(event) => set("effect", event.target.value)}
              />
            </Field>
            <p className="application-help" id="project-effect-hint">
              Np. liczba przed i po, procent, rząd wielkości albo kto tego używał i jak długo. Jeśli
              dane są poufne, wystarczy przybliżenie. Wpisz tylko to, co wiesz.
            </p>
            <ErrorText id="project-effect-error" error={errors.effect} />
          </div>
        )}
      </section>
    </>
  );
}
