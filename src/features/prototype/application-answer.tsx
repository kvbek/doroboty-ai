import type { Application } from "./model";

/** Submitted application material shown in the shared record's first tab, for both roles. */
export function ApplicationAnswer({ application }: { application: Pick<Application, "answer"> }) {
  return (
    <>
      <h3>Przesłana aplikacja</h3>
      <p>{application.answer}</p>
    </>
  );
}
