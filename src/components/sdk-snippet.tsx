"use client";
import { useState } from "react";
import { Copy, Check } from "lucide-react";
const snippet = `// Serve /sdk/flip.js from the same origin, or proxy the API there.
// Obtain a data-plane key through your operator's existing setup.
const flip = Flip.init({ apiKey: dataPlaneKey });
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
      setError("Copy is unavailable. Select the example and copy it manually.");
    }
  }
  return (
    <div className="surface overflow-hidden">
      <div className="flex items-center justify-between gap-4 border-b border-border p-4">
        <p className="text-xs text-muted-fg">Browser integration contract</p>
        <button
          type="button"
          onClick={() => void copy()}
          className="inline-flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm text-violet-200 hover:bg-muted"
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
        <p role="alert" className="px-5 pb-5 text-sm text-red-300">
          {error}
        </p>
      )}
      <p className="border-t border-border p-5 text-xs leading-relaxed text-muted-fg">
        This is a browser SDK, not a published npm package. Track names the
        experiment explicitly. Requests use Bearer headers and bounded keepalive
        fetch; delivery is best effort. Cross-origin use needs an explicitly
        configured proxy/CORS policy. SDK keys are visible in a browser and
        never grant management access.
      </p>
    </div>
  );
}
