import type { Application } from "./model";
import { isProjectDescriptionEmpty } from "./project-description-form";
import { ProjectDescriptionView } from "./project-description-view";

/** The "Projekt" tab of the shared record, for both roles: the candidate's Opis projektu. */
export function ApplicationAnswer({
  application,
}: {
  application: Pick<Application, "answer" | "projectDescription">;
}) {
  if (!application.projectDescription)
    return (
      <>
        <h3>Tekst aplikacji</h3>
        <p className="record-caption">Aplikacja wysłana przed wprowadzeniem 4 pytań.</p>
        <p className="k1-readonly">{application.answer}</p>
      </>
    );
  if (isProjectDescriptionEmpty(application.projectDescription))
    return (
      <>
        <h3>Opis projektu</h3>
        <p className="record-caption">Aplikacja wysłana bez odpowiedzi na pytania o projekt.</p>
      </>
    );
  return (
    <>
      <h3>Opis projektu</h3>
      <ProjectDescriptionView
        description={application.projectDescription}
        missing="Bez odpowiedzi"
      />
    </>
  );
}
