import { LockKeyhole } from "lucide-react";
export function ApiKeyManager() {
  return (
    <section className="surface p-6">
      <LockKeyhole size={20} aria-hidden className="mb-4 text-accent" />
      <h2 className="text-xl font-medium">
        Account administration is not connected.
      </h2>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-fg">
        This sample does not display, create or revoke real keys. An SDK key
        grants data-plane access only. Key administration needs an owner
        identity model before it can be made available.
      </p>
    </section>
  );
}
