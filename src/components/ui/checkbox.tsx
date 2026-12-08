"use client";

import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

function Checkbox({ className, ...props }: CheckboxPrimitive.Root.Props) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        "inline-flex size-5 shrink-0 items-center justify-center rounded-[2px] border border-[var(--k1-line)] bg-[var(--k1-panel)] text-[var(--k1-ink)] outline-none hover:bg-[var(--k1-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dashed focus-visible:outline-[var(--k1-ink)] data-checked:bg-[var(--k1-select)] disabled:pointer-events-none disabled:border-[var(--k1-muted)] disabled:bg-[var(--k1-window)] disabled:text-[var(--k1-muted)]",
        className,
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator className="flex size-4 items-center justify-center">
        <Check aria-hidden="true" className="size-3.5" strokeWidth={3} />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}

export { Checkbox };
