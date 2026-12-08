import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/** K1 status pill: ink contour on the panel, sans 12px; pair status colour with a symbol or word. */
const badgeVariants = cva(
  "group/badge inline-flex min-h-[20px] w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-full border border-[var(--k1-ink)] px-2 text-[12px] leading-[18px] font-normal whitespace-nowrap outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dashed focus-visible:outline-[var(--k1-ink)] aria-invalid:outline-2 aria-invalid:outline-[var(--k1-error)] [&>svg]:pointer-events-none [&>svg]:size-3!",
  {
    variants: {
      variant: {
        default: "bg-[var(--k1-key)] text-[var(--k1-key-ink)]",
        secondary: "bg-[var(--k1-panel)] text-[var(--k1-ink)]",
        destructive: "bg-[var(--k1-panel)] text-[var(--k1-error)]",
        outline: "bg-transparent text-[var(--k1-ink)]",
        ghost: "border-transparent text-[var(--k1-muted)]",
        link: "border-0 text-[var(--k1-ink)] underline-offset-4 hover:underline",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

function Badge({
  className,
  variant = "default",
  render,
  ...props
}: useRender.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        className: cn(badgeVariants({ variant }), className),
      },
      props,
    ),
    render,
    state: {
      slot: "badge",
      variant,
    },
  });
}

export { Badge, badgeVariants };
