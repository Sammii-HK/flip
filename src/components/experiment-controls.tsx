"use client";
import { useState } from "react";
import { CheckCircle, Pause, Play } from "lucide-react";
const button =
  "inline-flex min-h-11 items-center gap-2 rounded-lg px-4 text-sm font-medium transition-colors";
export function ExperimentControls({ status: initial }: { status: string }) {
  const [status, setStatus] = useState(initial);
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="pill capitalize" aria-live="polite">
        {status}
      </span>
      {status === "draft" && (
        <button
          type="button"
          onClick={() => setStatus("running")}
          className={`${button} bg-success text-black hover:bg-success/90`}
        >
          <Play size={14} aria-hidden />
          Start
        </button>
      )}
      {status === "running" && (
        <>
          <button
            type="button"
            onClick={() => setStatus("paused")}
            className={`${button} bg-warning text-black hover:bg-warning/90`}
          >
            <Pause size={14} aria-hidden />
            Pause
          </button>
          <button
            type="button"
            onClick={() => setStatus("completed")}
            className={`${button} bg-accent text-accent-fg hover:bg-accent/90`}
          >
            <CheckCircle size={14} aria-hidden />
            Complete
          </button>
        </>
      )}
      {status === "paused" && (
        <button
          type="button"
          onClick={() => setStatus("running")}
          className={`${button} bg-success text-black hover:bg-success/90`}
        >
          <Play size={14} aria-hidden />
          Resume
        </button>
      )}
    </div>
  );
}
