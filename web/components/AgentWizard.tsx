"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { Agent, AgentField } from "@/lib/agents";
import Portrait from "./Portrait";

function initialValues(agent: Agent): Record<string, string> {
  const v: Record<string, string> = {};
  for (const f of agent.fields) v[f.name] = f.defaultValue ?? "";
  return v;
}

export default function AgentWizard({ agent }: { agent: Agent }) {
  const router = useRouter();
  const [values, setValues] = useState<Record<string, string>>(() => initialValues(agent));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [starting, setStarting] = useState(false);

  function set(name: string, value: string) {
    setValues((v) => ({ ...v, [name]: value }));
    if (errors[name]) setErrors((e) => ({ ...e, [name]: "" }));
  }

  function validate(): boolean {
    const next: Record<string, string> = {};
    for (const f of agent.fields) {
      const val = (values[f.name] ?? "").trim();
      if (f.required && !val) next[f.name] = "Dit veld is verplicht.";
      else if (f.type === "url" && val && !/^https?:\/\//i.test(val))
        next[f.name] = "Begin met http:// of https://";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setStarting(true);
    try {
      sessionStorage.setItem(`uxagent:run:${agent.id}`, JSON.stringify(values));
    } catch {
      /* sessionStorage kan ontbreken — niet kritiek voor de mock */
    }
    router.push(`/run/${agent.id}`);
  }

  return (
    <div>
      <Link href="/" className="inline-flex items-center gap-2 text-sm text-[var(--muted)] no-underline hover:text-[var(--foreground)]">
        <span aria-hidden>◂</span> Terug naar kantoor
      </Link>

      <div className="mt-5 flex items-center gap-4">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center box">
          <Portrait agentId={agent.id} size={48} title={agent.persona} />
        </div>
        <div>
          <h1 className="text-xl font-bold leading-tight">{agent.persona}</h1>
          <p className="font-pixel mt-1 text-[8px] text-[var(--muted)]">{agent.name.toUpperCase()}</p>
          <p className="mt-2 text-sm text-[var(--muted)]">{agent.tagline}</p>
        </div>
      </div>

      <form onSubmit={onSubmit} className="mt-8 box shadow-hard p-6">
        <p className="font-pixel text-[10px] text-[var(--muted)]">BRIEFING VOOR {agent.persona.toUpperCase()}</p>
        <div className="mt-5 flex flex-col gap-5">
          {agent.fields.map((f) => (
            <Field key={f.name} field={f} value={values[f.name] ?? ""} error={errors[f.name]} onChange={set} />
          ))}
        </div>

        <div className="mt-7 flex items-center gap-4 border-t-2 border-[var(--line)] pt-5">
          <button type="submit" className="btn btn-primary" disabled={starting}>
            {starting ? "Bezig met starten…" : "Geef de opdracht ▸"}
          </button>
          <span className="text-xs text-[var(--muted)]">
            {agent.persona} doorloopt {agent.steps.length} stappen.
          </span>
        </div>
      </form>
    </div>
  );
}

function Field({
  field,
  value,
  error,
  onChange,
}: {
  field: AgentField;
  value: string;
  error?: string;
  onChange: (name: string, value: string) => void;
}) {
  const id = `field-${field.name}`;
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 text-sm font-bold">
        {field.label}
        {field.required && <span className="ml-1 text-[var(--muted)]">*</span>}
      </label>

      {field.type === "textarea" ? (
        <textarea
          id={id}
          rows={3}
          placeholder={field.placeholder}
          value={value}
          onChange={(e) => onChange(field.name, e.target.value)}
        />
      ) : field.type === "select" ? (
        <select id={id} value={value} onChange={(e) => onChange(field.name, e.target.value)}>
          {field.options?.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      ) : (
        <input
          id={id}
          type={field.type === "number" ? "number" : field.type === "url" ? "url" : "text"}
          placeholder={field.placeholder}
          value={value}
          min={field.type === "number" ? 1 : undefined}
          max={field.type === "number" ? 20 : undefined}
          onChange={(e) => onChange(field.name, e.target.value)}
        />
      )}

      {field.help && !error && <p className="mt-1 text-xs text-[var(--muted)]">{field.help}</p>}
      {error && <p className="mt-1 text-xs font-bold text-[var(--foreground)]">⚠ {error}</p>}
    </div>
  );
}
