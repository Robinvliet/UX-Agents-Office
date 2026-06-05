"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import type { AgentStep } from "./agents";

export type StepStatus = "pending" | "active" | "done";
export type LogLine = { id: number; text: string; kind: "step" | "sub" | "done" };

export type AgentRun = {
  statuses: StepStatus[];
  currentIndex: number;
  logLines: LogLine[];
  finished: boolean;
  restart: () => void;
};

// MOCK-RUNNER.
// Dit is de enige plek met nep-timing. Later vervangt een echte event-stream
// (bv. via een backend op de Claude Agent SDK) de binnenkant van deze hook;
// de buitenkant (statuses / currentIndex / logLines / finished) blijft gelijk.
export function useAgentRun(steps: AgentStep[]): AgentRun {
  const [statuses, setStatuses] = useState<StepStatus[]>(() => steps.map(() => "pending"));
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [logLines, setLogLines] = useState<LogLine[]>([]);
  const [finished, setFinished] = useState(false);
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

    const at = (ms: number, fn: () => void) => {
      timers.current.push(setTimeout(fn, ms));
    };
    const pushLog = (text: string, kind: LogLine["kind"]) =>
      setLogLines((prev) => [...prev, { id: logId.current++, text, kind }]);

    const SUB_GAP = 420;
    const BASE = 900;
    let t = 500; // korte aanloop

    steps.forEach((step, i) => {
      const subs = step.substeps ?? [];
      at(t, () => {
        setCurrentIndex(i);
        setStatuses((prev) => prev.map((s, idx) => (idx === i ? "active" : s)));
        pushLog(step.label, "step");
      });
      subs.forEach((sub, j) => {
        at(t + (j + 1) * SUB_GAP, () => pushLog(sub, "sub"));
      });
      const dur = BASE + (subs.length + 1) * SUB_GAP + Math.round(Math.random() * 350);
      at(t + dur, () => {
        setStatuses((prev) => prev.map((s, idx) => (idx === i ? "done" : s)));
        pushLog(step.label, "done");
      });
      t += dur;
    });

    at(t + 250, () => {
      setCurrentIndex(steps.length);
      setFinished(true);
    });

    return () => {
      timers.current.forEach(clearTimeout);
      timers.current = [];
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [runId, steps]);

  return { statuses, currentIndex, logLines, finished, restart };
}
