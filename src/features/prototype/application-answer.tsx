import { dateTimeFormat } from "./format";
import type { Application } from "./model";
import { ProjectDescriptionView } from "./project-description-view";

/** "Tekst edytowany · {data}" for an Edytowany tekst aplikacji. */
export function EditedTextMarker({ at, className }: { at: string; className?: string }) {
  return (
    <p className={["edited-text-marker", className].filter(Boolean).join(" ")}>
      Tekst edytowany · <time dateTime={at}>{dateTimeFormat.format(new Date(at))}</time>
    </p>
  );
}

/** The "Projekt" tab of the shared record: Opis projektu and Tekst aplikacji, for both roles. */
export function ApplicationAnswer({
  application,
}: {
  application: Pick<Application, "answer" | "projectDescription" | "textEditedAt">;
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
      {application.textEditedAt && <EditedTextMarker at={application.textEditedAt} />}
      <p>{application.answer}</p>
    </>
  );
}
