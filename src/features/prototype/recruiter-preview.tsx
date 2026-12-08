import type { ProjectDescriptionDraft } from "./project-description";
import { ProjectDescriptionView } from "./project-description-view";

/** "Tak zobaczy to rekruter": the live, read-only Opis projektu in the employer's layout. */
export function RecruiterPreview({ description }: { description: ProjectDescriptionDraft }) {
  return (
    <section
      className="application-form-section recruiter-preview"
      aria-labelledby="recruiter-preview-title"
    >
      <h3 id="recruiter-preview-title">Tak zobaczy to rekruter</h3>
      <p className="application-help">
        Tak będą wyglądać Twoje odpowiedzi w panelu firmy. Aby coś zmienić, popraw odpowiedź w
        pytaniu powyżej.
      </p>
      <div className="recruiter-preview-card">
        <ProjectDescriptionView description={description} />
      </div>
    </section>
  );
}
