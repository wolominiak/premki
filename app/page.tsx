import Link from "next/link";
import type { Metadata } from "next";
import { getAccounts, getBanks, totalBonus, daysLeft, daysLabel, monthYear } from "@/lib/sp";
import BankLogo from "./bank-logo";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const list = await getAccounts();
  const top = list[0];
  const m = monthYear();
  return {
    title: { absolute: `Premie za założenie konta ${m} - ranking kont z premią | Premki.pl` },
    description: `Aktualne promocje bankowe na ${m}: premie za założenie konta${top ? ` nawet do ${top.bonusLabel} (${top.bank})` : ""}. Porównaj ${list.filter((a) => a.bonusAmount).length} kont z premią, warunki krok po kroku i opłaty.`,
    alternates: { canonical: "/" },
  };
}

const FAQ = [
  {
    q: "Czy to naprawdę darmowe pieniądze?",
    a: "Tak, ale za konkretne działania. Bank płaci premię, bo chce zdobyć aktywnego klienta. W zamian zwykle trzeba zapewnić wpływ na konto (np. 1000 zł miesięcznie) i kilka razy zapłacić kartą lub BLIKIEM. Konto w promocji jest najczęściej darmowe, jeśli spełniasz te warunki.",
  },
  {
    q: "Czy mogę skorzystać z kilku promocji naraz?",
    a: "Tak. Każdy bank prowadzi własną promocję, więc możesz założyć konta w kilku bankach jednocześnie. Ten sam wpływ możesz przelewać między kontami, żeby spełnić warunki w każdym z nich.",
  },
  {
    q: "Kto nie dostanie premii?",
    a: "Najczęściej osoby, które w ostatnich 12-24 miesiącach miały już konto w danym banku. Dokładny okres znajdziesz w regulaminie promocji - podajemy go w opisie każdej oferty, jeśli bank go publikuje.",
  },
  {
    q: "Czy muszę potem zamknąć konto?",
    a: "Nie musisz, ale możesz. Po wypłacie wszystkich premii sprawdź, czy konto dalej jest dla Ciebie darmowe. Jeśli nie, zamknięcie rachunku jest bezpłatne.",
  },
  {
    q: "Czy założenie konta przez Premki.pl coś zmienia?",
    a: "Nie płacisz nic więcej i dostajesz tę samą premię co na stronie banku. Link przenosi Cię do oficjalnego wniosku banku.",
  },
];

