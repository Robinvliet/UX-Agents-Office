# UX·Agents Office

Een online dashboard waar het UX-team digitale "collega's" (agents) aan het werk zet:
hand-offs beoordelen, prototypes testen met synthetische gebruikers, en UX-reviews
uitvoeren op opgeleverd dev-werk. Je kiest een collega, geeft een briefing via een korte
wizard, en kijkt live mee — met een minimalistische pixel-art animatie en een
stappenplan in de zijbalk — terwijl de agent het werk doet.

> Status: **klikbaar front-end prototype** (mock-data). De koppeling met de echte
> plugins/agents (backend-runner) is in voorbereiding — zie het ontwerp hieronder.

## De collega's

| Collega | Rol | Doet |
|---|---|---|
| **Anniko** | Hand-off Beoordelaar | Vier-ogen check op een Figma hand-off (auto-layout, tokens, FortyTwo-componenten, spelling/B1, WCAG AA) |
| **Irene** | Prototype Tester | Loopt een prototype door als leerkracht-persona en verzamelt knelpunten |
| **Julia** | UX Reviewer | Vergelijkt een gebouwde PR-omgeving met het Figma-design en levert JIRA-klare tickets |

De agents zelf zijn Claude-plugins uit de marketplace-repo
[`UX-Claude-marketplace`](https://github.com/Robinvliet/UX-Claude-marketplace).

## Structuur

```
.
├── web/                     # de Next.js-app (front-end)
├── KOPPELVLAK-ONTWERP.md    # ontwerp van de koppeling webapp ↔ plugins/backend
└── README.md
```

De backend-runner die de plugins echt uitvoert (via de Claude Agent SDK) komt later als
aparte map naast `web/`.

## Lokaal draaien

```bash
cd web
npm install
npm run dev
```

Open http://localhost:3000.

## Tech

Next.js 16 (App Router, Turbopack) · React 19 · TypeScript · Tailwind v4. Monochrome
pixel-art stijl met licht/donker-thema. Zie [`KOPPELVLAK-ONTWERP.md`](KOPPELVLAK-ONTWERP.md)
voor het integratie-ontwerp en de volgende stappen.
