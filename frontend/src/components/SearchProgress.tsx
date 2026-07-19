"use client";

import { motion, useReducedMotion } from "framer-motion";

import { cn } from "@/lib/utils";

export type Stage = "planning" | "searching" | "ranking" | "done" | "error";

const STAGES: { id: Stage; label: string; detail: string }[] = [
  { id: "planning", label: "planning", detail: "extracting preferences" },
  {
    id: "searching",
    label: "searching",
    detail: "web research across sources",
  },
  { id: "ranking", label: "ranking", detail: "scoring and explanations" },
];

type Props = {
  stage: Stage;
  errorMessage?: string;
};

export function SearchProgress({ stage, errorMessage }: Props) {
  const reduceMotion = useReducedMotion();
  const order: Stage[] = ["planning", "searching", "ranking", "done"];
  const currentIdx = order.indexOf(stage === "error" ? "planning" : stage);

  return (
    <aside className="h-fit lg:sticky lg:top-24">
      <p className="label-tech mb-5">▸ agent status</p>
      <ol className="space-y-0">
        {STAGES.map((s, idx) => {
          const active = idx === currentIdx && stage !== "done";
          const complete = stage === "done" || idx < currentIdx;
          const last = idx === STAGES.length - 1;
          return (
            <li key={s.id} className="relative flex gap-3 pb-6 last:pb-0">
              {!last && (
                <span
                  className={cn(
                    "absolute left-[0.85rem] top-7 h-[calc(100%-0.5rem)] w-px",
                    complete ? "bg-accent/40" : "bg-white/10",
                  )}
                  aria-hidden
                />
              )}
              <div
                className={cn(
                  "relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded border font-mono text-xs",
                  complete && "border-accent/40 bg-accent/15 text-accent-soft",
                  active && !complete && "border-accent text-white",
                  !active && !complete && "border-white/10 text-muted",
                )}
                aria-current={active ? "step" : undefined}
              >
                {complete ? "✓" : String(idx + 1).padStart(2, "0")}
              </div>
              <div className="min-w-0 flex-1 pt-0.5">
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      "font-mono text-sm lowercase tracking-wide",
                      active || complete ? "text-white" : "text-muted",
                    )}
                  >
                    {s.label}
                    {active ? "…" : ""}
                  </span>
                  {active && !reduceMotion && (
                    <motion.span
                      className="h-1.5 w-1.5 rounded-full bg-accent"
                      animate={{ opacity: [0.35, 1, 0.35] }}
                      transition={{ repeat: Infinity, duration: 1.2 }}
                    />
                  )}
                </div>
                <p className="mt-0.5 font-mono text-[11px] leading-relaxed text-muted">
                  {s.detail}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
      {stage === "error" && (
        <p className="mt-2 font-mono text-xs leading-relaxed text-rose-300">
          {errorMessage ||
            "something failed — adjust the query and try again."}
        </p>
      )}
    </aside>
  );
}
