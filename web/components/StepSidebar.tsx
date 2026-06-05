import type { AgentStep } from "@/lib/agents";
import type { StepStatus } from "@/lib/useAgentRun";
import PixelIcon from "./PixelIcon";

export default function StepSidebar({
  steps,
  statuses,
}: {
  steps: AgentStep[];
  statuses: StepStatus[];
}) {
  const done = statuses.filter((s) => s === "done").length;

  return (
    <aside className="box shadow-hard flex flex-col bg-[var(--background)]">
      <div className="flex items-center justify-between border-b-2 border-[var(--line)] px-4 py-3">
        <h2 className="font-pixel text-[10px]">STAPPENPLAN</h2>
        <span className="text-xs text-[var(--muted)]">
          {done}/{steps.length}
        </span>
      </div>

      <ol className="flex flex-col">
        {steps.map((step, i) => {
          const status = statuses[i] ?? "pending";
          const last = i === steps.length - 1;
          return (
            <li key={i} className="relative flex gap-3 px-4 py-3">
              {/* verbindingslijn */}
              {!last && (
                <span
                  aria-hidden
                  className={`absolute left-[26px] top-[34px] h-[calc(100%-22px)] w-0.5 ${
                    status === "done" ? "bg-[var(--line)]" : "bg-[var(--hairline)]"
                  }`}
                />
              )}

              {/* status-marker */}
              <span className="relative z-10 flex h-6 w-6 shrink-0 items-center justify-center border-2 border-[var(--line)] bg-[var(--background)]">
                {status === "done" && <PixelIcon name="check" size={12} />}
                {status === "active" && <span className="anim-pulse h-2.5 w-2.5 bg-[var(--line)]" />}
              </span>

              <div className="min-w-0 pt-0.5">
                <p
                  className={`text-sm leading-tight ${
                    status === "pending" ? "text-[var(--muted)]" : "font-bold text-[var(--foreground)]"
                  }`}
                >
                  {step.label}
                </p>
                {status === "active" && (
                  <p className="mt-1 font-pixel text-[8px] text-[var(--muted)]">BEZIG…</p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </aside>
  );
}
