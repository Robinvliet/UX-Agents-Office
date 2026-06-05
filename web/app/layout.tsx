import type { Metadata } from "next";
import { Press_Start_2P, JetBrains_Mono } from "next/font/google";
import { cookies } from "next/headers";
import "./globals.css";

const pixel = Press_Start_2P({
  variable: "--font-pixel",
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

const body = JetBrains_Mono({
  variable: "--font-body",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "UX·Agents Office",
  description:
    "Een kantoor vol digitale UX-collega's. Kies een collega, geef de opdracht en kijk live mee: hand-offs beoordelen, prototypes testen en UX-reviews uitvoeren.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Thema uit cookie zodat de eerste render al klopt (geen flash, geen client-script).
  const theme = (await cookies()).get("uxagent:theme")?.value;
  const dark = theme === "dark";

  return (
    <html
      lang="nl"
      suppressHydrationWarning
      className={`${pixel.variable} ${body.variable} h-full ${dark ? "dark" : ""}`}
    >
      <body className="min-h-full bg-[var(--background)] text-[var(--foreground)]">{children}</body>
    </html>
  );
}
