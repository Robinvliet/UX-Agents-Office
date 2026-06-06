"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { Agent } from "@/lib/agents";
import { useAgentRun } from "@/lib/useAgentRun";
import WorkScene from "./WorkScene";
import StepSidebar from "./StepSidebar";
import PixelIcon from "./PixelIcon";
import Portrait from "./Portrait";
import MarkdownReport from "./MarkdownReport";

export default function RunView({ agent }: { agent: Agent }) {
  // Wizard-invoer (lazy uit sessionStorage) — gaat naar de runner als input.
  const [input] = useState<Record<string, string>>(() => {
    if (typeof window === "undefined") return {};
    try {
      return JSON.parse(sessionStorage.getItem(`uxagent:run:${agent.id}`) || "{}");
    } catch {
      return {};
    }
  });

  const { statuses, currentIndex, logLines, finished, result, error, restart } = useAgentRun(
    agent,
    input,
  );
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: "smooth" });
  }, [logLines]);

  const project = input.projectName || input.buildUrl || input.figmaUrl || "";
  const report = result ?? agent.sampleReport;

  function downloadReport() {
    const blob = new Blob([report], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${agent.persona.toLowerCase()}-rapport.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const doneCount = statuses.filter((s) => s === "done").length;
  const progress = Math.round((doneCount / agent.steps.length) * 100);
  const currentLabel = finished
    ? error
      ? "Gestopt"
      : "Klaar"
    : currentIndex >= 0 && currentIndex < agent.steps.length
    ? agent.steps[currentIndex].label
    : "Voorbereiden…";
  const badge = finished ? (error ? "FOUT" : "KLAAR") : "AAN HET WERK";

  return (
    <main className="mx-auto w-full max-w-5xl px-6 py-8">
      {/* kop */}
      <div className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-1">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center box">
            <Portrait agentId={agent.id} size={30} title={agent.persona} />
          </span>
          <span>
            <h1 className="text-lg font-bold leading-tight">{agent.persona}</h1>
            <span className="font-pixel text-[8px] text-[var(--muted)]">{agent.name.toUpperCase()}</span>
          </span>
        </div>
        {project && <span className="text-sm text-[var(--muted)]">— {project}</span>}
        <span
          className={`ml-auto box px-2 py-1 font-pixel text-[8px] ${
            finished && !error ? "bg-[var(--line)] text-[var(--background)]" : "bg-[var(--background)]"
          }`}
        >
          {badge}
        </span>
      </div>

      <div className="grid gap-6 md:grid-cols-[1fr_300px]">
        {/* hoofdkolom */}
        <div className="flex flex-col gap-5">
          <div className={`box shadow-hard relative ${finished ? "" : "scanline"}`}>
            <div className="px-5 pb-2 pt-6">
              <WorkScene
                variant={agent.scene}
                state={finished ? "done" : "working"}
                className="mx-auto h-48 w-full max-w-md"
              />
            </div>

            <div className="border-t-2 border-[var(--line)] px-5 py-4">
              <div className="flex items-center justify-between gap-3">
                <p className="truncate text-sm">
                  <span className="text-[var(--muted)]">Huidige stap: </span>
                  <span className="font-bold">{currentLabel}</span>
                  {!finished && <span className="anim-caret ml-0.5 font-bold">▍</span>}
                </p>
                <span className="font-pixel text-[10px]">{progress}%</span>
              </div>

              {/* pixel-progressbalk */}
              <div className="mt-3 box h-4 w-full bg-[var(--background)] p-0.5">
                <div className="h-full bg-[var(--line)] transition-all duration-500" style={{ width: `${progress}%` }} />
              </div>
            </div>
          </div>

          {/* live-log */}
          <div className="box">
            <div className="flex items-center gap-2 border-b-2 border-[var(--line)] px-4 py-2">
              <span className={`h-2 w-2 ${finished ? "bg-[var(--line)]" : "anim-pulse bg-[var(--line)]"}`} />
              <h2 className="font-pixel text-[9px]">ACTIVITEIT</h2>
            </div>
            <div ref={logRef} className="max-h-44 overflow-y-auto px-4 py-3 text-xs leading-relaxed">
              {logLines.length === 0 && <p className="text-[var(--muted)]">Wachten op de agent…</p>}
              {logLines.map((l) => (
                <p
                  key={l.id}
                  className={
                    l.kind === "step"
                      ? "font-bold text-[var(--foreground)]"
                      : l.kind === "done"
                      ? "text-[var(--muted)]"
                      : "pl-3 text-[var(--foreground)]"
                  }
                >
                  {l.kind === "step" ? "▸ " : l.kind === "done" ? "✓ " : "· "}
                  {l.text}
                </p>
              ))}
            </div>
          </div>

          {/* foutpaneel */}
          {finished && error && (
            <div className="box shadow-hard p-5">
              <div className="flex items-center gap-2">
                <span className="font-pixel text-[10px]">⚠ FOUT</span>
              </div>
              <p className="mt-3 text-sm">{error}</p>
              <div className="mt-5 flex flex-wrap gap-3">
                <button className="btn btn-primary" onClick={restart}>
                  ↻ Opnieuw proberen
                </button>
                <Link href={`/agent/${agent.id}`} className="btn">
                  Andere invoer
                </Link>
                <Link href="/" className="btn">
                  Terug naar kantoor
                </Link>
              </div>
            </div>
          )}

          {/* completion-paneel */}
          {finished && !error && (
            <div className="box shadow-hard p-5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <PixelIcon name="check" size={16} />
                  <h2 className="font-pixel text-[10px]">RESULTAAT</h2>
                </div>
                <button className="btn shadow-hard-sm text-xs" onClick={downloadReport}>
                  ↓ rapport.md
                </button>
              </div>

              <div className="mt-4 max-h-[460px] overflow-y-auto border-2 border-[var(--line)] p-4">
                <MarkdownReport markdown={report} />
              </div>

              <div className="mt-5 flex flex-wrap gap-3">
                <button className="btn btn-primary" onClick={restart}>
                  ↻ Opnieuw uitvoeren
                </button>
                <Link href={`/agent/${agent.id}`} className="btn">
                  Andere invoer
                </Link>
                <Link href="/" className="btn">
                  Terug naar kantoor
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* sidebar */}
        <StepSidebar steps={agent.steps} statuses={statuses} />
      </div>
    </main>
  );
}
