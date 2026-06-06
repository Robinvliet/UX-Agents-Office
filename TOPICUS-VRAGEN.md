# Vragen aan Topicus — Anthropic API voor "UX·Agents Office"

Korte aanleiding (door te sturen naar IT / security / inkoop):

> Het UX-team bouwt een interne webapp ("UX·Agents Office") waarmee teamleden
> Figma-werk laten beoordelen door AI-agents (hand-off checks, prototype-tests,
> implementatie-reviews t.o.v. het design). De agents draaien op **Claude van
> Anthropic** via de **Claude Agent SDK**. Voor een teamversie moet er één centraal
> betaalde **Anthropic API-key** komen; de webapp gebruikt die server-side, zodat
> collega's geen eigen key nodig hebben. Onderstaande vragen helpen bepalen of en hoe
> dat binnen Topicus kan.

---

## A. Anthropic-account & API-key (de kern)
1. Heeft Topicus al een **Anthropic-account/organisatie** (console.anthropic.com), of
   moet dat als nieuwe leverancier worden aangevraagd?
2. Zo ja: kan ik een **API-key** krijgen voor dit interne project (liefst project-scoped,
   met een eigen uitgavenlimiet), beheerd door Topicus i.p.v. op een privé-account?
3. Zo nee: wat is het pad om dit op te zetten (leveranciers-onboarding, eigenaar,
   doorlooptijd)? Wie wordt eigenaar van de key en het account?

## B. Privacy, AVG & security (belangrijk — basisonderwijs)
4. De agents sturen **Figma-designs en soms staging-URL's** naar de Anthropic-API. Deze
   kunnen schermen uit ParnasSys-context tonen. Is dat akkoord vanuit security/AVG, en
   onder welke voorwaarden (bijv. geen echte leerlinggegevens, alleen mock-data)?
5. Is er een **verwerkersovereenkomst (DPA)** met Anthropic nodig/aanwezig? Anthropic
   traint standaard **niet** op API-data en biedt zero-/beperkte-retentie-opties — moeten
   we die expliciet aanvragen of contractueel vastleggen?
6. Gelden er Topicus-richtlijnen voor het gebruik van **externe AI-API's** met
   bedrijfs-/klantcontext die we moeten volgen?

## C. Kosten & budget
7. Het model is **gebruiksgebaseerd** (betalen per verwerkte tokens). Mag ik een
   **maandbudget met harde uitgavenlimiet** instellen (bijv. een klein bedrag voor een
   proof-of-concept, daarna opschalen)? Wie keurt dat budget goed?
8. Is een eerste **proof-of-concept-budget** (orde van tientallen euro's/maand) snel te
   regelen, los van de grotere teamuitrol?

## D. Hosting (voor later — teamuitrol)
9. De webapp + een kleine **backend-service** moeten ergens draaien zodat het hele
   UX-team erbij kan. Kan dit op **Topicus-infra of Scaleway**? Eisen: Node.js draaien,
   uitgaande HTTPS naar Anthropic + Figma, en (voor twee van de drie agents) een
   **headless browser** kunnen aansturen.
10. Wie kan helpen bij het inrichten/deployen, en welke richtlijnen gelden daarvoor?

## E. Figma-toegang vanaf de backend
11. De backend leest Figma-bestanden via de **Figma MCP/API**. Mag daarvoor een
    **gedeeld Figma-serviceaccount/token** komen, of moet dat per gebruiker?

## F. Eigenaarschap & beheer
12. Wie wordt verantwoordelijk voor **sleutelbeheer** (rotatie, intrekken), monitoring van
    verbruik en het account op termijn?

---

## Wat ik concreet nodig heb om te beginnen
Voor een **proof-of-concept** (alleen ik, lokaal, mock-/testdesigns) volstaat:
- **één Anthropic API-key** met een **klein uitgavenlimiet**, en
- akkoord dat ik daarvoor **geen echte leerlinggegevens** gebruik (alleen test-/mock-designs).

De grotere vragen (DPA, hosting, teambudget, Figma-serviceaccount) spelen pas bij de
**uitrol naar het hele UX-team** en hoeven de PoC niet te blokkeren.
