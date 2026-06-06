// UX·Agents Office — lokale runner (skelet)
//
// Draait een plugin-skill en streamt voortgang naar de webapp als Server-Sent
// Events. Twee modi:
//   - SIMULATIE (standaard, zonder ANTHROPIC_API_KEY): loopt de stappen uit
//     webapp.json na met timing. Bewijst de hele keten zonder Claude.
//   - ECHT (met ANTHROPIC_API_KEY): draait de skill via de Claude Agent SDK.
//     Nog te finetunen tijdens de eerste live test (zie runReal).
//
// Start: `npm start` in deze map (Node 24 draait .ts native). Poort 8787.

import http from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";

// ---- contract (gespiegeld aan web/lib/runnerContract.ts) ----
type RunEvent =
  | { type: "step"; index: number; label?: string; status: "active" | "done" }
  | { type: "log"; text: string }
  | { type: "result"; format: "markdown"; content: string }
  | { type: "error"; message: string };

type Step = { label: string; substeps?: string[] };
type AgentConfig = {
  agentId: string;
  folder: string;
  pluginPath: string;
  skill: string | null;
  steps: Step[];
};

const PORT = Number(process.env.PORT ?? 8787);
const MARKETPLACE_DIR =
  process.env.MARKETPLACE_DIR ?? path.resolve(process.cwd(), "..", "marketplace");

// agentId (webapp) -> plugin-map in de marketplace-repo
const PLUGIN_FOLDERS: Record<string, string> = {
  handoff: "anniko-handoff-checker",
  prototype: "irene-prototype-tester",
  uxreview: "julia-review-checker",
};

async function loadAgentConfig(agentId: string): Promise<AgentConfig> {
  const folder = PLUGIN_FOLDERS[agentId];
  if (!folder) throw new Error(`Onbekende agent: ${agentId}`);
  const pluginPath = path.join(MARKETPLACE_DIR, "plugins", folder);

  let webapp: { skill?: string; steps?: (string | Step)[] } = {};
  try {
    webapp = JSON.parse(await readFile(path.join(pluginPath, "webapp.json"), "utf8"));
  } catch {
    // geen webapp.json (nog) — runner werkt dan met minimale stappen
  }
  const steps: Step[] = (webapp.steps ?? []).map((s) =>
    typeof s === "string" ? { label: s } : s,
  );
  return { agentId, folder, pluginPath, skill: webapp.skill ?? null, steps };
}

const delay = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve) => {
    if (signal.aborted) return resolve();
    const t = setTimeout(resolve, ms);
    signal.addEventListener("abort", () => {
      clearTimeout(t);
      resolve();
    });
  });

