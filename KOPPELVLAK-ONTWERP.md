# Koppelvlak-ontwerp — UX·Agents Office ↔ de plugins

Status: **ontwerp ter bespreking** (nog geen code). Bron: de drie plugins in
`marketplace/plugins/` (commit van vandaag) en de huidige front-end in `web/`.

---

## 1. Wat de plugins écht zijn (en waarom dat alles bepaalt)

De drie agents zijn **Claude-skills** (Claude Code / Cowork plugins), geen losse API's.
Elke plugin is een `SKILL.md` met instructies die Claude uitvoert met gereedschap:

| Collega | Plugin | Skill | Heeft nodig | Werkwijze | Levert op |
|---|---|---|---|---|---|
| **Anniko** | `anniko-handoff-checker` | `handoff-review` | **Figma MCP** + python-scripts (contrast, tokens) | Leest elk frame, draait 5 checks (auto-layout, tokens, FortyTwo-componenten, spelling/B1, WCAG AA) | NL **rapport** (sjabloon) met Pass/Warn/Fail per check |
| **Irene** | `irene-prototype-tester` | `irene-prototype-tester` | **Claude in Chrome** (opent de prototype-link) | Neemt een **leerkracht-persona** aan, loopt het prototype stap voor stap door, reageert hardop | Persona-doorloop (gesprek) + één **synthese** (knelpunten, aanbevelingen-tabel) |
| **Julia** | `julia-review-checker` | `review` | **Figma MCP + Claude in Chrome** | Detecteert tech-stack (Rails/Wicket/Angular/Flutter), vergelijkt PR-omgeving met Figma op 5 dimensies | NL **rapport** met JIRA-klare tickets + handmatige checklist |

**Drie eigenschappen die het koppelvlak sturen:**

1. **Ze zijn agentic en tool-afhankelijk.** Ze hebben een echte Claude-loop nodig
   mét Figma MCP en/of een browser. Dit kan niet als simpele "functie-aanroep" —
   er moet een Claude-agent draaien.
2. **Ze zijn interactief bedoeld.** Ze stellen intake-vragen (`AskUserQuestion`),
   één voor één, en bieden achteraf een gesprek aan. In de webapp willen we dat
   juist *niet* live — daarom verzamelt de **wizard alle intake vooraf**, en draait
   de backend de skill non-interactief.
3. **Output is Nederlandstalige Markdown.** Geen JSON. Het resultaatpaneel moet dus
   **Markdown renderen**. (We kunnen de plugins later vragen optioneel ook JSON te
   geven, maar dat is nu niet nodig.)

---

## 2. Architectuur op hoofdlijnen

```
   Browser (UX·Agents Office, Next.js)
        │   1. start run (agent + ingevulde wizard)
        ▼
   Backend "runner" (Claude Agent SDK)
        │   - laadt de plugin-skills uit de gecloonde marketplace-repo
        │   - verbindt MCP: Figma + Claude in Chrome
        │   - draait de skill non-interactief met de wizard-input
        │   2. streamt voortgang (stappen + log) terug  ──►  sidebar + live-log
        │   3. levert het eindrapport (Markdown)         ──►  resultaatpaneel
        ▼
   GitHub: Robinvliet/UX-Claude-marketplace  (bron van waarheid)
        ▲   webhook bij push → backend pullt nieuwe versie  (auto-update)
```

- **De backend is de motor.** Een service die de **Claude Agent SDK** draait met de
  plugins als geladen skills en de MCP-servers verbonden. Dit is het stuk dat nog
  niet bestaat.
- **De repo blijft de bron.** De backend cloned/pullt `UX-Claude-marketplace` en
  laadt de skills daaruit — dezelfde plugins die Cowork gebruikt.
- **Auto-update (jouw "Direct"-keuze):** een GitHub-webhook op push naar `main`
  laat de backend de repo opnieuw pullen. Binnen seconden draait de webapp op de
  nieuwe pluginversie. (Fallback: pull-bij-opstarten + periodieke pull.)

---

## 3. Het koppelvlak (de contracten)

### 3a. Catalogus — welke collega's bestaan er?
Afleidbaar uit de repo: `.claude-plugin/marketplace.json` (lijst + omschrijving) en
per plugin `plugin.json` + de `SKILL.md`-frontmatter. Wat **niet** machine-leesbaar
in de plugins staat: de wizard-velden en de stappen voor de sidebar.

**Voorstel:** voeg per plugin een klein, optioneel `webapp.json` toe in de repo
(eigendom van de plugin-auteurs), bijv.:

