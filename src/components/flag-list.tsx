"use client";
import { useState } from "react";
import { Flag } from "lucide-react";
import { demoFlags } from "@/lib/demo";
export function FlagList() {
  const [flags, setFlags] = useState(demoFlags);
  function toggle(key: string) {
    setFlags((current) =>
      current.map((flag) =>
        flag.key === key ? { ...flag, enabled: !flag.enabled } : flag,
      ),
    );
  }
  return (
    <div className="surface mt-7 divide-y divide-border">
      {flags.map((flag) => (
        <article
          key={flag.key}
          className="flex flex-wrap items-start justify-between gap-5 p-5 sm:p-6"
        >
          <div className="flex gap-4">
            <Flag size={18} aria-hidden className="mt-1 shrink-0 text-accent" />
            <div>
              <h2 className="font-medium">{flag.name}</h2>
              <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted-fg">
                {flag.description}
              </p>
              <p className="mt-3 font-mono text-xs text-muted-fg">{flag.key}</p>
            </div>
          </div>
          <label className="inline-flex min-h-11 cursor-pointer items-center gap-3 text-sm">
            <span className={flag.enabled ? "text-success-fg" : "text-muted-fg"}>
              {flag.enabled ? "On" : "Off"}
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={flag.enabled}
              aria-label={`${flag.name}`}
              onClick={() => toggle(flag.key)}
              className={`relative h-6 w-11 rounded-full transition-colors ${flag.enabled ? "bg-success" : "bg-chart-control"}`}
            >
              <span
                className={`absolute top-1 left-1 h-4 w-4 rounded-full bg-white shadow transition-transform ${flag.enabled ? "translate-x-5" : ""}`}
              />
            </button>
          </label>
        </article>
      ))}
    </div>
  );
}
