// Integracja z API produktowym System Partnerski Bankier.pl
// Dokumentacja: https://api.systempartnerski.pl/publishers/financial-products-api/help

const API_URL = "https://api.systempartnerski.pl/publishers/financial-products-api/getdata";
const REVALIDATE_SECONDS = 3600; // dane odświeżane co godzinę (ISR)

type RawFeature = [number, string];

type RawCard = {
  name: string;
  domestic_atm_fee_min?: number | null;
  domestic_atm_fee_max?: number | null;
  domestic_atm_fee_exempting_conditions?: string | null;
  foreign_atm_fee_min?: number | null;
  foreign_atm_fee_max?: number | null;
  foreign_atm_fee_exempting_conditions?: string | null;
  debit_card_fixed_fee_min?: number | null;
  debit_card_fixed_fee_max?: number | null;
  debit_card_fixed_fee_exempting_conditions?: string | null;
  free_withdrawal_domestic_atm?: boolean;
  free_withdrawal_foreign_atm?: boolean;
  atm_free_network?: { id: number; name: string }[];
  features?: RawFeature[];
};

type RawAccount = {
  product_name: string;
  bank_name: string;
  logo_url?: string;
  logo_url_format?: string;
  product_id: number;
  management_fee_min?: number | null;
  management_fee_max?: number | null;
  management_fee_exempting_conditions?: string | null;
  external_outgoing_transfer_fee_min?: number | null;
  external_outgoing_transfer_fee_max?: number | null;
  bonus?: string | null;
  bonus_opis?: string | null;
  debit_cards?: RawCard[];
  features?: RawFeature[];
  lead_url?: string;
  description?: string | null;
};

export type Card = {
  name: string;
  fee: string;
  feeConditions: string;
  domesticAtm: string;
  domesticAtmConditions: string;
  foreignAtm: string;
  foreignAtmConditions: string;
  features: string[];
};

export type Account = {
  id: number;
  slug: string;
  bank: string;
  bankSlug: string;
  name: string;
  logo: string;
  bonusAmount: number;
  bonusLabel: string;
  bonusLines: string[];
  promoCode: string | null;
  endDate: string | null;
  highlights: string[];
  isYouth: boolean;
  fee: string;
  feeConditions: string;
  transferFee: string;
  features: string[];
  cards: Card[];
  leadPath: string;
};

// Bez długich myślników w treści strony - zamieniamy na zwykły "-"
function dashes(s: string): string {
  return s.replace(/[\u2013\u2014]/g, "-");
}

