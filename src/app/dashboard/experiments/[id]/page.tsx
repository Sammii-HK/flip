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
          <p className="eyebrow">Illustrative experiment</p>
          <h1 className="hero-heading">{experiment.name}</h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-fg">
            {experiment.description}
          </p>
        </div>
        <ExperimentControls />
      </div>
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {[
          {
            label: "Unique sample visitors",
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
      <section className="mt-6 rounded-xl border border-violet-400/20 bg-violet-500/5 p-5">
        <h2 className="flex items-center gap-2 text-sm font-medium text-violet-200">
          <Info size={16} aria-hidden />
          Exploratory evidence, no automatic winner
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-muted-fg">
          {stats.variants.slice(1).some((value) => !value.sampleReady)
            ? "These sample groups do not pass the declared count checks. P-values are withheld."
            : stats.variants.slice(1).some((value) => value.significant)
              ? "An adjusted comparison shows a difference in this sample. It does not establish which experience should ship."
              : "The adjusted comparisons do not show a clear difference in this sample."}{" "}
          Repeated checking, planned duration, power and practical impact need a
          separate decision.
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
          <table className="w-full min-w-[760px] text-sm">
            <caption className="sr-only">
              Illustrative unique visitor outcomes and exploratory comparisons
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
                    {variant.lift === null
                      ? "Baseline"
                      : `${variant.lift > 0 ? "+" : ""}${(variant.lift * 100).toFixed(2)} pp`}
                  </td>
                  <td className="p-4 tabular-nums">
                    {variant.adjustedPValue === null
                      ? index === 0
                        ? "Not compared"
                        : "Count checks not met"
                      : variant.adjustedPValue < 0.0001
                        ? "Below 0.0001"
                        : variant.adjustedPValue.toFixed(4)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section className="surface mt-6 p-6">
        <h2 className="font-medium">Read the policy before the result.</h2>
        <ul className="mt-4 space-y-3 text-sm leading-relaxed text-muted-fg">
          <li>
            Operational count checks: at least{" "}
            {stats.policy.minimumVisitorsPerVariant} exposed visitors and{" "}
            {stats.policy.minimumConversionsAndNonConversions} conversions and
            non-conversions in both groups. This is not a power calculation.
          </li>
          <li>
            Two-sided pooled z-tests against the control, with Bonferroni
            adjustment across treatments. An adjusted p-value below{" "}
            {stats.policy.familyAlpha} is an exploratory difference.
          </li>
          <li>
            The Wilson intervals describe individual conversion rates; they are
            not intervals for lift or simultaneous multiple comparisons.
          </li>
          <li>
            Visitors exposed to conflicting variants are excluded. Repeated
            conversions and events with another goal do not increase the
            conversion count.
          </li>
          <li>
            No sequential testing correction, sample-ratio mismatch test,
            planned stopping rule or causal guarantee is supplied.
          </li>
        </ul>
      </section>
    </div>
  );
}
