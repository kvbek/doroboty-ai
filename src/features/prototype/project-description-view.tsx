import {
  contextSummary,
  effectSummary,
  isEffectNotMeasured,
  effectTypesLabel,
  roleLabels,
  type ProjectDescriptionDraft,
} from "./project-description";

function Answer({ text }: { text?: string }) {
  return text?.trim() ? (
    <p>{text}</p>
  ) : (
    <p className="project-view-missing">Jeszcze bez odpowiedzi</p>
  );
}

/**
 * Read-only Opis projektu in question order, as written by the candidate. Used by the "Projekt"
 * tab, the profile and the application preview, where unanswered parts are marked.
 */
export function ProjectDescriptionView({ description }: { description: ProjectDescriptionDraft }) {
  const summary = contextSummary(description);
  return (
    <dl className="project-view">
      <div>
        <dt>Czego dotyczył projekt lub inicjatywa</dt>
        <dd>
          <Answer text={description.context} />
          {summary && <p className="project-view-meta">{summary}</p>}
        </dd>
      </div>
      <div>
        <dt>Co było własną pracą kandydata</dt>
        <dd>
          <Answer text={description.ownWork} />
        </dd>
      </div>
      <div>
        <dt>Kto jeszcze pracował i jaki był zakres odpowiedzialności</dt>
        <dd>
          {description.role && <p className="project-view-meta">{roleLabels[description.role]}</p>}
          <Answer text={description.ownership} />
        </dd>
      </div>
      <div>
        <dt>Co się zmieniło</dt>
        <dd>
          {description.effectTypes?.length ? (
            <p className="project-view-meta">{effectTypesLabel(description.effectTypes)}</p>
          ) : null}
          {!isEffectNotMeasured(description.effectTypes) || effectSummary(description) ? (
            <Answer text={effectSummary(description)} />
          ) : null}
        </dd>
      </div>
    </dl>
  );
}
