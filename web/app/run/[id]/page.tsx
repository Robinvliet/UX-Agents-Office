import { notFound } from "next/navigation";
import { getAgent } from "@/lib/agents";
import { SiteHeader } from "@/components/Chrome";
import RunView from "@/components/RunView";

export default async function RunPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const agent = getAgent(id);
  if (!agent) notFound();

  return (
    <div className="min-h-full bg-[var(--background)]">
      <SiteHeader />
      <RunView agent={agent} />
    </div>
  );
}
