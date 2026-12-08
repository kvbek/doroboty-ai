import * as React from "react";
import { Input as InputPrimitive } from "@base-ui/react/input";
import { cn } from "@/lib/utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        "min-h-10 py-2 leading-6 file:inline-flex file:border-0 file:bg-transparent file:font-medium file:text-[var(--k1-ink)] disabled:pointer-events-none w-full min-w-0 rounded-[2px] border border-[var(--k1-line)] bg-[var(--k1-panel)] px-3 font-mono text-[15px] text-[var(--k1-ink)] outline-none placeholder:text-[var(--k1-muted)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dashed focus-visible:outline-[var(--k1-ink)] disabled:cursor-not-allowed disabled:bg-[var(--k1-window)] disabled:text-[var(--k1-muted)] aria-invalid:border-[var(--k1-error)] aria-invalid:shadow-[0_0_0_1px_var(--k1-error)] read-only:border-dashed read-only:bg-[var(--k1-window)] pointer-coarse:text-base",
        className,
      )}
      {...props}
    />
  );
}

export { Input };
