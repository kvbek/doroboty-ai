import {
  contextSummary,
  effectSummary,
  effectTypeLabels,
  roleLabels,
  type ProjectDescription,
} from "./project-description";

/** Read-only Opis projektu in question order, as written by the candidate. */
export function ProjectDescriptionView({ description }: { description: ProjectDescription }) {
  const summary = contextSummary(description);
  return (
    <dl className="project-view">
      <div>
        <dt>Czego dotyczył projekt lub inicjatywa</dt>
        <dd>
          <p>{description.context}</p>
          {summary && <p className="project-view-meta">{summary}</p>}
        </dd>
      </div>
      <div>
        <dt>Co było własną pracą kandydata</dt>
        <dd>
          <p>{description.ownWork}</p>
        </dd>
      </div>
      <div>
        <dt>Kto jeszcze pracował i jaki był zakres odpowiedzialności</dt>
        <dd>
          <p className="project-view-meta">{roleLabels[description.role]}</p>
          <p>{description.ownership}</p>
        </dd>
      </div>
      <div>
        <dt>Co się zmieniło</dt>
        <dd>
          <p className="project-view-meta">{effectTypeLabels[description.effectType]}</p>
          <p>{effectSummary(description)}</p>
        </dd>
      </div>
    </dl>
  );
}
