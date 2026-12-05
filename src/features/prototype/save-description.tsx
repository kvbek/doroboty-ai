import { useState } from "react";
import { ChoiceGroup } from "@/components/choice-group";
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
