import Link from "next/link";
import PixelIcon from "./PixelIcon";
import ThemeToggle from "./ThemeToggle";

export function SiteHeader() {
  return (
    <header className="border-b-2 border-[var(--line)]">
      <div className="mx-auto flex w-full max-w-5xl items-center gap-3 px-6 py-4">
        <Link href="/" className="flex items-center gap-3 no-underline text-[var(--foreground)]">
          <span className="flex h-9 w-9 items-center justify-center bg-[var(--line)]">
            <PixelIcon name="building" size={22} color="var(--background)" />
          </span>
          <span className="font-pixel text-[11px] tracking-tight sm:text-sm">UX·AGENTS OFFICE</span>
        </Link>
        <div className="ml-auto flex items-center gap-4">
          <span className="hidden text-xs text-[var(--muted)] sm:block">het kantoor · prototype</span>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t-2 border-[var(--line)]">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-6 py-5 text-xs text-[var(--muted)]">
        <span>UX·Agents Office — een kantoor vol digitale collega&apos;s · prototype</span>
        <span className="font-pixel text-[8px]">v0.2</span>
      </div>
    </footer>
  );
}
