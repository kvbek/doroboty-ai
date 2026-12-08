import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Link, Navigate, useNavigate, useParams, useSearchParams } from "react-router";
import { CheckCircle2 } from "lucide-react";
import { DateStamp, Window } from "@/components/window";
import { ConfettiBurst, type ConfettiOrigin } from "@/components/confetti-burst";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { BackLink } from "@/components/back-link";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { JobCard } from "@/features/jobs/job-card";
import { ApplicationOfferPreview } from "@/features/jobs/application-offer-preview";
import { usePrototype } from "./store";
import { currentPerson, publishedJobs, stageLabels } from "./model";
import { RecruiterPreview } from "./recruiter-preview";
import { SaveDescriptionControl, UseSavedDescriptionControl } from "./save-description";
import { SavedDescriptionsSection } from "./saved-descriptions";
import { PageTitle, Empty, NotFound, Notice } from "./shell";
import { CvAttachment } from "./cv-attachment";
import { Field } from "./field";
import {
  cleanProjectDescription,
  isProjectDescriptionEmpty,
  projectFields,
  ProjectDescriptionFields,
  validateProjectDescription,
  type ProjectFieldRefs,
} from "./project-description-form";
import { composeApplicationText, type ProjectDescriptionDraft } from "./project-description";
import { MatchScore } from "./match-score";
import { RecruitingApplication } from "./recruiting-application";
import { CandidateApplication } from "./candidate-application";

