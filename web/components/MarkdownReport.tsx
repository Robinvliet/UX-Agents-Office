"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

// Rendert een Nederlandstalig Markdown-rapport (zoals de plugins opleveren),
// inclusief GFM-tabellen. Styling via de .report-scope in globals.css.
export default function MarkdownReport({ markdown }: { markdown: string }) {
  return (
    <div className="report">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{markdown}</ReactMarkdown>
    </div>
  );
}