export default async function Home() {
  const all = await getAccounts();
  const bankList = await getBanks();
  const month = monthYear();
  const withBonus = all.filter((a) => a.bonusAmount > 0);
  const main = withBonus.filter((a) => !a.isYouth);
  const youth = withBonus.filter((a) => a.isYouth);
  const total = totalBonus(all);
  const max = main[0]?.bonusAmount || 1;
  const banks = new Set(main.map((a) => a.bank)).size;
  const today = new Date().toLocaleDateString("pl-PL", { day: "numeric", month: "long", year: "numeric" });

  return (
    <main>
      <section className="hero">
        <div className="wrap hero-row">
          <div>
            <h1>Premie za założenie konta</h1>
            <p className="lead">
              Banki płacą Ci za nowe konto. Oto aktualny ranking promocji na {month} - porównaj premie, sprawdź
              warunki krok po kroku i wybierz bank, który płaci najwięcej.
            </p>
          </div>
          <div>
            <div className="pot">
              <strong className="num">{total.toLocaleString("pl-PL")} zł</strong>
              <small>
                tyle możesz dostać, zakładając konto w każdym z {banks} banków z najwyższą premią
              </small>
            </div>
            <div className="updated">Stan na {today}</div>
          </div>
        </div>
      </section>

      <div className="wrap board" id="ranking">
        <h2 className="sr-only">Ranking kont z premią - {month}</h2>
        <div className="board-inner">
          {main.length === 0 && <p style={{ padding: 24 }}>Ładujemy promocje. Zajrzyj za chwilę.</p>}
          {main.map((a, i) => {
            const d = daysLeft(a.endDate);
            return (
              <div className="row" key={a.slug}>
                <div className="rank num">{i + 1}</div>
                <div className="logo-cell">
                  <BankLogo className="bank-logo" src={a.logo} bank={a.bank} />
                </div>
                <div className="who">
                  <b>
                    <Link className="row-link" href={`/premia/${a.slug}`}>
                      {a.name}
                    </Link>
                    {d !== null && d >= 0 && d <= 7 && (
                      <span className="tag">{daysLabel(d)}</span>
                    )}
                  </b>
                  <span>{a.bank}</span>
                </div>
                <div className="money-cell">
                  <div className="amount num">do {a.bonusLabel}</div>
                  <div className="bar" aria-hidden="true">
                    <i style={{ width: `${Math.max(8, (a.bonusAmount / max) * 100)}%`, animationDelay: `${i * 60}ms` }} />
                  </div>
                </div>
                <div className="actions">
                  <Link className="btn btn-ghost" href={`/premia/${a.slug}`}>
                    Warunki
                  </Link>
                  <a className="btn btn-go" href={`/go/${a.slug}`} rel="nofollow sponsored">
                    Załóż konto
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <section className="block" id="jak-to-dziala">
        <div className="wrap">
          <h2>Jak zdobyć premię</h2>
          <p className="sub">Cały proces zajmuje kilkanaście minut, a premia trafia na konto zwykle w ciągu 1-3 miesięcy.</p>
          <ol className="steps">
            <li>
              <h3>Wybierz promocję</h3>
              <p>Kliknij &bdquo;Warunki&rdquo; i sprawdź, co trzeba zrobić. Zwracaj uwagę na wymagany wpływ i liczbę płatności.</p>
            </li>
            <li>
              <h3>Załóż konto online</h3>
              <p>Wniosek wypełniasz na stronie banku, a tożsamość potwierdzasz selfie lub przelewem weryfikacyjnym.</p>
            </li>
            <li>
              <h3>Spełnij warunki</h3>
              <p>Zrób wymagane płatności i zapewnij wpływ. Bank sam przeleje premię, gdy wszystko się zgadza.</p>
            </li>
          </ol>
        </div>
      </section>

      {youth.length > 0 && (
        <section className="block">
          <div className="wrap">
            <h2>Masz mniej niż 26 lat?</h2>
            <p className="sub">Te konta mają osobne promocje dla młodych. Często bez opłat do ukończenia 26 lat.</p>
            <div className="youth">
              {youth.map((a) => (
                <Link className="ytile" href={`/premia/${a.slug}`} key={a.slug}>
                  <BankLogo className="ylogo" src={a.logo} bank={a.bank} />
                  <b>{a.name}</b>
                  <span style={{ color: "var(--ink-2)", fontSize: 15 }}>{a.bank}</span>
                  <span className="amount num">do {a.bonusLabel}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="block">
        <div className="wrap prose">
          <h2>Konto z premią - jak wybrać najlepszą promocję</h2>
          <p>
            Premia za założenie konta to nagroda, którą bank wypłaca nowemu klientowi za otwarcie rachunku i
            korzystanie z niego przez kilka pierwszych miesięcy. Obecnie najwyższą premię oferuje{" "}
            {main[0] ? (
              <>
                <Link href={`/premia/${main[0].slug}`}>{main[0].bank}</Link> - do {main[0].bonusLabel}
              </>
            ) : (
              "kilka banków"
            )}
            , a łącznie, zakładając konta w kilku bankach, możesz zgarnąć nawet {total.toLocaleString("pl-PL")} zł.
          </p>
          <p>
            Przy wyborze promocji nie patrz tylko na kwotę. Sprawdź, jaki wpływ musisz zapewnić co miesiąc, ile płatności
            kartą lub BLIKIEM trzeba wykonać i czy konto pozostanie darmowe po zakończeniu promocji. Najłatwiejsze
            premie to te, w których wystarczy wpływ wynagrodzenia i kilka płatności. Pamiętaj też, że promocje są
            zwykle tylko dla nowych klientów - jeśli niedawno miałeś konto w danym banku, premia może Ci nie przysługiwać.
          </p>
          <h3>Promocje bankowe według banku</h3>
          <ul className="bank-links">
            {bankList
              .filter((b) => b.best > 0)
              .map((b) => (
                <li key={b.slug}>
                  <Link href={`/bank/${b.slug}`}>Promocja {b.name}</Link> <span className="num">do {b.best.toLocaleString("pl-PL")} zł</span>
                </li>
              ))}
          </ul>
        </div>
      </section>

      <section className="block faq" id="pytania">
        <div className="wrap">
          <h2>Najczęstsze pytania</h2>
          <p className="sub">Wszystko, co warto wiedzieć, zanim założysz pierwsze konto dla premii.</p>
          {FAQ.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: FAQ.map((f) => ({
              "@type": "Question",
              name: f.q,
              acceptedAnswer: { "@type": "Answer", text: f.a },
            })),
          }),
        }}
      />
    </main>
  );
}
