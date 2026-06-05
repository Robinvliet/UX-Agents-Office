import Link from "next/link";
import { AGENTS } from "@/lib/agents";
import PixelIcon from "@/components/PixelIcon";
import Portrait from "@/components/Portrait";
import { SiteHeader, SiteFooter } from "@/components/Chrome";

const LOGBOEK = [
  { who: "Anniko", project: "Ouderportaal – inschrijven", when: "vandaag · 11:24" },
  { who: "Irene", project: "LVS – cijfers invoeren", when: "gisteren · 16:02" },
  { who: "Julia", project: "Aanmeldscherm – release 2.4", when: "ma · 09:15" },
];

export default function Home() {
  return (
    <div className="min-h-full bg-[var(--background)]">
      <SiteHeader />

      <main className="mx-auto w-full max-w-5xl px-6 py-12">
        <section className="mb-12">
          <p className="font-pixel text-[10px] text-[var(--muted)]">WELKOM OP KANTOOR</p>
          <h1 className="font-pixel mt-4 max-w-3xl text-[15px] leading-[1.9] sm:text-[19px] sm:leading-[1.9]">
            Kies een collega, geef de opdracht en laat hem aan het werk.
          </h1>
          <p className="mt-4 max-w-xl text-sm text-[var(--muted)]">
            Achter elke deur zit een digitale collega met een eigen specialiteit. Geef een briefing
            en kijk live mee terwijl hij aan zijn bureau aan de slag gaat.
          </p>
        </section>

        <section>
          <div className="mb-4 flex items-center gap-3">
            <h2 className="font-pixel text-[11px]">DE COLLEGA&apos;S</h2>
            <span className="h-px flex-1 bg-[var(--hairline)]" />
            <span className="text-xs text-[var(--muted)]">{AGENTS.length} aan het werk</span>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {AGENTS.map((agent) => (
              <Link
                key={agent.id}
                href={`/agent/${agent.id}`}
                className="box shadow-hard lift group flex flex-col p-5 no-underline text-[var(--foreground)]"
              >
                <div className="mb-4 flex items-center gap-4">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center box">
                    <Portrait agentId={agent.id} size={48} title={agent.persona} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-lg font-bold leading-tight">{agent.persona}</h3>
                    <p className="font-pixel mt-1 text-[8px] leading-relaxed text-[var(--muted)]">
                      {agent.name.toUpperCase()}
                    </p>
                  </div>
                </div>
                <p className="mt-1 text-sm font-bold">{agent.tagline}</p>
                <p className="mt-2 flex-1 text-xs leading-relaxed text-[var(--muted)]">
                  {agent.description}
                </p>
                <div className="mt-4 flex items-center justify-between">
                  <span className="hairline px-2 py-0.5 text-[10px] text-[var(--muted)]">
                    beschikbaar
                  </span>
                  <span className="inline-flex items-center gap-2 font-pixel text-[9px] transition-all group-hover:gap-3">
                    BRIEFEN <span aria-hidden>▸</span>
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <section className="mt-14">
          <div className="mb-4 flex items-center gap-3">
            <h2 className="font-pixel text-[11px]">LOGBOEK</h2>
            <span className="h-px flex-1 bg-[var(--hairline)]" />
          </div>
          <div className="box divide-y-2 divide-[var(--line)]">
            {LOGBOEK.map((r, i) => (
              <div key={i} className="flex flex-wrap items-center gap-x-4 gap-y-1 p-4 text-sm">
                <PixelIcon name="check" size={14} />
                <span className="font-bold">{r.who}</span>
                <span className="text-[var(--muted)]">— {r.project}</span>
                <span className="ml-auto text-xs text-[var(--muted)]">{r.when}</span>
                <span className="font-pixel text-[8px]">KLAAR</span>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-[var(--muted)]">
            Voorbeelddata — nog niet gekoppeld aan echte resultaten.
          </p>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
