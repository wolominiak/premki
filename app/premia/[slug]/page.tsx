import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getAccounts, getAccount, daysLeft, monthYear } from "@/lib/sp";
import BankLogo from "../../bank-logo";

export const revalidate = 3600;

export async function generateStaticParams() {
  return (await getAccounts()).map((a) => ({ slug: a.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = await getAccount((await params).slug);
  if (!a) return {};
  const m = monthYear();
  const title = a.bonusAmount
    ? `${a.bank} promocja: ${a.name} - premia do ${a.bonusLabel} (${m})`
    : `${a.name} ${a.bank} - opłaty i warunki (${m})`;
  return {
    title,
    description: `${a.bank}: ${a.name}. ${a.bonusAmount ? `Premia do ${a.bonusLabel}. ` : ""}Sprawdź warunki promocji krok po kroku, opłaty i karty.`,
    alternates: { canonical: `/premia/${a.slug}` },
  };
}

function lineType(l: string): "check" | "money" | "head" | "text" {
  if (/^[-•*]\s*/.test(l)) {
    return /^\s*[-•*]\s*(do\s+)?\d[\d\s]*zł/i.test(l) ? "money" : "check";
  }
  if (/^\d+\.\s/.test(l) || /:$/.test(l)) return "head";
  return "text";
}

export default async function PromoPage({ params }: Props) {
  const a = await getAccount((await params).slug);
  if (!a) notFound();
  const d = daysLeft(a.endDate);
  const go = `/go/${a.slug}`;
  const endLabel = a.endDate
    ? new Date(a.endDate).toLocaleDateString("pl-PL", { day: "numeric", month: "long", year: "numeric" })
    : null;

  return (
    <main>
      <section className="phero">
        <div className="wrap">
          <div className="crumbs">
            <Link href="/">Premie bankowe</Link> / <Link href={`/bank/${a.bankSlug}`}>{a.bank}</Link> / {a.name}
          </div>
          <div className="phero-grid">
            <div>
              <span className="chip-logo">
                <BankLogo src={a.logo} bank={a.bank} />
              </span>
              <h1>{a.name}</h1>
              <p className="lead">
                {a.bank}
                {endLabel && d !== null && d >= 0 && ` - promocja trwa do ${endLabel}`}
              </p>
            </div>
            {a.bonusAmount > 0 && (
              <div className="pot">
                <small style={{ marginTop: 0 }}>Premia za założenie konta</small>
                <strong className="num">do {a.bonusLabel}</strong>
                <a className="btn btn-lg" href={go} rel="nofollow sponsored">
                  Załóż konto i odbierz premię
                </a>
              </div>
            )}
          </div>
        </div>
      </section>

      <div className="wrap pbody">
        <div>
          {a.bonusLines.length > 0 && (
            <section>
              <h2>Warunki premii krok po kroku</h2>
              {a.promoCode && (
                <div className="code">
                  Wpisz we wniosku kod: <b>{a.promoCode}</b>
                </div>
              )}
              <ul className="cond">
                {a.bonusLines.map((l, i) => {
                  const t = lineType(l);
                  return (
                    <li key={i} className={t}>
                      {t === "check" || t === "money" ? l.replace(/^[-•*]\s*/, "") : l}
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          <section>
            <h2>Opłaty</h2>
            <table className="facts">
              <tbody>
                <tr>
                  <th>Prowadzenie konta</th>
                  <td className="num">
                    {a.fee} miesięcznie
                    {a.feeConditions && <small>{a.feeConditions}</small>}
                  </td>
                </tr>
                <tr>
                  <th>Przelew do innego banku</th>
                  <td className="num">{a.transferFee}</td>
                </tr>
              </tbody>
            </table>
          </section>

          {a.cards.length > 0 && (
            <section>
              <h2>{a.cards.length > 1 ? "Karty do konta" : "Karta do konta"}</h2>
              {a.cards.map((c) => (
                <div className="card-box" key={c.name}>
                  <h3>{c.name}</h3>
                  <table className="facts">
                    <tbody>
                      <tr>
                        <th>Opłata za kartę</th>
                        <td className="num">
                          {c.fee} miesięcznie{c.feeConditions && <small>{c.feeConditions}</small>}
                        </td>
                      </tr>
                      <tr>
                        <th>Bankomaty w Polsce</th>
                        <td className="num">
                          {c.domesticAtm}
                          {c.domesticAtmConditions && <small>{c.domesticAtmConditions}</small>}
                        </td>
                      </tr>
                      <tr>
                        <th>Bankomaty za granicą</th>
                        <td className="num">
                          {c.foreignAtm}
                          {c.foreignAtmConditions && <small>{c.foreignAtmConditions}</small>}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                  {c.features.length > 0 && (
                    <ul className="chips" style={{ marginTop: 14 }}>
                      {c.features.map((f) => (
                        <li key={f}>{f}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </section>
          )}

          {a.features.length > 0 && (
            <section>
              <h2>Co ma konto</h2>
              <ul className="chips">
                {a.features.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </section>
          )}

          <section>
            <p className="note">
              Opis promocji pochodzi od banku i jest aktualizowany automatycznie. Obowiązuje regulamin promocji
              dostępny na stronie {a.bank} - sprawdź go przed złożeniem wniosku.
            </p>
          </section>
        </div>

        <aside>
          <div className="sticky">
            {a.bonusAmount > 0 ? (
              <>
                <span>Premia</span>
                <b className="big num">do {a.bonusLabel}</b>
              </>
            ) : (
              <b className="big" style={{ fontSize: 28 }}>{a.name}</b>
            )}
            <a className="btn btn-go btn-lg" href={go} rel="nofollow sponsored">
              Załóż konto
            </a>
            {a.highlights.length > 0 && (
              <ul className="hl">
                {a.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            )}
            <p>Wniosek składasz na oficjalnej stronie banku. Nie płacisz nic za skorzystanie z linku.</p>
          </div>
        </aside>
      </div>

      <div className="mobile-cta">
        <a className="btn btn-go" href={go} rel="nofollow sponsored">
          Załóż konto{a.bonusAmount > 0 && ` - premia do ${a.bonusLabel}`}
        </a>
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([{
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Premie bankowe", item: `${process.env.NEXT_PUBLIC_SITE_URL || "https://premki.pl"}/` },
              { "@type": "ListItem", position: 2, name: a.bank, item: `${process.env.NEXT_PUBLIC_SITE_URL || "https://premki.pl"}/bank/${a.bankSlug}` },
              { "@type": "ListItem", position: 3, name: a.name },
            ],
          }, {
            "@context": "https://schema.org",
            "@type": "BankAccount",
            name: a.name,
            provider: { "@type": "BankOrCreditUnion", name: a.bank },
            feesAndCommissionsSpecification: `Prowadzenie konta: ${a.fee}`,
          }]),
        }}
      />
    </main>
  );
}
