import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Info } from "lucide-react";
import { demoExperiments, sampleStats } from "@/lib/demo";
import { ExperimentControls } from "@/components/experiment-controls";
export default async function ExperimentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const experiment = demoExperiments.find((value) => value.id === id);
  if (!experiment) notFound();
  const stats = sampleStats(experiment);
  return (
    <div>
      <Link href="/dashboard/experiments" className="text-link mb-6">
        <ArrowLeft size={15} aria-hidden />
        All experiments
      </Link>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="eyebrow">Experiment</p>
          <h1 className="hero-heading">{experiment.name}</h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-fg">
            {experiment.description}
          </p>
        </div>
        <ExperimentControls status={experiment.status} />
      </div>
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {[
          {
            label: "Unique visitors",
            value: stats.totalExposures.toLocaleString(),
          },
          {
            label: "Unique goal conversions",
            value: stats.totalConversions.toLocaleString(),
          },
          { label: "Configured goal", value: experiment.goalEvent },
        ].map((item) => (
          <div key={item.label} className="surface p-5">
            <p className="text-xs text-muted-fg">{item.label}</p>
            <p className="mt-3 text-2xl font-medium tabular-nums">
              {item.value}
            </p>
          </div>
        ))}
      </div>
      <section className="mt-6 rounded-xl border border-callout-border bg-callout-bg p-5">
        <h2 className="flex items-center gap-2 text-sm font-medium text-accent-text">
          <Info size={16} aria-hidden />
          What the results say
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-muted-fg">
          {stats.variants.slice(1).some((value) => !value.sampleReady)
            ? "Too early to compare. Each group needs at least 100 visitors and 10 conversions first."
            : stats.variants.slice(1).some((value) => value.significant)
              ? "The adjusted comparison shows a clear difference from the control."
              : "No clear difference from the control yet."}{" "}
          Weigh the size of the change before you ship it.
        </p>
      </section>
      <section className="surface mt-8 overflow-hidden">
        <div className="border-b border-border p-5">
          <h2 className="font-medium">Outcomes by variant</h2>
          <p className="mt-2 text-xs leading-relaxed text-muted-fg">
            One exposed visitor, at most one configured-goal conversion. The
            first variant alphabetically is the control.
          </p>
        </div>
        <div
          role="region"
          aria-label="Variant outcomes table"
          tabIndex={0}
          className="overflow-x-auto"
        >
          <table className="w-full min-w-[860px] text-sm">
            <caption className="sr-only">
              Unique visitor outcomes and comparisons with the control
            </caption>
            <thead>
              <tr className="border-b border-border bg-muted/20">
                {[
                  "Variant",
                  "Visitors",
                  "Goal conversions",
                  "Rate / 95% Wilson interval",
                  "Lift",
                  "Adjusted p-value",
                  "Status",
                ].map((label) => (
                  <th
                    key={label}
                    scope="col"
                    className="p-4 text-left text-xs font-medium text-muted-fg"
                  >
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {stats.variants.map((variant, index) => (
                <tr
                  key={variant.key}
                  className="border-b border-border last:border-0"
                >
                  <th scope="row" className="p-4 text-left font-medium">
                    {variant.name}
                    <span className="mt-1 block text-xs font-normal text-muted-fg">
                      {index === 0 ? "Control" : "Treatment"}
                    </span>
                  </th>
                  <td className="p-4 tabular-nums">
                    {variant.exposures.toLocaleString()}
                  </td>
                  <td className="p-4 tabular-nums">
                    {variant.conversions.toLocaleString()}
                  </td>
                  <td className="p-4 tabular-nums">
                    {(variant.rate * 100).toFixed(1)}%
                    <span className="mt-1 block text-xs text-muted-fg">
                      {(variant.confidenceInterval[0] * 100).toFixed(1)}% to{" "}
                      {(variant.confidenceInterval[1] * 100).toFixed(1)}%
                    </span>
                  </td>
                  <td className="p-4 tabular-nums">
                    {variant.lift === null ? (
                      <span className="text-muted-fg">Baseline</span>
                    ) : (
                      <span
                        className={
                          variant.lift > 0
                            ? "text-success-fg"
                            : variant.lift < 0
                              ? "text-danger-fg"
                              : ""
                        }
                      >
                        {variant.lift > 0 ? "+" : ""}
                        {(variant.lift * 100).toFixed(2)} pp
                        {variant.liftPercent !== null && (
                          <span className="mt-1 block text-xs text-muted-fg">
                            {variant.liftPercent > 0 ? "+" : ""}
                            {variant.liftPercent.toFixed(1)}% relative
                          </span>
                        )}
                      </span>
                    )}
                  </td>
                  <td className="p-4 tabular-nums">
                    {variant.adjustedPValue === null
                      ? index === 0
                        ? "Not compared"
                        : "Too early"
                      : variant.adjustedPValue < 0.0001
                        ? "Below 0.0001"
                        : variant.adjustedPValue.toFixed(4)}
                  </td>
                  <td className="p-4">
                    {index === 0 ? (
                      <span className="pill text-muted-fg">Control</span>
                    ) : variant.significant ? (
                      <span className="pill border-success/40 text-success-fg">
                        Clear difference
                      </span>
                    ) : variant.sampleReady ? (
                      <span className="pill text-muted-fg">No clear difference</span>
                    ) : (
                      <span className="pill text-warning-fg">Too early</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      {stats.totalExposures > 0 && (
        <section className="surface mt-6 p-5 sm:p-6">
          <h2 className="font-medium">Conversion rate</h2>
          <div className="mt-5 space-y-4">
            {stats.variants.map((variant, index) => {
              const max = Math.max(...stats.variants.map((v) => v.rate), 0.01);
              return (
                <div key={variant.key} className="grid gap-2 sm:grid-cols-[10rem_1fr] sm:items-center sm:gap-4">
                  <span className="text-sm text-muted-fg">{variant.name}</span>
                  <div
                    role="img"
                    aria-label={`${variant.name}: ${(variant.rate * 100).toFixed(2)}% conversion rate`}
                    className="relative h-7 overflow-hidden rounded-full bg-muted"
                  >
                    <div
                      className={`h-full rounded-full ${index === 0 ? "bg-chart-control" : "bg-accent"}`}
                      style={{ width: `${(variant.rate / max) * 100}%` }}
                    />
                    <span className="absolute top-1/2 right-2 -translate-y-1/2 rounded-full bg-chart-label-bg px-2 py-0.5 font-mono text-xs">
                      {(variant.rate * 100).toFixed(2)}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
      <section className="surface mt-6 p-6">
        <h2 className="font-medium">How results are calculated</h2>
        <ul className="mt-4 space-y-3 text-sm leading-relaxed text-muted-fg">
          <li>
            Operational count checks: at least{" "}
            {stats.policy.minimumVisitorsPerVariant} exposed visitors and{" "}
            {stats.policy.minimumConversionsAndNonConversions} conversions and
            non-conversions in both groups before comparing.
          </li>
          <li>
            Two-sided pooled z-tests against the control, with Bonferroni
            adjustment across treatments. An adjusted p-value below{" "}
            {stats.policy.familyAlpha} counts as a clear difference.
          </li>
          <li>
            Wilson intervals describe the conversion rate of each variant.
          </li>
          <li>
            Visitors exposed to conflicting variants are excluded. Repeated
            conversions and events with another goal do not increase the
            conversion count.
          </li>
          <li>
            Checking results repeatedly raises the chance of a false difference,
            so set the test length up front.
          </li>
        </ul>
      </section>
    </div>
  );
}
