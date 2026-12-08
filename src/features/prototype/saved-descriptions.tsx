import { Window } from "@/components/window";
import { useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Button } from "@/components/ui/button";
import { dateTimeFormat } from "./format";
import type { SavedDescription } from "./model";
import { savedDescriptionName } from "./project-description";
import { ProjectDescriptionView } from "./project-description-view";
import { usePrototype } from "./store";

/**
 * Profile section for the candidate's Zapisane opisy projektów, newest first: preview of the four
 * answers, confirmed deletion with a logical focus successor, and an empty state.
 */
export function SavedDescriptionsSection({ items }: { items: SavedDescription[] }) {
  const { run } = usePrototype();
  const [pending, setPending] = useState<SavedDescription | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const summaries = useRef(new Map<string, HTMLElement | null>());

  function remove(item: SavedDescription) {
    const index = items.findIndex((x) => x.id === item.id);
    const successor = items[index + 1] ?? items[index - 1];
    if (!run({ type: "delete_description", id: item.id })) return;
    setAnnouncement("Usunięto zapisany opis projektu. Wysłane aplikacje się nie zmieniły.");
    window.setTimeout(() => {
      const target = successor ? summaries.current.get(successor.id) : null;
      (target ?? heading.current)?.focus();
    }, 0);
  }

  return (
    <Window
      title="Opisy projektów"
      className="saved-descriptions"
      aria-labelledby="saved-descriptions-title"
    >
      <h2 id="saved-descriptions-title" ref={heading} tabIndex={-1}>
        Zapisane opisy projektów
      </h2>
      {items.length ? (
        <>
          <p className="application-help">
            Opisy zapisane podczas aplikowania. Możesz ich użyć w kolejnych aplikacjach.
          </p>
          <ul className="saved-descriptions-list">
            {items.map((item) => {
              const name = savedDescriptionName(item.description);
              return (
                <li key={item.id} className="saved-description-item">
                  <div className="saved-description-head">
                    <div>
                      <strong>{name}</strong>
                      <span>
                        Zapisano:{" "}
                        <time dateTime={item.savedAt}>
                          {dateTimeFormat.format(new Date(item.savedAt))}
                        </time>
                      </span>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      aria-label={`Usuń: ${name}`}
                      onClick={() => setPending(item)}
                    >
                      Usuń
                    </Button>
                  </div>
                  <details className="saved-description-preview">
                    <summary
                      ref={(element) => {
                        summaries.current.set(item.id, element);
                      }}
                    >
                      Pokaż odpowiedzi
                      <ChevronDown size={16} aria-hidden="true" />
                    </summary>
                    <ProjectDescriptionView description={item.description} />
                  </details>
                </li>
              );
            })}
          </ul>
        </>
      ) : (
        <p className="application-help">
          Nie masz zapisanych opisów. Możesz zapisać opis podczas aplikowania na ofertę.
        </p>
      )}
      <p role="status" className="sr-only">
        {announcement}
      </p>
      <ConfirmDialog
        open={pending !== null}
        onOpenChange={(value) => {
          if (!value) setPending(null);
        }}
        title="Usunąć zapisany opis?"
        description="Wysłane aplikacje się nie zmienią."
        label="Usuń opis"
        pending={false}
        onConfirm={() => {
          const item = pending;
          setPending(null);
          if (item) remove(item);
        }}
      />
    </Window>
  );
}