// ---- SIMULATIE ----
async function simulateRun(
  cfg: AgentConfig,
  _input: Record<string, string>,
  emit: (e: RunEvent) => void,
  signal: AbortSignal,
) {
  const steps = cfg.steps.length ? cfg.steps : [{ label: "Werk uitvoeren" }];
  emit({
    type: "log",
    text: `simulatie — geen ANTHROPIC_API_KEY gevonden, dus geen echte run (plugin: ${cfg.folder})`,
  });
  await delay(400, signal);

  for (let i = 0; i < steps.length; i++) {
    if (signal.aborted) return;
    emit({ type: "step", index: i, label: steps[i].label, status: "active" });
    for (const sub of steps[i].substeps ?? []) {
      await delay(420, signal);
      if (signal.aborted) return;
      emit({ type: "log", text: sub });
    }
    await delay(900, signal);
    if (signal.aborted) return;
    emit({ type: "step", index: i, status: "done" });
  }

  emit({
    type: "result",
    format: "markdown",
    content: `## ${cfg.agentId} — simulatie

Dit is een **gesimuleerd** resultaat van de runner. De volledige keten werkt
(webapp → runner → events → rapport), maar er is nog geen echte Claude-run gedraaid.

Zet \`ANTHROPIC_API_KEY\` en (voor Anniko) de Figma MCP klaar om de echte plugin
\`${cfg.folder}\`${cfg.skill ? ` (skill \`${cfg.skill}\`)` : ""} te draaien.

*Skelet — deel B.*`,
  });
}

// ---- ECHT (Agent SDK) ----
// Best-effort skelet; de exacte mapping van berichten -> stappen finetunen we
// tijdens de eerste live test. Draait alleen met ANTHROPIC_API_KEY.
async function realRun(
  cfg: AgentConfig,
  input: Record<string, string>,
  emit: (e: RunEvent) => void,
  signal: AbortSignal,
) {
  const { query } = await import("@anthropic-ai/claude-agent-sdk");

  const briefing = Object.entries(input)
    .filter(([, v]) => v && String(v).trim())
    .map(([k, v]) => `- ${k}: ${v}`)
    .join("\n");

  const prompt = [
    cfg.skill ? `/${cfg.folder}:${cfg.skill}` : `Voer de taak uit voor ${cfg.agentId}.`,
    "",
    "Gebruik uitsluitend onderstaande gegevens en stel GEEN vragen — draai volledig zelfstandig:",
    briefing,
  ].join("\n");

  // Figma MCP — endpoint via env (lokaal te bepalen tijdens de live test).
  const mcpServers: Record<string, unknown> = {};
  if (process.env.FIGMA_MCP_URL) {
    mcpServers.figma = { type: "http", url: process.env.FIGMA_MCP_URL };
  }

  emit({ type: "step", index: 0, label: cfg.steps[0]?.label, status: "active" });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const iterator = (query as any)({
    prompt,
    options: {
      plugins: [{ type: "local", path: cfg.pluginPath }],
      mcpServers,
      allowedTools: ["mcp__figma__*", "Read", "Write", "Bash"],
      includePartialMessages: false,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      canUseTool: async (name: string, toolInput: any) => {
        if (name === "AskUserQuestion") {
          const answers: Record<string, string> = {};
          for (const q of toolInput.questions ?? []) {
            answers[q.question] = q.options?.[0]?.label ?? "";
          }
          return { behavior: "allow", updatedInput: { ...toolInput, answers } };
        }
        return { behavior: "allow", updatedInput: toolInput };
      },
    },
  });

  for await (const m of iterator) {
    if (signal.aborted) break;
    if (m.type === "assistant") {
      for (const block of m.message?.content ?? []) {
        if (block.type === "text" && block.text?.trim()) {
          emit({ type: "log", text: block.text.trim().slice(0, 200) });
        } else if (block.type === "tool_use") {
          emit({ type: "log", text: `→ ${block.name}` });
        }
      }
    } else if (m.type === "result") {
      if (m.subtype === "success") {
        // markeer alle stappen klaar (mapping finetunen we live)
        cfg.steps.forEach((_, i) => emit({ type: "step", index: i, status: "done" }));
        emit({ type: "result", format: "markdown", content: m.result ?? "(leeg resultaat)" });
      } else {
        emit({ type: "error", message: m.error ?? "Onbekende fout tijdens de run." });
      }
    }
  }
}

// ---- HTTP + SSE ----
function setCors(res: http.ServerResponse) {
  res.setHeader("Access-Control-Allow-Origin", process.env.WEB_ORIGIN ?? "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "content-type");
}

const server = http.createServer(async (req, res) => {
  setCors(res);
  if (req.method === "OPTIONS") {
    res.writeHead(204).end();
    return;
  }
  if (req.method === "GET" && req.url === "/health") {
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ ok: true, mode: process.env.ANTHROPIC_API_KEY ? "real" : "simulate" }));
    return;
  }
  if (req.method !== "POST" || req.url !== "/run") {
    res.writeHead(404).end("Not found");
    return;
  }

  // body lezen
  const chunks: Buffer[] = [];
  for await (const c of req) chunks.push(c as Buffer);
  let body: { agentId?: string; input?: Record<string, string> } = {};
  try {
    body = JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}");
  } catch {
    res.writeHead(400).end("Ongeldige JSON");
    return;
  }

  res.writeHead(200, {
    "content-type": "text/event-stream",
    "cache-control": "no-cache, no-transform",
    connection: "keep-alive",
  });
  const emit = (e: RunEvent) => res.write(`data: ${JSON.stringify(e)}\n\n`);

  const ac = new AbortController();
  req.on("close", () => ac.abort());

  try {
    const cfg = await loadAgentConfig(body.agentId ?? "");
    const input = body.input ?? {};
    if (process.env.ANTHROPIC_API_KEY) {
      await realRun(cfg, input, emit, ac.signal);
    } else {
      await simulateRun(cfg, input, emit, ac.signal);
    }
  } catch (err) {
    emit({ type: "error", message: err instanceof Error ? err.message : String(err) });
  } finally {
    res.end();
  }
});

server.listen(PORT, () => {
  const mode = process.env.ANTHROPIC_API_KEY ? "ECHT (Agent SDK)" : "SIMULATIE";
  console.log(`UX·Agents runner luistert op http://localhost:${PORT}  ·  modus: ${mode}`);
  console.log(`marketplace: ${MARKETPLACE_DIR}`);
});
