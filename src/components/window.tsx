import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * K1 task window: cream surface with a pure black contour, a folder tab with `№` and a short
 * title, an optional header slot for one real window action and a mono status footer.
 * The tab is a visual label; page and section headings stay inside the content.
 */
export function Window({
  title,
  number,
  action,
  footer,
  panel = true,
  panelClassName,
  className,
  children,
  as: Tag = "section",
  ...props
}: Omit<ComponentProps<"section">, "title" | "ref"> & {
  title: ReactNode;
  number?: string;
  action?: ReactNode;
  footer?: ReactNode;
  /** Wrap children in a white content panel (default) or render them directly on the window. */
  panel?: boolean | "flush";
  panelClassName?: string;
  as?: "section" | "article" | "aside" | "div" | "header" | "nav";
}) {
  return (
    <Tag className={cn("k1-win", className)} {...props}>
      <div className="k1-tab">
        <span className="k1-tabno" aria-hidden="true">
          №{number ? ` ${number}` : ""}
        </span>
        <span className="k1-tab-title">{title}</span>
      </div>
      {action && <div className="k1-hd">{action}</div>}
      {panel ? (
        <div className={cn("k1-panel", panel === "flush" && "k1-panel-flush", panelClassName)}>
          {children}
        </div>
      ) : (
        children
      )}
      {footer && <div className="k1-foot">{footer}</div>}
    </Tag>
  );
}

/** Short horizontal red date stamp; the full date goes in `title` and the accessible text. */
export function DateStamp({ date, prefix }: { date: string; prefix?: string }) {
  const value = new Date(date);
  const full = new Intl.DateTimeFormat("pl-PL").format(value);
  const short = new Intl.DateTimeFormat("pl-PL", { day: "2-digit", month: "2-digit" }).format(
    value,
  );
  return (
    <time className="k1-stamp" dateTime={date.slice(0, 10)} title={full}>
      <span aria-hidden="true">{prefix ? `${prefix} ${short}` : short}</span>
      <span className="sr-only">{prefix ? `${prefix} ${full}` : full}</span>
    </time>
  );
}
