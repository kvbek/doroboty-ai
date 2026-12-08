import type { ReactNode, Ref } from "react";
import { BackLink } from "@/components/back-link";
import { Window } from "@/components/window";
import { ProcessTimeline } from "@/components/process-timeline";
import { RecordSheet } from "@/components/record-sheet";
import { ApplicationAnswer } from "./application-answer";
import { CvAttachment } from "./cv-attachment";
import { dateTimeFormat } from "./format";
import { MatchScore } from "./match-score";
import { stageLabels, type Application, type Stage } from "./model";

type RecordEvent = { stage: Stage; at: string; note?: string };

/** Role controllers authorize the record and project the history before rendering. */
export function ApplicationRecord({
  application,
  companyName,
  audience,
  history,
  statusRef,
  children,
  footer,
}: {
  application: Pick<
    Application,
    | "candidateId"
    | "candidateName"
    | "jobTitle"
    | "stage"
    | "answer"
    | "projectDescription"
    | "cv"
    | "score"
    | "summary"
  >;
  companyName: string;
  audience: "candidate" | "employer";
  history: RecordEvent[];
  statusRef?: Ref<HTMLSpanElement>;
  children?: ReactNode;
  footer?: ReactNode;
}) {
  const candidate = audience === "candidate";
  const title = candidate ? application.jobTitle : application.candidateName;
  const context = candidate ? application.candidateName : application.jobTitle;
  const submitted = history[0];
  return (
    <article className="recruiting-record">
      <nav aria-label="Ścieżka nawigacji" className="record-breadcrumb k1-crumb">
        <BackLink to={candidate ? "/app/aplikacje" : "/app/kandydaci"}>
          {candidate ? "Moje aplikacje" : "Kandydaci"}
        </BackLink>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{title}</span>
      </nav>
      <div className="recruiting-layout">
        <Window
          title={candidate ? "Aplikacja" : "Kandydat"}
          as="div"
          panel={false}
          className="recruiting-main"
          footer={`etap: ${stageLabels[application.stage].toLocaleLowerCase("pl")}`}
        >
          <header className="recruiting-header">
            <h1>{title}</h1>
            <div className="record-meta">
              <span>
                {context} · {companyName}
              </span>
              <span className="record-stage" tabIndex={-1} ref={statusRef}>
                {stageLabels[application.stage]}
              </span>
              <MatchScore score={application.score} />
              {submitted && (
                <span>
                  Złożona{" "}
                  <time className="k1-stamp" dateTime={submitted.at}>
                    {dateTimeFormat.format(new Date(submitted.at))}
                  </time>
                </span>
              )}
            </div>
          </header>
          <RecordSheet
            label={candidate ? "Twoja wysłana aplikacja" : "Materiały kandydata"}
            sections={[
              {
                value: "project",
                label: "Projekt",
                content: <ApplicationAnswer application={application} />,
              },
              {
                value: "cv",
                label: "CV",
                content: (
                  <>
                    <h3>CV z momentu aplikowania</h3>
                    <CvAttachment
                      candidateId={application.candidateId}
                      fallbackText={application.cv}
                      layout="row"
                      preview
                    />
                  </>
                ),
              },
            ]}
            footer={footer}
          >
            {children}
          </RecordSheet>
        </Window>
        <Window
          title="Historia"
          as="aside"
          className="recruiting-margin"
          aria-label="Historia i podsumowanie"
        >
          <section aria-labelledby="process-heading">
            <h2 id="process-heading">Historia procesu</h2>
            <ProcessTimeline
              items={history.map((event, index) => ({
                id: `${index}-${event.at}`,
                title: stageLabels[event.stage],
                dateTime: event.at,
                content: event.note || undefined,
              }))}
            />
          </section>
          <section className="record-summary" aria-labelledby="summary-heading">
            <h2 id="summary-heading">Podsumowanie</h2>
            <p>{application.summary}</p>
          </section>
        </Window>
      </div>
    </article>
  );
}
