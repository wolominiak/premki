import Link from "next/link";

export default function NotFound() {
  return (
    <main className="wrap" style={{ padding: "80px 20px" }}>
      <h1 style={{ fontSize: 40, letterSpacing: "-0.03em", margin: 0 }}>Ta promocja już się skończyła</h1>
      <p style={{ color: "var(--ink-2)", maxWidth: "50ch" }}>
        Banki często zmieniają oferty. Aktualne premie znajdziesz w rankingu.
      </p>
      <Link className="btn btn-go" href="/">
        Zobacz aktualne premie
      </Link>
    </main>
  );
}
