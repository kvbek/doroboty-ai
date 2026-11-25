import type { Application } from "./model";
import { ProjectDescriptionView } from "./project-description-view";

/** The "Projekt" tab of the shared record: Opis projektu and Tekst aplikacji, for both roles. */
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
        <p>{application.answer}</p>
      </>
    );
  return (
    <>
      <h3>Opis projektu</h3>
      <ProjectDescriptionView description={application.projectDescription} />
      <h3 className="project-text-heading">Tekst aplikacji</h3>
      <p>{application.answer}</p>
    </>
  );
}
