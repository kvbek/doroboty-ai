import { useState, type Ref } from "react";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { EditedTextMarker } from "./application-answer";
import { MIN_APPLICATION_ANSWER_LENGTH } from "./model";

/**
 * Editable Tekst aplikacji. The page owns the composition, the edit state and submission; this
 * section shows the text, the edited marker, the answers-changed notice and the recompose action.
 */
export function ApplicationTextField({
  value,
  editedAt,
  answersChanged,
  onChange,
  onRecompose,
  disabled,
  invalid,
  inputRef,
}: {
  value: string;
  /** Set only for an Edytowany tekst aplikacji. */
  editedAt?: string;
  answersChanged: boolean;
  onChange: (value: string) => void;
  onRecompose: () => void;
  disabled: boolean;
  invalid: boolean;
  inputRef: Ref<HTMLTextAreaElement>;
}) {
  const [confirming, setConfirming] = useState(false);
  const length = value.trim().length;
  const describedBy = [
    "application-text-help",
    editedAt && "application-text-edited",
    invalid ? "application-text-error" : "application-text-count",
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <section
      className="application-form-section application-text"
      aria-labelledby="application-text-title"
    >
      <h3 id="application-text-title">Tekst aplikacji</h3>
      <p className="application-help" id="application-text-help">
        Ten tekst złożyliśmy wyłącznie z Twoich odpowiedzi. Nie dopisaliśmy ogólnych zdań, nie
        zmieniliśmy Twojej roli i nie dodaliśmy liczb. Możesz go poprawić.
      </p>
      {editedAt && (
        <div id="application-text-edited">
          <EditedTextMarker at={editedAt} />
        </div>
      )}
      <Textarea
        id="application-text"
        ref={inputRef}
        aria-labelledby="application-text-title"
        aria-describedby={describedBy}
        aria-invalid={invalid || undefined}
        maxLength={12000}
        rows={6}
        disabled={disabled}
        placeholder="Tekst pojawi się, gdy odpowiesz na pytania."
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      {invalid ? (
        <p id="application-text-error" className="error-message" role="alert">
          Tekst aplikacji jest za krótki. Wpisz co najmniej {MIN_APPLICATION_ANSWER_LENGTH} znaków
          (obecnie: {length}).
        </p>
      ) : (
        <p id="application-text-count" className="application-help application-text-count">
          Minimum {MIN_APPLICATION_ANSWER_LENGTH} znaków. Obecnie: {length}.
        </p>
      )}
      {answersChanged && (
        <div className="application-text-changed" role="status">
          <p>Twoje odpowiedzi zmieniły się po edycji tekstu.</p>
          <Button
            type="button"
            variant="outline"
            disabled={disabled}
            onClick={() => setConfirming(true)}
          >
            Złóż tekst od nowa
          </Button>
        </div>
      )}
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title="Złożyć tekst od nowa?"
        description="Twoje poprawki w tekście aplikacji zostaną zastąpione tekstem złożonym z aktualnych odpowiedzi."
        label="Złóż od nowa"
        pending={false}
        onConfirm={() => {
          setConfirming(false);
          onRecompose();
        }}
      />
    </section>
  );
}
