"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import type { Agent } from "./agents";
import type { RunEvent } from "./runnerContract";
import { streamRun } from "./runnerClient";

export type StepStatus = "pending" | "active" | "done";
export type LogLine = { id: number; text: string; kind: "step" | "sub" | "done" };

export type AgentRun = {
  statuses: StepStatus[];
  currentIndex: number;
  logLines: LogLine[];
  finished: boolean;
  result: string | null;
  error: string | null;
  /** "runner" als een echte/gesimuleerde backend de events levert, anders "mock". */
  source: "runner" | "mock";
  restart: () => void;
};

const RUNNER_URL = process.env.NEXT_PUBLIC_RUNNER_URL;

// Runner-modus: events komen van de lokale runner (simulatie of echt).
// Mock-modus (geen RUNNER_URL): de webapp bootst zelf timing na — handig voor
// de pure front-end zonder backend. Beide leveren exact dezelfde state-vorm.
export function useAgentRun(agent: Agent, input: Record<string, string>): AgentRun {
  const steps = agent.steps;
  const [statuses, setStatuses] = useState<StepStatus[]>(() => steps.map(() => "pending"));
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [logLines, setLogLines] = useState<LogLine[]>([]);
  const [finished, setFinished] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [runId, setRunId] = useState(0);

  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const logId = useRef(0);

  const restart = useCallback(() => setRunId((n) => n + 1), []);

  useEffect(() => {
    // reset
    timers.current.forEach(clearTimeout);
    timers.current = [];
    logId.current = 0;
    setStatuses(steps.map(() => "pending"));
    setCurrentIndex(-1);
    setLogLines([]);
    setFinished(false);
    setResult(null);
    setError(null);

    const pushLog = (text: string, kind: LogLine["kind"]) =>
      setLogLines((prev) => [...prev, { id: logId.current++, text, kind }]);
    const mark = (prev: StepStatus[], i: number, s: StepStatus) =>
      prev.map((v, idx) => (idx === i ? s : v));

    // Vertaalt één RunEvent naar UI-state (gedeeld door runner- en mock-modus).
    const apply = (ev: RunEvent) => {
      switch (ev.type) {
        case "step":
          if (ev.status === "active") {
            setCurrentIndex(ev.index);
            setStatuses((prev) => mark(prev, ev.index, "active"));
            pushLog(ev.label ?? steps[ev.index]?.label ?? "", "step");
          } else {
            setStatuses((prev) => mark(prev, ev.index, "done"));
            pushLog(steps[ev.index]?.label ?? "", "done");
          }
          break;
        case "log":
          pushLog(ev.text, "sub");
          break;
        case "result":
          setResult(ev.content);
          setCurrentIndex(steps.length);
          setFinished(true);
          break;
        case "error":
          setError(ev.message);
          setFinished(true);
          break;
      }
    };

    // ---- runner-modus ----
    if (RUNNER_URL) {
      const ac = new AbortController();
      streamRun(RUNNER_URL, agent.id, input, apply, ac.signal).catch((e) => {
        if (!ac.signal.aborted) {
          setError(e instanceof Error ? e.message : String(e));
          setFinished(true);
        }
      });
      return () => ac.abort();
    }

    // ---- mock-modus ----
    const at = (ms: number, fn: () => void) => {
      timers.current.push(setTimeout(fn, ms));
    };
    let t = 500;
    steps.forEach((step, i) => {
      const subs = step.substeps ?? [];
      at(t, () => apply({ type: "step", index: i, label: step.label, status: "active" }));
      subs.forEach((sub, j) => at(t + (j + 1) * 420, () => apply({ type: "log", text: sub })));
      const dur = 900 + (subs.length + 1) * 420 + Math.round(Math.random() * 350);
      at(t + dur, () => apply({ type: "step", index: i, status: "done" }));
      t += dur;
    });
    at(t + 250, () =>
      apply({ type: "result", format: "markdown", content: agent.sampleReport }),
    );

    return () => {
      timers.current.forEach(clearTimeout);
      timers.current = [];
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [runId, agent.id]);

  return {
    statuses,
    currentIndex,
    logLines,
    finished,
    result,
    error,
    source: RUNNER_URL ? "runner" : "mock",
    restart,
  };
}
