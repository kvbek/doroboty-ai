import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, Outlet, useLocation } from "react-router";
import {
  LogOut,
  BriefcaseBusiness,
  UserRound,
  Bookmark,
  FileText,
  Users,
  Building2,
  Settings,
  LayoutDashboard,
  CircleHelp,
  type LucideIcon,
} from "lucide-react";
import { BrandMark } from "@/features/public/brand-mark";
import { buttonVariants } from "@/components/ui/button";
import { Window } from "@/components/window";
import { currentPerson, type Person } from "./model";
import { usePrototype } from "./store";
export function Notice({ children }: { children: ReactNode }) {
  return (
    <div role="status" className="prototype-notice">
      {children}
    </div>
  );
}
/** Shell strip that tells every visitor this is a prototype with fictional data. */
export function PrototypeStrip() {
  return (
    <p className="k1-proto-strip">
      <strong>Prototyp do ćwiczeń</strong> · firmy, oferty i osoby są fikcyjne · nie wpisuj
      prawdziwych danych · <Link to="/polityka-prywatnosci">jak działa prototyp</Link>
    </p>
  );
}
/** Page heading inside a K1 window, with an optional action on the right. */
export function PageTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="page-heading">
      <h1>{children}</h1>
      {action}
    </div>
  );
}
/** Empty or blocked state: one window with a sentence and a next-step key. */
export function Empty({ children, title = "Pusto" }: { children: ReactNode; title?: string }) {
  return (
    <Window title={title} className="k1-narrow">
      {children}
    </Window>
  );
}
export function NotFound() {
  return (
    <Window title="Błąd 404" className="k1-narrow">
      <h1>Nie znaleziono strony</h1>
      <p className="my-4">Ten adres nie prowadzi do dostępnej oferty lub aplikacji.</p>
      <Link className={buttonVariants()} to="/oferty">
        Wróć do ofert
      </Link>
    </Window>
  );
}
type Destination = { to: string; label: string; icon: LucideIcon; end?: boolean };

const guestKeys: Destination[] = [
  { to: "/oferty", label: "Oferty", icon: BriefcaseBusiness },
  { to: "/metodologia", label: "Metodologia", icon: CircleHelp },
  { to: "/auth/sign-in?audience=employer&next=/app/oferty", label: "Dla firm", icon: Building2 },
];
const candidateKeys: Destination[] = [
  { to: "/oferty", label: "Oferty", icon: BriefcaseBusiness },
  { to: "/app/zapisane", label: "Zapisane", icon: Bookmark },
  { to: "/app/aplikacje", label: "Aplikacje", icon: FileText },
  { to: "/app/profil", label: "Profil", icon: UserRound },
];
const employerKeys: Destination[] = [
  { to: "/app", label: "Przegląd", icon: LayoutDashboard, end: true },
  { to: "/app/oferty", label: "Moje oferty", icon: BriefcaseBusiness },
  { to: "/app/kandydaci", label: "Kandydaci", icon: Users },
  { to: "/app/organizacja", label: "Organizacja", icon: Building2 },
];
const operatorKeys: Destination[] = [
  { to: "/app/case", label: "Case study", icon: FileText },
  { to: "/oferty", label: "Oferty", icon: BriefcaseBusiness },
  { to: "/app/settings", label: "Ustawienia", icon: Settings },
];

/** Secondary destinations live in the person menu (▾), not in the menubar or dock. */
function personMenu(role: "candidate" | "employer" | "operator"): Destination[] {
  const settings = { to: "/app/settings", label: "Ustawienia", icon: Settings };
  const change = { to: "/auth/sign-in", label: "Zmień osobę", icon: LogOut };
  if (role === "candidate")
    return [
      { to: "/app", label: "Przegląd", icon: LayoutDashboard, end: true },
      { to: "/metodologia", label: "Metodologia", icon: CircleHelp },
      guestKeys[2],
      settings,
      change,
    ];
  if (role === "employer")
    return [
      { to: "/oferty", label: "Wszystkie oferty", icon: BriefcaseBusiness },
      { to: "/metodologia", label: "Metodologia", icon: CircleHelp },
      settings,
      change,
    ];
  return [{ to: "/metodologia", label: "Metodologia", icon: CircleHelp }, change];
}

function useIsCurrent() {
  const { pathname, search } = useLocation();
  return (destination: Destination) => {
    const [path, query = ""] = destination.to.split("?");
    if (path === "/auth/sign-in") {
      const audience = new URLSearchParams(search).get("audience");
      const wanted = new URLSearchParams(query).get("audience");
      return (
        pathname === path &&
        (wanted === "employer" ? audience === "employer" : audience !== "employer")
      );
    }
    if (destination.end || path === "/app") return pathname === path;
    return pathname === path || pathname.startsWith(`${path}/`);
  };
}

