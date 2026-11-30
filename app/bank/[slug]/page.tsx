import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getBanks, getBank, monthYear } from "@/lib/sp";
import BankLogo from "../../bank-logo";

export const revalidate = 3600;

export async function generateStaticParams() {
  return (await getBanks()).map((b) => ({ slug: b.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const b = await getBank((await params).slug);
  if (!b) return {};
  const m = monthYear();
  return {
    title: b.best
      ? `Promocja ${b.name} ${m} - premia do ${b.best.toLocaleString("pl-PL")} zł za konto`
      : `${b.name} - konta osobiste, opłaty i promocje ${m}`,
    description: `Aktualne promocje ${b.name} na ${m}: ${b.accounts.length} ${b.accounts.length === 1 ? "konto" : "konta"} osobiste${b.best ? `, premia nawet do ${b.best.toLocaleString("pl-PL")} zł` : ""}. Warunki premii krok po kroku i opłaty.`,
    alternates: { canonical: `/bank/${b.slug}` },
  };
}

export default async function BankPage({ params }: Props) {
  const b = await getBank((await params).slug);
  if (!b) notFound();
  const m = monthYear();
  const others = (await getBanks()).filter((x) => x.slug !== b.slug && x.best > 0).slice(0, 6);

  return (
    <main>
      <section className="phero">
        <div className="wrap">
          <div className="crumbs">
            <Link href="/">Premie bankowe</Link> / {b.name}
          </div>
          <span className="chip-logo">
            <BankLogo src={b.logo} bank={b.name} />
          </span>
          <h1>Promocja {b.name}</h1>
          <p className="lead">
            {b.best
              ? `Premia za założenie konta nawet do ${b.best.toLocaleString("pl-PL")} zł - aktualne oferty na ${m}.`
              : `Konta osobiste ${b.name} - opłaty i warunki na ${m}.`}
          </p>
        </div>
      </section>

      <section className="block" style={{ paddingTop: 48 }}>
        <div className="wrap">
          <h2>Konta {b.name} z premią</h2>
          <div className="youth">
            {b.accounts.map((a) => (
              <Link className="ytile" href={`/premia/${a.slug}`} key={a.slug}>
                <b>{a.name}</b>
                <span style={{ color: "var(--ink-2)", fontSize: 15 }}>Konto {a.fee === "0 zł" ? "za 0 zł" : a.fee}</span>
                <span className="amount num">{a.bonusAmount ? `do ${a.bonusLabel}` : "bez premii"}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {others.length > 0 && (
        <section className="block prose">
          <div className="wrap">
            <h2>Promocje w innych bankach</h2>
            <ul className="bank-links">
              {others.map((o) => (
                <li key={o.slug}>
                  <Link href={`/bank/${o.slug}`}>Promocja {o.name}</Link>
                  <span className="num">do {o.best.toLocaleString("pl-PL")} zł</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Premie bankowe", item: `${process.env.NEXT_PUBLIC_SITE_URL || "https://premki.pl"}/` },
              { "@type": "ListItem", position: 2, name: b.name },
            ],
          }),
        }}
      />
    </main>
  );
}
