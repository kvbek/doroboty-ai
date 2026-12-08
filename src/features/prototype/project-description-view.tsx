import {
  contextSummary,
  effectSummary,
  isEffectNotMeasured,
  effectTypesLabel,
  roleLabels,
  type ProjectDescriptionDraft,
} from "./project-description";

function Answer({ text, missing }: { text?: string; missing: string }) {
  return text?.trim() ? <p>{text}</p> : <p className="project-view-missing">{missing}</p>;
}

/**
 * Read-only Opis projektu in question order, as written by the candidate. Used by the "Projekt"
 * tab, the profile and the application preview, where unanswered parts are marked.
 */
export function ProjectDescriptionView({
  description,
  missing = "Jeszcze bez odpowiedzi",
}: {
  description: ProjectDescriptionDraft;
  /** Label for an unanswered part; a sent application will not get the answer later. */
  missing?: string;
}) {
  const summary = contextSummary(description);
  return (
    <dl className="project-view">
      <div>
        <dt>Czego dotyczył projekt lub inicjatywa</dt>
        <dd>
          <Answer text={description.context} missing={missing} />
          {summary && <p className="project-view-meta">{summary}</p>}
        </dd>
      </div>
      <div>
        <dt>Co było własną pracą kandydata</dt>
        <dd>
          <Answer text={description.ownWork} missing={missing} />
        </dd>
      </div>
      <div>
        <dt>Kto jeszcze pracował i jaki był zakres odpowiedzialności</dt>
        <dd>
          {description.role && <p className="project-view-meta">{roleLabels[description.role]}</p>}
          <Answer text={description.ownership} missing={missing} />
        </dd>
      </div>
      <div>
        <dt>Co się zmieniło</dt>
        <dd>
          {description.effectTypes?.length ? (
            <p className="project-view-meta">{effectTypesLabel(description.effectTypes)}</p>
          ) : null}
          {!isEffectNotMeasured(description.effectTypes) || effectSummary(description) ? (
            <Answer text={effectSummary(description)} missing={missing} />
          ) : null}
        </dd>
      </div>
    </dl>
  );
}
