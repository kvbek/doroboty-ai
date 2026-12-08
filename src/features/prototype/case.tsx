import { buttonVariants } from "@/components/ui/button";
import { Window } from "@/components/window";
import { PageTitle } from "./shell";
export function CasePage() {
  return (
    <Window title="Case study" panel={false} footer="materiał dydaktyczny · etap początkowy">
      <PageTitle>Materiały case study</PageTitle>
      <section className="prototype-panel prototype-form k1-window-body">
        <h2>Etap początkowy</h2>
        <p>
          Zespół chce zwiększyć liczbę ukończonych aplikacji. Sprawdź, gdzie użytkownicy rezygnują i
          co dzieje się po wysłaniu zgłoszenia.
        </p>
        <p>
          Dane historyczne są osobnym materiałem dydaktycznym. Twoje działania w prototypie nie
          zmieniają tych wyników.
        </p>
        <div>
          <a
            className={buttonVariants({ variant: "outline" })}
            href={`${import.meta.env.BASE_URL}case/baseline.csv`}
            download
          >
            Pobierz dane etapu początkowego
          </a>
        </div>
      </section>
    </Window>
  );
}