export function PersonPicker() {
  const { state, run } = usePrototype();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = params.get("next");
  const audience = params.get("audience");
  const people =
    audience === "candidate" || audience === "employer"
      ? state.people.filter((person) => person.role === audience)
      : state.people;
  const safeNext = next && /^\/(?!\/)/.test(next) && !next.startsWith("/auth") ? next : null;
  return (
    <Window
      title="Wybierz osobę"
      className="k1-narrow"
      panel={false}
      footer="to symulacja, nie logowanie · hasło nie jest potrzebne"
    >
      <div className="k1-window-heading">
        <h1>Wybierz osobę</h1>
        <p className="k1-m">Wybierz profil, z którego chcesz korzystać w prototypie.</p>
      </div>
      <div className="k1-cards two k1-window-body">
        {people.map((person) => (
          <article key={person.id} className="prototype-panel person-card">
            <span className="k1-av" aria-hidden="true">
              {person.name[0]}
            </span>
            <div>
              <span className="k1-kick">
                {person.role === "candidate"
                  ? "Kandydat"
                  : person.role === "employer"
                    ? "Pracodawca"
                    : "Prowadzący"}
              </span>
              <h2>{person.name}</h2>
              <p className="k1-m">{person.headline}</p>
            </div>
            <Button
              variant="outline"
              onClick={() => {
                run({ type: "select_person", id: person.id });
                navigate(
                  person.role === "candidate"
                    ? (safeNext ?? "/app")
                    : person.role === "employer"
                      ? "/app/oferty"
                      : "/app/case",
                );
              }}
            >
              Wejdź jako {person.name}
            </Button>
          </article>
        ))}
      </div>
    </Window>
  );
}
export function RequireRole({
  role,
  children,
}: {
  role?: "candidate" | "employer" | "operator";
  children: ReactNode;
}) {
  const { state } = usePrototype();
  const person = currentPerson(state);
  if (!person) return <PersonPicker />;
  if (role && person.role !== role)
    return (
      <Empty title="Brak dostępu">
        <p className="mb-4">
          Ten widok jest dostępny dla{" "}
          {role === "candidate" ? "kandydata" : role === "employer" ? "pracodawcy" : "prowadzącego"}
          .
        </p>
        <Link className={buttonVariants()} to="/auth/sign-in">
          Zmień osobę
        </Link>
      </Empty>
    );
  return children;
}
export function WorkspaceHome() {
  const { state } = usePrototype();
  const person = currentPerson(state)!;
  if (person.role === "operator") return <Navigate to="/app/case" replace />;
  const candidate = person.role === "candidate";
  const applications = state.applications.filter((a) =>
    candidate ? a.candidateId === person.id : a.companyId === person.companyId,
  );
  return (
    <Window title="Przegląd" panel={false}>
      <PageTitle>Witaj, {person.name.split(" ")[0]}</PageTitle>
      <div className="k1-cards three k1-window-body">
        {[
          ["Aplikacje", applications.length],
          [
            candidate ? "Zapisane oferty" : "Twoje oferty",
            candidate
              ? state.saved.filter((x) => x.candidateId === person.id).length
              : state.jobs.filter((x) => x.companyId === person.companyId).length,
          ],
          [
            "W trakcie procesu",
            applications.filter((x) => !["rejected", "withdrawn", "hired"].includes(x.stage))
              .length,
          ],
        ].map(([label, value]) => (
          <div className="prototype-panel metric-panel" key={label}>
            <p className="k1-kick">{label}</p>
            <strong>{value}</strong>
          </div>
        ))}
      </div>
      <div className="k1-window-actions">
        <Link className={buttonVariants()} to={candidate ? "/oferty" : "/app/kandydaci"}>
          {candidate ? "Przeglądaj oferty" : "Przejrzyj kandydatów"}
        </Link>
        <Link
          className={buttonVariants({ variant: "outline" })}
          to={candidate ? "/app/profil" : "/app/oferty"}
        >
          {candidate ? "Edytuj profil" : "Zarządzaj ofertami"}
        </Link>
      </div>
    </Window>
  );
}
export function ProfilePage({ preview = false }: { preview?: boolean }) {
  const { state, run } = usePrototype();
  const person = currentPerson(state)!;
  const [message, setMessage] = useState("");
  function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    if (
      run({
        type: "profile",
        value: {
          name: String(data.get("name")),
          headline: String(data.get("headline")),
          bio: String(data.get("bio")),
          location: String(data.get("location")),
        },
      })
    )
      setMessage("Profil został zapisany.");
  }
  return (
    <div className="k1-stack">
      <Window title={preview ? "Podgląd profilu" : "Profil"} panel={false}>
        <PageTitle
          action={
            <Link
              to={preview ? "/app/profil" : "/app/profil/podglad"}
              className={buttonVariants({ variant: "outline" })}
            >
              {preview ? "Edytuj profil" : "Podgląd profilu"}
            </Link>
          }
        >
          {preview ? person.name : "Twój profil"}
        </PageTitle>
        {preview ? (
          <div className="prototype-panel k1-window-body space-y-3">
            <h2>{person.headline}</h2>
            <p className="k1-m">{person.location}</p>
            <p className="k1-human">{person.bio}</p>
          </div>
        ) : (
          <form onSubmit={save} className="prototype-panel prototype-form k1-window-body">
            <Field label="Imię i nazwisko">
              <Input name="name" required maxLength={200} defaultValue={person.name} />
            </Field>
            <Field label="Nagłówek zawodowy">
              <Input name="headline" required maxLength={200} defaultValue={person.headline} />
            </Field>
            <Field label="Lokalizacja">
              <Input name="location" required maxLength={200} defaultValue={person.location} />
            </Field>
            <Field label="O mnie">
              <Textarea name="bio" maxLength={12000} defaultValue={person.bio} />
            </Field>
            <div className="k1-form-actions">
              {message && (
                <p role="status" className="k1-ok">
                  {message}
                </p>
              )}
              <Button type="submit">Zapisz profil</Button>
            </div>
          </form>
        )}
      </Window>
      <Window title="CV" aria-labelledby="profile-cv-title">
        <h2 id="profile-cv-title" className="mb-3">
          CV
        </h2>
        <CvAttachment candidateId={person.id} fallbackText={person.cv} />
      </Window>
      <SavedDescriptionsSection
        items={state.savedDescriptions
          .filter((item) => item.candidateId === person.id)
          .sort((a, b) => b.savedAt.localeCompare(a.savedAt))}
      />
    </div>
  );
}
export function SavedPage() {
  const { state } = usePrototype();
  const person = currentPerson(state)!;
  const jobs = publishedJobs(state).filter((job) =>
    state.saved.some((x) => x.candidateId === person.id && x.jobId === job.id),
  );
  return (
    <Window
      title="Zapisane"
      panel={false}
      footer={`${jobs.length} ${jobs.length === 1 ? "zapisana oferta" : "zapisanych ofert"}`}
    >
      <PageTitle>Zapisane oferty</PageTitle>
      {jobs.length ? (
        <div className="k1-panel k1-panel-flush">
          <div className="pp-job-list">
            {jobs.map((job) => (
              <JobCard key={job.id} job={job} saved />
            ))}
          </div>
        </div>
      ) : (
        <div className="k1-panel k1-empty">
          <p>
            Nie masz jeszcze zapisanych ofert. Zapisz ofertę zakładką przy roli, żeby wrócić do niej
            później.
          </p>
          <Link className={buttonVariants()} to="/oferty">
            Przeglądaj oferty
          </Link>
        </div>
      )}
    </Window>
  );
}
export function ApplyPage() {
  const { slug } = useParams();
  const { state, run } = usePrototype();
  const person = currentPerson(state)!;
  const navigate = useNavigate();
  const job = publishedJobs(state).find((x) => x.slug === slug);
  const draft = state.drafts.find((x) => x.jobId === job?.id && x.candidateId === person.id);
  const notes = draft?.notes ?? "";
  const generated = draft?.generated ?? "";
  /** Szkic aplikacji saved before the four questions: its text is shown, never sent. */
  const legacyAnswer = draft && !draft.projectDescription ? draft.answer.trim() : "";
  const [description, setDescription] = useState<ProjectDescriptionDraft>(
    draft?.projectDescription ?? {},
  );
  const [consent, setConsent] = useState(false);
  const [message, setMessage] = useState("");
  const [attempted, setAttempted] = useState(false);
  const [descriptionChecked, setDescriptionChecked] = useState(false);
  const [confirmingIncomplete, setConfirmingIncomplete] = useState(false);
  /** The Zapisany opis projektu last copied into the form, offered for replacement on save. */
  const [loadedFromId, setLoadedFromId] = useState<string | undefined>();
  const fieldRefs: ProjectFieldRefs = useRef({});
  const sendButton = useRef<HTMLButtonElement>(null);
  const submittedOnce = useRef(false);
  const [submitted, setSubmitted] = useState(false);
  const [confettiOrigin, setConfettiOrigin] = useState<ConfettiOrigin | null>(null);
  useEffect(() => {
    if (!submitted) return;
    const delay = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 900;
    const timeout = window.setTimeout(() => navigate("/app/aplikacje?wyslano=1"), delay);
    return () => window.clearTimeout(timeout);
  }, [submitted, navigate]);
  const cleaned = cleanProjectDescription(description);
  const composed = composeApplicationText(cleaned);
  // The questions are optional for sending; only saving to the account needs them complete.
  const errors = descriptionChecked ? validateProjectDescription(description) : {};
  const unanswered = isProjectDescriptionEmpty(description);
  const savedDescriptions = state.savedDescriptions
    .filter((item) => item.candidateId === person.id)
    .sort((a, b) => b.savedAt.localeCompare(a.savedAt));
  function focusFirstProblem() {
    const problems = validateProjectDescription(description);
    const first = projectFields.find((field) => problems[field]);
    if (first) fieldRefs.current[first]?.focus();
    return Boolean(first);
  }
  const consentInvalid = attempted && !consent;
  if (!job) return <NotFound />;
  const existing = state.applications.find(
    (x) => x.jobId === job.id && x.candidateId === person.id,
  );
  if (existing && !submitted)
    return (
      <Window title="Aplikacja wysłana" className="k1-narrow">
        <p className="mb-4">Aplikacja na tę ofertę została już wysłana.</p>
        <Link to={`/app/aplikacje/${existing.id}`} className={buttonVariants()}>
          Zobacz aplikację
        </Link>
      </Window>
    );
  function submit(e: FormEvent) {
    e.preventDefault();
    if (submittedOnce.current) return;
    setAttempted(true);
    if (!consent) {
      document.getElementById("application-consent")?.focus();
      return;
    }
    if (Object.keys(validateProjectDescription(description)).length) {
      setConfirmingIncomplete(true);
      return;
    }
    send();
  }
  function send() {
    if (submittedOnce.current) return;
    if (
      run({
        type: "submit",
        jobId: job!.id,
        notes,
        generated,
        projectDescription: unanswered ? {} : cleaned,
        consent,
      })
    ) {
      submittedOnce.current = true;
      setSubmitted(true);
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        const rect = sendButton.current?.getBoundingClientRect();
        if (rect)
          setConfettiOrigin({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
      }
    }
  }
  return (
    <section className="application-page">
      <header className="application-header">
        <nav className="k1-crumb" aria-label="Ścieżka nawigacji">
          <BackLink to={`/oferty/${job.slug}`}>Wróć do oferty</BackLink>
        </nav>
        <h1>Aplikuj na ofertę</h1>
        <p>
          Sprawdź ofertę. Możesz też opisać jeden projekt lub inicjatywę, które pokazują Twoją
          pracę.
        </p>
      </header>
      <div className="application-layout k1-grid l">
        <Window title="Oferta" as="div" panel={false} className="application-context">
          <ApplicationOfferPreview job={job} />
        </Window>
        <Window
          title="Aplikacja"
          as="div"
          panel={false}
          className="application-window"
          footer={
            submitted
              ? "aplikacja wysłana"
              : draft
                ? "szkic zapisany w tej przeglądarce"
                : "szkic nie jest jeszcze zapisany"
          }
        >
          <form
            noValidate
            onSubmit={submit}
            className="record-sheet application-form"
            aria-labelledby="application-form-title"
          >
            <header className="application-form-intro">
              <h2 id="application-form-title">Twoja aplikacja</h2>
              <p>
                Aplikujesz jako <strong>{person.name}</strong>.
              </p>
            </header>
            <section className="application-form-section" aria-labelledby="application-cv-title">
              <h3 id="application-cv-title">Twoje CV</h3>
              <p className="application-help">Do aplikacji dołączymy CV z Twojego profilu.</p>
              <CvAttachment
                candidateId={person.id}
                fallbackText={person.cv}
                layout="row"
                contextLabel="CV z Twojego profilu"
              />
            </section>
            {legacyAnswer && (
              <div className="application-form-section">
                <Notice>
                  Ten szkic powstał przed wprowadzeniem 4 pytań. Twoja wcześniejsza odpowiedź nie
                  zostanie wysłana, ale możesz z niej skorzystać: „{legacyAnswer}”
                </Notice>
              </div>
            )}
            <ProjectDescriptionFields
              value={description}
              onChange={(value) => {
                setDescription(value);
                setConsent(false);
              }}
              errors={errors}
              disabled={submitted}
              fieldRefs={fieldRefs}
              beforeQuestions={
                <UseSavedDescriptionControl
                  saved={savedDescriptions}
                  formHasAnswers={!isProjectDescriptionEmpty(description)}
                  disabled={submitted}
                  onUse={(item) => {
                    setDescription(structuredClone(item.description));
                    setConsent(false);
                    setLoadedFromId(item.id);
                    setMessage("Wczytano zapisany opis projektu.");
                    window.setTimeout(() => fieldRefs.current.context?.focus(), 0);
                  }}
                />
              }
            />
            <SaveDescriptionControl
              description={description}
              saved={savedDescriptions}
              preselectId={loadedFromId}
              disabled={submitted}
              onInvalid={() => {
                setDescriptionChecked(true);
                focusFirstProblem();
              }}
              onSaved={setMessage}
            />
            <RecruiterPreview description={cleaned} />
            <div className="application-form-section application-submit">
              <label className="application-consent">
                <Checkbox
                  id="application-consent"
                  disabled={submitted}
                  checked={consent}
                  onCheckedChange={(v) => setConsent(v)}
                  aria-invalid={consentInvalid || undefined}
                  aria-describedby={consentInvalid ? "application-consent-error" : undefined}
                  aria-label="Zatwierdzam treść i przesłanie aplikacji"
                />
                <span>
                  Zatwierdzam treść aplikacji i przesłanie profilu oraz przykładowego CV pracodawcy.
                </span>
              </label>
              {consentInvalid && (
                <p id="application-consent-error" className="error-message" role="alert">
                  Zatwierdź treść aplikacji i jej przesłanie pracodawcy.
                </p>
              )}
              <div className="application-actions">
                <Button
                  ref={sendButton}
                  type="submit"
                  disabled={submitted}
                  className="application-send"
                >
                  {submitted && <CheckCircle2 aria-hidden="true" />}
                  {submitted ? "Wysłano!" : "Wyślij aplikację"}
                </Button>
                <Button
                  type="button"
                  disabled={submitted}
                  variant="outline"
                  onClick={() => {
                    if (
                      run({
                        type: "draft",
                        jobId: job.id,
                        notes,
                        generated,
                        answer: composed || legacyAnswer,
                        // An untouched form keeps a pre-four-questions draft recognisable as legacy.
                        projectDescription: isProjectDescriptionEmpty(description)
                          ? undefined
                          : cleaned,
                      })
                    )
                      setMessage("Szkic został zapisany.");
                  }}
                >
                  Zapisz szkic
                </Button>
              </div>
              <p
                role="status"
                className={submitted || !message ? "sr-only" : "application-save-status"}
              >
                {submitted ? "Wysłano aplikację. Otwieramy listę Twoich aplikacji." : message}
              </p>
              <p className="application-help">
                Prototyp: aplikacja zostaje w tym przeglądarkowym scenariuszu.
              </p>
            </div>
          </form>
        </Window>
      </div>
      <ConfirmDialog
        open={confirmingIncomplete}
        onOpenChange={setConfirmingIncomplete}
        title={unanswered ? "Brak odpowiedzi na pytania" : "Nie wszystkie pytania mają odpowiedź"}
        description={
          unanswered
            ? "Nie masz odpowiedzi na żadne pytanie o projekt. Firma dostanie aplikację bez opisu projektu. Czy na pewno chcesz kontynuować?"
            : "Część odpowiedzi o projekcie jest pusta lub niepełna. Firma dostanie tylko to, co masz wpisane. Czy na pewno chcesz kontynuować?"
        }
        label="Wyślij mimo to"
        variant="default"
        pending={false}
        onConfirm={() => {
          setConfirmingIncomplete(false);
          send();
        }}
      />
      <ConfettiBurst origin={confettiOrigin} />
    </section>
  );
}
export function ApplicationsPage({ employer = false }: { employer?: boolean }) {
  const { state } = usePrototype();
  const person = currentPerson(state)!;
  const [query, setQuery] = useState("");
  const [params] = useSearchParams();
  const applications = state.applications.filter(
    (x) =>
      (employer ? x.companyId === person.companyId : x.candidateId === person.id) &&
      `${x.candidateName} ${x.jobTitle}`
        .toLocaleLowerCase("pl")
        .includes(query.toLocaleLowerCase("pl")),
  );
  return (
    <Window
      title={employer ? "Kandydaci" : "Aplikacje"}
      panel={false}
      footer={`${applications.length} ${applications.length === 1 ? "aplikacja" : "aplikacji"} na liście`}
    >
      <PageTitle>{employer ? "Kandydaci" : "Moje aplikacje"}</PageTitle>
      {params.has("wyslano") && (
        <Notice>
          <CheckCircle2 className="inline size-5" aria-hidden="true" /> Aplikacja została wysłana.
        </Notice>
      )}
      <div className="k1-window-search">
        <Field label={employer ? "Szukaj kandydata lub oferty" : "Szukaj oferty"}>
          <Input value={query} onChange={(e) => setQuery(e.target.value)} />
        </Field>
      </div>
      {applications.length ? (
        <div className="k1-panel k1-panel-flush">
          <ul className="k1-list">
            {applications.map((a) => (
              <li className="k1-li" key={a.id}>
                <div className="k1-lead">
                  <span className="k1-co" aria-hidden="true">
                    {(employer ? a.candidateName : a.jobTitle)[0]}
                  </span>
                  <div>
                    <span className="k1-kick">
                      {employer
                        ? a.jobTitle
                        : state.companies.find((x) => x.id === a.companyId)?.name}
                    </span>
                    <h2 className="k1-li-title">
                      <Link to={`${employer ? "/app/kandydaci" : "/app/aplikacje"}/${a.id}`}>
                        {employer ? a.candidateName : a.jobTitle}
                      </Link>
                    </h2>
                    {employer && <p className="k1-m">{a.summary}</p>}
                  </div>
                </div>
                <div className="k1-li-rt">
                  <span className="k1-badge">{stageLabels[a.stage]}</span>
                  <MatchScore score={a.score} />
                  {a.events[0] && <DateStamp date={a.events[0].at} prefix="wpłynęło" />}
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="k1-panel k1-empty">
          {query ? (
            <p>Brak aplikacji spełniających kryteria. Zmień wyszukiwaną frazę.</p>
          ) : employer ? (
            <p>Nikt jeszcze nie zaaplikował na oferty Twojej firmy.</p>
          ) : (
            <>
              <p>Nie masz jeszcze żadnej aplikacji. Znajdź ofertę i opisz jeden swój projekt.</p>
              <Link className={buttonVariants()} to="/oferty">
                Przeglądaj oferty
              </Link>
            </>
          )}
        </div>
      )}
    </Window>
  );
}
export function ApplicationDetail({ employer = false }: { employer?: boolean }) {
  const { id } = useParams();
  const { state } = usePrototype();
  const person = currentPerson(state)!;
  const application = state.applications.find(
    (x) =>
      x.id === id && (employer ? x.companyId === person.companyId : x.candidateId === person.id),
  );
  if (!application) return <NotFound />;
  if (employer) return <RecruitingApplication key={application.id} application={application} />;
  return <CandidateApplication key={application.id} application={application} />;
}
