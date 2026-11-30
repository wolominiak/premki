"use client";

import { useEffect, useRef, useState } from "react";

// Logo banku z zapasowym napisem, gdy obrazek się nie wczyta
export default function BankLogo({ src, bank, className }: { src: string; bank: string; className?: string }) {
  const [failed, setFailed] = useState(!src);
  const ref = useRef<HTMLImageElement>(null);

  // błąd mógł wystąpić przed hydracją - sprawdzamy stan obrazka po załadowaniu JS
  useEffect(() => {
    const img = ref.current;
    if (img && img.complete && img.naturalWidth === 0) setFailed(true);
  }, []);

  if (failed) {
    return (
      <span className={`logo-fallback ${className ?? ""}`} aria-label={bank}>
        {bank.replace(/^Bank\s+/i, "").split(" ")[0]}
      </span>
    );
  }
  return <img ref={ref} className={className} src={src} alt={bank} onError={() => setFailed(true)} />;
}
