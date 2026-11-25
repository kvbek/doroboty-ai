import type { Ref } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Field } from "./field";
import { MIN_APPLICATION_ANSWER_LENGTH } from "./model";

/** Editable answer area of the candidate application form. The page owns state and submission. */
export function ApplicationAnswerField({
  value,
  onChange,
  disabled,
  invalid,
  inputRef,
}: {
  value: string;
  onChange: (value: string) => void;
  disabled: boolean;
  invalid: boolean;
  inputRef: Ref<HTMLTextAreaElement>;
}) {
  const length = value.trim().length;
  return (
    <section
      className="application-form-section application-answer"
      aria-label="Odpowiedź do aplikacji"
    >
      <Field label="Dlaczego pasujesz do tej roli?">
        <Textarea
          disabled={disabled}
          ref={inputRef}
          required
          minLength={MIN_APPLICATION_ANSWER_LENGTH}
          maxLength={12000}
          aria-invalid={invalid || undefined}
          aria-describedby="application-answer-help"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      </Field>
      <p
        id="application-answer-help"
        role={invalid ? "alert" : undefined}
        className={invalid ? "error-message" : "text-sm text-muted-foreground"}
      >
        {invalid
          ? `Odpowiedź jest za krótka. Wpisz co najmniej ${MIN_APPLICATION_ANSWER_LENGTH} znaków (obecnie: ${length}).`
          : `Minimum ${MIN_APPLICATION_ANSWER_LENGTH} znaków. Obecnie: ${length}.`}
      </p>
    </section>
  );
}