function stripHtml(s: string): string {
  return s
    .replace(/<\/?br\s*\/?>/gi, "\n")
    .replace(/<\/(p|li|ul|ol|div)>/gi, "\n")
    .replace(/<li[^>]*>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

function toLines(html?: string | null): string[] {
  if (!html) return [];
  return dashes(stripHtml(html))
    .split(/\r?\n/)
    .map((l) => l.replace(/\s+/g, " ").trim())
    .filter((l) => l.length > 0 && l !== ":");
}

export function slugify(s: string): string {
  const map: Record<string, string> = {
    ą: "a", ć: "c", ę: "e", ł: "l", ń: "n", ó: "o", ś: "s", ź: "z", ż: "z", é: "e", "°": "",
  };
  return s
    .toLowerCase()
    .split("")
    .map((c) => map[c] ?? c)
    .join("")
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function money(min?: number | null, max?: number | null): string {
  const a = min ?? 0;
  const b = max ?? a;
  const f = (n: number) => `${n.toLocaleString("pl-PL", { maximumFractionDigits: 2 })} zł`;
  if (a === b) return f(a);
  return `${f(a)} - ${f(b)}`;
}

const MONTHS = [
  "stycznia", "lutego", "marca", "kwietnia", "maja", "czerwca",
  "lipca", "sierpnia", "września", "października", "listopada", "grudnia",
];

// Szuka daty końca promocji w opisie, np. "Do 30 listopada 2026 r. złóż wniosek"
function findEndDate(text: string): string | null {
  const re = new RegExp(`do\\s+(\\d{1,2})\\s+(${MONTHS.join("|")})\\s+(\\d{4})`, "i");
  const m = text.match(re);
  if (m) {
    const month = MONTHS.indexOf(m[2].toLowerCase()) + 1;
    return `${m[3]}-${String(month).padStart(2, "0")}-${m[1].padStart(2, "0")}`;
  }
  const iso = text.match(/do\s+(\d{1,2})\.(\d{1,2})\.(\d{4})/i);
  if (iso) return `${iso[3]}-${iso[2].padStart(2, "0")}-${iso[1].padStart(2, "0")}`;
  return null;
}

function findPromoCode(text: string): string | null {
  const m = text.match(/kod(?:em|u)?\s+(?:promocyjn\w+\s+)?([A-Z0-9]{4,})/);
  return m ? m[1] : null;
}

function normalize(raw: RawAccount): Account {
  const bonusAmount = parseInt(String(raw.bonus ?? "").replace(/\D/g, ""), 10) || 0;
  const opis = raw.bonus_opis ?? "";
  const plain = dashes(stripHtml(opis));
  const cards: Card[] = (raw.debit_cards ?? []).map((c) => ({
    name: dashes(c.name),
    fee: money(c.debit_card_fixed_fee_min, c.debit_card_fixed_fee_max),
    feeConditions: dashes(c.debit_card_fixed_fee_exempting_conditions ?? "").replace(/^\*\s*/, ""),
    domesticAtm: c.free_withdrawal_domestic_atm ? "0 zł" : money(c.domestic_atm_fee_min, c.domestic_atm_fee_max),
    domesticAtmConditions: dashes(c.domestic_atm_fee_exempting_conditions ?? "").replace(/^\*\s*/, ""),
    foreignAtm: c.free_withdrawal_foreign_atm ? "0 zł" : money(c.foreign_atm_fee_min, c.foreign_atm_fee_max),
    foreignAtmConditions: dashes(c.foreign_atm_fee_exempting_conditions ?? "").replace(/^\*\s*/, ""),
    features: (c.features ?? []).map((f) => f[1]),
  }));
  return {
    id: raw.product_id,
    slug: slugify(`${raw.bank_name} ${raw.product_name}`),
    bank: dashes(raw.bank_name),
    bankSlug: slugify(raw.bank_name),
    name: dashes(raw.product_name),
    logo: raw.logo_url ?? raw.logo_url_format ?? "",
    bonusAmount,
    bonusLabel: bonusAmount ? `${bonusAmount.toLocaleString("pl-PL")} zł` : "",
    bonusLines: toLines(opis),
    promoCode: findPromoCode(plain),
    endDate: findEndDate(plain),
    highlights: toLines(raw.description),
    isYouth: /\d{1,2}\s*(do|-)\s*\d{2}\s*lat|do\s*26\s*lat|młod/i.test(raw.product_name),
    fee: money(raw.management_fee_min, raw.management_fee_max),
    feeConditions: dashes(raw.management_fee_exempting_conditions ?? "").replace(/^\*\s*/, ""),
    transferFee: money(raw.external_outgoing_transfer_fee_min, raw.external_outgoing_transfer_fee_max),
    features: (raw.features ?? []).map((f) => f[1]),
    cards,
    leadPath: raw.lead_url ?? "",
  };
}

export async function getAccounts(): Promise<Account[]> {
  const token = process.env.SP_TOKEN_KONTA_OSOBISTE;
  if (!token) {
    console.warn("Brak SP_TOKEN_KONTA_OSOBISTE - zwracam pustą listę");
    return [];
  }
  const res = await fetch(API_URL, {
    headers: { "X-Auth-Token": token, Accept: "application/json" },
    next: { revalidate: REVALIDATE_SECONDS },
  });
  if (!res.ok) {
    console.error("System Partnerski API error", res.status);
    return [];
  }
  const data = (await res.json()) as RawAccount[];
  const list = data.map(normalize);
  // unikalne slugi
  const seen = new Set<string>();
  for (const a of list) {
    if (seen.has(a.slug)) a.slug = `${a.slug}-${a.id}`;
    seen.add(a.slug);
  }
  return list.sort((a, b) => b.bonusAmount - a.bonusAmount);
}

export async function getAccount(slug: string): Promise<Account | undefined> {
  return (await getAccounts()).find((a) => a.slug === slug);
}

// Suma najwyższych premii - po jednej na bank, bez kont młodzieżowych
export function totalBonus(list: Account[]): number {
  const best = new Map<string, number>();
  for (const a of list) {
    if (a.isYouth || !a.bonusAmount) continue;
    best.set(a.bank, Math.max(best.get(a.bank) ?? 0, a.bonusAmount));
  }
  return [...best.values()].reduce((s, n) => s + n, 0);
}

export function leadUrl(a: Account): string {
  const login = process.env.SP_LOGIN;
  if (!login || !a.leadPath) return "";
  return `https://${login}.produktyfinansowe.pl${a.leadPath}`;
}

export function daysLeft(endDate: string | null): number | null {
  if (!endDate) return null;
  // liczymy pełne dni kalendarzowe w strefie Warszawy
  const todayPl = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Warsaw" }).format(new Date());
  const end = Date.parse(`${endDate}T00:00:00Z`);
  const today = Date.parse(`${todayPl}T00:00:00Z`);
  return Math.round((end - today) / 86_400_000);
}

export function daysLabel(d: number): string {
  if (d === 0) return "kończy się dziś";
  if (d === 1) return "kończy się jutro";
  return `jeszcze ${d} dni`;
}

const MONTHS_NOM = [
  "styczeń", "luty", "marzec", "kwiecień", "maj", "czerwiec",
  "lipiec", "sierpień", "wrzesień", "październik", "listopad", "grudzień",
];

// np. "grudzień 2026" - do tytułów SEO (ludzie szukają "promocje bankowe grudzień")
export function monthYear(): string {
  const [y, m] = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Warsaw", year: "numeric", month: "2-digit" })
    .format(new Date())
    .split("-");
  return `${MONTHS_NOM[parseInt(m, 10) - 1]} ${y}`;
}

export type BankGroup = { slug: string; name: string; logo: string; best: number; accounts: Account[] };

export async function getBanks(): Promise<BankGroup[]> {
  const map = new Map<string, BankGroup>();
  for (const a of await getAccounts()) {
    const g = map.get(a.bankSlug) ?? { slug: a.bankSlug, name: a.bank, logo: a.logo, best: 0, accounts: [] };
    g.accounts.push(a);
    g.best = Math.max(g.best, a.bonusAmount);
    map.set(a.bankSlug, g);
  }
  return [...map.values()].sort((x, y) => y.best - x.best);
}

export async function getBank(slug: string): Promise<BankGroup | undefined> {
  return (await getBanks()).find((b) => b.slug === slug);
}
