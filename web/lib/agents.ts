// Single source of truth voor de (mock) agents.
// De wizard-velden en stappen worden hier gedefinieerd; later vervangt een
// echte backend-stream alleen de timing in useAgentRun — deze data blijft.

export type FieldType = "text" | "url" | "textarea" | "select" | "number";

export type AgentField = {
  name: string;
  label: string;
  type: FieldType;
  placeholder?: string;
  required?: boolean;
  options?: string[];
  defaultValue?: string;
  help?: string;
};

export type AgentStep = {
  label: string;
  /** Korte regels die tijdens deze stap in de live-log verschijnen. */
  substeps?: string[];
};

export type IconKey = "handoff" | "prototype" | "uxreview";

export type Agent = {
  id: string;
  /** Functietitel (de rol op kantoor). */
  name: string;
  /** Voornaam van de digitale collega. */
  persona: string;
  tagline: string;
  description: string;
  iconKey: IconKey;
  /** Welke werkplek-animatie hoort bij deze collega. */
  scene: "desk" | "meeting";
  /** Wat de agent oplevert, getoond in het completion-paneel. */
  deliverable: string;
  /** Voorbeeld-rapport (Markdown) — placeholder tot de echte runner is gekoppeld. */
  sampleReport: string;
  fields: AgentField[];
  steps: AgentStep[];
};