```jsonc
// plugins/anniko-handoff-checker/webapp.json
{
  "displayName": "Anniko",
  "role": "Hand-off Beoordelaar",
  "scene": "desk",
  "fields": [
    { "name": "figmaUrl", "label": "Figma-bestand of frame", "type": "url", "required": true },
    { "name": "type", "label": "Type hand-off", "type": "select",
      "options": ["Traditioneel (statische frames)", "Prototype (interactief)"] },
    { "name": "scope", "label": "Scope", "type": "select",
      "options": ["Hele file", "Specifieke pagina", "Specifieke frames"] }
  ],
  "steps": ["Hand-off inlezen", "Auto-layout", "Design tokens", "FortyTwo-componenten",
            "Spelling & B1", "WCAG AA", "Rapport samenstellen"]
}
```

Dan groeit de webapp **automatisch mee**: nieuwe plugin in de repo → nieuwe collega
op kantoor, met de juiste wizard en stappen, zonder dat ik code aanpas.
(Alternatief: deze mapping in de webapp houden i.p.v. in de repo — minder
auto-sync, maar de plugins blijven "schoon". Keuze aan jou.)

### 3b. Input per agent (wizard → skill)
De wizard moet exact de intake afdekken die de skill anders zou vragen:

- **Anniko:** Figma-URL · type (traditioneel/prototype) · scope (file/pagina/frames).
  → mijn huidige velden kloppen grotendeels; **"type" moet erbij**.
- **Irene:** prototype-link · **persona** (uit `personas/index.json`: nu `bas` en
  `thea`) · taak · *wat is bewust niet aangezet* · optioneel panel-modus.
  → persona-keuze moet **uit de repo komen** (niet mijn vaste PO-lijst), en het veld
  "wat is niet aangezet" moet erbij.
- **Julia:** Figma-link · PR-/staging-URL. → klopt al.

### 3c. Voortgang (de stream → sidebar + live-log)
De backend stuurt events terwijl de skill loopt. Voorgesteld event-formaat
(dit is precies wat `useAgentRun` nu nabootst, dus 1-op-1 te vervangen):

```jsonc
{ "type": "step",     "index": 2, "label": "Design tokens", "status": "active" }
{ "type": "log",      "text": "Frame 'Inschrijven – stap 2' gecontroleerd" }
{ "type": "step",     "index": 2, "status": "done" }
{ "type": "result",   "format": "markdown", "content": "## Hand-off rapport …" }
{ "type": "error",    "message": "Figma MCP niet verbonden" }
```

Transport: **Server-Sent Events** of een streaming HTTP-response. Voor Irene is de
persona-narratie (hardop reagerend) een natuurlijke bron voor de **live-log**, en de
synthese wordt het **resultaat** — die mapping is mooi.

### 3d. Output (resultaat)
Markdown-rapport per agent. Resultaatpaneel rendert Markdown; daarnaast:
- **Anniko:** samenvattingstabel + secties → toon de tabel als statuschips.
- **Julia:** JIRA-tickets → knop "kopieer ticket" per bevinding.
- **Irene:** synthese met aanbevelingen-tabel.
- Voor alle drie: **downloadknop** (.md) en later evt. opslaan in het Logboek.

---

## 4. De echte uitdagingen (eerlijk)

Dit is waar het werk en het risico zit — niet in de front-end.

1. **Figma server-side.** Anniko en Julia hebben de Figma MCP nodig. Op een server
   betekent dit: de **remote Figma MCP met OAuth** of een **Figma access token**
   regelen. Goed te doen, maar het moet ingericht worden.
2. **Browser server-side (grootste risico).** Irene en Julia sturen **Claude in
   Chrome** aan. Op een server heb je een echte/headless Chrome nodig die de agent
   kan besturen. Dit is het lastigste stuk en bepaalt mede de hosting-keuze.
   → **Daarom stel ik voor te starten met Anniko** (alleen Figma MCP, geen browser):
   één volledige verticale doorsnede die de hele keten bewijst, dáárna Irene/Julia.
3. **Non-interactief draaien.** De skills willen vragen stellen. We draaien ze met
   alle antwoorden vooraf en een instructie "stel geen vragen, gebruik deze input".
   Het "bespreek achteraf"-deel kan later een optionele chat in de webapp worden.
4. **Tijd, kosten, gelijktijdigheid.** Een echte run duurt minuten en kost tokens.
   Backend heeft een queue/limiet nodig; de UI heeft al een nette wachtstand.
5. **Toegang & secrets.** Wie mag runs starten? Waar komen de Figma-credentials
   vandaan (gedeeld serviceaccount vs. per gebruiker)? Auth zit nog niet in de webapp.

---

## 5. Voorgestelde fasering

1. **Contract bevriezen** (dit document) + `webapp.json`-aanpak kiezen.
2. **Backend-skelet:** runner met de Agent SDK, plugins uit de repo, één testskill,
   streaming-endpoint. Nog zónder echte Figma/Chrome — eerst de keten + events.
