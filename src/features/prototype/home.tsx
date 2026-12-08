import { Link } from "react-router";
import { buttonVariants } from "@/components/ui/button";
import { DateStamp, Window } from "@/components/window";
import { JobCard } from "@/features/jobs/job-card";
import { usePrototype } from "./store";
import { publishedJobs } from "./model";

import peopleArt from "../../../docs/design-system/agent-kit/assets/people.png";

const categories = [
  {
    slug: "build",
    label: "Build",
    description: "Tworzysz modele, systemy i produkty wykorzystujące AI.",
  },
  {
    slug: "apply",
    label: "Apply",
    description: "Używasz AI, żeby lepiej wykonywać swoją właściwą pracę.",
  },
  {
    slug: "lead",
    label: "Lead",
    description: "Prowadzisz zmianę, decyzje i zespoły w świecie AI.",
  },
] as const;

/** A1 · orient / invite: one wide window, three numbered choices, latest roles. */
export default function HomePage() {
  const { state } = usePrototype();
  const jobs = publishedJobs(state);
  const latestJobs = jobs.slice(0, 4);
  const companies = new Set(jobs.map((job) => job.companyId)).size;
  const newest = [...jobs].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))[0];

  return (
    <div className="k1-home">
      <Window
        title="Witaj"
        aria-labelledby="home-title"
        className="k1-home-intro"
        footer={
          <>
            {jobs.length} ofert · {companies} firmy
            {newest && (
              <>
                {" "}
                · ostatnia oferta <DateStamp date={newest.publishedAt} />
              </>
            )}
          </>
        }
      >
        <div className="home-hero">
          <div>
            <p className="k1-kick">Dobra robota. Z AI w środku.</p>
            <h1 id="home-title" className="k1-hero k1-hero-xl">
              Praca dla ludzi, którzy dowożą z AI.
            </h1>
            <p className="k1-lede">
              Wyselekcjonowane role, w których AI jest częścią odpowiedzialności, decyzji i wyniku
              pracy — nie dopiskiem w employer brandingu.
            </p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <Link to="/oferty" className={buttonVariants({ size: "lg" })}>
                Zobacz oferty →
              </Link>
              <Link
                to="/metodologia"
                className={buttonVariants({ size: "lg", variant: "outline" })}
              >
                Jak wybieramy role
              </Link>
            </div>
          </div>
          <img
            className="home-art k1-ill"
            src={peopleArt}
            alt="Dwie osoby pracujące razem z laptopem"
          />
        </div>
      </Window>

      <Window title="Trzy sposoby pracy z AI" aria-labelledby="ways-title" panel={false}>
        <div className="home-section-heading">
          <h2 id="ways-title">Build. Apply. Lead.</h2>
          <p className="k1-m">Każda oferta należy do jednej z trzech kategorii.</p>
        </div>
        <div className="k1-cards three home-ways">
          {categories.map((category, index) => {
            const count = jobs.filter((job) => job.category === category.slug).length;
            return (
              <article key={category.slug} className="prototype-panel">
                <span className="k1-kick">0{index + 1}</span>
                <h3>{category.label}</h3>
                <p className="mt-2 mb-4 text-sm leading-relaxed">{category.description}</p>
                <Link
                  className={buttonVariants({ variant: "outline", size: "sm" })}
                  to={`/oferty?category=${category.slug}`}
                  aria-label={`Przeglądaj role ${category.label}, ofert: ${count}`}
                >
                  Przeglądaj role <span className="k1-count">{count}</span>
                </Link>
              </article>
            );
          })}
        </div>
      </Window>

      <Window
        title="Aktualne role"
        aria-labelledby="latest-title"
        panel={false}
        footer={`${latestJobs.length} z ${jobs.length} ofert`}
      >
        <div className="home-section-heading">
          <h2 id="latest-title">Najnowsze oferty</h2>
          <Link className={buttonVariants({ size: "sm" })} to="/oferty">
            Wszystkie oferty <span className="k1-count">{jobs.length}</span>
          </Link>
        </div>
        <div className="k1-panel k1-panel-flush">
          <div className="pp-job-list">
            {latestJobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        </div>
      </Window>
    </div>
  );
}
