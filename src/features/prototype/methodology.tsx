import { Window } from "@/components/window";
const criteria = [
  ["AI zmienia pracę", "Technologia wpływa na odpowiedzialność, decyzje lub rezultat stanowiska."],
  [
    "Wynik da się zobaczyć",
    "Opis roli wskazuje problem, odbiorcę i efekt, a nie samą listę narzędzi.",
  ],
  [
    "Człowiek zachowuje odpowiedzialność",
    "Automatyzacja wspiera decyzję; nie ukrywa jej autora ani konsekwencji.",
  ],
  [
    "Oferta daje konkret",
    "Pokazuje tryb pracy, poziom, formę współpracy i — kiedy to możliwe — wynagrodzenie.",
  ],
] as const;

/** Orient (long read): one reading window, numbered criteria, mono kickers. */
export default function MethodologyPage() {
  return (
    <Window title="Metodologia" as="article" className="k1-reading" panel={false}>
      <div className="k1-panel">
        <p className="k1-kick">Nasze kryteria</p>
        <h1>Nie każda praca z chatbotem jest pracą z AI.</h1>
        <p className="k1-lede">
          DoRoboty.ai pokazuje role, w których AI jest częścią realnej odpowiedzialności i
          mierzalnego wyniku.
        </p>
      </div>
      <div className="k1-cards two k1-window-body">
        {criteria.map(([title, body], index) => (
          <section key={title} className="prototype-panel">
            <span className="k1-kick">0{index + 1}</span>
            <h2>{title}</h2>
            <p className="mt-2 leading-relaxed">{body}</p>
          </section>
        ))}
      </div>
      <section className="k1-panel">
        <h2>Weryfikacja nie jest rekomendacją</h2>
        <p className="mt-2 leading-relaxed">
          Sprawdzamy źródło i kompletność informacji. Kandydat nadal powinien sam ocenić firmę,
          warunki i dopasowanie roli.
        </p>
      </section>
    </Window>
  );
}
