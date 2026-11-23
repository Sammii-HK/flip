"use client";
import { useState } from "react";
import { Copy, Check } from "lucide-react";
const snippet = `// Load /sdk/flip.js from your Flip deployment.
const flip = Flip.init({ apiKey: "your-key" });
const variant = await flip.getVariant("checkout-flow");
// Render the assigned experience, then track its configured goal:
await flip.track("checkout-flow", "purchase", { value: 49.99 });`;
export function SdkSnippet() {
  const [copied, setCopied] = useState(false),
    [error, setError] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(snippet);
      setCopied(true);
      setError("");
    } catch {
      setError("Could not copy. Select the code and copy it instead.");
    }
  }
  return (
    <div className="surface overflow-hidden">
      <div className="flex items-center justify-between gap-4 border-b border-border p-4">
        <p className="text-xs text-muted-fg">Browser SDK</p>
        <button
          type="button"
          onClick={() => void copy()}
          className="inline-flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm text-accent-text hover:bg-muted"
        >
          {copied ? (
            <Check size={15} aria-hidden />
          ) : (
            <Copy size={15} aria-hidden />
          )}
          {copied ? "Copied" : "Copy example"}
        </button>
      </div>
      <pre className="overflow-x-auto p-5 font-mono text-xs leading-relaxed">
        {snippet}
      </pre>
      {error && (
        <p role="alert" className="px-5 pb-5 text-sm text-danger-fg">
          {error}
        </p>
      )}
      <p className="border-t border-border p-5 text-xs leading-relaxed text-muted-fg">
        Requests send your key as a Bearer header. Serve the SDK from the same
        origin as the API, or behind a proxy. An SDK key cannot change flags or
        experiments.
      </p>
    </div>
  );
}