3. **Anniko end-to-end:** Figma MCP koppelen, echte run, rapport in het paneel.
4. **`useAgentRun` omzetten** van mock naar de echte event-stream (binnenkant
   vervangen, UI ongemoeid).
5. **Irene & Julia:** browser-uitvoering server-side oplossen, daarna aansluiten.
6. **Auto-update:** webhook + catalogus uit de repo.
7. **Randzaken:** auth, queue, opslag in Logboek, foutstaten.

---

## 6. Beslissingen die ik van je nodig heb

1. **Pilot-plugin:** beginnen met **Anniko** (geen browser, simpelst) als eerste
   volledige koppeling? (aanbeveling: ja)
2. **Catalogus/wizard-sync:** `webapp.json` in de repo (echte auto-sync) **of** de
   mapping in de webapp houden?
3. **Hosting/backend:** waar mag de runner draaien? (eigen server/VM, een managed
   omgeving, of eerst lokaal op jouw machine als proof-of-concept) — dit bepaalt
   hoe we Figma + Chrome server-side oplossen.
4. **Figma-toegang:** gedeeld Figma-serviceaccount/token voor de backend, of per
   gebruiker inloggen?

---

## 7. Deel B — runner: technische bevindingen (Claude Agent SDK)

Onderzocht tegen de officiële Agent SDK-docs (juni 2026). Conclusie: technisch goed
te doen met de **TypeScript Agent SDK** (`@anthropic-ai/claude-agent-sdk`), met één
belangrijke prerequisite.

### ⚠️ Authenticatie — API-key is verplicht
- De Agent SDK **kan niet draaien op de Claude/claude.ai-login**. Anthropic staat het
  hergebruiken van de abonnements-login door eigen agents niet toe (ToS).
- Je hebt dus een **Anthropic API-key** nodig (via console.anthropic.com), ook als je
  een Pro/Max-abonnement hebt.
- Gunstig: vanaf **15 juni 2026** krijgen Pro/Max-gebruikers een maandelijks
  Agent-SDK-tegoed ($20 Pro / $100–$200 Max) dat SDK-gebruik dekt **mits de API-key aan
  je abonnementsaccount hangt**. De key blijft nodig; het tegoed dekt (een deel van) de
  kosten. Bron: Anthropic support "Use the Claude Agent SDK with your Claude plan".
- **Gevolg:** kleine setup-stap voor Robin — een API-key aanmaken. Geen blokkade.

### Plugins laden (eersteklas ondersteund)
```ts
import { query } from "@anthropic-ai/claude-agent-sdk";
for await (const m of query({
  prompt: "/anniko-handoff-checker:handoff-review",
  options: { plugins: [{ type: "local", path: "<repo>/plugins/anniko-handoff-checker" }] }
})) { /* … */ }
```
Skills zijn genamespaced als `plugin:skill` en aan te roepen via `/plugin:skill`. De
`system`/`init`-boodschap bevat de geladen plugins/skills/MCP-status (handig om te
verifiëren).

### Figma MCP koppelen
Via `options.mcpServers` (stdio of http/sse) + `allowedTools: ["mcp__figma__*"]`. Anniko
bundelt zelf geen `.mcp.json`, dus de runner configureert de Figma MCP. **Lokaal te
verifiëren:** exacte endpoint/commando van de Figma MCP (de officiële Figma MCP draait
doorgaans lokaal vanuit de Figma-desktopapp).

### Streamen → onze events
`query()` levert een async-iterator met getypte berichten: `system/init`, `assistant`,
`stream_event` (tekst-deltas, met `includePartialMessages`), en `result`
(`success` → `message.result` = het Markdown-rapport, of `error_during_execution`).
Dit mapt 1-op-1 op ons contract in `web/lib/runnerContract.ts`:
`assistant`/`stream_event` → `log`, tool-gebruik → `step`, `result` → `result`.

### Non-interactief draaien (geen mens nodig)
- `allowedTools` + `permissionMode` pre-approven de tools (geen permissievragen).
- **`canUseTool`-callback** vangt `AskUserQuestion` af en beantwoordt die automatisch —
  precies de plek om **de wizard-antwoorden in te voeren**. Zonder deze callback blijft
  een vraag hangen; mét callback draait het door.

### Aandachtspunten om lokaal te testen
- Exacte Figma MCP-config (endpoint/commando) en dat hij "connected" is.
- De precieze vorm van Anniko's `AskUserQuestion`-intake (zodat we de juiste antwoorden
  injecteren) — of we slaan de vraag over door alle input al in de prompt te zetten.
- Geen gepubliceerd voorbeeld van "plugins + skills headless → web-UI"; we bouwen dit
  zelf, leunend op het streaming-voorbeeld uit de docs.
