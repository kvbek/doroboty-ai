import { useState } from "react";
import { ChoiceGroup } from "@/components/choice-group";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";
import { MAX_SAVED_DESCRIPTIONS, type SavedDescription } from "./model";
import {
  savedDescriptionName,
  type ProjectDescription,
  type ProjectDescriptionDraft,
} from "./project-description";
import { cleanProjectDescription, validateProjectDescription } from "./project-description-form";
import { usePrototype } from "./store";

const NEW = "new";

/**
 * "Zapisz opis na koncie": saves a complete Opis projektu as a Zapisany opis projektu. With
 * existing saved descriptions a named dialog offers saving as new (up to the limit) or replacing one.
 */
export function SaveDescriptionControl({
  description,
  saved,
  preselectId,
  disabled,
  onInvalid,
  onSaved,
}: {
  description: ProjectDescriptionDraft;
  /** The candidate's own saved descriptions, newest first. */
  saved: SavedDescription[];
  /** A saved description the form was loaded from, offered for replacement first. */
  preselectId?: string;
  disabled: boolean;
  onInvalid: () => void;
  onSaved: (message: string) => void;
}) {
  const { run } = usePrototype();
  const [open, setOpen] = useState(false);
  const atLimit = saved.length >= MAX_SAVED_DESCRIPTIONS;
  const defaultChoice =
    preselectId && saved.some((item) => item.id === preselectId)
      ? preselectId
      : atLimit
        ? saved[0]?.id
        : NEW;
  const [choice, setChoice] = useState<string | undefined>(defaultChoice);
  const complete = cleanProjectDescription(description) as ProjectDescription;

  function save(replaceId?: string) {
    if (run({ type: "save_description", description: complete, replaceId })) {
      setOpen(false);
      onSaved(
        replaceId ? "Zastąpiono zapisany opis projektu." : "Zapisano opis projektu na koncie.",
      );
    }
  }

  return (
    <section className="application-form-section project-save" aria-labelledby="project-save-title">
      <h3 id="project-save-title" className="sr-only">
        Zapisz opis na koncie
      </h3>
      <p className="application-help">
        Zapisany opis możesz wykorzystać w kolejnych aplikacjach. Zapis na koncie nie wysyła
        aplikacji.
      </p>
      <Button
        type="button"
        variant="outline"
        disabled={disabled}
        onClick={() => {
          if (Object.keys(validateProjectDescription(description)).length) {
            onInvalid();
            return;
          }
          if (!saved.length) {
            save();
            return;
          }
          setChoice(defaultChoice);
          setOpen(true);
        }}
      >
        Zapisz opis na koncie
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="save-description-dialog">
          <DialogTitle>Zapisz opis na koncie</DialogTitle>
          <DialogDescription>
            Zapisz ten opis jako nowy albo zastąp nim jeden z zapisanych opisów.
          </DialogDescription>
          <ChoiceGroup
            legend="Co zrobić z opisem?"
            name="save-description-choice"
            layout="stacked"
            options={[
              { value: NEW, label: "Zapisz jako nowy", disabled: atLimit },
              ...saved.map((item) => ({
                value: item.id,
                label: `Zastąp: ${savedDescriptionName(item.description)}`,
              })),
            ]}
            value={choice}
            onChange={setChoice}
          />
          {atLimit && (
            <p className="application-help" role="note">
              Masz już {MAX_SAVED_DESCRIPTIONS} zapisanych opisów. Zastąp jeden albo usuń go na
              profilu.
            </p>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Anuluj
            </Button>
            <Button
              type="button"
              disabled={!choice}
              onClick={() => save(choice === NEW ? undefined : choice)}
            >
              {choice && choice !== NEW ? "Zastąp opis" : "Zapisz opis"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}

/**
 * "Użyj zapisanego opisu": copies one of the candidate's Zapisane opisy projektów into the four
 * questions. Replacing answers already in the form asks for confirmation first.
 */
export function UseSavedDescriptionControl({
  saved,
  formHasAnswers,
  disabled,
  onUse,
}: {
  saved: SavedDescription[];
  formHasAnswers: boolean;
  disabled: boolean;
  onUse: (item: SavedDescription) => void;
}) {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState<SavedDescription | null>(null);
  if (!saved.length) return null;
  return (
    <section
      className="application-form-section project-use-saved"
      aria-labelledby="project-use-saved-title"
    >
      <h3 id="project-use-saved-title" className="project-use-saved-title">
        Zapisane opisy projektów
      </h3>
      <p className="application-help">
        Masz zapisane opisy. Możesz wczytać jeden i dopasować go do tej oferty; zapisany opis się
        nie zmieni.
      </p>
      <Button type="button" variant="outline" disabled={disabled} onClick={() => setOpen(true)}>
        Użyj zapisanego opisu
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="save-description-dialog">
          <DialogTitle>Użyj zapisanego opisu</DialogTitle>
          <DialogDescription>
            Wybierz opis, który pasuje do tej oferty. Odpowiedzi skopiujemy do formularza.
          </DialogDescription>
          <ul className="saved-descriptions-list">
            {saved.map((item) => (
              <li key={item.id} className="saved-description-choice">
                <strong>{savedDescriptionName(item.description)}</strong>
                <Button
                  type="button"
                  variant="outline"
                  aria-label={`Użyj: ${savedDescriptionName(item.description)}`}
                  onClick={() => {
                    setOpen(false);
                    if (formHasAnswers) setPending(item);
                    else onUse(item);
                  }}
                >
                  Użyj
                </Button>
              </li>
            ))}
          </ul>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Anuluj
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <ConfirmDialog
        open={pending !== null}
        onOpenChange={(value) => {
          if (!value) setPending(null);
        }}
        title="Zastąpić obecne odpowiedzi?"
        description="Odpowiedzi i tekst aplikacji w formularzu zostaną zastąpione zapisanym opisem. Tekst aplikacji złożymy od nowa."
        label="Zastąp odpowiedzi"
        pending={false}
        onConfirm={() => {
          if (pending) onUse(pending);
          setPending(null);
        }}
      />
    </section>
  );
}
