import type { Ref } from "react";

export type ChoiceOption<T extends string> = { value: T; label: string; disabled?: boolean };

/**
 * Single-choice group: a named fieldset of native radios styled as outlined options with the
 * ink selected state. Native radios provide Tab entry and arrow-key selection.
 */
export function ChoiceGroup<T extends string>({
  legend,
  name,
  options,
  value,
  onChange,
  disabled,
  error,
  errorId,
  inputRef,
  layout = "inline",
}: {
  legend: string;
  name: string;
  options: readonly ChoiceOption<T>[];
  value: T | undefined;
  onChange: (value: T) => void;
  disabled?: boolean;
  error?: string;
  errorId?: string;
  /** Receives the radio that should take focus for validation: the selected one, else the first. */
  inputRef?: Ref<HTMLInputElement>;
  /** `stacked` lists long options one per row. */
  layout?: "inline" | "stacked";
}) {
  const focusIndex = Math.max(
    0,
    options.findIndex((option) => option.value === value),
  );
  return (
    <fieldset
      className="choice-group"
      role="radiogroup"
      aria-labelledby={`${name}-legend`}
      aria-describedby={error ? errorId : undefined}
      aria-invalid={error ? true : undefined}
    >
      <legend id={`${name}-legend`}>{legend}</legend>
      <div
        className={
          layout === "stacked" ? "choice-options choice-options-stacked" : "choice-options"
        }
      >
        {options.map((option, index) => (
          <label key={option.value} className="choice-option">
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              disabled={disabled || option.disabled}
              ref={index === focusIndex ? inputRef : undefined}
              onChange={() => onChange(option.value)}
            />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
      {error && (
        <p id={errorId} className="error-message" role="alert">
          {error}
        </p>
      )}
    </fieldset>
  );
}
