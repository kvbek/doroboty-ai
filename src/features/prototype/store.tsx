import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { initialState, transition, type Action, type State } from "./model";
import { STORAGE_KEY, parseState, readState, saveState, type StoragePort } from "./storage";
import { analyticsEventFor } from "./analytics-events";
import { setContext, track } from "@/lib/analytics";
function browserStorage(): StoragePort | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}
function useStore() {
  const [loaded] = useState(() => readState(browserStorage()));
  const [state, setState] = useState(loaded.state);
  const [issue, setIssue] = useState(loaded.issue);
  const [error, setError] = useState("");
  const [blocked, setBlocked] = useState(loaded.blocked);
  const latest = useRef(state);
  /** True while this tab holds changes that are only in memory (save blocked or failed). */
  const unsaved = useRef(false);
  function commit(next: State, replace = false) {
    latest.current = next;
    setState(next);
    setError("");
    if (blocked && !replace) {
      unsaved.current = true;
      return;
    }
    try {
      saveState(browserStorage(), next);
      unsaved.current = false;
      setIssue("");
      if (replace) setBlocked(false);
    } catch (e) {
      unsaved.current = true;
      setIssue((e as Error).message);
    }
  }
  function run(action: Action) {
    try {
      const before = latest.current;
      commit(transition(before, action));
      // Analytics must never turn a saved change into a visible error.
      try {
        const event = analyticsEventFor(action, before);
        if (event) track(event.name, event.properties);
        if (event?.name === "persona_selected" || event?.name === "persona_cleared")
          setContext({ persona_role: (event.properties.role as string | null) ?? null });
      } catch {
        // Ignored: the scenario change is already committed.
      }
      return true;
    } catch (e) {
      setError(
        e instanceof Error && e.name !== "ZodError"
          ? e.message
          : "Sprawdź poprawność i długość wprowadzonych danych.",
      );
      return false;
    }
  }
  function importState(raw: string) {
    try {
      const next = parseState(raw);
      commit(next, true);
      track("scenario_imported");
      return true;
    } catch (e) {
      setError((e as Error).message);
      return false;
    }
  }
  useEffect(() => {
    document.documentElement.classList.remove("dark");
  }, []);
  // Another tab saved the scenario: adopt it so this tab's next save does not discard it.
  // Each tab keeps its own selected person, so a candidate and an employer can work side by side.
  useEffect(() => {
    function adopt(event: StorageEvent) {
      if (event.key !== STORAGE_KEY || event.newValue === null) return;
      if (event.storageArea !== browserStorage()) return;
      if (unsaved.current) {
        // Never replace work that exists only in this tab's memory.
        setIssue(
          "Inna karta zapisała nowsze dane, a ta karta ma niezapisane zmiany. Wyeksportuj je w ustawieniach, zanim odświeżysz stronę.",
        );
        return;
      }
      let next: State;
      try {
        next = parseState(event.newValue);
      } catch {
        return;
      }
      const own = latest.current.activePersonId;
      if (own === null || next.people.some((person) => person.id === own))
        next = { ...next, activePersonId: own };
      latest.current = next;
      setState(next);
      setBlocked(false);
      setIssue("");
    }
    window.addEventListener("storage", adopt);
    return () => window.removeEventListener("storage", adopt);
  }, []);
  return {
    state,
    issue,
    error,
    blocked,
    original: loaded.original,
    run,
    importState,
    clearError: () => setError(""),
    reset: () => {
      commit(initialState(), true);
      track("scenario_reset");
    },
  };
}
type Store = ReturnType<typeof useStore>;
const Context = createContext<Store | null>(null);
export function PrototypeProvider({ children }: { children: ReactNode }) {
  const store = useStore();
  return <Context.Provider value={store}>{children}</Context.Provider>;
}
export function usePrototype() {
  const store = useContext(Context);
  if (!store) throw new Error("PrototypeProvider is required");
  return store;
}
