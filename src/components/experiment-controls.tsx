import { LockKeyhole } from "lucide-react";
export function ExperimentControls() {
  return (
    <p className="inline-flex min-h-11 items-center gap-2 text-xs text-muted-fg">
      <LockKeyhole size={14} aria-hidden />
      Sample experiment
    </p>
  );
}
