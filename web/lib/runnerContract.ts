// Contract tussen de webapp en de (nog te bouwen) backend-runner.
//
// De runner draait een plugin-skill via de Claude Agent SDK en streamt voortgang
// terug. Dit bestand legt het formaat vast; `useAgentRun` bootst het nu na met
// mock-timing. Bij de echte koppeling vervangen we alleen de bron van deze events
// (een fetch naar het endpoint hieronder), niet de UI.

/** Start een run. POST /api/run  → streamt RunEvent's (SSE of chunked JSON). */
export type StartRunRequest = {
  /** Welke agent/plugin, bv. "handoff" (komt overeen met Agent.id). */
  agentId: string;
  /** De ingevulde wizard-velden (sleutel = AgentField.name). */
  input: Record<string, string>;
};

/** Eén stap in het stappenplan zoals de runner hem meldt. */
export type StepEvent = {
  type: "step";
  index: number;
  label?: string;
  status: "active" | "done";
};

/** Een regel voor de live-activiteitenlog. */
export type LogEvent = {
  type: "log";
  text: string;
};

/** Het eindresultaat: een (Nederlandstalig) Markdown-rapport. */
export type ResultEvent = {
  type: "result";
  format: "markdown";
  content: string;
};

/** Een fout tijdens de run (bv. Figma MCP niet verbonden, link onbereikbaar). */
export type ErrorEvent = {
  type: "error";
  message: string;
};

export type RunEvent = StepEvent | LogEvent | ResultEvent | ErrorEvent;
