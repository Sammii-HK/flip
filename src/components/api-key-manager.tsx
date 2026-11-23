import { LockKeyhole } from "lucide-react";
export function ApiKeyManager() {
  return (
    <section className="surface p-6">
      <LockKeyhole size={20} aria-hidden className="mb-4 text-accent" />
      <h2 className="text-xl font-medium">
        API keys
      </h2>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-fg">
        Keys are issued by your Flip operator. An SDK key can fetch variants
        and record events. It cannot change flags or experiments.
      </p>
    </section>
  );
}
