import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "@fontsource-variable/bricolage-grotesque/opsz.css";
import "./globals.css";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://premki.pl";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: {
    default: "Premie za założenie konta - aktualny ranking | Premki.pl",
    template: "%s | Premki.pl",
  },
  description:
    "Sprawdź, które banki płacą najwięcej za założenie konta. Aktualne premie, warunki krok po kroku i opłaty - w jednym miejscu.",
  openGraph: { siteName: "Premki.pl", locale: "pl_PL", type: "website" },
};

export const viewport: Viewport = { themeColor: "#1f2bd8" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pl">
      <body>
        <header className="top">
          <div className="wrap">
            <Link href="/" className="logo">
              premki<span>.pl</span>
            </Link>
            <nav>
              <Link href="/#jak-to-dziala">Jak to działa</Link>
              <Link href="/#pytania">Pytania</Link>
              <Link href="/#ranking">Ranking premii</Link>
            </nav>
          </div>
        </header>
        {children}
        <footer>
          <div className="wrap">
            <Link href="/" className="logo">
              premki<span style={{ color: "var(--sun)" }}>.pl</span>
            </Link>
            <p>
              Premki.pl zbiera aktualne promocje bankowe i pokazuje je w jednym miejscu. Część linków to linki
              partnerskie - jeśli założysz przez nie konto, możemy otrzymać wynagrodzenie od banku lub pośrednika.
              Nie wpływa to na wysokość Twojej premii.
            </p>
            <p>
              Dane o produktach pochodzą z System Partnerski Bankier.pl i są odświeżane automatycznie. Przed
              założeniem konta zawsze przeczytaj regulamin promocji na stronie banku.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
