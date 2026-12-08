import { Link } from "react-router";
import { Bookmark } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { DateStamp } from "@/components/window";
import { usePrototype } from "@/features/prototype/store";
import type { JobWithCompany } from "./types";
import { categoryLabels, functionLabels, remoteLabels, seniorityLabels } from "./presentation";
import { CompanyLogo } from "./company-logo";
import { SalaryFact } from "./salary-fact";

/** K1 list row: initial · kicker · title link · metadata, with stamp + salary on the right. */
export function JobCard({ job, saved }: { job: JobWithCompany; saved?: boolean }) {
  const { run } = usePrototype();
  return (
    <article className="pp-job-card">
      <CompanyLogo company={job.company} />
      <div className="pp-job-main">
        <p className="pp-job-topline">
          <Link className="pp-job-company" to={`/firmy/${job.company.slug}`}>
            {job.company.name}
          </Link>
          <span className="pp-separator" aria-hidden="true">
            /
          </span>
          <span className="pp-job-category">{categoryLabels[job.category]}</span>
        </p>
        <h3 className="pp-job-title">
          <Link to={`/oferty/${job.slug}`}>{job.title}</Link>
        </h3>
        <p className="pp-job-facts">
          {[
            job.locations.join(" / "),
            remoteLabels[job.remoteStatus],
            seniorityLabels[job.seniority],
            functionLabels[job.function],
          ].join(" · ")}
        </p>
      </div>
      <div className="pp-job-side">
        <DateStamp date={job.publishedAt} />
        <SalaryFact job={job} />
        <div className="pp-job-actions">
          {saved !== undefined && (
            <Button
              className="pp-save-button"
              variant="outline"
              size="icon-sm"
              aria-label={`Zapisz ofertę: ${job.title}`}
              aria-pressed={saved}
              onClick={() => run({ type: "toggle_saved", jobId: job.id })}
            >
              <Bookmark className={saved ? "fill-current" : undefined} />
            </Button>
          )}
          <Link
            className={buttonVariants({ variant: "outline", size: "sm" })}
            to={`/oferty/${job.slug}`}
          >
            Zobacz rolę
          </Link>
        </div>
      </div>
    </article>
  );
}
