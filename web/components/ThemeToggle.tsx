"use client";

import { useEffect, useState } from "react";
import PixelIcon from "./PixelIcon";

export default function ThemeToggle() {
  const [dark, setDark] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
    setMounted(true);
  }, []);

  function toggle() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    // Cookie zodat de server het thema al bij de eerste render kent (geen flash).
    document.cookie = `uxagent:theme=${next ? "dark" : "light"}; path=/; max-age=31536000; samesite=lax`;
  }

  return (
    <button
      onClick={toggle}
      aria-label={dark ? "Schakel naar lichte modus" : "Schakel naar donkere modus"}
      title={dark ? "Lichte modus" : "Donkere modus"}
      className="box lift flex h-9 w-9 items-center justify-center"
    >
      {/* render pas na mount zodat het icoon klopt met het thema (geen hydration-mismatch) */}
      {mounted &&
        (dark ? (
          <PixelIcon name="sun" size={18} />
        ) : (
          <span className="relative inline-flex items-center justify-center">
            <PixelIcon name="moon" size={17} className="-rotate-[20deg]" />
            {/* sterretjes */}
            <PixelIcon name="sparkle" size={7} className="absolute -right-2 -top-1.5" />
            <span className="absolute -right-1 top-2 h-[2px] w-[2px] bg-current" />
          </span>
        ))}
    </button>
  );
}
