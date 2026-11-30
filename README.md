# premki.pl

Ranking premii bankowych za założenie konta. Dane z API produktowego System Partnerski Bankier.pl, odświeżane co godzinę (ISR), bez bazy danych.

## Zmienne środowiskowe (Vercel > Settings > Environment Variables)

| Zmienna | Opis |
| --- | --- |
| `SP_TOKEN_KONTA_OSOBISTE` | token "API kont osobistych" z panelu System Partnerski |
| `SP_LOGIN` | login wydawcy - linki do wniosków mają postać `https://LOGIN.produktyfinansowe.pl/e/lead/...` |
| `NEXT_PUBLIC_SITE_URL` | `https://premki.pl` |

## Struktura

- `lib/sp.ts` - pobieranie i normalizacja danych z API (premia, warunki, kod promocyjny, data końca, opłaty, karty)
- `app/page.tsx` - strona główna z rankingiem
- `app/premia/[slug]` - podstrona promocji z warunkami krok po kroku
- `app/go/[slug]` - przekierowanie na link partnerski (wyłączone z indeksowania w robots.txt)
- `app/sitemap.ts`, `app/robots.ts`

## Lokalnie

```
npm install
cp .env.example .env.local
npm run dev
```
