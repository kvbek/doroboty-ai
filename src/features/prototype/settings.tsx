import { useState, type ChangeEvent } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { usePrototype } from "./store";
import { serializeState, MAX_IMPORT_BYTES } from "./storage";
import { PageTitle } from "./shell";
import { Window } from "@/components/window";
import { analyticsEnabled, track } from "@/lib/analytics";

export function downloadText(name: string, text: string, type = "application/json") {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export function SettingsPage() {
  const { state, reset, importState, original } = usePrototype();
  const [pending, setPending] = useState<"reset" | "import" | null>(null);
  const [raw, setRaw] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  async function readFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    setError("");
    if (!file) return;
    if (file.size > MAX_IMPORT_BYTES) {
      setError("Plik jest za duży (maksymalnie 2 MB).");
      return;
    }
    try {
      setRaw(await file.text());
      setPending("import");
    } catch {
      setError("Nie udało się odczytać pliku.");
    }
  }
  function confirm() {
    if (pending === "reset") {
      reset();
      setMessage("Przywrócono scenariusz początkowy.");
    } else if (importState(raw)) {
      setMessage("Dane zostały zaimportowane.");
    }
    setPending(null);
  }
  return (
    <div className="k1-stack">
      <Window title="Ustawienia" panel={false} footer="dane zostają tylko w tej przeglądarce">
        <PageTitle>Ustawienia prototypu</PageTitle>
        <section className="prototype-panel prototype-form k1-window-body">
          <h2>Dane scenariusza</h2>
          <p>
            Zmiany są zapisane tylko w tej przeglądarce. Wysłanie linku innej osobie nie przenosi
            Twoich danych. Eksport pozwala przekazać scenariusz lub zachować kopię przed resetem.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button
              variant="outline"
              onClick={() => {
                downloadText("doroboty-scenariusz.json", serializeState(state));
                track("scenario_exported");
              }}
            >
              Eksportuj dane
            </Button>
            <Button variant="outline" render={<label />}>
              Importuj dane
              <input
                className="sr-only"
                type="file"
                accept="application/json,.json"
                aria-label="Importuj plik scenariusza"
                onChange={readFile}
              />
            </Button>
            {original !== null && (
              <Button
                variant="outline"
                onClick={() =>
                  downloadText("doroboty-zapis-do-odzyskania.txt", original, "text/plain")
                }
              >
                Pobierz poprzedni zapis
              </Button>
            )}
          </div>
          <div>
            <Button variant="destructive" onClick={() => setPending("reset")}>
              Resetuj scenariusz
            </Button>
          </div>
          {error && (
            <p className="error-message" role="alert">
              {error}
            </p>
          )}
          {message && (
            <p role="status" className="k1-ok">
              {message}
            </p>
          )}
        </section>
      </Window>
      <Window title="O prototypie" aria-labelledby="about-prototype-title">
        <h2 id="about-prototype-title" className="mb-2">
          O prototypie
        </h2>
        <p>
          Wybór osoby zastępuje logowanie. Propozycje AI, Match Score i podsumowania odtwarzają
          przygotowany scenariusz; nie oceniają kompetencji. Używaj przykładowych danych i CV.
        </p>
      </Window>
      <ConfirmDialog
        open={pending !== null}
        onOpenChange={(v) => {
          if (!v) setPending(null);
        }}
        title={pending === "reset" ? "Zresetować scenariusz?" : "Zastąpić dane scenariusza?"}
        description="Ta operacja zastąpi lokalne zmiany. Możesz najpierw wyeksportować dane."
        label={pending === "reset" ? "Resetuj" : "Importuj"}
        pending={false}
        onConfirm={confirm}
      />
    </div>
  );
}
export function PrivacyPage() {
  return (
    <Window title="Prywatność" className="k1-reading">
      <p className="k1-kick">Granice prototypu</p>
      <h1>Prywatność prototypu</h1>
      <div className="mt-4 space-y-4">
        <p>
          Ta wersja służy do ćwiczeń i testów interfejsu. Nie wpisuj prawdziwych danych osobowych
          ani poufnych informacji.
        </p>
        <p>
          Profile, aplikacje i ustawienia pozostają w pamięci tej przeglądarki. Aplikacja nie wysyła
          ich do bazy ani dostawcy AI. Plik eksportu zawiera cały lokalny scenariusz, w tym notatki.
        </p>
        {analyticsEnabled ? (
          <p>
            Ta wersja wysyła do PostHog (serwery w UE) anonimowe informacje o korzystaniu: które
            strony i przyciski zostały użyte, którą fikcyjną osobę wybrano, błędy aplikacji oraz typ
            przeglądarki i urządzenia. Nie wysyła tekstu wpisanego w pola, nie zapisuje cookies ani
            identyfikatora w przeglądarce i nie nagrywa ekranu.
          </p>
        ) : (
          <p>Ta wersja nie wysyła danych do systemu analitycznego.</p>
        )}
        <p>
          Możesz usunąć zmiany przyciskiem „Resetuj scenariusz” w ustawieniach lub wyczyścić dane
          witryny w przeglądarce. Hosting może prowadzić własne logi dostępu.
        </p>
      </div>
    </Window>
  );
}
