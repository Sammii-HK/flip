import { ExperimentList } from "@/components/experiment-list";
export default function ExperimentsPage() {
  return (
    <>
      <p className="eyebrow">Explore an idea</p>
      <h1 className="hero-heading">Experiments, in perspective.</h1>
      <p className="mt-5 max-w-xl text-muted-fg leading-relaxed">
        Read two illustrative tests. Compare the observed outcomes and the
        limits of the evidence, without changing a live experiment.
      </p>
      <ExperimentList />
    </>
  );
}
