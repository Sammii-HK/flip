import Link from "next/link";
import { ArrowUpRight, Flag, FlaskConical, Users } from "lucide-react";
import { demoExperiments, demoFlags, sampleStats } from "@/lib/demo";
export default function DashboardPage() {
  const stats = demoExperiments.map(sampleStats);
  return (
    <div>
      <p className="eyebrow">A little less guesswork</p>
      <h1 className="hero-heading">Make room for a better idea.</h1>
      <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-fg">
        Compare an approach. See the difference. Keep the decision grounded in
        what the experiment can actually tell you.
      </p>
      <div className="mt-9 grid gap-4 sm:grid-cols-3">
        {[
          {
            label: "Sample experiments",
            value: demoExperiments.length,
            icon: FlaskConical,
          },
          { label: "Sample flags", value: demoFlags.length, icon: Flag },
          {
            label: "Illustrative visitors",
            value: stats.reduce((sum, value) => sum + value.totalExposures, 0),
            icon: Users,
          },
        ].map((item) => (
          <div key={item.label} className="surface p-5">
            <item.icon size={19} aria-hidden className="mb-5 text-accent" />
            <p className="text-3xl font-semibold tabular-nums">
              {item.value.toLocaleString()}
            </p>
            <p className="mt-2 text-sm text-muted-fg">{item.label}</p>
          </div>
        ))}
      </div>
      <section className="mt-12">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="eyebrow">Look a little closer</p>
            <h2 className="mt-2 text-2xl font-medium">
              Two tests. Different amounts of evidence.
            </h2>
          </div>
          <Link href="/dashboard/experiments" className="text-link">
            Explore experiments
            <ArrowUpRight size={16} aria-hidden />
          </Link>
        </div>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {demoExperiments.map((experiment, index) => (
            <Link
              key={experiment.id}
              href={`/dashboard/experiments/${experiment.id}`}
              className="surface group p-6 transition-colors hover:border-accent/50"
            >
              <div className="flex items-center justify-between gap-4">
                <span className="pill">Illustrative {experiment.status}</span>
                <ArrowUpRight
                  size={18}
                  aria-hidden
                  className="text-muted-fg group-hover:text-accent"
                />
              </div>
              <h3 className="mt-5 text-xl font-medium">{experiment.name}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-fg">
                {experiment.description}
              </p>
              <div className="mt-6 flex flex-wrap gap-5 border-t border-border pt-4 text-sm">
                <span>
                  {stats[index].totalExposures.toLocaleString()} sample visitors
                </span>
                <span className="text-muted-fg">
                  Goal: {experiment.goalEvent}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
      <section className="surface mt-10 p-6 sm:p-8">
        <p className="eyebrow">A useful boundary</p>
        <h2 className="mt-3 text-xl font-medium">
          A difference is a reason to investigate.
        </h2>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted-fg">
          Flip shows unique-visitor outcomes, per-variant Wilson intervals and
          exploratory comparisons against the control. It does not choose a
          winner or account for repeated checking. A sample threshold is a
          guard, not proof that a test has enough power.
        </p>
      </section>
    </div>
  );
}
