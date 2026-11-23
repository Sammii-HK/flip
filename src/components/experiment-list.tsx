import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { demoExperiments, sampleStats } from "@/lib/demo";
import { AllocationBar } from "@/components/allocation-bar";
export function ExperimentList() {
  return (
    <div className="mt-7 grid gap-4">
      {demoExperiments.map((experiment) => (
        <Link
          key={experiment.id}
          href={`/dashboard/experiments/${experiment.id}`}
          className="surface group p-5 sm:p-6"
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="pill capitalize">{experiment.status}</span>
              <h2 className="mt-4 text-xl font-medium">{experiment.name}</h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-fg">
                {experiment.description}
              </p>
            </div>
            <ArrowUpRight
              size={20}
              aria-hidden
              className="text-muted-fg group-hover:text-accent"
            />
          </div>
          <div className="mt-6 flex flex-wrap gap-x-7 gap-y-2 border-t border-border pt-4 text-xs text-muted-fg">
            <span>{experiment.variants.length} variants</span>
            <span>
              {sampleStats(experiment).totalExposures.toLocaleString()} visitors
            </span>
            <span>Goal: {experiment.goalEvent}</span>
            <span>
              {experiment.variants.map((v) => v.weight).join(" / ")} allocation
            </span>
          </div>
          <AllocationBar variants={experiment.variants} className="mt-4" />
        </Link>
      ))}
    </div>
  );
}
