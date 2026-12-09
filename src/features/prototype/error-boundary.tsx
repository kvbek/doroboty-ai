import { Component, type ReactNode } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Window } from "@/components/window";
import { STORAGE_KEY } from "./storage";
import { downloadText } from "./settings";
import { captureError } from "@/lib/analytics";

function storedScenario() {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

/** Last-resort screen for an unexpected render error: keeps the local save reachable. */
function ErrorScreen() {
  const saved = storedScenario();
  return (
    <div className="k1-desk">
      <main className="k1-main" id="main">
        <Window title="Błąd" className="k1-narrow">
          <h1>Coś poszło nie tak</h1>
          <p className="my-4">
            Prototyp napotkał nieoczekiwany błąd i nie może pokazać tej strony. Twoje zapisane dane
            nie zostały zmienione. Odśwież stronę, a jeśli błąd wraca, pobierz zapisane dane i opisz
            osobie prowadzącej, co działo się przed błędem.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button onClick={() => window.location.reload()}>Odśwież stronę</Button>
            {saved !== null && (
              <Button
                variant="outline"
                onClick={() => downloadText("doroboty-scenariusz.json", saved)}
              >
                Pobierz zapisane dane
              </Button>
            )}
            <a
              className={buttonVariants({ variant: "outline" })}
              href="#/"
              onClick={(event) => {
                event.preventDefault();
                window.location.hash = "#/";
                window.location.reload();
              }}
            >
              Strona główna
            </a>
          </div>
        </Window>
      </main>
    </div>
  );
}

export class AppErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    captureError(error, { source: "app_error_boundary" });
  }
  render() {
    return this.state.failed ? <ErrorScreen /> : this.props.children;
  }
}
