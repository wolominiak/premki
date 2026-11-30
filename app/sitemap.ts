import type { MetadataRoute } from "next";
import { getAccounts } from "@/lib/sp";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://premki.pl";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const list = await getAccounts();
  return [
    { url: `${SITE}/`, changeFrequency: "daily", priority: 1 },
    ...list.map((a) => ({ url: `${SITE}/premia/${a.slug}`, changeFrequency: "daily" as const, priority: 0.8 })),
  ];
}