function KeyLink({
  destination,
  className,
  onClick,
}: {
  destination: Destination;
  className: string;
  onClick?: () => void;
}) {
  const isCurrent = useIsCurrent();
  const Icon = destination.icon;
  return (
    <Link
      className={className}
      to={destination.to}
      aria-current={isCurrent(destination) ? "page" : undefined}
      onClick={onClick}
    >
      <Icon aria-hidden="true" />
      <span>{destination.label}</span>
    </Link>
  );
}

function PersonMenu({ person }: { person: Person }) {
  const [open, setOpen] = useState(false);
  const { pathname, search } = useLocation();
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const [routeKey, setRouteKey] = useState(pathname + search);
  if (routeKey !== pathname + search) {
    setRouteKey(pathname + search);
    setOpen(false);
  }
  useEffect(() => {
    if (!open) return;
    const close = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);
  const role =
    person.role === "employer" ? "employer" : person.role === "operator" ? "operator" : "candidate";
  const zone =
    role === "candidate"
      ? "Strefa kandydata"
      : role === "employer"
        ? "Strefa pracodawcy"
        : "Case study";
  return (
    <div
      className="k1-person-wrap"
      ref={root}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          setOpen(false);
          button.current?.focus();
        }
      }}
    >
      <button
        ref={button}
        type="button"
        className="k1-person"
        aria-label={`${person.name}, otwórz menu`}
        aria-expanded={open}
        aria-controls="person-menu"
        onClick={() => setOpen(!open)}
      >
        <span className="k1-av" aria-hidden="true">
          {person.name[0]}
        </span>
        <span className="k1-person-name">{person.name}</span>
        <b aria-hidden="true">▾</b>
      </button>
      <div id="person-menu" className="k1-person-menu" hidden={!open}>
        <p className="k1-person-head">
          <span className="k1-kick">{zone}</span>
          <strong>{person.name}</strong>
          <span>{person.headline}</span>
        </p>
        <ul>
          {personMenu(role).map((destination) => (
            <li key={destination.to}>
              <KeyLink destination={destination} className="k1-menu-item" />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function Shell() {
  const { state, issue, error, clearError } = usePrototype();
  const person = currentPerson(state);
  const { pathname } = useLocation();
  const main = useRef<HTMLElement>(null);
  const lastPath = useRef(pathname);
  useEffect(() => {
    if (lastPath.current !== pathname) {
      clearError();
      main.current?.focus();
      window.scrollTo(0, 0);
      lastPath.current = pathname;
    }
  }, [pathname, clearError]);
  const keys =
    person?.role === "employer"
      ? employerKeys
      : person?.role === "operator"
        ? operatorKeys
        : person
          ? candidateKeys
          : guestKeys;
  const dock = person
    ? keys
    : [...guestKeys, { to: "/auth/sign-in?audience=candidate", label: "Osoba", icon: UserRound }];
  return (
    <div className="k1-desk">
      <a
        href="#main"
        className="skip-link"
        onClick={(e) => {
          e.preventDefault();
          main.current?.focus();
        }}
      >
        Przejdź do treści
      </a>
      <header className="k1-menubar">
        <Link className="k1-mb-brand" to="/" aria-label="DoRoboty.ai — strona główna">
          <BrandMark />
          <span>DoRoboty.ai</span>
        </Link>
        <nav aria-label="Główna nawigacja" className="k1-mb-nav">
          <ul className="k1-mb-keys">
            {keys.map((destination) => (
              <li key={destination.to}>
                <KeyLink destination={destination} className="k1-mi" />
              </li>
            ))}
          </ul>
          {person ? (
            <PersonMenu person={person} />
          ) : (
            <Link className="k1-person k1-person-ghost" to="/auth/sign-in?audience=candidate">
              <span className="k1-av" aria-hidden="true">
                ?
              </span>
              <span>Wybierz osobę</span>
            </Link>
          )}
        </nav>
      </header>
      <PrototypeStrip />
      <main id="main" ref={main} tabIndex={-1} className="k1-main outline-none">
        {issue && (
          <Notice>
            {issue}{" "}
            <Link className="underline" to="/app/settings">
              Ustawienia danych
            </Link>
          </Notice>
        )}
        {error && (
          <p className="prototype-error" role="alert">
            {error}
          </p>
        )}
        <div key={`${state.activePersonId}:${pathname}`}>
          <Outlet />
        </div>
      </main>
      <footer className="k1-footer">
        <p>
          <strong>DoRoboty.ai</strong> · praca dla ludzi, którzy potrafią z AI zbudować coś
          wartościowego · © {new Date().getFullYear()} od Superhero.tech
        </p>
        <nav aria-label="Stopka">
          <Link to="/oferty">Oferty</Link>
          <Link to="/metodologia">Metodologia</Link>
          <Link to="/polityka-prywatnosci">Prywatność</Link>
          <Link to="/auth/sign-in">Strefa case</Link>
        </nav>
      </footer>
      <nav className="k1-dock" aria-label="Nawigacja na telefonie">
        {dock.map((destination) => (
          <KeyLink key={destination.to} destination={destination} className="k1-dock-item" />
        ))}
      </nav>
    </div>
  );
}
