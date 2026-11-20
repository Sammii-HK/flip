import { demoFlags } from "@/lib/demo";
import { Flag } from "lucide-react";
export function FlagList() {
  return (
    <div className="surface mt-7 divide-y divide-border">
      {demoFlags.map((flag) => (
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
          <span
            className={`pill ${flag.enabled ? "text-emerald-300" : "text-muted-fg"}`}
          >
            {flag.enabled ? "On in sample" : "Off in sample"}
          </span>
        </article>
      ))}
    </div>
  );
}
