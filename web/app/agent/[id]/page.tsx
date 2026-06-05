import { notFound } from "next/navigation";
import { getAgent } from "@/lib/agents";
import { SiteHeader, SiteFooter } from "@/components/Chrome";
import AgentWizard from "@/components/AgentWizard";

export default async function AgentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const agent = getAgent(id);
  if (!agent) notFound();

  return (
    <div className="min-h-full bg-[var(--background)]">
      <SiteHeader />
      <main className="mx-auto w-full max-w-3xl px-6 py-10">
        <AgentWizard agent={agent} />
      </main>
      <SiteFooter />
    </div>
  );
}
