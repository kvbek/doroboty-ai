import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/**
 * K1 keys: contour plus a thicker bottom edge, mono uppercase labels, dashed focus.
 * `default` is the black primary key (one per window); `outline`/`secondary` are light keys;
 * `ghost` is a quiet key for icon toggles; `destructive` keeps the light face with error ink.
 */
const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-[8px] border border-b-4 border-[var(--k1-ink)] text-center font-mono font-bold tracking-[0.06em] uppercase outline-none select-none [text-wrap:balance] transition-[transform,background-color,color,border-width] duration-75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dashed focus-visible:outline-[var(--k1-ink)] active:not-aria-[haspopup]:translate-y-[3px] active:not-aria-[haspopup]:border-b disabled:pointer-events-none disabled:border-b disabled:border-[var(--k1-muted)] disabled:bg-[var(--k1-window)] disabled:text-[var(--k1-muted)] disabled:opacity-100 aria-invalid:outline-2 aria-invalid:outline-[var(--k1-error)] aria-pressed:bg-[var(--k1-select)] aria-pressed:[--control-hover-bg:var(--k1-select)] [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "border-[var(--k1-line)] bg-[var(--k1-key)] text-[var(--k1-key-ink)] [--control-hover-bg:#000] [--control-hover-text:var(--k1-key-ink)]",
        outline:
          "bg-[var(--k1-panel)] text-[var(--k1-ink)] [--control-hover-bg:var(--k1-hover)] aria-expanded:bg-[var(--k1-select)]",
        secondary:
          "bg-[var(--k1-window)] text-[var(--k1-ink)] [--control-hover-bg:var(--k1-hover)] aria-expanded:bg-[var(--k1-select)]",
        ghost:
          "border-transparent bg-transparent text-[var(--k1-ink)] [--control-hover-bg:var(--k1-hover)] hover:border-[var(--k1-ink)] active:not-aria-[haspopup]:translate-y-0",
        destructive:
          "bg-[var(--k1-panel)] text-[var(--k1-error)] [--control-hover-bg:var(--k1-hover)] [--control-hover-text:var(--k1-error)]",
        link: "border-0 bg-transparent px-0 font-sans font-semibold tracking-normal normal-case text-[var(--k1-ink)] underline underline-offset-4 [--control-hover-bg:transparent] active:not-aria-[haspopup]:translate-y-0",
      },
      size: {
        default: "min-h-10 gap-2 px-4 pt-[7px] pb-[5px] text-[13px] leading-5",
        xs: "min-h-7 gap-1 rounded-[6px] border-b-[3px] px-2.5 pt-1 pb-0.5 text-[11px] leading-4 [&_svg:not([class*='size-'])]:size-3",
        sm: "min-h-8 gap-1.5 border-b-[3px] px-3 pt-1 pb-0.5 text-[11px] leading-4 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "min-h-11 gap-2 px-5 pt-2 pb-1.5 text-[13px] leading-5",
        icon: "size-11 p-0",
        "icon-xs": "size-7 rounded-[6px] border-b-[3px] p-0 [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-9 border-b-[3px] p-0 [&_svg:not([class*='size-'])]:size-3.5",
        "icon-lg": "size-12 p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
