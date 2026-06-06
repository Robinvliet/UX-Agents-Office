# UX·Agents Office — runner (skelet)

Lokale service die een plugin-skill draait en de voortgang naar de webapp streamt
(Server-Sent Events). Dit is het **skelet** van deel B.

## Modi
- **Simulatie** (standaard): zónder `ANTHROPIC_API_KEY` loopt de runner de stappen uit
  `webapp.json` na met timing en levert een placeholder-rapport. Bewijst de hele keten
  (webapp → runner → events → resultaat) zonder Claude.
- **Echt**: mét `ANTHROPIC_API_KEY` draait de runner de skill via de Claude Agent SDK
  (plugins uit de marketplace-repo, Figma MCP, non-interactief). Nog te finetunen bij de
  eerste live test.

## Draaien
```bash
cd runner
npm install            # alleen nodig voor de echte modus (Agent SDK)
npm start              # http://localhost:8787  (Node 24 draait .ts native)
```
Verwacht naast deze map een gecloonde `../marketplace` (de plugin-repo). Pas anders
`MARKETPLACE_DIR` aan. Zie `.env.example` voor alle instellingen.

## Endpoints
- `GET /health` → `{ ok, mode }`
- `POST /run` met body `{ "agentId": "handoff", "input": { ... } }` → SSE-stream van
  `RunEvent`'s (`step` / `log` / `result` / `error`), gespiegeld aan
  `web/lib/runnerContract.ts`.

## Webapp eraan koppelen
Zet in `web/.env.local`:
```
NEXT_PUBLIC_RUNNER_URL=http://localhost:8787
```
Zonder die variabele blijft de webapp in de mock-modus (handig voor de pure front-end).

## Status / nog te doen (live)
- Exacte Figma MCP-config (`FIGMA_MCP_URL` of stdio-commando) bepalen en "connected" verifiëren.
- Mapping van Agent-SDK-berichten → stap-voortgang verfijnen (nu: logs + resultaat).
- Auto-antwoorden op `AskUserQuestion` afstemmen op Anniko's intake.
