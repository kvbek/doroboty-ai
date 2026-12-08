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

/**
 * Multiple-choice group: a named fieldset of native checkboxes with the same chip styling as
 * ChoiceGroup. An optional `exclusive` option clears the others when chosen and is cleared when
 * another option is chosen.
 */
export function MultiChoiceGroup<T extends string>({
  legend,
  name,
  options,
  value,
  onChange,
  exclusive,
  hint,
  disabled,
  error,
  errorId,
  inputRef,
}: {
  legend: string;
  name: string;
  options: readonly ChoiceOption<T>[];
  value: readonly T[] | undefined;
  onChange: (value: T[]) => void;
  exclusive?: T;
  /** Short instruction shown under the legend, e.g. that several options can be chosen. */
  hint?: string;
  disabled?: boolean;
  error?: string;
  errorId?: string;
  /** Receives the checkbox that should take focus for validation: the first checked, else the first. */
  inputRef?: Ref<HTMLInputElement>;
}) {
  const selected = value ?? [];
  const focusIndex = Math.max(
    0,
    options.findIndex((option) => selected.includes(option.value)),
  );
  const toggle = (item: T, checked: boolean) => {
    if (!checked) return onChange(selected.filter((current) => current !== item));
    if (item === exclusive) return onChange([item]);
    // Keep the options' order so the stored answer does not depend on click order.
    const next = new Set([...selected.filter((current) => current !== exclusive), item]);
    onChange(options.map((option) => option.value).filter((option) => next.has(option)));
  };
  const hintId = hint ? `${name}-hint` : undefined;
  return (
    <fieldset
      className="choice-group"
      aria-describedby={
        [hintId, error ? errorId : undefined].filter(Boolean).join(" ") || undefined
      }
      aria-invalid={error ? true : undefined}
    >
      <legend id={`${name}-legend`}>{legend}</legend>
      {hint && (
        <p id={hintId} className="choice-hint">
          {hint}
        </p>
      )}
      <div className="choice-options">
        {options.map((option, index) => (
          <label key={option.value} className="choice-option">
            <input
              type="checkbox"
              name={name}
              value={option.value}
              checked={selected.includes(option.value)}
              disabled={disabled || option.disabled}
              ref={index === focusIndex ? inputRef : undefined}
              onChange={(event) => toggle(option.value, event.target.checked)}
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