export const AGENTS: Agent[] = [
  {
    id: "handoff",
    name: "Hand-off Beoordelaar",
    persona: "Anniko",
    tagline: "Is dit design klaar voor development?",
    description:
      "Beoordeelt een Figma hand-off op volledigheid: specs, maatvoering, design tokens, componenten, interacties en states. Geeft een lijst met wat ontbreekt of onduidelijk is.",
    iconKey: "handoff",
    scene: "desk",
    deliverable: "Hand-off rapport met blokkades, aandachtspunten en een gereed-score.",
    sampleReport: `## Hand-off rapport — Ouderportaal · inschrijven

**Bestand:** Ouderportaal – inschrijven · **Type:** Traditioneel · **Datum:** vandaag
**Gecheckte frames:** Stap 1, Stap 2, Bevestiging

| Check | Oordeel |
|---|---|
| Auto-layout | ✅ Pass |
| Design tokens | 🟠 Warn |
| FortyTwo-componenten | ✅ Pass |
| Spelling & B1 | 🟠 Warn |
| WCAG 2.1 AA | 🔴 Fail |

### Design tokens — 🟠 Warn
Op *Stap 2* is \`#1A1A1A\` hardcoded gebruikt i.p.v. token \`text/default\`. Geldt voor 3 tekstlagen.
**Fix:** koppel aan de variabele \`text/default\`.

### Spelling & B1 — 🟠 Warn
De zin "Verifieer uw gegevens alvorens te continueren" zit boven B1-niveau.
**Fix:** "Controleer je gegevens voordat je verdergaat."

### WCAG 2.1 AA — 🔴 Fail
Knop *Volgende* (\`#9AD1B0\` op wit) heeft een contrast van 1.9:1 — onder de 4.5:1.
**Fix:** gebruik \`primary/600\` (contrast 5.2:1).

*Voorbeeld-resultaat — nog niet door de echte plugin gegenereerd.*`,
    fields: [
      {
        name: "figmaUrl",
        label: "Figma-bestand of frame",
        type: "url",
        placeholder: "https://www.figma.com/design/…",
        required: true,
      },
      {
        name: "projectName",
        label: "Projectnaam",
        type: "text",
        placeholder: "bv. Ouderportaal – inschrijven",
        required: true,
      },
      {
        name: "type",
        label: "Type hand-off",
        type: "select",
        options: ["Traditioneel (statische frames)", "Prototype (interactief)"],
        defaultValue: "Traditioneel (statische frames)",
        help: "Bepaalt wat WCAG uit het design kan toetsen versus pas in een build.",
      },
      {
        name: "scope",
        label: "Scope",
        type: "select",
        options: ["Hele file", "Specifieke pagina", "Specifieke frames"],
        defaultValue: "Specifieke frames",
      },
      {
        name: "notes",
        label: "Extra context (optioneel)",
        type: "textarea",
        placeholder: "Bekende twijfelpunten of waar Anniko extra op moet letten.",
      },
    ],
    steps: [
      {
        label: "Hand-off inlezen",
        substeps: ["Verbinden met Figma", "Frames enumereren"],
      },
      {
        label: "Auto-layout controleren",
        substeps: ["Frames nalopen op auto-layout"],
      },
      {
        label: "Design tokens valideren",
        substeps: ["Variabelen ophalen", "Hardcoded waarden markeren"],
      },
      {
        label: "FortyTwo-componenten checken",
        substeps: ["Componentgebruik vergelijken met de library"],
      },
      {
        label: "Spelling & B1 nalopen",
        substeps: ["Teksten op spelling en B1-niveau toetsen"],
      },
      {
        label: "WCAG 2.1 AA checken",
        substeps: ["Contrast berekenen", "Labels en koppen checken"],
      },
      {
        label: "Rapport samenstellen",
        substeps: ["Bevindingen per check ordenen", "Oordeel bepalen"],
      },
    ],
  },
  {
    id: "prototype",
    name: "Prototype Tester",
    persona: "Irene",
    tagline: "Laat synthetische gebruikers je prototype testen.",
    description:
      "Genereert synthetische gebruikers met realistische persona's en laat ze een taak uitvoeren in je Figma-prototype. Verzamelt frictiepunten, afhakers en verbeterpunten.",
    iconKey: "prototype",
    scene: "meeting",
    deliverable: "Testrapport met frictiepunten per persona en geprioriteerde aanbevelingen.",
    sampleReport: `## Prototype-test — Irene als *Bas* (1 doorloop)

Getest: "Toetsresultaten rekenen invoeren voor groep 5".

### Knelpunten
1. **Blokkeert taak** — bij stap 3 is onduidelijk waar je de groep kiest; Bas klikt drie keer mis.
2. **Frustratie** — de term "Resultaatset" zegt Bas niets: *"Is dat hetzelfde als een toets?"*

### Mogelijk niet aangezet (verifiëren)
- De knop "Importeren" geeft geen reactie — checken of dit een prototype-gat is.

### Wat soepel ging
Inloggen en de groep openen ging vlot.

### Geprioriteerde aanbevelingen
| Prioriteit | Knelpunt | Aanbeveling | Impact |
|---|---|---|---|
| P0 | Groepskeuze onvindbaar | Zet de groepskiezer bovenaan stap 3 | hoog |
| P1 | Term "Resultaatset" | Gebruik "Toets" of "Toetsmoment" | midden |

*Voorbeeld-resultaat — nog niet door de echte plugin gegenereerd.*`,
    fields: [
      {
        name: "figmaUrl",
        label: "Prototype-link (Figma)",
        type: "url",
        placeholder: "https://www.figma.com/proto/…",
        required: true,
      },
      {
        name: "projectName",
        label: "Projectnaam",
        type: "text",
        placeholder: "bv. Leerlingvolgsysteem – cijfers invoeren",
        required: true,
      },
      {
        name: "task",
        label: "Welke taak moeten gebruikers uitvoeren?",
        type: "textarea",
        placeholder: "bv. Voer voor groep 5 de toetsresultaten van rekenen in.",
        required: true,
      },
      {
        name: "persona",
        label: "Persona",
        type: "select",
        options: [
          "Leerkracht (PO)",
          "Intern begeleider",
          "Schooldirecteur",
          "Ouder / verzorger",
          "Leerling (bovenbouw)",
          "Gemengd panel",
        ],
        defaultValue: "Leerkracht (PO)",
      },
      {
        name: "userCount",
        label: "Aantal synthetische gebruikers",
        type: "number",
        defaultValue: "5",
        help: "Tussen 1 en 20.",
      },
    ],
    steps: [
      {
        label: "Prototype laden",
        substeps: ["Flows en schermen inlezen", "Startpunt bepalen"],
      },
      {
        label: "Synthetische gebruikers genereren",
        substeps: ["Persona's opbouwen", "Context en doelen toekennen"],
      },
      {
        label: "Taken & doelen voorbereiden",
        substeps: ["Taak vertalen naar deelstappen", "Succescriteria vastleggen"],
      },
      {
        label: "Taken simuleren per gebruiker",
        substeps: [
          "Gebruiker 1 doorloopt de flow",
          "Gebruiker 2 raakt verdwaald in stap 3",
          "Gebruiker 3 voltooit de taak",
        ],
      },
      {
        label: "Frictiepunten & afhakers verzamelen",
        substeps: ["Aarzelingen markeren", "Afhaakmomenten clusteren"],
      },
      {
        label: "Patronen analyseren",
        substeps: ["Terugkerende problemen wegen", "Ernst inschatten"],
      },
      {
        label: "Testrapport samenvatten",
        substeps: ["Aanbevelingen prioriteren", "Quotes per persona toevoegen"],
      },
    ],
  },
  {
    id: "uxreview",
    name: "UX Reviewer",
    persona: "Julia",
    tagline: "Klopt de oplevering met het ontwerp?",
    description:
      "Voert een UX-review uit op werk dat developers hebben opgeleverd: vergelijkt de live build met het design, loopt heuristieken na en checkt toegankelijkheid en responsief gedrag.",
    iconKey: "uxreview",
    scene: "desk",
    deliverable: "Implementatie-review met afwijkingen per dimensie en JIRA-klare tickets.",
    sampleReport: `## Implementatie-review — Aanmeldscherm

**Figma:** …/design/… · **PR:** staging.voorbeeld.nl · **Viewport:** 1440px · **Stack:** Angular (Shadow DOM)

| # | Controle | Status |
|---|---|---|
| 1 | Visuele gelijkenis | ✅ Klopt |
| 2 | Typografie & spacing | ❌ Afwijkingen |
| 3 | Kleur & design tokens | ❌ Afwijkingen |
| 4 | Componentgebruik | ✅ Klopt |
| 5 | Interactiegedrag | ⚠️ Handmatig controleren |

**Totaal: 2 bevindingen — 1 kritiek · 1 belangrijk**

### Tickets
🔴 **[Knop] Primary-knop gebruikt verkeerde kleur** *(Kleur & tokens)*
**Design:** \`primary/600\` (#1B7A4B) · **Implementatie:** #2E9E63 (ΔE 4.1) · **Actie:** koppel aan token \`primary/600\`.

🟠 **[Body] Regelafstand 4px te klein** *(Typografie)*
**Design:** line-height 24px · **Implementatie:** 20px · **Actie:** zet line-height op 24px.

*Voorbeeld-resultaat — nog niet door de echte plugin gegenereerd.*`,
    fields: [
      {
        name: "buildUrl",
        label: "URL van de opgeleverde build",
        type: "url",
        placeholder: "https://staging.voorbeeld.nl/…",
        required: true,
      },
      {
        name: "figmaUrl",
        label: "Origineel Figma-design (optioneel)",
        type: "url",
        placeholder: "https://www.figma.com/design/…",
      },
      {
        name: "projectName",
        label: "Projectnaam",
        type: "text",
        placeholder: "bv. Aanmeldscherm – release 2.4",
        required: true,
      },
      {
        name: "scope",
        label: "Scope van de review",
        type: "select",
        options: [
          "Volledige review",
          "Heuristisch (Nielsen)",
          "Toegankelijkheid (WCAG 2.1 AA)",
          "Pixel-perfect vergelijking",
        ],
        defaultValue: "Volledige review",
      },
      {
        name: "notes",
        label: "Extra context (optioneel)",
        type: "textarea",
        placeholder: "Bekende afwijkingen, browser/device, focusgebieden…",
      },
    ],
    steps: [
      {
        label: "Opgeleverde build openen",
        substeps: ["Pagina laden", "Hoofdflow in kaart brengen"],
      },
      {
        label: "Vergelijken met origineel design",
        substeps: ["Layout naast Figma leggen", "Afwijkingen markeren"],
      },
      {
        label: "Nielsen-heuristieken nalopen",
        substeps: ["Zichtbaarheid van status", "Foutpreventie en herstel"],
      },
      {
        label: "Toegankelijkheid checken (WCAG)",
        substeps: ["Contrast meten", "Toetsenbordbediening testen"],
      },
      {
        label: "Responsief gedrag testen",
        substeps: ["Mobiel breekpunt", "Tablet en desktop"],
      },
      {
        label: "Afwijkingen & bugs verzamelen",
        substeps: ["Severity toekennen", "Screenshots koppelen"],
      },
      {
        label: "UX-reviewrapport opstellen",
        substeps: ["Bevindingen prioriteren", "Aanbevelingen formuleren"],
      },
    ],
  },
];

export function getAgent(id: string): Agent | undefined {
  return AGENTS.find((a) => a.id === id);
}
