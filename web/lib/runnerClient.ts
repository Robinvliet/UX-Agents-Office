"use client";

import type { RunEvent } from "./runnerContract";

/**
 * Verbindt met de lokale runner en leest de SSE-stream van RunEvent's.
 * Roept onEvent aan per binnengekomen event. Stopt netjes bij abort.
 */
export async function streamRun(
  baseUrl: string,
  agentId: string,
  input: Record<string, string>,
  onEvent: (e: RunEvent) => void,
  signal: AbortSignal,
): Promise<void> {
  const res = await fetch(baseUrl.replace(/\/$/, "") + "/run", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ agentId, input }),
    signal,
  });
  if (!res.ok || !res.body) {
    throw new Error(`Runner antwoordde niet (status ${res.status}).`);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    let sep: number;
    while ((sep = buffer.indexOf("\n\n")) >= 0) {
      const block = buffer.slice(0, sep);
      buffer = buffer.slice(sep + 2);
      const dataLine = block.split("\n").find((l) => l.startsWith("data:"));
      if (!dataLine) continue;
      try {
        onEvent(JSON.parse(dataLine.slice(5).trim()) as RunEvent);
      } catch {
        /* onvolledig/ongeldig event — overslaan */
      }
    }
  }
}
